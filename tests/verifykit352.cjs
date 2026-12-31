'use strict'
// Integrity and reproducibility, using Node built-ins only. Neither game
// code nor any browser is started. The prior release is not required.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const assert=require('node:assert/strict'),cp=require('node:child_process')
const root=fs.realpathSync(process.env.EDITION_PATH||path.resolve(__dirname,'../..'))
const source=fs.realpathSync(path.resolve(__dirname,'..'))
const previous='2b4937db9a9337b47672c2794827aa6a8dbed0ccc48fddc6e8ccdff56b94cb9e',priorLab='2a3a6f5ac498d63163faa8027f5285dd8ec70eeded6af02ded4ad29bb54fe187'
const page='adbd5399dde3c54441a4d12a2a54f6401ea00ce2b36c8a950b9bb8227771cbe5',lab='e59bc5abac6a207751a30321b1003ef443a0c3acb192d3f9bc00b17f7d4e6de7'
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
       assert.equal(frame.sha,sum(frame.path));assert(!frame.shared&&frame.path.startsWith(base))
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
function checkWillow(){
 const w=trail('Willow')
 assert(w.page===page&&w.lab===lab&&w.quality.length===2)
 const verify=q=>{for(const [k,h]of Object.entries(q.sources))assert.equal(code(k),h)}
 for(const [k,h] of Object.entries(w.files))assert.equal(sum(k),h)
 const gl=json('Axis/Willow.json')
 verify(gl)
 assert.equal(gl.records.length,2)
 for(const [i,t]of w.quality.entries()){
    const get=k=>json('Records/Trail/Willow/'+k+'352'+(i?'m':'')+'.json')
    const a=get('braid'),s=get('serving'),f=get('fit')
    verify(s);verify(f)
    assert([a,s,f].every(v=>v.compact===!!i))
    assert.equal(a.driver,code('tests/braid352.cjs'))
    assert.equal(a.meshes,code('src/orchardcarving.js'))
    assert.equal(a.stand,code('src/mountainpear.js'))
    assert.equal(a.burner,code('src/keepertea.js'))
    assert.equal(a.contacts,code('tests/contact-grid.cjs'))
    assert(t.mode===gl.records[i].mode&&t.model===gl.records[i].name)
    assert.equal(a.triangles.loaded+a.triangles.fruit,t.triangles)
    assert.equal(t.triangles,gl.records[i].triangles)
    assert.deepEqual(t.weave,a.weave)
    const v=t.weave
    assert(a.ok&&!a.errors.length&&v.stakes===32&&v.rows===7&&v.separate===224&&v.aligned===224&&v.seamGap<1e-6&&v.binding)
    assert(a.pits.points===387&&a.pits.anchored===387&&t.pearMarks===387)
    assert(a.relief.checked===16&&a.relief.anchored===16&&t.pot===16)
    assert(a.firing.joints===39&&a.firing.contacts.length===39&&t.joints===39&&a.firing.contacts.every(b=>b.joined))
    assert.equal(f.samples.length,11)
    assert.deepEqual(a.offsets,f.samples.map(v=>v.placed))
    assert(f.samples.every((q,i)=>!q.hit&&Math.abs(q.placed-q.rest)<.00002&&Math.abs(q.offset-q.placed+q.rest)<1e-12&&
       (i<7?q.support==='tray':q.support.startsWith('pear-'))))
    assert.equal(t.maxMicrons,Math.round(1e9*Math.max(...f.samples.map(q=>Math.abs(q.offset))))/1000)
    assert.equal(t.tableTriangles,s.triangles)
    assert(!s.overlap.length&&s.compared===78&&s.supports.length===11&&s.tolerance===.00012)
    assert(s.supports.every(r=>r.below&&!r.above))
    assert.equal(new Set(s.labels.map(r=>r.title)).size,7)
    assert.deepEqual(t.labels,s.labels.map(r=>r.title))
 }
 return gl.records.map(g=>{
    assert(g.minArea>1e-12&&!g.invalid&&g.maxR<.294&&g.low>=0&&g.low<.002&&g.high>.31&&g.high<.37)
    assert.deepEqual(g.pieces.map(p=>p.key),['cane','rim','orchard','upper','ripe'])
    for(const k of ['vertices','triangles'])assert.equal(g[k],g.pieces.reduce((a,b)=>a+b[k],0))
    return {...g,id:'Willow',edition:g.mode,animation:[],total:g.triangles,sha256:g.sha}
 })
}

function checkLetter(){
 const r=trail('Cue')
 assert(r.matched&&r.page===page&&r.lab===lab)
 assert.equal(r.draft,'3049b5b31f7442af0f2980b2307e7869d7a9db026fd30e6d1373fcc84128ee1b')
 assert.equal(r.driver,code('tests/lampcue352.cjs'))
 assert.equal(r.sensor,code('tests/cuepixels352.cjs'))
 for(const [k,h] of Object.entries(r.files))assert.equal(sum(k),h)
 const expected='stagwoodmap stagwood basket base stem shade mount roof fruit pear carry feeding gift taste crown bond'.split(' ')
 assert.deepEqual(r.runs.map(t=>t.name),['Draft','Current','English','Left','Right','EnglishRight'])
 assert.deepEqual(r.runs.map(t=>t.turn),[0,0,0,4,-4,-4])
 const poses=[]
 for(const [i,entry] of r.runs.entries()){
    const d=json(entry.file),frames=d.route
    assert.equal(d.lab,i?lab:r.draft)
    assert.equal(d.locale,[2,5].includes(i)?'en-US':'zh-CN')
    assert(d.driver===r.driver&&d.sensor===r.sensor&&d.finished&&!d.xrLog.length&&d.turn===entry.turn)
    assert(!d.end.clips&&d.end.marks.includes('stag-fed')&&d.end.marks.includes('stag-touch')&&d.end.flowers>=8)
    assert(Math.abs(d.end.eyeSpan-.063)<.00002&&d.end.centre<.0001)
    assert.deepEqual(frames.map(v=>v.name),expected)
    assert.deepEqual(d.measured,entry.measurements)
    assert.equal(entry.photos.length,frames.length)
    const camera=[]
    for(const [k,v]of frames.entries()){
       assert.equal(v.sha,sum(entry.photos[k]))
       assert(!v.clips&&!v.error&&v.W===2016&&v.H===1104&&v.center<.0001&&Math.abs(v.ipd-.063)<.00002)
       assert.equal(v.eyes.length,k<2?0:2)
       if(k>=2)assert(v.visible&&v.opacity>=.75&&v.layout===(i?'letter':'plain'))
       for(const e of v.eyes){
          assert(!e.unstable&&e.peak<=2&&e.world.length===16&&e.projection.length===16)
          assert.deepEqual(e.lines.map(a=>a.key),['heading','body'])
          for(const x of e.lines){
             assert.equal(x.hidden,Object.values(x.columns).reduce((a,b)=>a+b,0))
             if(i)assert(x.expected>80&&!x.hidden&&!x.partial&&x.ink>.99)
          }
       }
       camera.push([v.pos,v.body,v.orientation,v.clock,v.focus,v.state,v.center,v.ipd,v.eyes.map(e=>[e.world,e.projection])])
    }
    poses.push(camera)
    const lines=frames.flatMap(v=>v.eyes.flatMap(e=>e.lines))
    assert(lines.length===56&&d.measured.lines===56&&!d.measured.missing)
    assert.equal(lines.filter(q=>q.hidden).length,d.measured.hidden)
    assert(i?d.measured.hidden===0:d.measured.hidden>=40)
    for(const [k,x]of [['bright','expected'],['hidden','hidden'],['partial','partial']])assert.equal(entry[k],lines.reduce((a,t)=>a+t[x],0))
 }
 assert.deepEqual(poses[0],poses[1])
 assert.deepEqual(poses[1],poses[2])
 assert.deepEqual(poses[4],poses[5])
 return r.runs.length
}

