'use strict'
// Integrity and reproducibility, using Node built-ins only. Neither game
// code nor any browser is started. The reference archive is read-only.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const assert=require('node:assert/strict'),cp=require('node:child_process')
const root=fs.realpathSync(process.env.EDITION_PATH||path.resolve(__dirname,'../..'))
const source=fs.realpathSync(path.resolve(__dirname,'..'))
const old='叩天门-XR-3.0-五曜入剑-H35/'
const previous='3132c527131b795465f140a63dd8ae114bb3fd188312f3738cd7919136a6c94a',page='2b4937db9a9337b47672c2794827aa6a8dbed0ccc48fddc6e8ccdff56b94cb9e',lab='2a3a6f5ac498d63163faa8027f5285dd8ec70eeded6af02ded4ad29bb54fe187'
const bytes=Buffer.alloc(1024*1024),cache=new Map()
const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
function locate(base,v){
 assert(typeof v==='string'&&v&&!/[\\:\0]/.test(v)&&!v.split('/').some(t=>!t||t==='.'||t==='..'),v)
 const abs=fs.realpathSync(path.join(base,v)),rel=path.relative(base,abs)
 assert(rel&&!path.isAbsolute(rel)&&!rel.startsWith('..')&&fs.statSync(abs).isFile(),v)
 return abs
}
function sum(v,base=root){
 const p=locate(base,v)
 if(cache.has(p))return cache.get(p)
 const h=crypto.createHash('sha256'),fd=fs.openSync(p,'r')
 try{for(;;){const n=fs.readSync(fd,bytes,0,bytes.length,null);if(!n)break;h.update(bytes.subarray(0,n))}}
 finally{fs.closeSync(fd)}
 cache.set(p,h.digest('hex'))
 return cache.get(p)
}
const code=k=>sum(k,source)
const read=f=>fs.readFileSync(locate(root,f),'utf8').replace(/^\uFEFF/,'')
const json=f=>JSON.parse(read(f))
const trail=f=>json('Records/Trail/'+f+'.json')
function manifest(prefix=''){
 const paths=new Map(),unique=new Set()
 for(const line of read(prefix+'SHA256.txt').trimEnd().split(/\r?\n/)){
   const m=/^([0-9a-f]{64})  (.+)$/.exec(line)
   assert(m,line.slice(0,90))
   const v=prefix+m[2]
   assert(v!==prefix+'SHA256.txt'&&!unique.has(v.toLowerCase()),v)
   unique.add(v.toLowerCase())
   assert.equal(sum(v),m[1],v)
   paths.set(v,m[1])
 }
 return paths
}
function checkSuite(){
 const p=trail('Suite')
 assert.equal(p.driver,code('tests/run30.cjs'))
 assert.equal(p.page,page);assert.equal(p.lab,lab)
 assert.equal(p.version,require('../package.json').version)
 assert.equal(p.groups.length,9)
 const cases=new Set(),issues=[]
 let total=0,init=0,passed=0,retry=0
 for(const g of p.groups){
   assert(g.attempts.length)
   const state=new Map(),again=[]
   for(const [idx,v]of g.attempts.entries()){
      const file=v.folder+'/report.json'
      assert.equal(v.sha,sum(file))
      const r=json(file)
      assert.equal(r.page,page);assert.equal(r.lab,lab);assert.equal(r.version,p.version)
      assert.equal(r.results.length,v.count);assert.equal(v.records.length,v.count)
      if(idx){
         assert.equal(r.recheck.suite,g.suite)
         assert.equal(r.recheck.initial,g.attempts[0].sha)
         assert.deepEqual(r.results.map(x=>x.id),again)
         for(const c of r.recheck.cases)assert.equal(c.driver,code('tests/'+c.id.split(' ')[0]+'.cjs'))
      }
      for(const [i,t]of r.results.entries()){
         const saved=v.records[i]
         assert(['Pass','Fail'].includes(t.state)&&t.elapsed>0&&((t.code===0)===(t.state==='Pass')))
         assert.equal(t.id,saved.key);assert.equal(sum(saved.log.file),saved.log.sha)
         assert.equal(saved.driver,code('tests/'+t.id.split(' ')[0]+'.cjs'))
         if(!idx){
            assert(!state.has(t.id));state.set(t.id,[])
            cases.add(t.id);total++
            if(t.state==='Pass')init++
            else again.push(t.id)
         }else retry++
         state.get(t.id).push(t.state)
      }
   }
   assert.equal(state.size,g.count)
   assert.equal(g.initial,g.count-again.length)
   let ok=0
   for(const [test,outcomes]of state){
      if(outcomes.at(-1)==='Pass'){ok++;passed++}
      if(outcomes[0]==='Fail')issues.push({suite:g.suite,test,outcomes})
   }
   assert.equal(ok,g.pass);assert.equal(state.size-ok,g.fail)
 }
 assert.deepEqual(p.issues,issues)
 assert.equal(cases.size,268);assert.equal(total,281);assert.equal(p.untested,0)
 assert.deepEqual([p.total,p.initial,p.pass,p.fail,p.retryRuns,p.distinct],[total,init,passed,total-passed,retry,cases.size])
 return {total,initial:init,pass:passed,fail:total-passed,retries:retry,open:issues.filter(y=>y.outcomes.at(-1)==='Fail').map(t=>t.test)}
}
function checkControls(){
 const q=trail('Route'),b=trail('Buttons')
 assert(q.page===page&&q.lab===lab&&q.prior.page===previous&&b.page===page&&b.lab===lab)
 const data='Records/Trail/Controls/'
 for(const group of [q,b])for(const [v,h]of Object.entries(group.records))assert.equal(h,sum(data+v),v)
 const pairs=['BR','BW'].map(k=>json(data+'match'+k+'35m-mobile.json'))
 assert(pairs[0].page===q.prior.lab&&pairs[1].page===lab)
 const input=sum(data+'cuesBV35m-mobile.json')
 for(const r of pairs){
    assert.equal(r.reference,input)
    assert.equal(r.script,code('tests/matched351.cjs'))
    assert(r.passed&&r.runs.every(t=>t.ready))
 }
 const [a,c]=pairs.map(k=>k.runs.at(-1).signs)
 assert(a.length===c.length&&a.length===q.samples&&a.length===186)
 assert.equal(pairs[1].markers.required,176)
 assert.deepEqual(pairs[0].markers.missing,q.oldMissing);assert.equal(q.oldMissing.length,15)
 assert.equal(pairs[1].markers.missing.length+pairs[1].markers.cropped.length,0)
 for(let k=0;k<a.length;k++){assert.deepEqual(a[k].eye,c[k].eye);assert.equal(a[k].kept,c[k].kept)}
 assert.deepEqual(q.angles.map(t=>t.i),a.filter(t=>t.kept).map(t=>t.i))
 for(const frame of q.angles){
    assert.deepEqual(frame.camera,c[frame.i].eye)
    for(const [k,src]of [['Old',a],['New',c]]){
       const item=frame[k],v=src[frame.i]
       assert.equal(item.seen,v.visible);assert.equal(item.distance,v.meters)
       assert.equal(sum(item.path),item.sha)
    }
 }
 assert.equal(q.paths.length,3)
 for(const [i,p] of q.paths.entries()){
    const r=json(data+p.source)
    assert.equal(r.script,code('tests/sidewalk351.cjs'))
    assert.equal(r.rows.length,360);assert.equal(p.complete,r.rows.filter(t=>t.done).length)
    assert.equal(r.page,i?lab:q.prior.lab)
    if(i)assert(p.complete===360&&!p.self&&!p.drops&&!p.clips)
    else assert.equal(p.complete,170)
 }
 for(const [label,group]of Object.entries(b.groups)){
   const next=label==='New',s=next?'BW':'BR'
   assert(group.sizes.length===13&&group.docks.length===26&&group.taps.length===2)
   assert(group.counts.poses===1547&&group.deck.lines===3094)
   const sums=(rows,key)=>rows.reduce((x,v)=>x+v[key],0)
   for(const [key,val]of Object.entries(group.counts))assert.equal(sums(group.sizes,key),val)
   for(const [key,val]of Object.entries(group.deck))assert.equal(sums(group.docks,key),val)
   for(const d of group.docks)assert.equal(d.sha,sum(d.path))
   if(next)assert(!group.counts.crowded&&!group.counts.outside&&!group.deck.cut&&!group.deck.blocked)
   for(const t of group.taps){
      const report=json(data+'press'+s+'35'+(t.language==='en'?'e':'m')+'.json')
      assert.equal(report.script,code('tests/thumb351.cjs'))
      assert.equal(report.page,next?lab:q.prior.lab)
      assert(report.passed&&report.rows.length===16)
      assert.equal(report.rows.filter(u=>u.correct).length,t.correct)
      assert.equal(t.correct,next?16:10)
      for(const u of report.rows){
        assert(!u.ground.fly&&u.aloft.fly&&u.up.pressed.up===1&&u.down.pressed.up===-1&&!u.final.arm&&!u.final.fly)
        if(next)assert.equal(u.clicked.pointer,'ride')
      }
   }
 }
 const pathRecord=trail('Path')
 assert.equal(pathRecord.lab,lab);assert.equal(pathRecord.tests.length,10)
 for(const f of pathRecord.tests){
   assert.equal(sum(f.file),f.sha);assert.equal(code('tests/'+f.test+'.cjs'),f.driver)
   const r=json(f.file)
   assert.equal(r.page||r.lab||r.hash,lab)
   if(f.test==='browgate35')assert(r.complete&&!r.misses.length&&!r.grid.mismatch)
   if(f.test==='shortcast35')assert(!r.misses&&r.total===f.count)
   if(f.test==='labelarc35')assert(!r.fail&&r.checked===f.count)
   if(f.test==='dishcuts35')assert(r.continued===192&&!r.drops&&!r.clips&&!r.interior&&!r.headon)
 }
}
function checkStory(){
 const pub=trail('Public')
 assert.equal(pub.page,page);assert.equal(pub.driver,code('tests/inkroute35.cjs'))
 assert.equal(pub.tracks.length,2)
 const unique=new Set()
 for(const t of pub.tracks){
    const base='Records/Axis/'+t.name+'/'
    assert.equal(t.story,sum(base+'story.json'));assert.equal(t.market,sum(base+'market/frames.json'))
    const r=json(base+'story.json'),intro=json(base+'market/frames.json')
    assert(r.sha===page&&!r.rehearsal&&r.complete&&r.through&&r.gifted&&r.dial)
    assert.deepEqual(r.entry.slice(0,2),['undefined',null])
    assert.equal(t.touch,r.mobile);assert.equal(t.frames,r.frames)
    assert.equal(r.states.at(-1).name,'restored')
    assert.equal(t.states,r.states.length);assert.equal(intro.length,34)
    assert(r.states.at(-1).marks.includes('return-kun'))
    const {star,gift}=r.promise
    assert(star.length===49&&gift.length===49);assert.notDeepEqual(star,gift)
    assert.equal(Object.keys(t.captures).length,intro.length+r.states.length)
    assert.equal(Object.keys(t.captures).length,t.touch?103:104)
    for(const frame of Object.values(t.captures)){
       assert.equal(frame.sha,sum(frame.path));assert.equal(frame.path.startsWith(old),frame.shared)
       unique.add(frame.path)
    }
 }
 assert.equal(unique.size,207)
 const e=trail('Hands')
 assert(e.page===lab&&e.runs.length===2&&e.driver===code('tests/promise35.cjs'))
 for(const run of e.runs){
    const r=json(run.file),s=r.sample
    assert.equal(sum(run.file),run.sha)
    assert.equal(r.sha,lab);assert.deepEqual(s,run.summary)
    assert(s.entries===s.eye&&s.entries===r.frames.length&&s.steps===r.frames.reduce((n,f)=>n+f.n,0))
    assert(!s.gl&&!s.dims&&!s.clips&&!s.caption.overlap&&!s.star.arms&&s.star.marks.includes('return-kun'))
    assert(!r.xrLog.length&&r.roomRead&&r.roundTrip)
    assert(r.frames.every(t=>t.eye===2&&!(t.walking&&t.arm)&&!t.gl&&!t.clips))
    assert(s.letter.eyes===2*s.letter.seen&&s.letter.eyes===168&&!s.letter.misses&&!s.letter.mismatch)
    assert.equal(run.turns,r.pans?.length||0)
    if(run.turns)assert.equal(run.turns,197)
    for(const image of Object.values(run.captures))assert.equal(image.sha,sum(image.path))
 }
 const loop=trail('Loopback')
 assert(loop.ok&&loop.emulated&&loop.closed&&loop.routes.length===9&&loop.frames.length===90)
 assert.equal(loop.sha,page);assert.equal(loop.launcher,code('dev/localxr35.cjs'))
 assert.equal(loop.launcher,sum('LocalXR.cjs'))
 assert(loop.frames.every(v=>v[1][0]==='left'&&v[2][0]==='right'&&Math.abs(v[2][1]-v[1][1]-.063)<1e-5))
}
function checkTree(){
 const tree=trail('Portal'),dir='Records/Trail/Tree/'
 assert(tree.lab===lab&&tree.page===page&&tree.cases.length===2)
 for(const [key,h] of Object.entries(tree.records))assert.equal(sum(dir+key),h)
 const g=trail('Suite').groups.find(v=>v.suite==='garden-summit')
 const raw=g.attempts.flatMap(a=>json(a.folder+'/report.json').results.filter(t=>t.id.startsWith('portal30 ')).map(t=>[a.run,t.id,t.state]))
 assert.deepEqual(tree.strict.map(v=>[v.run,v.test,v.state]),raw)
 assert(raw.length>=2)
 for(const v of tree.strict){
    const t=json(dir+v.file),shots=t.shots
    assert.equal(v.sha,sum(dir+v.file));assert.equal(v.sha,tree.records[v.file])
    assert.equal(shots.length,288)
    const seq=json(dir+tree.cases[v.test.endsWith(' --mobile')?0:1].sequence+'.json')
    for(const [i,p]of shots.entries()){
       assert.equal(p.i*24+p.k,i)
       assert.equal(p.max>2,p.diff>0)
       for(const key of ['yaw','pitch','before','after'])assert.deepEqual(p[key],seq.shots[i][key])
    }
    for(const k of ['delta','peak','bad','saves','total'])assert.equal(v[k],t[k])
    assert.equal(t.bad,shots.filter(q=>q.diff>0).length)
    assert.equal(t.delta,shots.reduce((a,p)=>a+p.diff,0))
    assert.equal(t.peak,Math.max(...shots.map(p=>p.max)))
    assert(t.saves>0&&t.saves===seq.saves)
    assert.equal(v.state,t.bad?'Fail':'Pass')
 }
 for(const item of tree.cases){
   const rep=json(dir+item.sequence+'.json'),probe=json(dir+item.probe+'.json')
   assert.equal(rep.page,lab);assert.equal(probe.page,lab)
   assert.equal(rep.script,code('tests/treeprobe35.cjs'))
   assert.deepEqual(rep.samples,item.samples)
   assert.deepEqual(probe.summary,item.summary)
   assert.equal(probe.driver,code('tests/'+(probe.W===393?'archcheck351':'archscope351')+'.cjs'))
   assert.equal(rep.frames,288);assert.equal(probe.shots.length,288)
   assert(!rep.samples.never&&!rep.samples.apart)
   assert.equal(rep.saves,probe.summary.triangles)
   assert(probe.depth===24&&probe.samples===4)
   assert(probe.summary.possible>10000000&&!probe.summary.touched)
   if(probe.W!==393)assert(probe.summary.primitiveQueries===3*probe.summary.drawCalls&&probe.resolves===1152)
   for(const t of probe.shots){
      assert(t.control&&!t.exposed&&!t.impossible&&!t.masked.changed&&!t.paint.changed&&!t.error&&t.viewUnchanged)
      assert(t.full[1]===t.extra[1]+t.regular[1]&&t.full[0]===t.extra[0]+t.regular[0]-t.detail.ranges)
      assert.deepEqual(t.test,t.extra);assert.deepEqual(t.neg,t.extra)
   }
 }
}
function checkBlade(){
 const blade=trail('Sword'),folder='Records/Trail/Blade/'
 assert.equal(blade.page,page);assert.equal(blade.lab,lab)
 const free=JSON.parse(read(blade.free.log).split(/\r?\n/).find(t=>t.startsWith('{"totals"')))
 assert.deepEqual(free,blade.free.data)
 assert(free.totals.land===120&&free.low>0&&free.minimum>0&&!Object.keys(free.contacts).length)
 assert.equal(free.smallT.id,2);assert.equal(free.smallT.k,20)
 assert(read(blade.blade.file).includes('Touch draw, sheathe and reversal verified'))
 assert.equal(blade.water.length,2)
 for(const test of blade.water){
    const d=JSON.parse(read(test.log).split(/\r?\n/).find(t=>t.startsWith('{"passes"')))
    assert(d.passes===test.loops&&test.loops===192&&!test.clips&&!d.clips&&d.frames===test.frames&&!d.dive)
 }
 for(const k of ['poses','total','hidden','collisions'])assert(read(blade.petals.file).includes(k+': '+blade.petals[k]))
 assert(blade.petals.poses===132&&!blade.petals.collisions)
 const old=blade.flat
 const measure=json(folder+'trace.json')
 assert.equal(old.driver,code('tests/edgeblade30.cjs'));assert.equal(old.sha,sum(folder+'trace.json'))
 assert.equal(measure.frames.length,140)
 const d=measure.detail
 assert.equal(d.min.i,old.min);assert.equal(d.min.limit,old.reach)
 assert.equal(d.min.held.tight,old.depth);assert.equal(d.min.near,old.near)
 assert.deepEqual(d.shortNoPoint,old.outside);assert.deepEqual(d.belowFrame,old.alsoOutside)
 assert.deepEqual(d.clipped,old.clipped);assert.deepEqual(d.changed,old.changes);assert.deepEqual(d.body,old.body)
 assert.equal(old.shots.length,23);assert.deepEqual(old.shots.map(s=>s.i),d.capture)
 for(const image of old.shots)assert.equal(sum(image.file),image.sha)
 const cover=blade.surface
 assert.equal(cover.driver,code('tests/bladevolume351.cjs'))
 const sweep=(samples,summary,num)=>{
    assert.equal(samples.length,num)
    const total=k=>samples.reduce((value,e)=>value+e[k],0)
    assert(samples.every(e=>e.near>0&&e.triangles>=e.candidates&&e.candidates>=e.cross+e.lost&&!!e.first===!!(e.cross+e.lost)))
    assert(total('triangles')>0)
    const result={views:num,triangles:total('triangles'),tested:total('candidates'),cross:total('cross'),lost:total('lost'),
        near:[Math.min(...samples.map(v=>v.near)),Math.max(...samples.map(v=>v.near))],
        hits:samples.flatMap((e,i)=>e.first?[i]:[])}
    assert.deepEqual(summary,result)
 }
 sweep(measure.frames.map(t=>t.surface),cover.desktop,140)
 const good=!cover.desktop.hits.length&&!d.body.length&&!d.clipped.length&&!d.changed.length&&JSON.stringify(d.shortNoPoint)===JSON.stringify(d.belowFrame)&&d.min.held.inView&&d.min.held.tight>d.min.near
 assert.equal(old.result,good?'Pass':'Fail')
 const eyes=blade.stereo,r=json(folder+'eyes.json')
 assert.equal(eyes.sha,sum(folder+'eyes.json'));assert.equal(eyes.driver,code('tests/closexr351.cjs'))
 assert.equal(r.driver,eyes.driver);assert.equal(r.rig,code('tests/rig.cjs'));assert.equal(r.sha,lab)
 assert.deepEqual(r.summary,eyes.summary)
 assert.equal(r.summary.total,420)
 const cuts=[]
 for(const [i,a]of r.runs.entries()){
    const record=eyes.approaches[i]
    assert(a.k===record.k&&a.rows.length===140&&a.walking===81)
    assert(a.photoHash===record.photo.sha&&sum(record.photo.file)===a.photoHash)
    assert.equal(a.minimum,record.min);assert.equal(a.at,record.i)
    for(const f of a.rows){
       assert(f.eyes.length===2&&!f.gl&&Math.abs(f.ipd-.063)<.0001)
       for(const [j,x]of f.eyes.entries())for(const k of ['sword','sheath'])if(x[k]?.clipped)cuts.push([a.k,f.i,j,k,x[k].clipped])
    }
 }
 assert.deepEqual(cuts,r.summary.clipped)
 assert.equal(cover.driver,r.volume)
 sweep(r.runs.flatMap(a=>a.rows.flatMap(f=>f.eyes.map(e=>e.surface))),cover.stereo,840)
 assert.equal(eyes.result,!cover.stereo.hits.length&&!cuts.length&&!r.summary.contacts?'Pass':'Fail')
 const fixed=blade.matched,wall=json(folder+'same.json')
 assert.equal(wall.driver,fixed.driver);assert.equal(wall.driver,code('tests/matchwall351.cjs'))
 assert.equal(wall.volume,cover.driver);assert.equal(wall.lab,lab);assert.equal(wall.rig,r.rig)
 assert.equal(sum(folder+'same.json'),fixed.sha);assert.equal(wall.trace,old.sha)
 assert.equal(wall.best,d.min.i);assert.deepEqual(wall.anchor,measure.frames[20].pos)
 assert.equal(wall.desktop.steps.length,wall.best+1)
 for(const [i,t]of wall.desktop.steps.entries())for(const k of ['pos','heading','pitch','limit'])assert.deepEqual(t[k],measure.frames[i][k])
 for(const item of [wall.desktop.photo,...Object.values(wall.xr.photos)]){
   const p=fixed.photos[item.key]
   assert.equal(item.sha,p.sha);assert.equal(item.sha,sum(p.file))
 }
 const s=wall.summary,steps=wall.xr.rows
 assert.deepEqual(s,fixed.summary);assert.equal(s.count,steps.length);assert.equal(steps.length,140)
 assert(steps.every(t=>t.eyes.length===2&&!t.gl&&t.faces>0&&Math.abs(t.ipd-.063)<.0001))
 assert.equal(s.reach,Math.min(...steps.filter(t=>t.visible).map(t=>t.limit)))
 assert.equal(s.reach,steps[s.at].limit)
 assert.equal(s.blocked,steps.filter(t=>t.blocked).length)
 assert.equal(s.angleMax,Math.max(...steps.map(t=>t.error)))
 assert.equal(s.anchorMax,Math.max(...steps.slice(0,80).map(t=>Math.hypot(t.pos[0]-wall.anchor[0],t.pos[2]-wall.anchor[2]))))
 const planes=steps.flatMap(t=>t.eyes.map(v=>v.surface))
 assert.equal(planes.length,280)
 for(const key of ['triangles','lost','cross'])assert.equal(s[key],planes.reduce((n,t)=>n+t[key],0))
 assert.deepEqual(s.hits,steps.filter(t=>t.eyes.some(q=>q.surface.first)).map(t=>t.i))
 assert.equal(fixed.match,s.angleMax<.001&&s.anchorMax<.01)
 assert.equal(fixed.result,fixed.match&&!s.hits.length&&!s.blocked?'Pass':'Fail')
 const audit=blade.measured,detail=json(folder+'screen.json')
 assert.equal(detail.wall,fixed.sha);assert.equal(detail.page,lab);assert.equal(detail.rig,r.rig);assert.equal(detail.volume,cover.driver)
 assert.equal(detail.driver,audit.driver);assert.equal(audit.driver,code('tests/screened351.cjs'));assert.equal(audit.sha,sum(folder+'screen.json'))
 assert.deepEqual(detail.summary,audit.summary)
 assert.equal(detail.rows.length,140);assert.equal(detail.summary.diff,0)
 for(const [i,f] of detail.rows.entries()){
    const old=steps[i]
    for(const k of ['pos','yaw','pitch','flight','limit'])assert.deepEqual(f[k],old[k])
    for(const [j,e] of f.eyes.entries())assert.equal(e.surface.hits.length,old.eyes[j].surface.cross+old.eyes[j].surface.lost)
 }
 for(const [name,p]of Object.entries(audit.photos)){assert.equal(detail.photos[name],p.sha);assert.equal(sum(p.file),p.sha)}
 const samples=detail.summary.measurements
 assert.equal(samples.length,1);assert.equal(samples[0].i,30);assert.equal(samples[0].eye,1)
 assert.deepEqual(samples[0].sizes.map(q=>[q.samples,q.cut.lit]),[[0,0],[4,3]])
 assert(samples[0].sizes.every(q=>q.open.lit&&q.reference.lit&&!q.error))
 return {desktop:old.result,simulated:eyes.result,matched:fixed.result}
}
function checkCraft(){
 const report=trail('Craft')
 assert.equal(report.page,page);assert.equal(report.lab,lab);assert.equal(report.groups.length,2)
 assert.equal(report.detail.length,2)
 for(const [n,x]of report.detail.entries()){
    const s=json(x.file)
    assert.equal(sum(x.file),x.sha)
    assert.equal(code('tests/actorlod30.cjs'),x.driver)
    assert.deepEqual([s.W,s.H,s.results.length],n?[904,432,260]:[1600,900,300])
    const prefix=[s.W,s.H,'samples',s.results.length,''].join(' ')
    const logged=JSON.parse(read(x.log).split(/\r?\n/).find(t=>t.startsWith(prefix)).slice(prefix.length))
    let worst=0
    assert.equal(Object.keys(logged).length,x.sets);assert.equal(s.results.length,x.poses);assert.equal(x.sets*20,x.poses)
    for(const [tag,line]of Object.entries(logged)){
       const group=s.results.filter(q=>q.name+'/'+q.level===tag)
       assert.equal(group.length,20)
       assert(group.every(v=>v.area&&v.before>v.after&&v.before===line.before&&v.after===line.after))
       for(const k of ['over','area','count','delta'])assert.equal(line[k],group.reduce((a,t)=>a+t[k],0))
       worst=Math.max(worst,line.over/line.area)
    }
    assert.equal(worst,x.worstGroup);assert(worst<.00125)
    assert.deepEqual(x.review,s.results.filter(t=>t.over/t.area>=.00125))
    for(const key of ['over','area'])assert.equal(x[key],s.results.reduce((a,t)=>a+t[key],0))
 }
 const peal=report.peal,doc=json(peal.file)
 assert.equal(doc.lab,lab)
 assert.equal(peal.sha,sum(peal.file))
 assert.equal(peal.driver,code('tests/peal351.cjs'));assert.equal(peal.driver,doc.driver)
 assert.equal(doc.shots.length,14)
 for(const q of doc.shots)assert.equal(sum(peal.photos[q.name]),q.sha)
 const v=doc.summary,part=doc.records
 assert.deepEqual(v,peal.summary)
 assert.equal(part.length,636);assert.equal(doc.stamps.length,2);assert.equal(doc.path.length,v.walking)
 const all=[...doc.path,...doc.hold,...part]
 assert(all.every(t=>!t.gl&&t.faces>0)&&!doc.errors.length)
 assert.equal(v.blocked,all.filter(t=>t.isBlocked).length)
 assert.equal(v.armed,all.filter(t=>t.arm||t.flight).length)
 assert(part.every((e,k)=>e.frame===k&&Math.abs((e.t-part[0].t)-k/60)<1e-6))
 const keys=doc.stamps
 const jump=keys.map(s=>['shell','tongue','turn'].map(k=>Math.abs(s.after[k]-s.before[k])))
 assert.deepEqual(jump,v.jumps)
 assert.deepEqual(keys.map(s=>s.i),[0,95])
 for(const s of keys)assert.deepEqual(s.after,part[s.i])
 for(const [i,k] of ['shell','tongue'].entries()){
   assert.equal(v.peaks[i],Math.max(...part.map(e=>Math.abs(e[k]))))
   assert.equal(v.end[i],part.at(-1)[k])
   assert.equal(v.frameMax[i],Math.max(...part.slice(1).map((t,n)=>Math.abs(t[k]-part[n][k]))))
 }
 const stamped=keys.every(s=>s.before.focus?.includes('叩响天钟')&&s.after.strike===s.after.t)
 const fired=keys[1].after.prev===keys[0].after.strike&&Math.abs(v.span-95/60)<1e-6
 const level=Math.max(...jump.flat())<1e-6&&v.drift<1e-7&&v.peaks[0]>.1&&v.peaks[1]>.24&&Math.max(...v.frameMax)<.036&&v.end.every(t=>Math.abs(t)<1e-6)
 assert.equal(peal.motion,!v.errors&&!v.armed&&!v.blocked&&fired&&stamped&&level?'Pass':'Fail')
 assert.equal(peal.views,doc.views.every(t=>!t.gl&&t.faces>0&&!t.inside)?'Pass':'Fail')

 const suite=trail('Suite').groups.find(g=>g.suite==='carpentry-entrance')
 const result=[]
 for(const [compact,q]of report.groups.entries()){
    const ref=q.temple
    assert.equal(ref.driver,code('tests/bellfit.cjs'));assert.equal(ref.sweep,code('tests/geometry.cjs'))
    assert.equal(ref.sha,sum(ref.file));assert.equal(ref.file,'Records/Trail/Temple/bellfit'+(compact?'-compact':'')+'.json')
    const v=json(ref.file)
    assert.equal(v.count,ref.count);assert.equal(v.count,2881);assert.equal(v.gaps.length,10)
    const parts=[v.striker,v.eye,v.bearing]
    const total=k=>parts.reduce((s,t)=>s+t[k],0)
    assert.equal(ref.rotations,total('samples'));assert.equal(ref.contacts,total('collisions'))
    assert.equal(ref.minimumBound,Math.min(...parts.map(t=>t.bound)));assert.equal(ref.pairs,total('pairs'))
    const clear=parts.every(t=>!t.collisions&&t.closest>.0004&&t.bound>0&&t.samples<=700)
    const smooth=v.abrupt<.0001&&v.change<.018&&v.quiet<1e-6
    assert.equal(ref.status,clear&&smooth?'Pass':'Fail')
    for(const key of ['peach','doors','awning','tile','flight','bells']){
       const x=q[key]
       const test=suite.attempts.slice().reverse().find(a=>a.records.some(t=>t.key===x.test))
       assert.equal(test.records.find(t=>t.key===x.test).log.file,x.file)
       assert.equal(json(test.folder+'/report.json').results.find(t=>t.id===x.test).state,x.status)
       const txt=read(x.file)
       if(key==='peach'){
           assert(txt.includes('Blossoms '+x.blossoms+' checks '+x.checks+' minimum clearance '+x.clearance+' conflicts '+x.conflicts))
           assert(txt.includes('Trees '+x.trees+' roof tests '+x.roofs+' margin '+x.margin+' lamp tests '+x.lights+' margin '+x.gap))
       }else if(key==='doors'){
           const a=txt.match(/doors (\d+) gaps (\[[^\]]+\]) intersections (\d+) candidates (\d+) tested (\d+)/)
           assert.deepEqual([Number(a[1]),JSON.parse(a[2]),Number(a[3]),Number(a[4]),Number(a[5])],[x.leaves,x.gaps,x.hits,x.candidates,x.tested])
       }else{
           const t=JSON.parse(txt.split(/\r?\n/).find(s=>s.startsWith('{"')))
           for(const k of Object.keys(x))if(!['test','file','status'].includes(k))assert.deepEqual(x[k],t[k])
       }
    }
    result.push({mainBell:ref.status,foliage:q.peach.status,doors:q.doors.status,tiles:q.tile.status})
 }
 return result
}
function checkModels(){
 const folder=old+'Axis/',art=json(folder+'模型记录.json')
 const observations=json(folder+'同机位核对.json')
 assert.equal(observations.publicHash,previous)
 assert.equal(observations.counts.pairs,1550)
 assert.equal(observations.counts.maxDelta,0)
 const items=art.records
 const set=new Set()
 assert.equal(items.length,36)
 for(const v of items){
   assert(/^[A-Za-z]+$/.test(v.id)&&['full','compact'].includes(v.edition))
   assert.equal(v.name,v.id+(v.edition==='full'?'':'-compact')+'.glb')
   const file=folder+v.name
   assert(!set.has(v.name));set.add(v.name)
   assert.equal(v.sha256,sum(file))
   const b=fs.readFileSync(locate(root,file))
   assert.equal(b.length,v.bytes)
   assert.equal(b.readUInt32LE(0),0x46546c67);assert.equal(b.readUInt32LE(4),2)
   assert.equal(b.readUInt32LE(8),b.length);assert.equal(b.readUInt32LE(16),0x4e4f534a)
   const off=20+b.readUInt32LE(12)
   const gl=JSON.parse(b.toString('utf8',20,off))
   assert.equal(b.readUInt32LE(off+4),0x004e4942)
   assert.equal(b.readUInt32LE(off)+off+8,b.length)
   assert.equal(gl.buffers.length,1)
   assert(!gl.buffers[0].uri&&gl.buffers[0].byteLength<=b.readUInt32LE(off))
   for(const q of gl.bufferViews)assert(!q.buffer&&q.byteLength>0&&(q.byteOffset||0)+q.byteLength<=gl.buffers[0].byteLength)
   let points=0,triangles=0
   for(const m of gl.meshes)for(const p of m.primitives){
      assert.equal(p.mode??4,4)
      const vert=gl.accessors[p.attributes.POSITION],index=gl.accessors[p.indices]
      assert.equal(vert.type,'VEC3');assert.equal(vert.componentType,5126)
      assert.equal(index.type,'SCALAR');assert.equal(index.count%3,0)
      assert(vert.count>0&&index.count>0&&vert.min.every(Number.isFinite)&&vert.max.every(Number.isFinite))
      assert(vert.min.every((x,i)=>x<=vert.max[i]))
      for(const i of Object.values(p.attributes))assert.equal(gl.accessors[i].count,vert.count)
      const view=gl.bufferViews[index.bufferView],size=({5125:4,5123:2,5121:1})[index.componentType]
      assert(size&&!view.byteStride&&size*index.count+(index.byteOffset||0)<=view.byteLength)
      const base=off+8+(view.byteOffset||0)+(index.byteOffset||0)
      for(let i=0;i<index.count;i++)assert(b.readUIntLE(base+i*size,size)<vert.count)
      points+=vert.count;triangles+=index.count/3
   }
   assert.equal(points,v.vertices,v.name);assert.equal(triangles,v.total,v.name)
   assert.equal((gl.animations||[]).length,v.animation.length)
   assert(!v.invalid&&!v.degenerate&&!v.validation.errors&&!v.validation.warnings)
 }
 const detailed=items.filter(v=>v.edition==='full')
 assert.equal(detailed.length,18)
 for(const v of detailed)assert(set.has(v.id+'-compact.glb'))
 return items.length
}
function show(){
 const paths=manifest()
 const reference=manifest(old)
 assert.equal(reference.size,7182)
 for(const [k,v]of reference)assert.equal(paths.get(k),v)
 assert.equal(paths.get(old+'SHA256.txt'),sum(old+'SHA256.txt'))
 assert.equal(sum(old+'叩天门.html'),previous)
 assert.equal(sum('叩天门.html'),page)
 const q=trail('Source')
 assert.equal(q.page,page);assert.equal(q.lab,lab)
 assert.equal(q.source,sum('Source.zip'));assert.equal(q.web,sum('Web.zip'))
 assert.equal(q.reference,sum(old+'Source.zip'))
 assert.equal(q.previousPage,previous)
 for(const [name,digest]of Object.entries(q.files))assert.equal(code(name),digest,name)
 const changes=Object.keys(q.files).filter(f=>/^(src|assets)\//.test(f)&&q.files[f]!==q.previousGameFiles[f]).sort()
 assert.deepEqual(changes,q.changed)
 assert.deepEqual(q.changed,['src/compass.js','src/starvisit.js','src/style.css','src/ui.js'])
 for(const k of Object.keys(q.previousGameFiles))assert(Object.hasOwn(q.files,k),k)
 assert.equal(sum('README.md'),code('README.md'))
 assert.equal(sum('THIRD-PARTY-THREE.txt'),code('THIRD-PARTY-THREE.txt'))
 const models=checkModels(),blade=checkBlade(),craft=checkCraft()
 const trial=checkSuite()
 checkStory()
 checkControls()
 checkTree()
 assert.deepEqual(require('../dev/real351.cjs')(root),trail('Native'))
 assert.deepEqual(require('../dev/balance351.cjs')(root),trail('Balance'))
 const base='Records/Axis/Circuit/'
 const build=json(base+'rebuild.json')
 assert(build.outcome==='Pass'&&build.sourceRebuild&&build.signaturesDistinguished&&build.lamps===7)
 assert.equal(build.driver,code('tests/circuit351.cjs'))
 for(const [k,v]of [['source',q.source],['web',q.web],['page',page],['lab',lab]])assert.equal(build[k],v)
 const from=json(base+'parents.json')
 assert.equal(from.driver,code('dev/build.cjs'))
 assert.deepEqual(from.trials.map(q=>q.inside),[false,true])
 for(const t of from.trials){
    assert(t.match);assert.deepEqual(t.pages,{'production/index.html':page,'work/lab.html':lab})
 }
 const local=json(base+'local-build.json')
 assert.equal(local.source,q.source);assert.equal(local.web,q.web)
 assert.equal(local.files,Object.keys(q.files).length)
 assert(local.entryMatchesWeb)
 assert.equal(local.products['production/index.html'].sha,page)
 assert.equal(local.products['work/lab.html'].sha,lab)
 assert.equal(local.dependencyLock,code('package-lock.json'))
 const guide=read('先看这里.html')
 assert(guide.includes(require('../dev/steps35.cjs')(root)))
 assert.equal(sum('循星实测.html'),sha(require('../dev/field351.cjs')(root)))
 cp.execFileSync(process.execPath,[path.join(source,'dev/gatebook351.cjs'),root,'--check'],{cwd:source,windowsHide:true})
 const visit=json(base+'Visit.json')
 assert.equal(visit.page,page);assert.equal(visit.film,sum(old+'五曜入剑.mp4'))
 assert.equal(visit.driver,code('dev/visit351.cjs'));assert.equal(visit.test,code('tests/folio351.cjs'))
 assert.equal(visit.result.home,sha(require('../dev/visit351.cjs').pageForTrip(guide)))
 assert(visit.unpacked&&visit.result.passed&&visit.result.visit&&visit.result.screen.length===6)
 assert(visit.result.screen.every(v=>v.foot===82&&!v.errors.length&&v.main[3]===17))
 const display=trail('Exhibit')
 assert(display.ok&&!display.preview&&display.records.length===7)
 assert.equal(display.sha,sum('循星实测.html'))
 const parity=trail('StereoParity')
 assert.equal(parity.summary.paired,17)
 assert.equal(parity.summary.samples,13697)
 assert.deepEqual(require('../dev/align351.cjs')(root,parity),parity)
 assert(display.records.every(v=>!v.external&&!v.errors.length&&v.album===18&&v.stereo===12&&v.pairs===24&&v.views===30))
 const full=trail('Guide')
 assert(full.passed&&!full.visit&&full.screen.length===6&&full.home===sum('先看这里.html'))
 assert(full.screen.every(t=>t.foot===82&&t.entryLinks.length===5&&!t.errors.length&&t.main[3]===17))
 for(const screen of [...visit.result.screen,...full.screen]){
    assert.deepEqual(screen.advance,[2069,2070,2071,2070,2069])
    assert.equal(screen.ccZh,'留在莲台，等星鲲游衡俯首。')
    assert.equal(screen.ccEn,'Stay on the lotus. Let the Kun approach.')
 }
 const offline=trail('Offline')
 assert(offline.full.references>100&&offline.visit.references>25)
 assert(offline.full.uniqueFiles>offline.visit.uniqueFiles&&offline.visit.uniqueFiles>10)
 console.log(JSON.stringify({integrity:'OK',edition:'3.0 H35.1',files:paths.size,public:page,articleViews:207,models,blade,craft,regression:trial,simulatedStereo:true,physicalHeadset:'Untested',physicalPhone:'Untested'}))
}
try{show()}catch(e){console.error(e);process.exitCode=1}
