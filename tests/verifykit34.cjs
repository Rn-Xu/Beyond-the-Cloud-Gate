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
   const log=json('Records/field34')
   const data=json('Court/实测明细'),models=json('Court/模型记录'),field=json('Field/Measures')
   const game=digest('叩天门.html'),old=json('Records/summary').build
   assert.equal(data.game,'edbb6dac990f22f5af2b0b3d4a9609d9eafc78303a52a3f99cd45dbb54cc713c')
   assert.equal(data.lab,'1853f5cbd7a8ea7d197204b8621efa60b7360b81d723c818cad2913ff8d8b7b0')
   assert.equal(old.game,'90d71f0e26a41056508889be7a1387e8928ac12ecace2b77d872a5c0af5b528e')
   assert.equal(game,'5afde8e0f8eff8dec6c5205a7f68035958c6940bd94b01cdd4b8e9bda260588a')
   assert.equal(game,field.gameHash)
   assert.equal(game,log.page)
   assert.equal(log.lab,'8dafe2e524ded0d388fdf2d832a50c96fa70ace4077f08e510aa9113a883c184')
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
   assert.equal(chamber.game,game)
   assert.equal(chamber.H33,data.lab)
   assert.equal(chamber.H34,log.lab)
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
   assert.equal(steps.sha,game);assert(!steps.rehearsal&&steps.complete)
   assert.deepEqual(steps.entry.slice(0,2),['undefined',null])
   assert(steps.states.length===45&&steps.states.at(-1).marks.includes('return-kun'))
   const mainClip=json('Records/Chamber/film-screening')
   assert.equal(mainClip.sha,digest('五曜入剑.mp4'))
   assert(mainClip.frames===3446&&mainClip.main===game&&mainClip.lab===log.lab&&!mainClip.black.length)
   const proof=json('Records/Chamber/可见面核对')
   assert.equal(proof.sha,log.lab)
   assert(Object.values(proof.info).every(k=>k.frames===254&&k.residual<=1))
   const film=json('Chamber/Ride/decode')
   assert.equal(film.sha,digest('Chamber/御剑读卷.mp4'));assert.equal(film.lab,log.lab)
   assert.equal(film.count,1130)
   assert.equal(field.moving.at(-1)[1],1442)
   for(let row of [field.paired,field.study])for(let key of ['H33','H34'])assert.equal(row[key].n,1302)
   for(let key of ['案上乾坤.html','五曜入剑.zh.vtt','五曜入剑.en.vtt','Records/field34.json','来源说明.txt'])assert(seen.has(key.toLowerCase()),key)
   console.log('PASS H34',rows.length,'files /',data.photos.length,'H33 court photos /',pieces.records.length,'new GLBs / 288 pairs /',log.results.length,'regressions /',field.scenes.length,'stereo poses /',game)
}
try{check()}catch(e){console.error(e.message);if(e.stack)console.error(e.stack.split('\n').slice(1,4).join('\n'));process.exitCode=1}