function checkModels(){
 const folder='Axis/',art=json(folder+'模型记录.json')
 const q=json(folder+'Pear.json')
 for(const [k,v] of Object.entries(q.sources))assert.equal(code(k),v,k)
 assert.equal(art.records.length,36);assert.equal(q.records.length,2)
 const lamp=q.records.map(g=>{
   assert(g.minArea>1e-12&&!g.invalid&&g.headroom>.225&&g.headroom<.234&&g.maxR<.275)
   assert.deepEqual(g.pieces.map(p=>p.key),['shade','rims','chain','socket','knot'])
   assert.equal(new Set(g.pieces.map(p=>p.key)).size,5)
   for(const k of ['vertices','triangles'])assert.equal(g[k],g.pieces.reduce((a,b)=>a+b[k],0))
   return {...g,id:'Pear',edition:g.mode,animation:[],total:g.triangles,sha256:g.sha}
 })
 assert.deepEqual(lamp.map(x=>x.total),[77092,36532])
 const fruit=checkWillow()
 assert(fruit[0].total>fruit[1].total)
 const items=[...art.records,...lamp,...fruit]
 const set=new Set()
 assert.equal(items.length,40)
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
 assert.equal(detailed.length,20)
 for(const v of detailed)assert(set.has(v.id+'-compact.glb'))
 return items.length
}

function checkPreload(){
 const z=trail('Preload'),folder='Records/Trail/Preload/'
 const get=s=>json(folder+s+'.json')
 assert.equal(z.base,page);assert.equal(z.ordinaryLab,lab)
 assert.equal(z.page,'8273ecee4a478fa920923f0ea9f4dbf24124019fab3478c407a631df5ee81207')
 assert.equal(z.lab,'a8664704a651dc58ca7559f4768b514a6c15d0be41454ceb2e0c5e501bf37a8c')
 assert.equal(z.launcher,sum('WarmXR.cjs'))
 assert.equal(z.bytes,fs.statSync(locate(root,'WarmXR.cjs')).size)
 for(const [f,h]of Object.entries(z.files))assert.equal(sum(f),h,f)
 for(const [f,h]of Object.entries(z.code))assert.equal(code(f),h,f)
 const timing=get('Route')
 assert(timing.ok&&timing.rounds===2&&timing.runs.length===4)
 assert.deepEqual(timing.sequence,[0,1,1,0])
 assert.deepEqual(timing.page,[lab,z.lab])
 assert.equal(timing.driver,code('tests/treepace352.cjs'))
 assert.equal(timing.rig,code('tests/rig.cjs'))
 assert.equal(timing.reader,code('tests/browser.cjs'))
 for(const [i,q] of timing.runs.entries()){
    const k=timing.sequence[i],t=z.timing[i],ref=timing.runs[0]
    assert(!q.xrLog.length&&!q.error.length&&!q.obstructions.length)
    assert.equal(q.id,'stereo');assert.equal(q.edition,k)
    assert.equal(q.hash,timing.page[k])
    assert.equal(q.track,ref.track)
    assert.deepEqual(q.projections,ref.projections)
    assert.equal(q.rows.length,928)
    for(const [j,row]of q.rows.entries()){
       assert(row[3]>0)
       assert(row.every((v,p)=>p===3||v===ref.rows[j][p]))
    }
    assert.equal(q.loaded,t.readyMs)
    assert.deepEqual(t.all,q.all)
    assert.deepEqual(t.first,[50,247,408].map(j=>q.rows[j][3]))
    assert.deepEqual(t.again,[514,711,872].map(j=>q.rows[j][3]))
    const ms=q.rows.map(t=>t[3])
    assert.equal(t.all.ms,ms.reduce((a,b)=>a+b,0))
    assert.equal(t.all.max,Math.max(...ms))
    assert.equal(t.all.slow,ms.filter(n=>n>50).length)
 }
 let drawn=0,texts=0
 for(const [type,tag]of Object.entries(z.captures)){
    const q=get(type),a=q.route||q.rows
    assert.equal(q.lab||q.page,z.lab)
    assert.equal(a.length,type==='Pear'?44:16)
    assert.equal(a.length,tag.captures.length)
    assert.equal(a.filter((v,i)=>tag.captures[i].shared).length,tag.same)
    const old=tag.prior&&json(tag.prior)
    if(q.route){
       assert(q.finished&&!q.xrLog.length&&q.end.flowers>=8&&!q.end.clips)
       assert.equal(q.driver,code('tests/lampcue352.cjs'))
       assert.equal(q.sensor,code('tests/cuepixels352.cjs'))
       assert(q.end.marks.includes('stag-fed')&&q.end.marks.includes('stag-touch'))
       const checks=a.flatMap(v=>v.eyes).flatMap(v=>v.lines)
       assert.equal(checks.length,56)
       assert(checks.every(v=>v.expected>80&&!v.partial&&!v.hidden&&v.ink>.99))
       texts+=checks.length
    }else{
       assert.equal(q.driver,code('tests/pearview352.cjs'))
       assert(q.xr&&!q.log.length)
    }
    for(const [i,v] of a.entries()){
       const f=tag.captures[i]
       assert.equal(v.sha,sum(f.file));assert.equal(f.name,v.name||v.label)
       assert(v.W===2016&&v.H===1104&&!v.error)
       if(old){
          const u=(old.rows||old.route)[i]
          for(const key of q.rows?['label','xyz','at','t','zoom','eyes','night','calls','triangles']:['name','pos','clock','ipd','center','orientation','visible','body','state'])assert.deepEqual(v[key],u[key])
          assert.equal(u.sha===v.sha,f.shared)
       }
       drawn++
    }
 }
 const pixels=get('Pixels')
 assert.equal(pixels.driver,code('tests/warmeyes352.cjs'))
 assert.deepEqual(pixels.groups.map(v=>v.key),['Pear','Hand'])
 let count=0,peak=0,high=0
 for(const g of pixels.groups){
    const t=z.captures[g.key],u=json(t.prior)
    assert.deepEqual(g.files,[sum(t.prior),sum(folder+g.key+'.json')])
    assert.equal(g.rows.length,t.captures.length)
    const all=g.rows.flatMap(v=>v.eyes)
    for(const [i,v]of g.rows.entries()){
       assert.equal(v.after,sum(t.captures[i].file))
       assert.equal(v.before,(u.rows||u.route)[i].sha)
       assert.deepEqual(v.eyes.map(h=>h.eye),[0,1])
       if(v.name!=='stagwood')for(const eye of v.eyes)assert.equal(eye.above[5],0)
    }
    const stats=g.stats
    assert.equal(stats.eyes,all.length)
    assert.equal(stats.pixels,stats.eyes*1008*1104)
    assert.equal(stats.peak,Math.max(...all.map(v=>v.peak)))
    assert.equal(stats.changed,all.reduce((s,v)=>s+v.count,0))
    assert.deepEqual(stats.above,pixels.thresholds.map((_,i)=>all.reduce((s,v)=>s+v.above[i],0)))
    count+=stats.eyes;peak=Math.max(peak,stats.peak);high+=stats.above[5]
 }
 assert.equal(count,120);assert.equal(texts,112)
 const a=get('Journey'),s=a.sample,reference=trail('Stereo/joint352')
 assert(a.sha===z.lab&&a.roundTrip&&a.roomRead&&!a.xrLog.length)
 assert.deepEqual(s,z.journey)
 assert.equal(z.matchesJointSummary,require('node:util').isDeepStrictEqual(s,reference.sample))
 assert.equal(s.entries,a.frames.length)
 assert(a.frames.every(f=>f.eye===2&&!f.clips&&!f.gl&&!(f.walking&&f.arm)))
 assert(s.promise&&!s.caption.overlap&&!s.dims&&!s.gl&&!s.clips&&!s.letter.misses&&!s.letter.mismatch)
 for(const k of ['year','return-kun','starfriend'])assert(s.star.marks.includes(k))
 const wrist=get('Wrist')
 assert.equal(wrist.reference,sum(wrist.baseline))
 assert.equal(wrist.alternate,sum(folder+'Journey.json'))
 assert.equal(wrist.ordinaryLab,lab);assert.equal(wrist.lab,z.lab)
 assert.equal(wrist.driver,code('tests/promise35.cjs'))
 assert.equal(wrist.hand,code('tests/marketpromise35.cjs'))
 const original=read(wrist.baseline)
 const derived=original.replace(lab,wrist.lab)
 const bytes=wrist.sameAfterLabHash?derived:read(wrist.file)
 assert.equal(sha(Buffer.from(bytes)),wrist.rawHash)
 assert.equal(wrist.sameAfterLabHash,bytes===derived)
 const restored=JSON.parse(bytes)
 assert.equal(restored.sha,wrist.lab)
 assert.deepEqual(restored.sample,reference.sample)
 assert.equal(restored.frames.length,wrist.pairs)
 assert.equal(wrist.pairs,5957)
 assert.equal(wrist.simplePairs,a.frames.length)
 const rule=restored.frames.map(r=>r.n),originalSteps=a.frames.map(r=>r.n)
 assert.deepEqual(rule.slice(0,270),originalSteps.slice(0,270))
 assert.deepEqual(rule.slice(270,316),[...Array(42).fill(1),16,16,16,13])
 assert.deepEqual(originalSteps.slice(270,277),[16,16,16,16,16,16,7])
 assert.deepEqual(rule.slice(316),originalSteps.slice(277))
 for(const xs of [rule,originalSteps])assert.equal(xs.reduce((v,n)=>v+n,0),wrist.steps)
 assert.equal(wrist.steps,24894)
 const delta={}
 for(const [i,v] of restored.frames.entries()){
    const w=reference.frames[i]
    assert(!v.clips&&!v.gl&&v.eye===2&&!(v.walking&&v.arm))
    for(const name of new Set([...Object.keys(v),...Object.keys(w)])){
       if(!require('node:util').isDeepStrictEqual(v[name],w[name]))delta[name]=(delta[name]||0)+1
    }
 }
 assert.deepEqual(delta,wrist.differences)
 const info=wrist.knots.split(' ')
 assert.deepEqual(info.slice(0,3),['stereo','knots','81'])
 assert.equal(info.at(-1),'constellation')
 assert(+info[3]===wrist.gap&&+info[4]===wrist.nearest&&+info[5]===0&&+info[6]===wrist.turn)
 assert(wrist.gap>0&&wrist.nearest>.376&&wrist.turn>4.25)
 const o=get('Loop')
 assert(o.closed&&o.ok&&o.badBaseRejected&&o.emulated)
 assert.equal(o.launcher,z.launcher);assert.equal(o.base,page);assert.equal(o.sha,z.page)
 assert.equal(o.routes.length,9);assert.equal(o.frames.length,90)
 assert(o.frames.every(q=>q[1][0]==='left'&&q[2][0]==='right'&&Math.abs(q[2][1]-q[1][1]-.063)<.00001))
 assert.equal(o.dual,sum(folder+'eyes.jpg'))
 assert.equal(o.return,sum(folder+'back.jpg'))
 assert.deepEqual(o.after,['鳌背集',false,[]])
 const build=json('Records/Axis/Circuit/preload-build.json')
 assert.equal(build.lab,z.lab);assert.equal(build.page,z.page);assert.equal(build.launcher,z.launcher)
 assert.equal(build.base,page);assert.equal(build.source,sum('Source.zip'))
 return {drawn,texts,pairs:s.entries,wrist:wrist.pairs,identical:wrist.sameAfterLabHash,eyes:count,peak,over32:high}
}

