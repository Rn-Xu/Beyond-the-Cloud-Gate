// Independent local verification, using only Node built-ins. Does not launch
// Chrome, run the game or send data anywhere. Ignores extra user files.
'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict')

const folder=fs.realpathSync(process.env.EDITION_PATH||path.join(__dirname,'../..'))
const scratch=Buffer.alloc(1024*1024),known=new Map()
function local(rel){
   assert(typeof rel==='string'&&rel&&!/[\\:\0]/.test(rel)&&!rel.split('/').some(x=>!x||x==='.'||x==='..'),'Invalid local path')
   const p=path.join(folder,rel),actual=fs.realpathSync(p)
   assert(path.relative(folder,actual).split(path.sep).join('/')===rel,'Wrong file or unexpected link '+rel)
   assert(fs.lstatSync(actual).isFile(),'Not a file '+rel)
   return actual
}
function digest(rel){
   if(known.has(rel))return known.get(rel)
   const h=crypto.createHash('sha256'),fd=fs.openSync(local(rel),'r')
   let n
   try{while((n=fs.readSync(fd,scratch,0,scratch.length,null)))h.update(scratch.subarray(0,n))}
   finally{fs.closeSync(fd)}
   const value=h.digest('hex')
   known.set(rel,value)
   return value
}
const read=f=>fs.readFileSync(local(f),'utf8')

