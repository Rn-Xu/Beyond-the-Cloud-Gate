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
   const log=json('Records/field33')
   const data=json('Court/实测明细'),models=json('Court/模型记录'),field=json('Field/Measures')
   const game=digest('叩天门.html'),old=json('Records/summary').build
   assert.equal(game,'edbb6dac990f22f5af2b0b3d4a9609d9eafc78303a52a3f99cd45dbb54cc713c')
   assert.equal(data.lab,'1853f5cbd7a8ea7d197204b8621efa60b7360b81d723c818cad2913ff8d8b7b0')
   assert.equal(old.game,'90d71f0e26a41056508889be7a1387e8928ac12ecace2b77d872a5c0af5b528e')
   assert.equal(game,data.game)
   assert.equal(game,field.gameHash)
   assert.equal(game,log.page)
   assert.equal(data.lab,log.lab)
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
   assert.deepEqual(field.moving.at(-1).slice(1,3),[1442,15])
   assert.equal(field.paired.H33.n,1302)
   console.log('PASS H33',rows.length,'files /',data.photos.length,'court photos /',log.results.length,'regressions /',field.scenes.length,'stereo poses /',game)
}
try{check()}catch(e){console.error(e.message);if(e.stack)console.error(e.stack.split('\n').slice(1,4).join('\n'));process.exitCode=1}