function checkTimber(){
 const z=trail('Timber')
 assert(z.page===page&&z.lab===lab&&z.previous===priorLab&&z.steps===464)
 for(const [k,h]of Object.entries(z.files))assert.equal(sum(k),h)
 const init=z.setup,first=json(init.test)
 assert(!first.ok&&init.state==='Fail')
 assert.equal(first.driver,sum(init.driver))
 assert.deepEqual(first.runs.map(r=>r.id),['desktop','portrait'])
 assert.deepEqual(first.page,[priorLab,lab])
 assert.equal(init.log.sha,sum(init.log.file))
 assert(read(init.log.file).includes('XR pose lost'))
 assert(read(init.driver).includes('if(xr)r.setAnimationLoop(frame)'))
 const q=json(z.run),meter=json(z.device)
 assert(q.ok&&q.rounds===2&&q.runs.length===12)
 assert.deepEqual(q.sequence,[0,1,1,0])
 assert.deepEqual(q.page,[priorLab,lab])
 assert.equal(q.driver,code('tests/treepace352.cjs'))
 assert.equal(q.reader,code('tests/browser.cjs'))
 assert.equal(q.rig,code('tests/rig.cjs'))
 assert.equal(meter.report,sum(z.run))
 assert.equal(meter.logger,code('tests/arbor352.cjs'))
 assert(!meter.exit&&meter.before===priorLab&&meter.now===lab&&meter.mode==='all'&&meter.driver===q.driver)
 assert.deepEqual(z.samples,meter.sampled)
 const col=i=>meter.rows.map(t=>t[i])
 assert.deepEqual(z.samples,{n:meter.rows.length,leastAvailableMiB:Math.min(...col(1)),
    mostUsedMiB:Math.max(...col(2)),highC:Math.max(...col(3))})
 assert.deepEqual(z.groups.map(t=>t.mode),['desktop','portrait','stereo'])
 function verify(item,rows){
    const ms=rows.map(v=>v[3]),total=ms.reduce((a,b)=>a+b,0)
    assert(ms.length&&Math.min(...ms)>0)
    ms.sort((a,b)=>a-b)
    assert.deepEqual([item.n,item.ms,item.hz,item.median,item.p95,item.max,item.slow],
       [ms.length,total,1000*ms.length/total,ms[Math.floor(.5*(ms.length-1))],ms[Math.floor(.95*(ms.length-1))],ms.at(-1),ms.filter(v=>v>50).length])
 }
 for(const t of z.groups){
    const group=q.groups[t.mode],cases=q.runs.filter(c=>c.id===t.mode)
    assert.equal(group.path.length,z.steps)
    assert.equal(sha(JSON.stringify(group.path)),t.track)
    assert.deepEqual(t.editions,group.editions)
    assert.deepEqual(cases.map(c=>c.edition),q.sequence)
    for(const run of cases){
       assert(run.hash===q.page[run.edition]&&run.track===t.track)
       assert.deepEqual([run.W,run.H],t.window)
       assert(!run.error.length&&!run.obstructions.length&&!run.xrLog.length&&run.rows.length===z.steps*2)
       assert.deepEqual(run.projections,cases[0].projections)
       assert.equal(run.projections.length,t.mode==='stereo'?2:1)
       for(const [n,r]of run.rows.entries())assert(r[0]===Math.floor(n/z.steps)&&r[1]===n%z.steps&&r[4]>0&&r[5]>0&&
          Math.abs(r[6]-(t.mode==='stereo'?.063:0))<.00002&&r[7]<=.002&&r[8]<=.002)
       verify(run.all,run.rows)
    }
    for(const [k,e] of t.editions.entries()){
       const rows=cases.filter(c=>c.edition===k).flatMap(c=>c.rows)
       assert.equal(e.edition,k)
       verify(e.all,rows)
       assert.equal(e.laps.length,2);assert.equal(e.separate.length,6)
       for(const [j,m]of e.laps.entries())verify(m,rows.filter(v=>v[0]===j))
       for(const [j,m]of e.separate.entries()){
          const set=rows.filter(v=>v[2]===j)
          verify(m,set)
          assert.deepEqual([m.scene,set.length/4],q.blocks[j])
          assert.equal(m.callMax,Math.max(...set.map(v=>v[4])))
          assert.equal(m.triMax,Math.max(...set.map(v=>v[5])))
       }
    }
    assert(Math.abs(t.percentHz-100*(t.editions[1].all.hz/t.editions[0].all.hz-1))<1e-5)
 }
 return q.runs.length
}
function checkPreflight(){
 const q=trail('Preflight'),dir='Records/Trail/Preflight/'
 assert(q.page===page&&q.lab===lab&&q.draft===trail('Cue').draft)
 for(const [k,h]of Object.entries(q.files))assert.equal(sum(k),h)
 assert.deepEqual(q.runs.map(z=>z.result),['Fail','Fail','Pass','Pass'])
 for(const [i,a]of q.runs.entries()){
    const raw=json(dir+a.key+'.json')
    assert.equal(raw.driver,code('tests/'+a.driver+'.cjs'))
    assert.equal(raw.page,i===3?lab:q.draft)
    const issues=raw.shots.filter(t=>t.exposed||t.impossible)
    assert(raw.shots.every(t=>t.control&&!t.masked.changed&&!t.paint.changed&&t.viewUnchanged&&!t.error))
    if(i<2){
       assert.equal(raw.shots.length,288)
       assert.equal(issues.length,1)
       const bad=issues[0]
       assert(!bad.i&&!bad.k)
       const hit=(i?bad.exposedHits:bad.impossibleHits)[0]
       assert.deepEqual([hit.i,hit.count],i?[65,576]:[18,29304])
    }else{
       assert(raw.serial&&!raw.all&&raw.shots.length===8&&!issues.length)
       assert(raw.shots.every(t=>!t.i&&!t.k&&t.checked===3*t.extra[0]))
    }
 }
 const c=json(dir+'Rim.json')
 assert(!c.finished&&c.turn===-4&&c.lab===q.rimLab&&c.driver===code('tests/lampcue352.cjs'))
 assert.equal(c.route.at(-1).sha,sum(dir+'Rim.jpg'))
 const v=c.route.at(-1).eyes[1].lines[1]
 assert(v.partial===1&&v.expected===2239&&!v.hidden)
 return true
}

