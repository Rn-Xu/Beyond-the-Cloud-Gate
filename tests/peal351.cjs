'use strict'
// Approach from the atlas landing on foot. The W and F key events are
// DOM events, not direct calls to the bell animation. Only the fixed lab
// clock and the look direction are driven by the observer. The extra
// Peach Spring viewpoints after the recording are inspection cameras.
const fs=require('node:fs'),assert=require('node:assert/strict')
const hash=v=>require('node:crypto').createHash('sha256').update(v).digest('hex')
const page=process.env.LAB_FILE||'work/lab.html'
const label=process.argv.find(v=>v.startsWith('--label='))?.slice(8)
const dest='work/review/'+label
assert(/^[a-zA-Z0-9_-]+$/.test(label||'')&&!fs.existsSync(dest))
fs.mkdirSync(dest,{recursive:true})
const shots=[]
function take(name,raw){
   const jpg=Buffer.from(raw,'base64')
   assert(jpg.length>16384&&jpg[0]===255&&jpg[1]===216)
   fs.writeFileSync(dest+'/'+name+'.jpg',jpg,{flag:'wx'})
   shots.push({name,sha:hash(jpg)})
}
require('./browser.cjs')(async(p,errors)=>{
   const start=await p.evaluate(()=>{
      const {w,j,draw,blocked}=dev
      j.start('play');j.warp(1);draw()
      const camera=()=>w.renderer.domElement.toDataURL('image/jpeg',.953).split(',')[1]
      const gl=w.renderer.getContext(),b=w.bellProps,n=w.nodes[1],dt=1/60
      const trace=(frame)=>{
         const scene=draw()
         const isBlocked=!!blocked(w,...j.pos.toArray(),true)
         return {frame,t:j.t,pos:j.pos.toArray(),eye:w.eye.position.toArray(),arm:j.arm,flight:j.flight,
           range:j.pos.distanceTo(n.pos),aim:j.pitch,focus:document.getElementById('act')?.textContent?.trim(),
           pivot:b.moving.position.toArray(),shell:b.moving.rotation.z,tongue:b.clapper.rotation.z,
           strike:n.when,prev:n.previousStrike??null,turn:b.peal.rotation.z,
           isBlocked,faces:scene.triangles,gl:gl.getError()}
      }
      function step(i){
         j.advance(dt,w.controls.sample())
         return trace(i)
      }
      globalThis.bellView351={trace,step,camera}
      return {pos:j.pos.toArray(),target:n.pos.toArray(),initial:n.when,view:[gl.drawingBufferWidth,gl.drawingBufferHeight],image:camera()}
   })
   take('entry',start.image);delete start.image
   await p.keyboard.down('w')
   const path=await p.evaluate(()=>{
      const {j,w}=dev,{step}=bellView351,n=w.nodes[1],rows=[]
      for(let i=0;i<680;i++){
         const h=n.pos.y-j.pos.y,r=Math.hypot(n.pos.x-j.pos.x,n.pos.z-j.pos.z)
         j.aim(0,Math.atan2(h,r)-j.goalPitch)
         const q=step(i)
         rows.push(q)
         if(q.range<5.14&&q.focus?.includes('叩响天钟'))break
      }
      return rows
   })
   await p.keyboard.up('w')
   const hold=await p.evaluate(()=>{
      const {step,camera}=bellView351,rows=[]
      for(let i=0;i<36;i++)rows.push(step(i))
      return {rows,image:camera()}
   })
   take('before',hold.image)
   console.log('Foyer',path.length,hold.rows.at(-1))
   const records=[],stamps=[]
   for(const [i,last,pics]of [[0,95,[0,26,83]],[95,635,[95,96,101,120,182,635]]]){
      const before=await p.evaluate(i=>bellView351.trace(i),i)
      await p.keyboard.press('f')
      const event=await p.evaluate(({i,last,pics})=>{
         const {trace,step,camera}=bellView351
         const after=trace(i),images=[],rows=[after]
         if(pics.includes(i))images.push([i,camera()])
         for(let t=i+1;t<=last;t++){
            rows.push(step(t))
            if(pics.includes(t))images.push([t,camera()])
         }
         return {after,images,rows}
      },{i,last,pics})
      stamps.push({i,before,after:event.after})
      for(const [frame,data]of event.images)take('at'+frame,data)
      records.push(...event.rows.filter(r=>r.frame<last||last===635))
   }
   const views=await p.evaluate(()=>{
      const {j,w,look,blocked}=dev,{camera}=bellView351
      j.warp(2)
      w.arm=w.flight=0
      const out=[]
      const t=j.t+1
      for(const [name,pose]of [
         ['bridge',[-86,11.72,-42.96,-86,7.3,-53.51]],
         ['roof',[-87.313,8.177,-60.64,-88.51,11.041,-64.58]],
         ['ridge',[-79.841,15.65,-55.85,-86,10.93,-64.06]]
      ]){
         const scene=look(...pose,t)
         out.push({name,pose,time:t,faces:scene.triangles,inside:!!blocked(w,...pose.slice(0,3),false),
           gl:w.renderer.getContext().getError(),image:camera()})
      }
      return out
   })
   for(const x of views){take(x.name,x.image);delete x.image}
   const samples=path.concat(hold.rows,records)
   const parts=['shell','tongue','turn']
   const changes=stamps.map(t=>parts.map(name=>Math.abs(t.before[name]-t.after[name])))
   const delta=k=>Math.max(...records.slice(1).map((x,i)=>Math.abs(x[k]-records[i][k])))
   const offset=k=>Math.max(...records.map(x=>Math.abs(x[k])))
   const anchor=samples[0].pivot
   const summary={events:stamps.length,jumps:changes,steps:records.length,walking:path.length,
      blocked:samples.filter(q=>q.isBlocked).length,armed:samples.filter(q=>q.arm||q.flight).length,
      drift:Math.max(...samples.map(e=>Math.hypot(...e.pivot.map((x,i)=>x-anchor[i])))),
      peaks:[offset('shell'),offset('tongue')],frameMax:[delta('shell'),delta('tongue')],
      end:[records.at(-1).shell,records.at(-1).tongue],span:stamps[1].after.t-stamps[0].after.t,
      errors:samples.filter(e=>e.gl||!e.faces).length}
   const result={driver:hash(fs.readFileSync(__filename)),lab:hash(fs.readFileSync(page)),
      method:'Atlas start. W and F from the keyboard, controlled head pitch and fixed 60 Hz simulation steps. The additional three Peach Spring cameras are fixed geometry review views. No frame rate measurement.',
      start,path,hold:hold.rows,records,stamps,views,shots,summary,errors}
   fs.writeFileSync(dest+'/report.json',JSON.stringify(result),{flag:'wx'})
   console.log(summary,views)
   assert.deepEqual(start.view,[1920,1080])
   assert(!errors.length&&!summary.errors&&!summary.blocked&&!summary.armed&&summary.steps===636)
   assert(stamps.every(t=>t.before.focus.includes('叩响天钟')&&t.after.strike===t.after.t))
   assert(stamps[1].after.prev===stamps[0].after.strike&&Math.abs(summary.span-95/60)<1e-6)
   assert(changes.flat().every(v=>v<1e-6)&&summary.drift<1e-7)
   assert(summary.peaks[0]>.10&&summary.peaks[1]>.24)
   assert(summary.frameMax.every(v=>v<.036)&&summary.end.every(v=>Math.abs(v)<1e-6))
   assert(views.every(x=>!x.gl&&x.faces>0&&!x.inside))
   console.log('PASS two consecutive strokes and the resting position')
},{file:page,width:1920,height:1080}).catch(e=>{console.error(e);process.exitCode=1})
