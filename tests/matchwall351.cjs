'use strict'
// Same wall as edgeblade30. A desktop replay establishes the actual camera
// track. For XR use its settled ground point once, then use only the
// standard takeoff, collision and movement simulation. No in-flight posing.
const fs=require('node:fs'),assert=require('node:assert/strict'),browser=require('./browser.cjs')
const hash=v=>require('node:crypto').createHash('sha256').update(v).digest('hex')
const get=k=>process.argv.find(s=>s.startsWith('--'+k+'='))?.slice(k.length+3)
const dir=tag=>{assert(/^[a-zA-Z0-9_-]+$/.test(tag||''));return 'work/review/'+tag}
const ref=dir(get('trace'))+'/trace.json',out=dir(get('label'))
const raw=fs.readFileSync(ref),saved=JSON.parse(raw)
const file=process.env.LAB_FILE||'work/lab.html'
const rows=saved.frames
const best=saved.detail.min.i
assert.equal(rows.length,140);assert.equal(rows[best].limit,saved.detail.min.limit)
assert(saved.detail.min.limit<.06&&rows[0].flight===0)
const anchor=rows[20].pos
assert(rows.slice(5,54).every(t=>Math.hypot(t.pos[0]-anchor[0],t.pos[2]-anchor[2])<1e-6))
assert(!fs.existsSync(out))
fs.mkdirSync(out,{recursive:true})
const data={lab:hash(fs.readFileSync(file)),trace:hash(raw),driver:hash(fs.readFileSync(__filename)),
   rig:hash(fs.readFileSync('tests/rig.cjs')),volume:hash(fs.readFileSync('tests/bladevolume351.cjs')),
   anchor,best,method:'Replay the desktop flight to its shortest reach. Start VR at the settled launch location from frame 20. Replay the desktop head angles by IWER while the XR takeoff runs natively. Stationary launch only. These are not matched walking speeds or identical flight heights.'}