function verifyTreeHistory(tree,dir){
 const history=tree.queryHistory
 assert.deepEqual(history.map(v=>v.tag),['arch352m','scope352','archRepeat352m','scopeRepeat352','archPanel352','archSpot352','archAll352'])
 assert.deepEqual(history.map(v=>v.stage),['first','first','repeat','repeat','separate','spot','separate'])
 const verifyLog=(entry,state)=>{
    assert.equal(sum(entry.log.file),entry.log.sha)
    assert.equal(entry.log.file,dir+entry.file.slice(0,-5)+'.log')
    assert.equal(read(entry.log.file).includes('AssertionError'),state==='Fail')
 }
 function aligned(e,v,q){
    const first=tree.cases[q.W===393?0:1],seq=json(dir+first.sequence+'.json')
    assert.equal(q.page,lab);assert.deepEqual([q.W,q.H],e.window)
    assert(q.depth===24&&q.samples===4)
    const single=e.stage==='spot'
    assert.equal(q.shots.length,single?8:288)
    for(const [n,t] of q.shots.entries()){
       const r=seq.shots[single?1:n]
       for(const k of ['i','k','yaw','pitch'])assert.equal(t[k],r[k])
       assert.deepEqual(t.regular,r.after.slice().reverse())
       assert.deepEqual(t.full,r.before.slice().reverse())
       assert(t.viewUnchanged&&!t.error&&!t.detail.missing&&!t.detail.other&&!t.detail.defects.length)
       assert.equal(t.detail.count,t.detail.skipped)
       assert.deepEqual(t.neg,t.extra);assert.deepEqual(t.test,t.extra)
       assert.deepEqual(t.full,[t.regular[0]+t.extra[0]-t.detail.ranges,t.regular[1]+t.extra[1]])
    }
    const plus=fn=>q.shots.reduce((a,c)=>a+fn(c),0)
    assert.equal(v.triangles,plus(t=>t.extra[1]))
    if(!single)assert.equal(v.triangles,seq.saves)
    assert.equal(v.possible,plus(t=>t.uncovered.changed))
    assert(v.possible>(single?0:10000000))
    return plus
 }
 for(const [index,e] of history.entries()){
    const q=json(dir+e.file),v=q.summary
    assert.equal(e.file,e.tag+'.json')
    assert.equal(q.driver,code('tests/'+e.driver+'.cjs'))
    const plus=aligned(e,v,q)
    assert.equal(e.n,q.shots.length)
    const issues=[]
    for(const [sample,t]of q.shots.entries()){
       assert(t.control)
       if(t.exposed||t.impossible||t.paint.changed||t.masked.changed)issues.push({
          i:t.i,k:t.k,sample,never:t.impossible,exposed:t.exposed,paint:t.paint.changed,masked:t.masked.changed})
       if(e.driver!=='archcheck351'){
          for(const name of ['exposed','impossible','open']){
             assert.equal(t[name+'Draws'],t.extra[0])
             assert.equal(t[name+'Count']>0,t[name])
          }
       }
       if(e.driver==='archpanel352'){
          assert.equal(t.checked,t.extra[0]*3)
          if(!t.i&&t.k===1){
             assert.equal(t.impossibleState.length,t.extra[0])
             assert(t.impossibleState.every(z=>z.depth&&z.func===512))
          }
       }
       if(e.driver==='archcal352'&&!t.i&&!t.k)assert.equal(t.checked,t.extra[0]*3)
    }
    assert.deepEqual(e.issues,issues)
    assert.equal(e.never,plus(t=>+t.impossible));assert.equal(v.noDepthHit,e.never)
    assert.equal(e.exposed,plus(t=>+t.exposed));assert.equal(v.exposed,e.exposed)
    assert.equal(e.changed,plus(t=>t.paint.changed+t.masked.changed))
    if(e.driver!=='archcheck351'){
       assert.equal(v.primitiveQueries,3*plus(t=>t.extra[0]))
       assert.equal(e.samples,v.primitiveQueries)
    }
    assert.equal(e.state,issues.length?'Fail':'Pass')
    verifyLog(e,e.state)
    if(index<4)assert(['archcheck351','archscope351'].includes(e.driver))
    if(e.driver==='archcal352')assert(q.all&&q.serial)
 }
 assert.equal(tree.coverage.length,2)
 for(const [i,e]of tree.coverage.entries()){
    const q=json(dir+e.file),v=q.summary
    assert.equal(q.driver,code('tests/archstamp352.cjs'))
    assert.deepEqual(e.window,tree.cases[i].size);assert.deepEqual(v,e.summary)
    assert.equal(q.mobile,i===0)
    const plus=aligned(e,v,q)
    assert.equal(v.poses,288);assert.equal(v.calls,plus(t=>t.extra[0]))
    assert.equal(v.checked,3*v.calls);assert.equal(v.maskedWrites,plus(t=>t.maskedWrites))
    assert(q.shots.every(t=>t.checked===3*t.extra[0]&&!t.paint.changed&&!t.masked.changed))
    assert.equal(v.visible,0);assert.equal(v.never,0)
    assert.equal(v.open,plus(t=>+(t.uncovered.changed>0)));assert(v.open>200)
    assert.equal(e.state,'Pass');verifyLog(e,e.state)
 }
 return {original:history.slice(0,4).map(r=>r.state),separate:history.slice(4).map(r=>r.state),
    marked:tree.coverage.map(r=>r.state),physicalHeadset:'Untested'}
}
function checkTree(){
 const tree=trail('Portal'),dir='Records/Trail/Tree/'
 assert(tree.lab===lab&&tree.page===page&&tree.cases.length===2)
 for(const [key,h] of Object.entries(tree.records))assert.equal(sum(dir+key),h)
 const g=trail('Suite').groups.find(v=>v.suite==='garden-summit')
 const raw=g.attempts.flatMap(a=>json(a.folder+'/report.json').results.filter(t=>t.id.startsWith('portal30 ')).map(t=>[a.run,t.id,t.state]))
 assert.deepEqual(tree.strict.map(v=>[v.run,v.test,v.state]),raw)
 assert.equal(tree.previous.page,previous);assert.equal(tree.previous.lab,priorLab)
 assert.equal(tree.previous.driver,code('tests/portal30.cjs'))
 for(const v of tree.previous.strict){
    assert.equal(v.sha,sum(dir+v.file))
    const t=json(dir+v.file)
    const m=json(dir+tree.strict.find(r=>r.run==='first'&&r.test===v.test).file)
    assert.equal(t.shots.length,288)
    for(const [i,x]of t.shots.entries())for(const key of ['i','k','yaw','pitch'])assert.equal(x[key],m.shots[i][key])
    for(const k of ['delta','peak','bad','saves','total'])assert.equal(v[k],t[k])
    assert.equal(t.delta,t.shots.reduce((s,x)=>s+x.diff,0))
    assert.equal(v.state,t.bad?'Fail':'Pass')
 }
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
   assert.equal(probe.driver,code('tests/'+(probe.W===393?'archpanel352':'archcal352')+'.cjs'))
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
 return verifyTreeHistory(tree,dir)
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
 const good=!d.body.length&&!d.clipped.length&&!d.changed.length&&JSON.stringify(d.shortNoPoint)===JSON.stringify(d.belowFrame)&&d.min.held.inView&&d.min.held.tight>d.min.near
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
 assert.equal(eyes.result,!cuts.length&&!r.summary.contacts?'Pass':'Fail')
 const wall=json(folder+'matched.json'),stamp=blade.match
 assert.equal(wall.lab,lab);assert.equal(wall.trace,old.sha)
 assert.equal(wall.driver,code('tests/matchwall351.cjs'));assert.equal(stamp.driver,wall.driver)
 assert.equal(stamp.report,sum(folder+'matched.json'));assert.deepEqual(wall.summary,stamp.summary)
 assert(!wall.summary.blocked&&!wall.summary.lost&&!wall.summary.cross&&wall.summary.count===140)
 assert(wall.summary.anchorMax<.01&&wall.summary.angleMax<.001)
 for(const shot of stamp.photos)assert.equal(sum(shot.file),shot.sha)
 for(const [name,series]of [['desktop',measure.frames.map(v=>v.surface)],['stereo',r.runs.flatMap(t=>t.rows.flatMap(v=>v.eyes.map(h=>h.surface)))]]){
    const st=blade.surface[name]
    assert.equal(st.views,series.length)
    for(const [find,k]of [['triangles','triangles'],['lost','lost'],['cross','cross'],['tested','candidates']])assert.equal(st[find],series.reduce((s,e)=>s+e[k],0))
    assert(!st.hits.length&&!st.lost&&!st.cross)
 }
 return {desktop:old.result,simulated:eyes.result}
}

