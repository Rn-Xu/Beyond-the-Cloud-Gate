'use strict'
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const label=process.argv.find(t=>t.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_]+$/.test(label))
const file=process.env.LAB_FILE||'work/lab.html',mobile=process.argv.includes('--mobile'),xr=process.argv.includes('--xr'),lite=process.argv.includes('--lite')
fs.mkdirSync('work/reports',{recursive:true})
const root='work/review/'+label
fs.mkdirSync(root,{recursive:true})
const views={
 gate:[0,7,36,0,6.37,-2],
 hall:[-4,8.3,22,0,7.0,-3],
 center:[0,8.84,10.4,0,8.84,-3],
 front:[0,8.983,5.213,0,8.665,.83],
 close:[.126,8.917,2.544,0,8.629,1],
 diagonal:[-3.02,9.12,2.731,.801,8.532,.896],
 beam:[-2.675,8.63,2.841,-3.13,8.64,.99],
 left:[-10.616,9.423,3.125,-6.431,8.772,.816],
 flank:[-11.821,9.416,-1.83,-8.42,9.24,-3],
 behind:[-1.834,10.264,-16,.5,9.324,-8.5],
 upper:[4.33,10.894,-3.45,3.98,10.892,1.01],
 paper:[2.178,11.184,-.833,2.823,11.337,.657],
 inside:[1.32,10.912,-2.061,-3.823,10.812,-6.262],
 sill:[-4.313,10.522,2.128,-4.44,10.912,.142],
 window:[-7.974,10.634,1.631,-4.681,10.939,.618],
 sign:[.482,6.506,4.031,0,6.476,1.68],
 end:[3.55,6.101,3.449,1.416,6.382,1.48],
 court:[0,3.86,9.46,0,5.236,1.11],
 bells:[-.467,3.466,.51,.12,4.126,-3.71],
 niche:[5.2,4.465,-2.271,8.623,4.012,-7.422],
 roof:[-8.753,12.37,7.293,-1.307,9.091,-1.817],
}
require('./browser.cjs')(async p=>{
 if(xr){
   await p.waitForFunction(()=>document.body.dataset.xr==='ready')
   await p.evaluate(()=>{
     device.position.set(0,1.62,0);device.primaryInputMode='hand'
     device.hands.left.position.set(-.327,.893,-.068);device.hands.right.position.set(.387,.98,-.106)
   })
 }
 await p.locator('#festival').click()
 if(xr){await p.locator('#vrBtn').click();await p.waitForFunction(()=>document.body.classList.contains('vr'))}
 const info=await p.evaluate(xr=>{
    const {T,j,draw,w,blocked}=dev,gl=w.renderer.getContext()
    const e=gl.getExtension('WEBGL_debug_renderer_info')
    const C=Math.cos(.265),S=Math.sin(.265)
    let plan
    function arm(ms,frame){
      if(!plan)return
      const {tr,n,resolve,reject}=plan
      try{
        if(xr&&(!frame||!w.vr.collect(frame,1/60)))return
        const [u,h,v,tx,ty,tz]=tr
        j.t=51.32;w.sky.set(n,0)
        j.pos.set(32+C*u-S*v,33+h,-91+S*u+C*v)
        j.yaw=j.goalYaw=.265+Math.atan2(tx-u,v-tz)
        j.pitch=j.goalPitch=xr?0:Math.atan2(ty-h,Math.hypot(u-tx,v-tz))
        if(xr)w.vr.realign(j.yaw)
        j.arm=j.flight=0
        const stat=draw()
        if(plan.count-->0){if(!xr)requestAnimationFrame(arm);return}
        const bytes=w.renderer.domElement.toDataURL('image/jpeg',.984).split(',')[1]
        const eyes=xr?w.renderer.xr.getCamera().cameras.map(c=>c.matrixWorld.toArray()):[w.eye.matrixWorld.toArray()]
        plan=null
        resolve({bytes,at:j.pos.toArray(),eyes,dark:w.dark.value,t:j.t,near:w.eye.near,error:gl.getError(),hit:!!blocked(w,...j.pos.toArray(),true),tri:stat?.triangles})
      }catch(err){plan=null;reject(err.stack)}
    }
    if(xr)w.renderer.setAnimationLoop(arm)
    window.take=([tr,n])=>new Promise((resolve,reject)=>{plan={tr,n,resolve,reject,count:3};if(!xr)requestAnimationFrame(arm)})
    return {gpu:gl.getParameter(e.UNMASKED_RENDERER_WEBGL),compact:w.compact,w:gl.drawingBufferWidth,h:gl.drawingBufferHeight,blocks:w.blocks.length,floors:w.floors.length}
 },xr)
 const poses={}
 for(let n of [true,false])for(const [k,tr]of Object.entries(views)){
   if(lite&&!['gate','center','front','close','diagonal','beam','left','paper','upper','court','sign'].includes(k))continue
   let v=k+(n?'':'Day')
   const {bytes,...frame}=await p.evaluate(args=>take(args),[tr,n])
   assert(!frame.error&&frame.eyes.length===(xr?2:1)&&frame.dark===+n)
   fs.writeFileSync(root+'/'+v+'.jpg',Buffer.from(bytes,'base64'))
   poses[v]={tr,...frame}
   console.log(v,frame.eyes.length,frame.hit,frame.tri)
 }
 fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify({sha:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),info,poses},null,1))
 if(xr)await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
},{file,mobile,width:xr?2016:mobile?393:1920,height:xr?1104:mobile?852:1080,secure:xr,init:xr?require('./rig.cjs'):''}).catch(e=>{console.error(e);process.exitCode=1})