function savePhoto(raw,key){
 const bytes=Buffer.from(raw,'base64')
 assert(bytes.length>24000&&bytes[0]===255&&bytes[1]===216)
 fs.writeFileSync(out+'/'+key+'.jpg',bytes,{flag:'wx'})
 return {key,sha:hash(bytes)}
}
async function run(){
 await browser(async p=>{
   const result=await p.evaluate(best=>{
      const {w,j,draw}=dev
      j.start('play');j.warp(2)
      j.yaw=j.goalYaw+=20*Math.PI/12;j.vr=false
      for(let i=0;i<81;i++){
         j.advance(.05,{f:1,right:i>51?.37:0,boost:true});draw()
      }
      j.takeoff()
      const steps=[]
      for(let i=0;i<=best;i++){
         j.advance(1/30,{f:i>79?1:0,up:0,turn:i<106?.38:0,tilt:i<67?Math.sin(20)*.188:0,boost:true})
         const q=draw()
         steps.push({pos:j.pos.toArray(),heading:j.yaw,pitch:j.pitch,limit:w.blade.carrier.scale.x,faces:q.triangles})
      }
      return {steps,gl:w.renderer.getContext().getError(),image:w.renderer.domElement.toDataURL('image/jpeg',.955).split(',')[1]}
   },best)
   result.photo=savePhoto(result.image,'desk')
   delete result.image
   for(const [i,f] of result.steps.entries()){
      const r=rows[i]
      assert.deepEqual(f.pos,r.pos)
      for(const k of ['pitch','heading','limit'])assert.equal(f[k],r[k])
   }
   assert(!result.gl)
   data.desktop=result
   console.log('Desktop position, orientation and sword scale matched to',best)
 },{file,width:1600,height:900})
 await browser(async p=>{
   await p.waitForFunction(()=>document.body.dataset.xr==='ready')
   await p.evaluate(require('./bladevolume351.cjs'))
   await p.evaluate(()=>{
      device.position.set(0,1.62,0)
      device.primaryInputMode='hand'
      device.hands.left.position.set(-.226,1.313,-.357)
      device.hands.right.position.set(.226,1.353,-.458)
   })
   await p.locator('#vrBtn').click()
   await p.waitForFunction(()=>document.body.classList.contains('vr'))
   const result=await p.evaluate(({anchor,angles,best})=>new Promise((resolve,reject)=>{
      const {w,j,draw,T,blocked,platform}=dev
      const measure=globalThis.measureBlade351(T)
      const {o,carrier,sheath}=w.blade
      const gl=w.renderer.getContext(),rot=new T.Quaternion(),v=new T.Vector3()
      const rows=[],photos={}
      const timer=setTimeout(()=>reject(Error('Timeout on wall takeoff')),120000)
      let i=-8,ready=false,minimum=Infinity,at=-1
      const aim=idx=>{
         const [yaw,pitch]=angles[idx]
         rot.setFromEuler(new T.Euler(pitch,-yaw,0,'YXZ'))
         device.quaternion.set(rot.x,rot.y,rot.z,rot.w)
      }
      const shot=()=>w.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]
      w.renderer.setAnimationLoop((ms,frame)=>{
         try{
            if(!frame||i>=angles.length)return
            if(!w.vr.collect(frame,1/30)||!j.vr)return
            if(!ready){
               if(!w.cursors.left.hand.root.visible)return
               j.warp(2)
               j.pos.fromArray(anchor)
               j.floor=platform(w,anchor[0],anchor[2],anchor[1]+.13)
               j.yaw=j.goalYaw=0
               w.vr.realign(0)
               ready=true;draw();aim(0)
               return
            }
            if(i<0){
               j.advance(1/30,{})
               draw();i++
               return
            }
            if(i===0)j.takeoff()
            j.advance(1/30,{f:i>79?1:0,up:0,boost:true})
            const s=draw()
            const eyes=w.renderer.xr.getCamera().cameras.map(c=>({
               pose:v.setFromMatrixPosition(c.matrixWorld).toArray(),
               surface:measure(c,carrier,o,sheath)
            }))
            if(eyes.length!==2)throw Error('No stereo frame')
            const [yaw,pitch]=angles[i]
            const diff=Math.atan2(Math.sin(j.yaw-yaw),Math.cos(j.yaw-yaw))
            const row={i,pos:j.pos.toArray(),yaw:j.yaw,pitch:j.pitch,error:Math.max(Math.abs(diff),Math.abs(j.pitch-pitch)),
              blocked:!!blocked(w,...j.pos.toArray(),true),flight:j.flight,visible:carrier.visible,limit:carrier.scale.x,
              faces:s.triangles,mask:w.vr.state.dim,eyes,gl:gl.getError(),
              ipd:v.fromArray(eyes[0].pose).distanceTo(new T.Vector3(...eyes[1].pose))}
            rows.push(row)
            if(row.visible&&row.limit<minimum){minimum=row.limit;at=i;photos.tight=shot()}
            if(i===best)photos.same=shot()
            i++
            if(i===angles.length){
               clearTimeout(timer)
               resolve({rows,photos,minimum,at,logs:window.xrLog,view:[gl.drawingBufferWidth,gl.drawingBufferHeight]})
            }else aim(i)
         }catch(e){clearTimeout(timer);i=angles.length;reject(e)}
      })
   }),{anchor,best,angles:rows.map(t=>[t.heading,t.pitch])})
   await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
   for(const key of ['tight','same'])result.photos[key]=savePhoto(result.photos[key],key)
   data.xr=result
 },{file,width:2016,height:1104,secure:true,init:require('./rig.cjs')})
 const q=data.xr,fr=q.rows
 const surfaces=fr.flatMap(r=>r.eyes.map(c=>c.surface))
 const summary=data.summary={count:fr.length,reach:q.minimum,at:q.at,short:fr.filter(f=>f.visible&&f.limit<.1).length,
   blocked:fr.filter(t=>t.blocked).length,angleMax:Math.max(...fr.map(q=>q.error)),
   anchorMax:Math.max(...fr.slice(0,80).map(f=>Math.hypot(f.pos[0]-anchor[0],f.pos[2]-anchor[2]))),
   triangles:surfaces.reduce((a,t)=>a+t.triangles,0),lost:surfaces.reduce((a,t)=>a+t.lost,0),
   cross:surfaces.reduce((a,t)=>a+t.cross,0),hits:fr.filter(v=>v.eyes.some(t=>t.surface.first)).map(t=>t.i)}
 fs.writeFileSync(out+'/report.json',JSON.stringify(data),{flag:'wx'})
 console.log('XR at the wall',summary)
 assert(summary.count===140&&!q.logs.length&&q.at>=0&&summary.triangles>0)
 assert(fr.every(t=>t.eyes.length===2&&!t.gl&&Math.abs(t.ipd-.063)<.0001&&t.faces>0))
 assert(summary.anchorMax<.01&&summary.angleMax<.001)
 assert(!summary.blocked&&!summary.lost&&!summary.cross)
}
run().catch(e=>{console.error(e);process.exitCode=1})