function checkBladeMotion(){
 const q=trail('Blade')
 assert(q.page===page&&q.lab===lab&&q.before===priorLab)
 for(const anchor of q.anchors)assert.equal(anchor.sha,sum(anchor.file))
 const ids=['Before','After'],sumBy=(v,f)=>v.reduce((a,b)=>a+b[f],0)
 const grids=[],draws=[]
 for(const [i,side]of ids.entries()){
    const key=i?lab:priorLab
    const files=['Rail','Reversals'].map(k=>'Records/Trail/'+k+'/'+side+'.json')
    const [g,r]=files.map(json),grid=q.Grid[side],rev=q.Reverse[side]
    grids.push(g);draws.push(r)
    assert.equal(grid.sha,sum(files[0]));assert.equal(rev.sha,sum(files[1]))
    assert.equal(g.lab,key);assert.equal(r.page,key)
    assert.equal(g.driver,code('tests/railgrid352.cjs'));assert.equal(r.driver,code('tests/turnback352.cjs'))
    assert.equal(g.volume,code('tests/bladevolume351.cjs'));assert.equal(r.volume,g.volume)
    assert.equal(g.routes.length,240);assert.equal(g.totals.land,240);assert.equal(g.summary.n,83280)
    assert(g.routes.every(t=>t.landed)&&!Object.keys(g.contacts).length)
    assert(g.support.every(t=>t.depth>0&&t.swim&&!t.fly&&!t.arm))
    for(const [k,v]of Object.entries({...g.summary,...g.totals}))assert.deepEqual(grid[k],v)
    assert.equal(grid.exceptions,g.support.length)
    assert.equal(grid.hit,sumBy(g.routes,'hit'))
    assert.equal(grid.maxJump,Math.max(...g.routes.map(t=>t.jump)))
    assert.equal(grid.maxPivot,Math.max(...g.routes.map(t=>t.delta)))
    assert.equal(grid.above75,g.routes.filter(t=>t.jump>.75).length)
    for(const [k,v]of Object.entries(r.summary))assert.deepEqual(rev[k],v)
    assert.equal(rev.rays,rev.samples*8);assert.equal(r.cases.length+rev.skipped,280)
    assert(!r.faults.length&&!r.refusals.length&&!r.incomplete.length&&!rev.contacts)
    if(i)assert(!rev.intersections)
    for(const [id,vr]of [['flat',false],['stereo',true]]){
       const events=r.cases.filter(t=>!!t.vr===vr).flatMap(t=>t.events)
       assert.equal(rev[id].events,events.length)
       assert.equal(rev[id].drifts,events.filter(t=>t.gap>1e-7).length)
       assert.equal(rev[id].maxGrip,Math.max(...events.map(t=>t.grip)))
       assert.equal(rev[id].drifts===0,!!i)
    }
 }
 assert(q.Grid.Before.hit&&!q.Grid.After.hit&&!q.Grid.After.above75)
 assert(q.Grid.Before.maxJump>q.Grid.After.maxJump)
 assert.deepEqual(grids[0].support,grids[1].support)
 const dif=grids[1].routes.map((t,i)=>t.jump-grids[0].routes[i].jump)
 const dist=q.distribution
 assert.equal(dist.improved,dif.filter(t=>t< -1e-5).length)
 assert.equal(dist.unchanged,dif.filter(t=>Math.abs(t)<=1e-5).length)
 assert.equal(dist.worse.length,dif.filter(t=>t>1e-5).length)
 assert.equal(dist.biggestIncrease,Math.max(...dif))
 for(const [i,k]of ['before','after'].entries()){
    const vals=grids[i].routes.map(t=>t.jump).sort((a,b)=>a-b)
    assert.equal(dist[k].p50,vals[Math.floor(.50*(vals.length-1))])
    assert.equal(dist[k].p95,vals[Math.floor(.95*(vals.length-1))])
 }
 for(const [items,variants]of [[grids.map(t=>t.routes),['walk','id','k','n']],[draws.map(t=>t.cases),['key','site','vr','hz','k','ipd','pos']]]){
    for(const x of variants)assert.deepEqual(items[0].map(t=>t[x]),items[1].map(t=>t[x]))
 }
 let stereo=0
 for(const [name,n,hz,driver]of [['Return',218,31,'orbit'],['Draw',140,30,'stance']]){
    const clip=q[name],take=[]
    assert.equal(clip.frames,n);assert.equal(clip.fps,hz);assert.equal(clip.matchedEyes,n*2)
    for(const [i,side]of ids.entries()){
       const folder='Records/Axis/Blade/'+name+'/'+side+'/',d=json(folder+'report.json')
       take.push(d)
       assert.equal(clip[side].report,sum(folder+'report.json'));assert.equal(d.page,i?lab:priorLab)
       assert.equal(d.driver,code('tests/'+driver+'352.cjs'))
       assert.equal(d.projection,code('tests/cuevolume352.cjs'));assert.equal(d.rig,code('tests/rig.cjs'))
       assert.equal(d.volume,code('tests/bladevolume351.cjs'))
       assert.equal(d.movie.driver,code('tests/railfilm352.cjs'))
       assert.equal(d.movie.frames.length,n);assert.equal(d.movie.fps,hz)
       for(const [x,y]of Object.entries(d.photos))if(/^at\d+$/.test(x))assert.equal(d.movie.frames[+x.slice(2)],y)
       assert.equal(clip[side].movie,sum(folder+'stereo.mp4'));assert.equal(clip[side].movie,d.movie.sha)
       assert.deepEqual(d.summary,clip[side].summary);assert.equal(d.rows.length,n)
       assert.deepEqual(Object.keys(d.photos),clip.stills[side])
       for(const [k,h]of Object.entries(d.photos))assert.equal(sum(folder+k+'.jpg'),h)
       assert(!d.logs.length&&d.rows.every(r=>r.eyes.length===2&&!r.blocked&&!r.gl))
    }
    const pose=name==='Return'?'head':'pose'
    const fields=['i','pos','yaw','pitch','flight','blocked','gl',...(name==='Return'?['t','dock','arm','fly','motion','stow','case','live']:['ipd','error','visible'])]
    for(let j=0;j<n;j++){
       const [a,b]=take.map(t=>t.rows[j])
       assert.equal(a.i,j)
       for(const k of fields)assert.deepEqual(a[k],b[k])
       for(const k of [0,1]){assert.deepEqual(a.eyes[k][pose],b.eyes[k][pose]);stereo++}
    }
    const [old,now]=take.map(t=>t.summary)
    if(name==='Draw'){
       assert(old.affected.length&&!now.affected.length&&!now.covers&&!now.closerThan15cm&&now.minVertex>=.15)
       for(const t of take)assert.equal(t.wall,q.anchors[1].sha)
    }else{
       assert(old.covers&&!now.covers&&now.shiftPixels<old.shiftPixels&&now.peakMetres<old.peakMetres)
       for(const t of [old,now])assert(t.walk>=22&&t.turn<t.catch&&t.catch<t.seat&&t.seat<t.last&&t.last<n-22&&!t.cuts&&!t.emptyMotion)
    }
 }
 assert.equal(stereo,716)
 return {stereo,landing:q.Grid.After.land,samples:q.Grid.After.n,reversals:q.Reverse.After.stereo.events+q.Reverse.After.flat.events}
}