function check(){
   const rows=read('SHA256.txt').trimEnd().split(/\r?\n/)
   const seen=new Set()
   for(const row of rows){
      const m=/^([0-9a-f]{64})  (.+)$/.exec(row)
      assert(m,'Invalid checksum row')
      const key=m[2].toLowerCase()
      assert(!seen.has(key),'Duplicate name '+m[2]);seen.add(key)
      assert.equal(digest(m[2]),m[1],m[2]+' has changed')
   }
   for(const name of ['叩天门.html','快速上手.txt','独显启动.cmd','从这里开始.txt','Start.html','先看这里.html','月下天阙.html','独显实测.html','实测报告.html','实景对照.html','松峰近观.html','万象阁.html','Web.zip','Source.zip','五曜入剑.mp4','盏中山河.mp4','Court/复核资料.zip','Field/Records.zip','Records/H32-G15/独显实测.html','Records/field33.json'])
     assert(seen.has(name.toLowerCase()),name)
   assert.equal([...seen].filter(k=>k.startsWith('models/')&&k.endsWith('.glb')).length,53)
   const json=name=>JSON.parse(read(name+'.json').replace(/^\ufeff/,''))
   const log=json('Records/field35'),prior=json('Records/field34')
   const data=json('Court/实测明细'),models=json('Court/模型记录'),field=json('Field/Measures')
   const game=digest('叩天门.html'),old=json('Records/summary').build
   assert.equal(data.game,'edbb6dac990f22f5af2b0b3d4a9609d9eafc78303a52a3f99cd45dbb54cc713c')
   assert.equal(data.lab,'1853f5cbd7a8ea7d197204b8621efa60b7360b81d723c818cad2913ff8d8b7b0')
   assert.equal(old.game,'90d71f0e26a41056508889be7a1387e8928ac12ecace2b77d872a5c0af5b528e')
   assert.equal(game,'3132c527131b795465f140a63dd8ae114bb3fd188312f3738cd7919136a6c94a')
   assert.equal(game,field.gameHash)
   assert.equal(game,log.page)
   assert.equal(log.lab,'e1d44889c410a3161894b715dddd0b3abaedca76eeb147e6882b691f393984f0')
   assert(log.results.length>=45&&log.results.every(q=>q.state==='Pass'&&q.code===0))
   assert.equal(new Set(data.photos.map(k=>k.dest)).size,300)
   for(const {dest,sha256} of data.photos)assert.equal(digest('Court/'+dest),sha256)
   for(const mode of ['desk','portrait','stereo']){
      const v=data.angles[mode]
      assert.equal(v.n,42);assert.equal(v.after,data.lab);assert.equal(v.before,old.lab)
   }
   assert.equal(models.source,crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,'../src/moonbeam.js'))).digest('hex'))
   assert.deepEqual(models.records.map(t=>t.total),[53960,38400,6768])
   for(const m of models.records){
      assert.equal(digest('Court/'+m.file),m.sha256)
      assert(!m.validation.errors&&!m.validation.warnings&&!m.invalid&&!m.degenerate)
   }
   for(const m of data.measurement)for(const q of Object.values(m.results))assert(q.hits===0&&q.gap>.006)
   assert.deepEqual(data.pane.map(v=>[v.count,v.windows,v.views,v.sign]),[[568,98,71,32],[568,0,71,0]])
   assert(data.seams.every(v=>!v.hole&&!v.bad&&!v.empty&&!v.front))
   assert.equal(data.seams.reduce((n,v)=>n+v.lineCount,0),522)
   assert.deepEqual(data.flight.map(v=>[v.records,v.byBeam,v.labelsAbove,v.clips,v.impact]),[[448,141,139,0,true],[448,141,0,0,true]])
   const r=data.reading,b=r.notes
   assert(r.samples>=1200&&!r.clips&&!r.warning&&r.impact&&r.walk>.93)
   assert(!b.sheathed.arm&&b.stowing.state==='sheathe'&&!b.book.annals&&b.read.annals&&b.draw.air&&b.outside.air)
   assert.equal(field.diffs.length,63)
   for(const k of ['sigA','sigB'])assert.equal(field.stars[k].length,49)
   assert.notDeepEqual(field.stars.sigA,field.stars.sigB)
   for(const [key]of field.scenes)assert(seen.has('field/'+key.toLowerCase()+'.jpg'))
   assert.equal(field.scenes.length,13)
   const chamber=json('Chamber/同机位核对'),pieces=json('Chamber/模型记录'),visits=json('Chamber/操作核对')
   assert.equal(chamber.game,prior.page)
   assert.equal(prior.page,'5afde8e0f8eff8dec6c5205a7f68035958c6940bd94b01cdd4b8e9bda260588a')
   assert.equal(chamber.H33,data.lab)
   assert.equal(chamber.H34,prior.lab)
   assert.equal(prior.lab,'8dafe2e524ded0d388fdf2d832a50c96fa70ace4077f08e510aa9113a883c184')
   assert.deepEqual(pieces.records.map(q=>q.total),[36208,19872,28112,14136,18336,8128])
   for(let item of pieces.records){
      assert(!item.invalid&&!item.degenerate&&!item.validation.warnings&&!item.validation.errors)
      assert.equal(digest('Chamber/'+item.file),item.sha256)
   }
   for(let [key,value] of Object.entries(pieces.sources)){
      assert.equal(value,crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,'../src/'+key+'.js'))).digest('hex'))
   }
   for(let [dev,q] of Object.entries(chamber.views)){
      assert.equal(q.count,96);assert.equal(q.peak,0);assert.equal(q.nights,48)
      for(let rev of [33,34])assert.equal([...seen].filter(k=>k.startsWith('chamber/h'+rev+'/'+dev.toLowerCase()+'/')&&k.endsWith('.jpg')).length,96)
   }
   assert.equal([...seen].filter(k=>k.startsWith('chamber/paper/')&&k.endsWith('.jpg')).length,182)
   for(let k of ['Walk','Touch'])assert(visits[k].steps>=6900&&!visits[k].clips&&visits[k].visits===12)
   const ride=visits.Ride
   assert.equal(ride.frames,1946);assert(ride.checks===598&&ride.checks===ride.visible&&!ride.peak&&!ride.sample.clips)
   const steps=json('Chamber/Trip/story')
   assert.equal(steps.sha,prior.page);assert(!steps.rehearsal&&steps.complete)
   assert.deepEqual(steps.entry.slice(0,2),['undefined',null])
   assert(steps.states.length===45&&steps.states.at(-1).marks.includes('return-kun'))
   const mainClip=json('Records/Axis/film-screening')
   assert.equal(mainClip.sha,digest('五曜入剑.mp4'))
   assert(mainClip.frames===3446&&mainClip.main===game&&mainClip.lab===log.lab&&!mainClip.black.length)
   const compact=mainClip.settling,filmLog=json('Records/Axis/film-tracking')
   const window35=filmLog.records.filter(row=>row.frame>=2052&&row.frame<=2088)
   assert.equal(window35.length,37)
   assert.equal(compact.reference,2070)
   assert.equal(compact.samples.length,36)
   for(const [n,v] of window35.entries()){
     assert.equal(v.frame,2052+n)
     assert.equal(v.ticks,(v.frame+1)*2)
     assert.equal(v.action,'kun-invite')
     assert(!v.fly&&!v.clips)
     assert.deepEqual(v.p,window35[0].p)
     if(!n)continue
     const u=window35[n-1]
     const cos=Math.sin(u.pitch)*Math.sin(v.pitch)+Math.cos(u.pitch)*Math.cos(v.pitch)*Math.cos(u.yaw-v.yaw)
     const turn=Math.acos(Math.min(1,Math.max(-1,cos)))*180/Math.PI
     const [id,t,y]=compact.samples[n-1]
     assert.equal(id,v.frame);assert(Math.abs(turn-t)<1e-5);assert(y>=0)
   }
   assert.equal(Math.max(...compact.samples.map(s=>s[1])),compact.maxTurn)
   assert.equal(Math.max(...compact.samples.map(s=>s[2])),compact.maxLuma)
   assert(compact.maxTurn<1&&compact.maxLuma<10)
   assert.equal(compact.frames.length,3)
   for(const [i,[pathToFrame,sha]] of compact.frames.entries()){
      assert.equal(pathToFrame,'Records/Axis/Landing/'+(2069+i)+'.jpg')
      assert.equal(sha,digest(pathToFrame))
   }
   const proof=json('Records/Chamber/可见面核对')
   assert.equal(proof.sha,prior.lab)
   assert(Object.values(proof.info).every(k=>k.frames===254&&k.residual<=1))
   const film=json('Chamber/Ride/decode')
   assert.equal(film.sha,digest('Chamber/御剑读卷.mp4'));assert.equal(film.lab,prior.lab)
   assert.equal(film.count,1130)
   const pond=json('Records/Axis/Lotus/Lotus'),angles=json('Axis/Lotus/Poses')
   assert.equal(pond.page,log.lab);assert.equal(angles.page,log.lab)
   assert(pond.scenes===60&&pond.checks===240&&pond.tested===24840&&!pond.intersections&&!pond.unresolved)
   assert(pond.joins===944&&pond.closures===484&&pond.petals===52&&pond.coverage===12)
   assert(angles.rows.length===60&&angles.checks===240&&angles.peak<1e-8)
   assert.deepEqual(pond.change.filter(t=>t[0]===0).map(t=>t.slice(-2)),[[286,0],[1649,0],[2538,0]])
   for(const row of angles.rows){
     assert.equal(row.old,digest('Axis/Lotus/Early/'+row.key+'.jpg'))
     assert.equal(row.current,digest('Axis/Lotus/H35/'+row.key+'.jpg'))
   }
   const live=json('Records/Axis/Motion/Index')
   assert.equal(live.game,game);assert.equal(live.lab,log.lab)
   assert.equal(Object.keys(live.sample).length,13)
   assert.equal(Object.keys(live.images).length,36)
   for(const [name,hash] of Object.entries(live.images))assert.equal(digest('Records/Axis/Motion/'+name),hash)
   for(const [name,hash] of Object.entries(live.sample))assert.equal(digest('Records/Axis/Motion/'+name+'.json'),hash)
   assert.equal(field.ride.length,2)
   for(const [i,[a,b]] of field.ride.entries()){
      assert.equal(b.source,live.sample[b.tag])
      assert.equal(a.mobile,!!i);assert.equal(b.mobile,!!i)
      assert.equal(a.page,'e9a27719eb61bd84db4b488f675979b2f71498e7747aae3976d5c8bde230a3fb');assert.equal(b.page,game)
      for(const run of [a,b]){
         assert(run.gpu.includes('3060')&&run.parts.length===10)
         assert.deepEqual(run.parts.map(t=>t.key),['entry','grinding','drawing','formation','toBow','road','outbound','offering','homebound','total'])
         for(const v of run.parts)assert(v.hz>0&&v.p95<=v.max&&v.bars.length===64&&Math.max(...v.bars)===v.max)
      }
   }
   assert.equal(field.duet.length,8)
   for(let mobile of [false,true]){
      const repeats=field.duet.filter(u=>u.mobile===mobile)
      assert.deepEqual(repeats.map(u=>u.version),['early','current','current','early'])
      for(const run of repeats){
          assert(run.idle>0&&run.stages.total[1]>70)
          assert.deepEqual(Object.keys(run.stages),field.ride[+mobile][1].parts.map(t=>t.key))
          for(const v of Object.values(run.stages))assert(v.length===6&&v[0]>4&&v[2]>0&&v[3]<=v[4])
      }
   }
   assert.equal(field.moving.at(-1)[1],1442)
   for(let row of [field.paired,field.study])for(let key of ['H34','H35'])assert.equal(row[key].n,1302)
   for(let key of ['案上乾坤.html','五曜入剑.zh.vtt','五曜入剑.en.vtt','Records/field34.json','来源说明.txt'])assert(seen.has(key.toLowerCase()),key)
   for(const key of ['回星帖.html','Axis/上版原件.zip','Axis/双眼回星.mp4','Records/field35.json','Records/Axis/Routes.json','Records/H34-G15/Field/Records.zip'])assert(seen.has(key.toLowerCase()),key)
   const frame=json('Axis/同机位核对')
   assert.equal(frame.before,prior.lab)
   assert.equal(frame.after,log.lab)
   assert.equal(frame.publicHash,game)
   const measuredBytes=frame.frames.reduce((sum,p)=>sum+fs.statSync(local(p.dest)).size,0)
   assert(measuredBytes>2e9)
   assert.deepEqual(frame.counts,{pairs:1550,identical:0,flags:552,maxDelta:0,bytes:measuredBytes})
   const photos=new Set()
   for(let {dest,sha,bytes} of frame.frames){
      assert.equal(digest(dest),sha)
      assert.equal(fs.statSync(local(dest)).size,bytes)
      photos.add(dest)
   }
   assert.equal(photos.size,3100)
   const gallery=json('Axis/模型记录'),pieces35=new Set()
   assert.equal(gallery.records.length,36)
   for(let row of gallery.records){
      assert.equal(digest('Axis/'+row.name),row.sha256)
      assert(!row.invalid&&!row.degenerate&&!row.validation.errors&&!row.validation.warnings)
      pieces35.add(row.id)
   }
   assert.equal(pieces35.size,18)
   const source=key=>crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,'../'+key))).digest('hex')
   for(let [k,hash] of Object.entries(gallery.sources)){
      assert(/^[a-zA-Z0-9_-]+$/.test(k))
      assert.equal(source('src/'+k+'.js'),hash,k)
   }
   const boards=json('Records/Axis/Sheets/Proof')
   assert.equal(boards.script,source('dev/sheets35.cjs'))
   assert.deepEqual(boards.sheets.map(t=>t.name),['Near.jpg','Forms.jpg'])
   for(const [i,b] of boards.sheets.entries()){
      assert.equal(b.hash,digest('Records/Axis/Sheets/'+b.name))
      assert.equal(b.rows.length,4)
      for(const r of b.rows){
         assert.equal(r.images.length,i+2)
         for(let s of r.images)assert.equal(digest(s.file),s.hash)
      }
   }
   const study=json('Records/Axis/Studio/study'),studioFiles=study.pictures
   assert(study.ok&&!study.draft&&!study.errors.length)
   assert.equal(study.viewer,digest('回星帖.html'))
   assert.equal(study.test,source('tests/shapes35.cjs'))
   assert.equal(study.samples.length,44)
   const desk=new Set(study.samples.filter(s=>!s.mobile).map(s=>s.key))
   assert.deepEqual(desk,new Set(gallery.records.map(x=>x.name.slice(0,-4))))
   for(let record of study.samples){
      const a=record.views
      assert.deepEqual(a.map(v=>v.kind),['original','clay','wire','original'])
      assert.equal(a[0].hash,a[3].hash)
      assert.equal(new Set(a.map(v=>v.hash)).size,3)
      assert.equal(new Set(a.map(v=>v.time)).size,1)
      assert(a.every(v=>!v.err&&!v.cut&&v.asset===record.key&&v.count>65&&v.hi-v.lo>12))
   }
   assert.equal(Object.keys(studioFiles).length,30)
   for(const [n,checksum] of Object.entries(studioFiles))assert.equal(checksum,digest('Records/Axis/Studio/'+n))
   const craft=json('Records/Axis/Craft/report')
   assert.equal(craft.tests.length,28);assert(craft.ok)
   assert.equal(craft.prod,game);assert.equal(craft.lab,log.lab)
   for(const row of craft.tests){
      assert.equal(row.exit,0)
      assert(/^(?:dev|tests)\/[a-z0-9_-]+\.cjs$/.test(row.file))
      assert.equal(row.source,source(row.file))
      assert.equal(row.sha256,digest('Records/Axis/Craft/'+row.log))
   }
   const tours=json('Records/Axis/Routes')
   for(let [device,n,count] of [['Walk',7451,70],['Touch',7136,69],['Market',1343,25]]){
      const r=json('Records/Axis/'+device+'/story')
      assert(r.complete&&!r.rehearsal)
      assert.equal(r.sha,game)
      assert.deepEqual(r.entry.slice(0,2),['undefined',null])
      assert.equal(r.frames,n)
      assert.equal(r.states.length,count)
      for(const item of tours[device].images)assert.equal(digest(item.file),item.sha256)
      if(device==='Market')assert(r.states.at(-1).marks.includes('fishlamp'))
      else{
         assert.equal(r.promise.gift.length,49);assert.equal(r.promise.star.length,49)
         assert.notDeepEqual(r.promise.gift,r.promise.star)
         assert.equal(r.templates[0].shape,r.templates[1].shape)
         for(const id of ['starfriend','annals','year','voyage','return-kun'])assert(r.states.at(-1).marks.includes(id))
      }
   }
   const stereo=json('Records/Axis/Stereo/decode'),take=json('Records/Axis/Stereo/take')
   assert.equal(stereo.lab,log.lab);assert.equal(stereo.sha,digest('Axis/双眼回星.mp4'))
   assert(!stereo.bad.length&&stereo.frames>11000&&take.frames===stereo.frames)
   assert.equal(take.ledger.length,take.frames);assert.equal(Math.floor(take.steps/2),take.frames)
   assert(take.ledger.every((a,i)=>a[0]===2*i+2&&a[1]>32000&&/^[0-9a-f]{64}$/.test(a[2])))
   const {letter,caption,clips,gl,star,dims}=stereo.sample
   assert(!clips&&!gl&&!dims&&!caption.overlap&&letter.both.every(n=>n>24))
   assert(!letter.mismatch&&!letter.misses&&star.marks.includes('return-kun'))
   const letters=require('./letterkit35.cjs')
   const common={json,read,digest,source,game,lab:log.lab,stereo,take}
   letters.checkAngles(common)
   letters.checkEyes(common)
   require('./eyepace35.cjs').checkKit(common)
   const launch=json('Records/Axis/Local/Loop')
   assert.equal(launch.sha,game)
   assert.equal(launch.launcher,source('dev/localxr35.cjs'))
   assert.equal(launch.launcher,digest('LocalXR.cjs'))
   assert(launch.ok&&launch.closed&&launch.emulated)
   assert.equal(launch.address.address,'127.0.0.1')
   assert.deepEqual(launch.initial,[true,'undefined','127.0.0.1',0,null])
   assert.deepEqual(launch.after,['鳌背集',false,[]])
   assert.deepEqual(launch.routes.map(t=>t.status),[200,200,200,204,404,404,405,403,403])
   assert.equal(launch.frames.length,90)
   assert(launch.frames.every(t=>t[1][0]==='left'&&t[2][0]==='right'))
   assert.equal(launch.dual,digest('Records/Axis/Local/eyes.jpg'))
   assert.equal(launch.return,digest('Records/Axis/Local/back.jpg'))
   const angles35=json('Records/Axis/Dragon/Summary')
   assert.equal(angles35.lab,log.lab)
   for(let k of ['dragonlens35.cjs','lockfit.cjs'])assert.equal(angles35.source[k],source('tests/'+k))
   for(let k of ['Desk','Touch','Eyes']){
       const key='Records/Axis/Dragon/'+k+'/'
       const r=json(key+'Angles'),check=angles35.views[k]
       assert.equal(r.lab,log.lab)
       assert.equal(check.log,digest(key+'Angles.json'))
       assert(r.sample.frames===190&&r.sample.samples===check.samples&&r.sample.closed>0)
       assert(r.sample.largestSeam<1e-6&&r.sample.normalError<1e-6&&r.sample.colorError<1e-6)
       assert.equal(r.views.length,k==='Desk'?72:24)
       assert.equal(r.views.length,check.n)
       for(const pic of r.views){
         assert(pic.visible&&!pic.error&&pic.eyes.length===(k==='Eyes'?2:1))
         assert.equal(pic.sha,digest(key+pic.name+'.jpg'))
       }
   }
   const rootDetails='Records/Axis/Details/'
   const pairs=json(rootDetails+'Pairs'),note=pairs.rim[pairs.version]
   assert.equal(pairs.version,'BR')
   assert.equal(pairs.game,game)
   assert.equal(pairs.lab,log.lab)
   assert.equal(pairs.count,128)
   assert.equal(pairs.revisions,digest(rootDetails+'Revisions.zip'))
   assert(seen.has('青龙近观.html'))
   let adj=0
   for(const [k,n] of Object.entries({Desk:72,Touch:24,Eyes:24,Guide:8})){
       const item=pairs.groups[k]
       assert.equal(item.length,n)
       assert.equal(new Set(item.map(u=>u[0])).size,n)
       const old=rootDetails+k+'/',after=k==='Guide'?rootDetails+'Now/':'Records/Axis/Dragon/'+k+'/'
       for(const [id,a,b] of item){
         assert(/^[A-Za-z0-9]+$/.test(id))
         assert.equal(a,digest(old+id+'.jpg'))
         assert.equal(b,digest(after+id+'.jpg'))
         adj++
       }
       const [samples,before,now]=pairs.counts[k]
       assert(samples>0&&before>0&&now===0)
   }
   assert.equal(adj,128)
   assert.deepEqual(pairs.counts.Guide,[900,480,0,6,0])
   assert.equal(pairs.walk.cases,120)
   assert.equal(pairs.walk.before,24)
   assert.equal(pairs.walk.errors+pairs.walk.drops+pairs.walk.clips,0)
   assert.equal(note.continued,192)
   assert(pairs.rim.BP.interior>0&&note.subs>35000)
   for(let ending of ['35','M35']){
      const m=json(rootDetails+'Data/dish'+pairs.version+ending)
      assert.equal(m.page,log.lab)
      assert.equal(m.cases.length,192)
      assert.equal(m.continued,192)
      assert.equal(m.clips+m.interior+m.tight+m.overspeed+m.drops+m.headon,0)
      assert(m.subs>35000&&m.checks>=16000)
   }
   for(let ending of ['35','M35','E35']){
      const m=json(rootDetails+'Data/focus'+pairs.version+ending)
      assert.equal(m.lab,log.lab)
      assert(m.complete&&m.mark&&!m.misses.length&&m.pads.length===6)
      assert(!m.grid.mismatch&&m.grid.checks===900)
      const dest=ending==='35'?'Wide':ending==='M35'?'Now':'English'
      for(const [id,d] of Object.entries(m.scene))assert.equal(d.hash,digest(rootDetails+dest+'/'+id+'.jpg'))
   }
   const rebuilt=json(rootDetails+'Rebuilt')
   assert.equal(rebuilt.source,digest('Source.zip'))
   assert.equal(rebuilt.inventory,pairs.revisions)
   assert.equal(rebuilt.lab,log.lab)
   assert.equal(rebuilt.game,game)
   assert.deepEqual(Object.keys(rebuilt.tests),['BK','BL','BM','BN','BO','BP','BQ'])
   for(const [code,v] of Object.entries(rebuilt.tests)){
      assert.equal(v.lab,pairs.before[code])
      assert(v.files>0&&v.game!==game)
   }
   const bank='Records/Axis/Models/'
   const catalogue=json(bank+'Contents')
   assert.equal(catalogue.page,game)
   assert.equal(catalogue.catalog,digest('万象阁.html'))
   assert.equal(catalogue.total,53)
   assert.equal(catalogue.errors,0)
   assert.equal(catalogue.wire,6)
   const paper=bank+'collection'+pairs.version+'35'
   const exhibits=json(paper),screens=json(bank+'stages')
   assert.equal(catalogue.manifest,digest(paper+'.json'))
   assert.equal(catalogue.report,digest(bank+'stages.json'))
   assert.equal(exhibits.length,catalogue.total)
   assert.equal(screens.length,catalogue.total)
   assert.equal(exhibits.filter(t=>t.animations>0).length,catalogue.animated)
   for(let [i,row] of exhibits.entries()){
      assert.equal(row.numErrors,0)
      assert.equal(row.sha256,digest('Models/'+row.id+'.glb'))
      const sc=screens[i]
      assert.equal(sc.name,row.id)
      assert.equal(!!row.animations,sc.animate)
      if(!catalogue.selected.includes(row.id))continue
      assert.equal(sc.photo,digest(bank+'Wire/'+row.id+'.jpg'))
      assert.equal(sc.grid,digest(bank+'Wire/'+row.id+'-mesh.jpg'))
      assert.notEqual(sc.photo,sc.grid)
   }
   for(let mode of ['Desk','Touch']){
      const summary=catalogue.views[mode]
      assert.equal(summary.checked,53)
      assert.equal(Object.keys(summary.images).length,21)
      for(const [name,sha] of Object.entries(summary.images))assert.equal(sha,digest(bank+mode+'/'+name))
   }
   const travelRoot='Records/Axis/Clearance/'
   const passages=json(travelRoot+'Summary')
   assert(passages.page===game&&passages.lab===log.lab)
   assert.equal(Object.keys(passages.outputs).length,19)
   for(const [k,entry] of Object.entries(passages.outputs)){
      assert.equal(digest(travelRoot+k),entry.sha)
      assert.equal(source(entry.test),entry.source)
      const group=json('Records/Axis/Tests/'+entry.suite)
      assert(group.results.some(x=>x.id===entry.id&&x.state==='Pass'&&x.log===k))
   }
   assert.equal(Object.keys(passages.images).length,3)
   for(const [image,h]of Object.entries(passages.images))assert.equal(digest(travelRoot+image),h)
   assert.deepEqual(passages.flight.contacts,{})
   assert.equal(passages.flight.totals.land,120)
   assert.equal(passages.scabbard.checked,4731)
   for(const k of ['Desktop','Compact']){
      const s=passages.measurements[k]
      assert(s.doors===10&&!s.intersections&&s.trees===36&&!s.conflicts)
      assert(s.stairs.passes===192&&!s.stairs.clips&&!s.stairs.dive)
      assert(s.house.legs===7&&s.house.frames>1400&&!s.house.clips)
      assert(s.swim.legs===12&&!s.swim.clips&&!s.swim.sword)
   }
   const shaftPath='Records/Axis/Shaft/'
   const vault=json(shaftPath+'Summary')
   assert.equal(vault.source,source('tests/wellsight35.cjs'))
   assert.equal(vault.lab,log.lab)
   assert.deepEqual(Object.keys(vault.views).sort(),['Compact','Desktop','IWER'])
   for(const [mode,s] of Object.entries(vault.views)){
      const base=shaftPath+s.name+'/'
      assert.equal(digest(base+s.name+'.json'),s.fileHash)
      const q=json(base+s.name)
      assert(q.ok&&q.test===vault.source&&q.page===log.lab)
      assert(q.views.length===246&&s.cameras===246)
      const depth=v=>v.query.some(([a,b])=>b)
      assert(q.views.every(v=>v.signal&&v.eyeCount===(mode==='IWER'?2:1)&&v.calls===v.query.length))
      assert(q.views.every(v=>v.query.every(([a,b])=>typeof a==='boolean'&&typeof b==='boolean'&&(a||!b))))
      assert(!q.views.slice(0,2).some(depth)&&depth(q.views[2]))
      for(const v of q.views)assert.deepEqual(v.query,v.repeat)
      assert.equal(s.shaderQueries,4*q.views.reduce((n,v)=>n+v.calls,0))
      for(const d of [8,19,35,48]){
         const ring=q.views.filter(v=>v.ring?.[0]===d)
         assert.equal(ring.length,60)
         assert.deepEqual(s.rings[d],[ring.filter(v=>v.calls>0).length,ring.filter(depth).length])
      }
      assert.deepEqual(s.pictures,q.pictures)
      for(const [k,h] of Object.entries(q.pictures))assert.equal(digest(base+k+'.jpg'),h)
   }
   for(const [id,h] of Object.entries(vault.failed)){
      const base=shaftPath+id+'/'
      assert.equal(digest(base+id+'.json'),h)
      const q=json(base+id)
      assert(!q.ok&&q.page===log.lab&&q.test===digest(base+'wellsight35.cjs'))
   }
   const suite=json('Records/Axis/Verification')
   assert.equal(suite.game,game);assert.equal(suite.lab,log.lab)
   assert.equal(suite.hero,mainClip.sha);assert.equal(suite.stereo,stereo.sha)
   assert(suite.independentBuild&&suite.physicalPhone==='Untested'&&suite.physicalVR==='Untested')
   const all=[]
   for(const [id,n] of Object.entries(suite.groups)){
     assert(/^[a-z0-9-]+$/.test(id))
     const row=json('Records/Axis/Tests/'+id)
     assert(row.page===game&&row.lab===log.lab&&row.results.length===n)
     for(const item of row.results){assert(item.state==='Pass'&&item.code===0);all.push(item.id)}
   }
   const resumes=json('Records/Axis/Attempts/Results')
   assert(resumes.page===game&&resumes.lab===log.lab)
   let firstPass=0,repeatCount=0
   const corrections=[]
   for(const id of Object.keys(suite.groups)){
      const current=json('Records/Axis/Tests/'+id)
      const trail=current.repeatEvidence
      if(!trail){firstPass+=current.results.length;continue}
      const dir='Records/Axis/Attempts/'+id+'/'
      const earlier=json(dir+'first')
      assert.equal(trail.first,digest(dir+'first.json'))
      assert(earlier.page===game&&earlier.lab===log.lab)
      assert.deepEqual(current.results.map(x=>x.id),earlier.results.map(x=>x.id))
      const later=trail.tries.map(t=>{
         const path=dir+'attempt-'+t.name
         assert.equal(digest(path+'.json'),t.digest)
         const x=json(path)
         assert(x.page===game&&x.lab===log.lab&&x.recheck.initial===trail.first&&x.recheck.suite===id)
         assert.deepEqual(x.results.map(q=>q.id),earlier.results.filter(r=>r.state==='Fail').map(r=>r.id))
         return x
      })
      assert(later.length)
      for(const q of later.at(-1).recheck.cases)
         assert.equal(q.driver,source('tests/'+q.id.split(' ')[0]+'.cjs'))
      for(const [i,v] of earlier.results.entries()){
         const now=current.results[i]
         if(v.state==='Pass'){firstPass++;assert.deepEqual(now,v);continue}
         assert.equal(v.state,'Fail')
         const efforts=later.map(s=>s.results.find(t=>t.id===v.id))
         const entry=trail.latest[v.id]
         assert.deepEqual(entry.states,['Fail',...efforts.map(a=>a.state)])
         assert.equal(entry.logs.length,efforts.length+1)
         assert.equal(entry.firstMs,v.elapsed)
         assert.equal(entry.lastMs,now.elapsed)
         assert.deepEqual(now,efforts.at(-1))
         repeatCount+=efforts.length;corrections.push(entry)
      }
   }
   assert.equal(firstPass,resumes.firstPassed)
   assert.equal(firstPass,suite.initialPasses)
   assert.equal(repeatCount,resumes.repeats)
   assert.equal(repeatCount,suite.repeatRuns)
   assert.deepEqual(corrections.sort((x,y)=>(x.suite+x.id).localeCompare(y.suite+y.id)),[...resumes.records].sort((x,y)=>(x.suite+x.id).localeCompare(y.suite+y.id)))
   assert.equal(all.length,suite.runs)
   assert.equal(new Set(all).size,suite.checks)
   assert(read('验收记录.md').includes(game))
   const publicTrip=json('Records/Axis/Circuit/rebuild')
   assert.equal(publicTrip.page,game);assert.equal(publicTrip.lab,log.lab)
   assert.equal(publicTrip.source,digest('Source.zip'))
   assert.equal(publicTrip.web,digest('Web.zip'))
   assert.equal(publicTrip.outcome,'Pass')
   const isolated=json('Records/Axis/Circuit/local-build')
   assert.equal(isolated.source,publicTrip.source);assert.equal(isolated.web,publicTrip.web)
   assert.equal(isolated.driver,source('tests/localbuild35.cjs'))
   assert.equal(isolated.builder,source('dev/build.cjs'))
   assert.equal(isolated.dependencyLock,source('package-lock.json'))
   assert(isolated.noGlobalSearch&&isolated.entryMatchesWeb)
   assert.equal(isolated.products['production/index.html'].sha,game)
   assert.equal(isolated.products['work/lab.html'].sha,log.lab)
   const locked=JSON.parse(fs.readFileSync(path.join(__dirname,'../package-lock.json'),'utf8'))
   assert.deepEqual(Object.keys(isolated.packages),['esbuild','three','@esbuild/win32-x64'])
   for(let [id,p] of Object.entries(isolated.packages))assert.equal(p.version,locked.packages['node_modules/'+id].version)
   assert(read('先看这里.html').includes(require('../dev/steps35.cjs')(folder)))
   const visit=json('Records/Axis/Circuit/Visit')
   assert.equal(visit.page,game);assert.equal(visit.film,mainClip.sha)
   assert.equal(visit.driver,source('dev/visit35.cjs'))
   assert.equal(visit.test,source('tests/folio35.cjs'))
   assert(visit.unpacked&&visit.archiveBytes>300000000&&visit.files>60&&/^[0-9a-f]{64}$/.test(visit.digest))
   const lite=require('../dev/visit35.cjs').pageForTrip(read('先看这里.html'))
   assert.equal(visit.result.home,crypto.createHash('sha256').update(lite).digest('hex'))
   assert(visit.result.passed&&visit.result.visit&&visit.result.screen.length===6)
   assert(visit.result.screen.every(v=>v.foot===82&&v.errors.length===0&&v.main[3]===17&&v.units.every(u=>u.overflow<3)))
   assert.deepEqual(visit.result.screen.filter(v=>v.game?.includes('鳌背集')).map(v=>v.name),['1920x1080','393x852'])
   const earlier=json('Field/BA-rebuild')
   assert.equal(earlier.source,digest('Source.zip'))
   assert.equal(earlier.archive,digest('Field/调优前原件.zip'))
   assert.equal(earlier.current,game);assert.equal(earlier.page,field.ride[0][0].page)
   assert.equal(Object.keys(earlier.files).length,26)
   for(const [name,[a,b]] of Object.entries(earlier.files)){
      assert(['package.json','assets/azure.skin','assets/azureLite.skin'].includes(name)||/^src\/[a-zA-Z0-9_.-]+$/.test(name))
      assert(a!==b);assert.equal(source(name),b)
   }
   const recovery=json('Records/Axis/H34-rebuild')
   assert.equal(recovery.source,digest('Source.zip'));assert.equal(recovery.legacy,digest('Axis/上版原件.zip'))
   assert.equal(recovery.lab,prior.lab);assert.equal(recovery.public,prior.page)
   console.log('PASS H35',rows.length,'files',photos.size,'comparison frames',gallery.records.length,'GLBs in Axis',stereo.frames,'simulated stereo frames',game)
}
try{check()}catch(e){console.error(e.message);if(e.stack)console.error(e.stack.split('\n').slice(1,4).join('\n'));process.exitCode=1}
