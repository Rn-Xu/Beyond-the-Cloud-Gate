'use strict'
// H35. Bind the inspection eye to the dragon's actual animated head transform.
// The activation clock and camera are diagnostic. All draws still go through
// the scene, skin, culling, atmosphere, and (when selected) IWER's two eyes.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const locks=require('./lockfit.cjs')
const label=process.argv.find(x=>x.startsWith('--label='))?.slice(8)
assert(/^[a-z0-9_-]+$/i.test(label))
const file=process.env.LAB_FILE||'work/lab.html'
const hash=x=>crypto.createHash('sha256').update(x).digest('hex')
const xr=process.argv.includes('--xr'),mobile=process.argv.includes('--mobile')
assert(!(xr&&mobile))
const width=xr?2016:mobile?393:1920,height=xr?1104:mobile?852:1080
const dest='work/review/'+label
fs.mkdirSync(dest,{recursive:true})
fs.mkdirSync('work/reports',{recursive:true})
const views=[
 ['front',[0,.59,-13.76,0,.12,-1.64]],
 ['profile',[14.04,1.29,-2.54,0,.535,1.21]],
 ['rear',[7.77,5.02,9.12,.87,.87,1.27]],
 ['ears',[7.676,2.024,-.616,1.986,.711,1.28]],
 ['crest',[-1.62,7.43,6.43,0,2.36,2.33]],
 ['nostril',[.004,.645,-7.814,0,-.22,-3.749]],
 ['mouth',[3.36,-.119,-7.81,.44,-.166,-3.334]],
 ['beard',[5.73,-4.35,-5.303,.18,-1.54,-2.977]],
 ['eye',[4.216,1.028,-3.578,1.482,.541,-1.541]],
 ['horn',[5.364,4.278,-3.22,1.257,2.81,.046]],
 ['waking',[6.25,1.23,-8.02,.98,.623,-1.61]]
]
const sweep=[5.61,1.646,2.154,1.554,.522,1.389]
for(let n=0;n<=60;n+=xr||mobile?5:1)views.push(['neck'+String(n).padStart(2,'0'),sweep,8.71+n/60])
require('./browser.cjs')(async(p,errors)=>{
   const sample=await p.evaluate(locks.measure,true)
   assert.equal(sample.frames,190)
   console.log('Seam samples',JSON.stringify(sample))
   if(xr){
      await p.waitForFunction(()=>document.body.dataset.xr==='ready')
      await p.evaluate(()=>{
        device.position.set(0,1.62,0);device.primaryInputMode='hand'
        device.hands.left.position.set(-.341,.84,-.09)
        device.hands.right.position.set(.341,.84,-.09)
      })
   }
   await p.locator('#festival').click()
   if(xr){
     await p.locator('#vrBtn').click()
     await p.waitForFunction(()=>document.body.classList.contains('vr'))
   }
   const info=await p.evaluate(({xr,mobile})=>{
      const {j,w,draw,T,blocked}=dev,gl=w.renderer.getContext()
      const {head,pose,root}=w.dragonProps
      const ext=gl.getExtension('WEBGL_debug_renderer_info')
      w.sky.set(false,0)
      const A=new T.Vector3(),B=A.clone()
      let q
      const render=(ms,frame)=>{
         if(!q)return
         const {age,resolve,reject,at,target,yaw,pitch}=q
         try{
            if(xr&&(!frame||!w.vr.collect(frame,1/60)))return
            j.dragon=90.15;j.t=j.dragon+age;j.arm=j.flight=0;j.pos.fromArray(at)
            j.yaw=j.goalYaw=yaw;j.pitch=j.goalPitch=xr?0:pitch
            if(xr)w.vr.realign(j.yaw)
            const stat=draw()
            if(q.wait-->0){if(!xr)requestAnimationFrame(render);return}
            const eyes=xr?w.renderer.xr.getCamera().cameras:[w.eye]
            const data=gl.canvas.toDataURL('image/jpeg',.981).split(',')[1]
            q=null
            resolve({at,target,age,t:j.t,visible:root.visible&&head.visible,
               hit:!!blocked(w,...at,true),eyes:eyes.map(c=>c.matrixWorld.toArray()),
               focal:eyes.map(c=>c.projectionMatrix.toArray()),head:head.matrixWorld.toArray(),
               error:gl.getError(),tri:stat?.triangles,data})
         }catch(e){q=null;reject(e.stack)}
      }
      if(xr)w.renderer.setAnimationLoop(render)
      window.captureDragon=([object,dt])=>new Promise((resolve,reject)=>{
         pose(dt)
         head.updateWorldMatrix(true,false)
         A.fromArray(object);B.fromArray(object,3)
         // Pulling the front portrait back under the eaves clipped the sky.
         if(mobile)A.lerp(B,object[0]===0?-.082:-.38)
         A.applyMatrix4(head.matrixWorld);B.applyMatrix4(head.matrixWorld)
         const yaw=Math.atan2(B.x-A.x,A.z-B.z),pitch=Math.atan2(B.y-A.y,Math.hypot(B.x-A.x,B.z-A.z))
         if(xr)device.quaternion.set(Math.sin(pitch*.5),0,0,Math.cos(pitch*.5))
         q={age:dt,resolve,reject,at:A.toArray(),target:B.toArray(),yaw,pitch,wait:xr?2:1}
         if(!xr)requestAnimationFrame(render)
      })
      return {adapter:gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),compact:w.compact,
              width:gl.drawingBufferWidth,height:gl.drawingBufferHeight}
   },{xr,mobile})
   assert.equal(info.compact,mobile)
   const report={lab:hash(fs.readFileSync(file)),xr,mobile,info,sample,views:[]}
   for(const [name,object,dt=9.21]of views){
      const {data,...row}=await p.evaluate(v=>captureDragon(v),[object,dt])
      const img=Buffer.from(data,'base64')
      const pos=img.indexOf(Buffer.from([255,192]))
      assert(pos>1&&img.readUInt16BE(pos+7)===width&&img.readUInt16BE(pos+5)===height)
      assert(!row.error&&row.visible&&row.eyes.length===(xr?2:1)&&row.tri>0,name)
      assert([...row.eyes.flat(),...row.focal.flat(),...row.head].every(Number.isFinite))
      fs.writeFileSync(dest+'/'+name+'.jpg',img)
      report.views.push({name,pose:object,sha:hash(img),...row})
      if(!name.startsWith('neck')||name.endsWith('0'))console.log(name,dt,row.hit,row.tri)
   }
   assert(!errors.length)
   fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify(report,null,1))
   if(xr)await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
   locks.verify(sample)
   console.log('Dragon',report.views.length,'views',report.views.filter(x=>x.hit).length,'inspection camera contacts')
},{file,width,height,mobile,secure:xr,init:xr?require('./rig.cjs'):''}).catch(e=>{console.error(e);process.exitCode=1})