function checkPlates(){
 const pear=trail('Pear'),light=trail('Light')
 for(const v of [pear,light])assert(v.page===page&&v.lab===lab&&v.before===priorLab)
 assert.equal(pear.driver,code('tests/pearview352.cjs'))
 for(const [k,h]of Object.entries(pear.assets))assert.equal(sum('Axis/'+k),h)
 let views=0,samples=0,planes=0
 const pairs=['Before','After']
 assert.deepEqual(pear.groups.map(t=>t.name),['Desktop','Touch','Stereo'])
 for(const g of pear.groups){
   const sets=pairs.map((name,i)=>{
      const path='Records/Axis/Pear/'+g.name+'/'+name+'/',f=path+'report.json',r=json(f)
      assert.equal(sum(f),g[name.toLowerCase()]);assert.equal(r.page,i?lab:priorLab);assert.equal(r.driver,pear.driver)
      assert(!r.log.length&&r.W===g.w&&r.H===g.h&&r.rows.length===44)
      assert.equal(new Set(r.rows.map(t=>t.label)).size,44)
      for(const row of r.rows){
        assert(!row.error&&!row.blocked&&row.space>=.219&&row.dim<.002)
        assert.equal(sum(path+row.label+'.jpg'),row.sha)
        assert.equal(row.eyes.length,r.xr?2:1)
        for(const e of row.eyes)assert(e.world.length===16&&e.projection.length===16)
      }
      return r
   })
   const [a,b]=sets
   assert.deepEqual(a.origin,b.origin)
   for(const item of [a,b]){
      const base=item.rows[0].eyes[0].projection
      for(const z of item.rows)assert(z.zoom>=1&&(item.xr?z.zoom===1:Math.abs(z.eyes[0].projection[0]-base[0]*z.zoom)<1e-7))
   }
   const probe=({calls,triangles,sha,...o})=>o
   assert.deepEqual(a.rows.map(probe),b.rows.map(probe))
   assert(a.rows.every((x,i)=>x.sha!==b.rows[i].sha))
   for(const key of ['calls','triangles']){
      const v=b.rows.map((z,i)=>z[key]-a.rows[i][key]).sort((a,b)=>a-b)
      assert.deepEqual(g[key],{min:v[0],median:v[Math.floor(v.length/2)],max:v.at(-1)})
   }
   assert.equal(g.minSpace,Math.min(...b.rows.map(t=>t.space)))
   assert.equal(g.views,b.rows.length);assert.equal(g.samples,b.rows.reduce((s,t)=>s+t.eyes.length,0))
   views+=g.views;samples+=g.samples
 }
 assert.equal(views,132);assert.equal(samples,176)
 assert.deepEqual(light.groups.map(q=>q.name),['Touch','Desktop'])
 for(const g of light.groups){
    const p='Records/Axis/Light/'+g.name+'/',f=p+'report.json',r=json(f)
    assert.equal(g.file,sum(f));assert.equal(r.driver,code('tests/cloudplate352.cjs'))
    assert.deepEqual(r.page,{before:priorLab,after:lab})
    assert(r.rows.length===27&&r.width===g.width&&r.height===g.height)
    assert.equal(new Set(r.rows.map(x=>x.name)).size,27)
    for(const t of r.rows){
       assert(!t.gl&&t.W===g.width&&t.H===g.height&&t.delta.n===t.W*t.H&&t.projection.length===16&&t.world.length===16)
       for(const k of ['before','after'])assert.equal(sum(p+k+'-'+t.name+'.jpg'),t[k])
    }
    for(const k of ['all','room','exterior']){
       const part=r.rows.filter(t=>k==='all'||t.name.startsWith('arch-')===(k==='room'))
       for(const col of ['n','sum','over2','over8','over16'])assert.equal(part.reduce((s,q)=>s+q.delta[col],0),g[k][col])
       assert.equal(Math.max(...part.map(t=>t.delta.peak)),g[k].peak)
    }
    planes+=g.count
 }
 assert.equal(planes,54)
 assert.equal(light.testOnly.report,sum('Records/Trail/Tree/WaterStudy.json'))
 assert.equal(light.testOnly.driver,sum('Records/Trail/Tree/WaterDriver.cjs.txt'))
 const art=trail('Illustrations')
 assert.equal(art.page,page);assert.equal(Object.keys(art.files).length,8)
 for(const [k,h]of Object.entries(art.files))assert.equal(sum(k),h)
 return {views,samples,planes}
}

