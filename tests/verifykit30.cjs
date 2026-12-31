// Independent local verification, using only Node built-ins. Does not launch
// Chrome, run the game or send data anywhere. Ignores extra user files.
'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const book=require('../dev/book30.cjs')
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
const stored=k=>JSON.parse(read('Records/'+k+'.json'))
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
   const report=stored('summary'),field=stored('field32')
   const {game,lab,source}=stored('rebuild32')
   assert.equal(game,digest('叩天门.html'));assert.equal(source,digest('Source.zip'))
   assert.deepEqual([field.page,field.lab],[game,lab])
   assert.deepEqual([report.build.game,report.build.lab,report.build.source],[game,lab,source])
   assert.deepEqual(field.results,report.build.items)
   assert.equal(read('实测报告.html'),book(report),'The report does not match its data + templates')
   const index=stored('catalogue')
   assert.deepEqual(index,report.index)
   assert.equal(index.length,53)
   assert.equal(new Set(index.map(i=>i.file)).size,53)
   assert.equal(index.filter(x=>x.animations>0).length,46)
   for(const a of index){
      assert.equal(a.file,'Models/'+a.id+'.glb')
      assert.equal(digest(a.file),a.sha256)
      assert.equal(fs.statSync(local(a.file)).size,a.bytes)
   }
   const pairs=stored('comparisons')
   assert.equal(pairs.length,192)
   for(const pair of pairs){
      for(const col of [pair.old,pair.now])assert.equal(digest(col.file),col.sha256)
   }
   for(const img of stored('entrance-frames'))assert.equal(digest('Gallery/Journey/'+img.name+'.jpg'),img.sha256)
   const set=stored('flower-frames')
   assert.deepEqual(set,report.reels)
   assert.equal(set.length,3)
   for(const track of set){
      assert.equal(track.frames.length,13)
      for(const {pair,key} of track.frames){
         assert.equal(pair.length,2)
         for(const photo of pair){assert(photo.endsWith('/'+key+'.jpg'));local(photo)}
      }
   }
   const wind=stored('wind-frames'),windBuild=stored('build32')
   assert.equal(windBuild.game,game)
   assert.equal(windBuild.lab,lab)
   assert.equal(wind.length,13);assert.deepEqual(wind,report.wind.pairs)
   for(const q of wind){
      assert.deepEqual(q.poses[0],q.poses[1])
      assert(q.file.length===2&&q.sha256[0]!==q.sha256[1])
      q.file.forEach((file,i)=>assert.equal(digest(file),q.sha256[i]))
   }
   const both=stored('duo32')
   assert.deepEqual(both,report.paired)
   assert.deepEqual(both.hashes,{H31:stored('turnH31').sha,H32:lab})
   assert.deepEqual(both,require('./balance30.cjs')('duo32',both.hashes,f=>read('Records/'+f)))
   for(const r of report.cadence){
      const {gaps,n,hz,region,views,elapsed}=stored(r.key)
      assert.deepEqual([n,hz,region,views,elapsed],[r.n,r.hz,r.region,r.views,r.elapsed])
      assert.equal(gaps.length,n)
      assert.equal(+(n*1000/elapsed).toFixed(2),hz)
   }
   const grove=stored('canopyFinal32')
   assert.equal(grove.data.length,24);assert.equal(grove.missing,0)
   for(let [k,n] of Object.entries(grove.total))assert.equal(n,report.wind.grove[k])
   const lookup=stored('grove')
   assert.equal(lookup.records.length,7);assert.equal(lookup.errors.length,0)
   const arc=require('./verifyreturn30.cjs').check(folder)
   assert.equal(arc.lab,lab)
   assert.deepEqual(arc.info,report.wind.arc)
   assert(lookup.records.every(v=>v.arc.near.frame===arc.info.step))
   assert(lookup.records.some(v=>v.arc.slow&&v.arc.tested===arc.info.frames))
   assert.equal(lookup.records.filter(v=>v.arc.download===digest('Grove/Return.glb')).length,2)
   const twoPines=require('./verifygrove30.cjs')(folder)
   assert.equal(twoPines[0].source,windBuild.map.ranges.source)
   assert.equal(twoPines[1].source,windBuild.map.ranges.destination)
   for(const t of report.wind.trails){
      const rec=stored(t.tag+'-path')
      assert.deepEqual(t.trail,rec.trail)
      assert.equal(t.trail.images,t.trail.steps)
      assert(!t.trail.blocked&&!t.trail.hits&&!t.trail.ghost&&!rec.mesh.hits)
      for(const frame of t.stills){
         const pose=rec.frames.find(x=>x.name===frame.key)
         assert.equal(pose.step,frame.step);assert.deepEqual(pose.pos,frame.pos)
         local(frame.file)
      }
   }
   assert.equal(report.wind.retry.length,2)
   for(const t of report.wind.retry){
      const {shots,records,error}=stored(t.tag+'-track')
      const at=name=>shots.find(v=>v.name===name)
      assert(!at('loomfail').done&&at('loomout').done&&at('signalseal').done)
      assert(at('loomout').direction===-1&&at('loomout').start===3&&records.at(-1)[1]===5)
      assert(!shots.some(s=>s.blocked))
      const {out,clips}=stored(t.tag+'-motion')
      const shown=out.filter(s=>s.show),ink=shown.filter(s=>s.ink)
      assert(!clips.length&&ink.length>=42&&t.gap>0&&t.drift<.001&&t.error<1.86)
      assert.deepEqual([t.gap,t.drift,t.count,t.error],
          [Math.min(...shown.map(s=>s.rice)),Math.max(...ink.map(s=>s.drift)),ink.length,Math.max(...error)])
      assert.equal(t.panel.length,4)
      for(const file of t.panel)local(file)
   }
   for(const [k,s] of Object.entries(windBuild.map)){
      const source=path.join(__dirname,'../src',k+'.js')
      assert.equal(crypto.createHash('sha256').update(fs.readFileSync(source)).digest('hex'),s.destination,'Source change '+k)
   }
   const run=stored('star-runs')
   assert.deepEqual(run.current,report.gesture);assert.deepEqual([run.game,run.lab],[game,lab])
   for(const [, ,...views] of run.current)for(const img of views)local(img)
   const main=stored('film-actions'),movie=stored('movies')[0]
   assert.deepEqual(main.events,movie.play.events)
   assert.equal(movie.key,'FiveStarsH32')
   assert.equal(main.records.at(-1).ticks,movie.play.ticks)
   assert.equal(main.records.at(-1).clips,0)
   assert.equal(main.frames,movie.n);assert.equal(main.frames,report.movie.main)
   for(const required of ['松峰近观.html','Grove/Return.json','Grove/Return.glb','Grove/Pine-H31.glb','Grove/Pine-H32.glb','Grove/Pine-H31.json','Grove/Pine-H32.json','五曜入剑.mp4','五曜入剑.zh.vtt','五曜入剑.en.vtt','盏中山河.mp4','万象阁.html','Web.zip','先看这里.html','实景对照.html','来源说明.txt','Records/reader.json','Records/layout.json']){
      assert(seen.has(required.toLowerCase()),required)
   }
   for(const f of known.keys())assert(seen.has(f.toLowerCase()),'Missing from manifest '+f)
   console.log('Files match',rows.length,'GLB',index.length,'pairs',pairs.length,'paired flower samples',set.length*13)
   console.log('Verified build records, independent assets, and the reconstructed offline report.')
}
try{check()}catch(error){console.error('Verification failed.',error.message.slice(0,240));process.exitCode=1}