function show(){
 const paths=manifest()
 const required=['Web.zip','Source.zip','独显启动.cmd','LocalXR.cjs','README.md','先看这里.html','五曜留影.html','叩天门.html','循星实测.html','验收记录.md','来源说明.txt','五曜入剑.mp4','Start.html','从这里开始.txt','入山须知.txt','快速上手.txt']
 for(const p of required)assert(paths.has(p),p)
 assert.equal(sum('叩天门.html'),page)
 const q=trail('Source')
 assert.equal(q.page,page);assert.equal(q.lab,lab)
 assert.equal(q.source,sum('Source.zip'));assert.equal(q.web,sum('Web.zip'))
 assert.equal(q.reference,'5fa29c94ab1847d2bdbef9a722d31cffecf47447fd730af373d14553521e0942')
 assert.equal(q.previousLab,priorLab)
 assert.equal(q.previousPage,previous)
 for(const [name,digest]of Object.entries(q.files))assert.equal(code(name),digest,name)
 const changes=Object.keys(q.files).filter(f=>/^(src|assets)\//.test(f)&&q.files[f]!==q.previousGameFiles[f]).sort()
 assert.deepEqual(changes,q.changed)
 assert.deepEqual(q.changed,['src/atmosphere.js','src/blade.js','src/clearance.js','src/keeper.js','src/maplelight.js','src/mountainpear.js','src/orchardcarving.js','src/pearletter.js','src/pearshade.js','src/ride.js','src/sky.js','src/xr.js'])
 for(const k of Object.keys(q.previousGameFiles))assert(Object.hasOwn(q.files,k),k)
 assert.equal(sum('README.md'),code('README.md'))
 assert.equal(sum('THIRD-PARTY-THREE.txt'),code('THIRD-PARTY-THREE.txt'))
 const models=checkModels(),blade=checkBlade()
 assert.equal(checkLetter(),6)
 assert.equal(checkTimber(),12)
 const preload=checkPreload()
 assert(checkPreflight())
 const trial=checkSuite()
 checkStory()
 const motion=checkBladeMotion(),plates=checkPlates()
 const treeAudit=checkTree()
 assert.deepEqual(require('../dev/real352.cjs')(root),trail('Native'))
 assert.deepEqual(require('../dev/balance352.cjs')(root),trail('Balance'))
 const base='Records/Axis/Circuit/'
 const build=json(base+'rebuild.json')
 assert(build.outcome==='Pass'&&build.sourceRebuild&&build.signaturesDistinguished&&build.lamps===7)
 assert.equal(build.driver,code('tests/circuit351.cjs'))
 for(const [k,v]of [['source',q.source],['web',q.web],['page',page],['lab',lab]])assert.equal(build[k],v)
 const ramble=json(base+'ramble.json')
 assert.equal(ramble.length,38)
 for(const v of ramble)assert.equal(v.sha,sum(base+'Steps/'+v.key+'.jpg'))
 const walk=json(base+'frames.json').at(-1)
 assert.equal(walk.name,'restored')
 assert(walk.sky===7&&walk.gift&&walk.star)
 assert.notDeepEqual(walk.gift,walk.star)
 for(const k of ['starfriend','tea-home','bubbles','seed'])assert(walk.marks.includes(k))
 const local=json(base+'local-build.json')
 assert.equal(local.source,q.source);assert.equal(local.web,q.web)
 assert.equal(local.files,Object.keys(q.files).length)
 assert(local.entryMatchesWeb)
 assert.equal(local.products['production/index.html'].sha,page)
 assert.equal(local.products['work/lab.html'].sha,lab)
 assert.equal(local.dependencyLock,code('package-lock.json'))
 const guide=read('先看这里.html')
 assert(guide.includes(require('../dev/steps35.cjs')(root)))
 cp.execFileSync(process.execPath,[path.join(source,'dev/gatebook352.cjs'),root,'--check'],{cwd:source,windowsHide:true})
 const route=trail('Stagwood')
 assert.equal(route.page,page);assert.equal(route.driver,code('tests/pearwalk352.cjs'))
 assert.equal(route.reader,code('tests/browser.cjs'));assert.equal(route.visits.length,2)
 for(const [i,v]of route.visits.entries()){
    const dir='Records/Axis/Stagwood/'+v.name+'/'
    const q=json(dir+'report.json')
    assert.equal(v.report,sum(dir+'report.json'))
    assert(q.ok&&!q.errors.length&&!q.en&&q.page===page&&q.driver===route.driver)
    assert.equal(q.mobile,!!i);assert.deepEqual(q.initial.slice(0,2),['undefined',null])
    assert.deepEqual(q.rows.map(t=>t.key),'entry threshold lamp basket fruit outside offer feed chew brow stroke flowers trail away journal'.split(' '))
    const events=Object.fromEntries(q.rows.map(r=>[r.key,r]))
    for(const [j,r] of q.rows.entries()){
       assert(!r.fly&&r.dev==='undefined');assert.equal(r.region.includes('鹿鸣涧'),r.key!=='away')
       assert.equal(r.file,r.key+'.jpg');assert.equal(r.sha,sum(dir+r.file))
       if(j)assert(r.count>q.rows[j-1].count&&r.time>q.rows[j-1].time)
    }
    assert(!events.entry.marks.length&&events.fruit.marks.includes('stag-pear')&&events.offer.marks.includes('stag-pear'))
    assert(events.chew.marks.includes('stag-fed')&&!events.chew.marks.includes('stag-pear'))
    for(const t of ['flowers','trail','away','journal'])assert(events[t].marks.includes('stag-fed')&&events[t].marks.includes('stag-touch'))
 }
 const visitXR=route.xr
 assert.equal(visitXR.driver,code('tests/stagxr30.cjs'))
 assert.equal(visitXR.sha,sum(visitXR.file))
 const trailResult=read(visitXR.file)
 assert(trailResult.includes('tray stag-pick')&&trailResult.includes('stag-touch')&&trailResult.includes('stag-fed'))
 assert.equal(visitXR.flowers,+Array.from(trailResult.matchAll(/flowers:\s*(\d+)/g)).at(-1)[1])
 assert(visitXR.flowers>=8&&!visitXR.clips&&Math.abs(visitXR.ipd-.063)<.00002&&visitXR.centre<.0001)
 const visit=json(base+'Visit.json')
 assert(visit.unpacked&&visit.passed&&visit.home===sum('先看这里.html')&&visit.page===page)
 assert.equal(visit.driver,code('dev/gatebook352.cjs'));assert.equal(visit.test,code('tests/folio352.cjs'))
 const full=trail('Guide')
 assert(full.passed&&full.visit&&full.screen.length===6&&full.home===visit.home)
 assert.equal(full.driver,visit.test);assert.equal(full.page,page);assert.equal(sum('Records/Trail/Guide.json'),visit.report)
 assert.equal(full.screen.filter(t=>t.game&&t.game.includes('鳌背集')).length,2)
 for(const screen of full.screen){
    assert.deepEqual(screen.inspect,['五曜留影.html#Willow','五曜留影.html#weft','五曜留影.html#incise','Records/Axis/Stagwood/Stereo/Current/bond.jpg'])
    assert(screen.stag===4&&screen.foot===87&&screen.entryLinks.length===5&&!screen.errors.length&&screen.main[3]===17)
    assert.deepEqual(screen.advance,[2069,2070,2071,2070,2069])
    assert.equal(screen.ccZh,'留在莲台，等星鲲游衡俯首。')
    assert.equal(screen.ccEn,'Stay on the lotus. Let the Kun approach.')
 }
 assert.equal(Object.keys(visit.stills).length,116)
 for(const [f,h]of Object.entries(visit.stills))assert.equal(h,sum(f))
 assert.equal(sum('Records/Trail/Exhibit.json'),visit.exhibit)
 const display=trail('Exhibit')
 assert(display.page===page&&display.ok&&display.mode==='both'&&!display.short&&display.records.length===7)
 assert.equal(display.driver,code('tests/exhibit352.cjs'))
 assert.equal(display.viewers.motion,sum('循星实测.html'));assert.equal(display.viewers.gallery,sum('五曜留影.html'))
 const building=trail('Craft')
 assert.equal(building.page,page);assert.equal(building.lab,lab)
 assert.equal(building.groups.length,2)
 for(const v of building.groups){
    assert(v.peach.trees===36&&!v.peach.conflicts&&v.peach.margin>0&&v.peach.gap>0)
    assert(v.doors.leaves===10&&!v.doors.hits&&v.doors.tested>0&&!v.tile.bad&&!v.tile.seams)
    const q=v.temple,d=json(q.file),tests=[d.striker,d.eye,d.bearing]
    assert.equal(q.sha,sum(q.file))
    assert.equal(q.driver,code('tests/bellfit.cjs'));assert.equal(q.sweep,code('tests/geometry.cjs'))
    assert(q.count===d.count&&q.repeat===d.gaps.length)
    assert.equal(q.contacts,tests.reduce((s,k)=>s+k.collisions,0))
    assert.equal(q.pairs,tests.reduce((s,k)=>s+k.pairs,0))
    assert.equal(q.minimumBound,Math.min(...tests.map(t=>t.bound)))
    assert.equal(q.status,tests.every(t=>!t.collisions&&t.closest>.0004&&t.bound>0&&t.samples<=700)&&d.abrupt<.0001&&d.change<.018&&d.quiet<1e-6?'Pass':'Fail')
 }
 const peal=building.peal,record=json(peal.file)
 assert.equal(peal.sha,sum(peal.file));assert.equal(peal.driver,code('tests/peal351.cjs'))
 assert.equal(record.driver,peal.driver);assert.equal(record.lab,lab)
 assert.deepEqual(peal.summary,record.summary)
 assert.equal(record.records.length,636);assert.deepEqual(record.stamps.map(x=>x.i),[0,95])
 for(const q of record.shots)assert.equal(sum(peal.photos[q.name]),q.sha)
 for(const row of building.detail){
    assert.equal(row.sha,sum(row.file));assert.equal(row.driver,code('tests/actorlod30.cjs'))
    assert.equal(row.poses,json(row.file).results.length)
    assert.equal(row.poses,row.sets*20);assert(row.worstGroup<.00125)
 }
 const edge=trail('Contour'),masks=json(edge.raw)
 assert.equal(edge.page,page);assert.equal(edge.lab,lab)
 assert.equal(edge.archiveDigest,'d6fb51db5121142a77b488d4faba1e25a2b27ab45748f336cb88f04cf463fe5f')
 assert.equal(edge.previousPage,previous)
 assert.equal(edge.driver,code('tests/outline352.cjs'));assert.equal(edge.driver,masks.driver)
 assert.equal(edge.baseline,code('tests/actorlod30.cjs'));assert.equal(edge.baseline,masks.baseline)
 assert.equal(edge.sha,sum(edge.raw));assert.equal(masks.lab,lab)
 assert.deepEqual(edge.matched,building.detail.map(t=>({file:t.file,sha:t.sha,samples:t.poses})))
 assert.equal(masks.rows,edge.matched[1].sha);assert.deepEqual(masks.results,json(edge.matched[1].file).results)
 assert.deepEqual(masks.details.map(d=>d.row),masks.results.filter(t=>t.over/t.area>=.00125))
 assert.equal(masks.details.length,3);assert.equal(edge.results.length,3)
 for(const [i,d] of masks.details.entries()){
    const info=edge.results[i],t=masks.results[d.index]
    assert.deepEqual(t,d.row);assert.equal(info.file,'Records/Trail/Detail/'+d.file)
    assert.equal(info.sha,sum(info.file));assert.equal(info.sha,d.sha)
    for(let k of ['name','k','level','range','area','over'])assert.equal(info[k],t[k])
    const build=spans=>{
       const m=new Set()
       for(let [x,y,n]of spans){
          assert(x>=0&&n>0&&y>=0&&y<masks.H&&x+n<=masks.W)
          for(let u=x;u<x+n;u++){const pt=u+y*masks.W;assert(!m.has(pt));m.add(pt)}
       }
       return m
    }
    const a=build(d.full),b=build(d.low),hist={},outside=[]
    assert.equal(a.size,t.area)
    const diff=(s,z,side)=>{
       let count=0
       for(const p of s)if(!z.has(p)){
          const x=p%masks.W,y=Math.floor(p/masks.W)
          let radius=Infinity
          for(let u of z)radius=Math.min(radius,Math.max(Math.abs(x-u%masks.W),Math.abs(y-Math.floor(u/masks.W))))
          assert(Number.isFinite(radius))
          hist[radius]=(hist[radius]||0)+1
          if(radius>2)outside.push([x,y,radius,side])
          count++
       }
       return count
    }
    assert.equal(diff(a,b,0),d.removed);assert.equal(diff(b,a,1),d.added)
    assert.equal(d.removed+d.added,t.delta);assert.equal(t.delta-hist[1],t.count)
    assert.deepEqual(hist,d.histogram);assert.deepEqual(hist,info.histogram)
    assert.equal(Math.max(...Object.keys(hist).map(Number)),info.max);assert.equal(info.max,d.maximum)
    assert.equal(outside.length,t.over)
    assert.deepEqual(outside.sort((a,b)=>b[1]-a[1]||a[0]-b[0]),d.outer)
 }
 const films=trail('Films')
 assert.equal(films.page,page)
 assert.equal(films.driver,code('tests/scanfilm352.cjs'))
 assert.equal(films.takes.length,5)
 const ids=['五曜入剑.mp4',...['Draw','Return'].flatMap(k=>['Before','After'].map(s=>'Records/Axis/Blade/'+k+'/'+s+'/stereo.mp4'))]
 assert.deepEqual(films.takes.map(t=>t.name),ids)
 for(const [i,f]of films.takes.entries()){
    assert.equal(f.sha,sum(f.name));assert.equal(f.count,i?(i<3?140:218):3446)
    assert.equal(f.fps,i<3?30:31);assert.equal(f.start,0)
    assert.equal(f.end,(f.count-1)*f.step);assert.equal(f.step*f.fps,f.timescale)
    assert.equal(f.series.length,i?2:1)
    for(const [e,frames]of f.series.entries()){
       assert.equal(frames.length,f.count)
       assert(frames.every(x=>x.length===2&&x.every(y=>Number.isFinite(y)&&y>=0&&y<=255)))
       const sorted=frames.slice(1).map((x,j)=>[j+1,x[1]]).sort((a,b)=>a[1]-b[1])
       const stats=f.stats[e]
       assert.equal(stats.count,frames.length)
       assert.equal(stats.identical,sorted.filter(a=>!a[1]).length)
       assert.deepEqual(stats.max,sorted.at(-1))
       assert.equal(stats.p95,sorted[Math.floor(.95*(sorted.length-1))][1])
    }
    if(!i)assert.deepEqual(f.minute,f.series[0].slice(2066,2075).map((p,t)=>[t+2066,...p]))
 }
 const art=trail('Models')
 assert.equal(art.page,page);assert.equal(art.version,'H35')
 for(const [k,h]of Object.entries(art.files))assert.equal(sum(k),h)
 const selection=[...json('Axis/模型记录.json').records,...json('Axis/Pear.json').records,...json('Axis/Willow.json').records].map(q=>q.name.slice(0,-4))
 for(const [i,v]of display.records.entries()){
    assert(!v.errors.length&&v.frames===32&&v.motion.length===2&&v.compared>0)
    assert(v.layout.every(t=>!t.cuts.length&&t.overflow<2))
    assert.equal(new Set(v.pieces.map(a=>a[1])).size,6)
    assert.equal(v.models.length,i?8:40)
    assert.deepEqual(v.baskets.map(q=>q.name),['Willow','Willow-compact'])
    for(const x of v.baskets){
       assert.deepEqual(x.pieces.map(t=>t[0]),[0,1,2,3,4,-1])
       assert.equal(new Set(x.pieces.map(t=>t[1])).size,6)
       assert.notEqual(x.pieces[5][1],x.split)
    }
    if(!i)assert.deepEqual(v.models.slice().sort(),selection.slice().sort())
    assert.equal(v.views.length,i?19:164)
    assert.deepEqual(v.detailFocus.map(t=>t.shot),['weft','slope','steam'])
    for(const t of v.detailFocus){
       assert.deepEqual(t.a,t.b);assert(Math.abs(t.a[2]-2)<.001)
       assert.equal(t.device,v.w<=620?'Touch':'Desktop')
       if(t.shot==='weft')assert(t.a[1]>(v.w<=620?.65:.94))
       if(t.shot==='slope')assert(t.a[0]>.95)
       if(t.shot==='steam')assert(t.a[0]<.256)
    }
    assert.deepEqual(v.crops.map(m=>m.stereo),[false,true])
    for(const m of v.crops){
       assert.equal(m.touch,v.touch)
       assert.deepEqual(m.end.slice(0,3),[0,0,1])
       assert.deepEqual(m.first.slice(0,3),[0,0,1])
       assert(m.mid[2]===2&&m.mid.slice(0,2).every(v=>Math.abs(v-.5)<.002))
       assert(Math.abs(m.moved[0]-.73)<.025&&Math.abs(m.moved[1]-.81)<.025)
       assert.deepEqual(m.moved.slice(0,3),m.split.slice(0,3))
       assert(m.moved[3]===m.first[3]&&Math.abs(m.split[3]-66)<=2)
       assert(Math.abs(m.edge[0]-1)<.001&&Math.abs(m.edge[1])<.001)
    }
    for(const t of v.motion)assert(t.stops.length===10&&t.stopped>=t.index+3)
 }
 const offline=trail('Offline')
 assert(offline.full.references>25&&offline.full.uniqueFiles>15)
 const banks=read('五曜留影.html'),gunzip=require('node:zlib').gunzipSync
 const names=[]
 for(const blob of banks.matchAll(/<script type="application\/octet-stream" id="mesh([a-zA-Z-]+)">([^<]+)<\/script>/g)){
    const name=blob[1]+'.glb'
    assert.equal(sha(gunzip(Buffer.from(blob[2],'base64'))),sum('Axis/'+name))
    names.push(blob[1])
 }
 assert.deepEqual(names.sort(),selection.sort())
 console.log(JSON.stringify({integrity:'OK',edition:'3.0 H35.2',files:paths.size,public:page,articleViews:207,models,plates,blade,motion,treeAudit,preload,regression:trial,simulatedStereo:true,physicalHeadset:'Untested',physicalPhone:'Untested'}))
}
try{show()}catch(e){console.error(e);process.exitCode=1}
