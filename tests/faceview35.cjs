'use strict'
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const label=process.argv.find(t=>t.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_]+$/.test(label))
const file=process.env.LAB_FILE||'work/lab.html',mobile=process.argv.includes('--mobile'),xr=process.argv.includes('--xr'),lite=process.argv.includes('--lite')
fs.mkdirSync('work/reports',{recursive:true})
const root='work/review/'+label
fs.mkdirSync(root,{recursive:true})
// Real-world shader and projection. Tether only the animal and the camera
// in open air by the south pier. Diagnostic viewpoints, not standing spots.
const views={
 port:[-4.43,.674,6.166,-.71,.058,3.21],
 nose:[.004,.117,6.219,0,-.084,3.367],
 front:[.004,.817,11.918,0,.078,.747],
 eye:[2.414,.463,3.677,1.497,.287,3.191],
 low:[1.094,-1.716,5.968,0,-.572,3.519],
 whisker:[2.26,-.321,4.367,1.104,-.276,3.709],
 lips:[.017,-.322,4.993,0,-.32,4.386],
 seam:[.721,-.243,4.781,.619,-.291,4.117],
 cheek:[2.438,-.27,4.749,.81,-.17,3.616],
 throat:[-.946,-2.397,3.598,-.303,-.735,3.026],
 arch:[1.071,2.357,5.012,.102,.764,3.309],
 rider:[.007,3.207,.038,0,1.334,3.261],
 below:[-.768,-10.931,3.763,-.112,-.542,.719],
 smile:[-1.633,-.561,5.186,-.592,-.356,3.963],
 bow:[.161,-.458,4.735,0,-.288,4.311],
 aft:[3.173,.951,-14.781,.132,.013,-2.072],
 fin:[3.767,-2.426,2.433,2.575,-.096,.623]
}
for(let n=0;n<16;n++){
   const a=n*Math.PI/8,h=.933+1.266*Math.sin(2*a+.24)
   views['hull'+n]=[8.5*Math.sin(a),h*1.7,8.5*Math.cos(a),0,.051,0,0,.168*n]
   const k=(n/15-.5)*2.722
   views['mouth'+n]=[2.412*Math.sin(k),-.468+.34*Math.sin(2*k),3.672+1.519*Math.cos(k),.735*Math.sin(k),-.261,3.739+.478*Math.cos(k),0,n*.182]
}
for(let n=0;n<8;n++)views['lash'+n]=[2.084,.321,3.213,1.337,.264,3.088,0,4.011+.052*n-51.32]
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
    j.warp(3)
    w.kun.userData.study=true;w.kun.visible=true;w.kun.position.set(89,23.2,0);w.kun.rotation.set(0,0,0);w.kun.scale.setScalar(1)
    let plan
    function arm(ms,frame){
      if(!plan)return
      const {tr,n,resolve,reject}=plan
      try{
        if(xr&&(!frame||!w.vr.collect(frame,1/60)))return
        const [u,h,v,tx,ty,tz]=tr
        j.t=51.32+(tr[7]||0);w.sky.set(n,0)
        j.pos.set(89+u,23.2+h,v)
        j.yaw=j.goalYaw=Math.atan2(tx-u,v-tz)
        j.pitch=j.goalPitch=xr?0:Math.atan2(ty-h,Math.hypot(u-tx,v-tz))
        if(xr)w.vr.realign(j.yaw)
        j.arm=j.flight=0
        const stat=draw()
        if(plan.count-->0){if(!xr)requestAnimationFrame(arm);return}
        const bytes=w.renderer.domElement.toDataURL('image/jpeg',.984).split(',')[1]
        const eyes=xr?w.renderer.xr.getCamera().cameras.map(c=>c.matrixWorld.toArray()):[w.eye.matrixWorld.toArray()]
        plan=null
        resolve({bytes,passage:w.starPassage?.height,at:j.pos.toArray(),eyes,dark:w.dark.value,t:j.t,near:w.eye.near,error:gl.getError(),hit:!!blocked(w,...j.pos.toArray(),true),tri:stat?.triangles})
      }catch(err){plan=null;reject(err.stack)}
    }
    if(xr)w.renderer.setAnimationLoop(arm)
    window.take=([tr,n])=>new Promise((resolve,reject)=>{
       j.t=51.32
       if(xr){const [u,h,v,tx,ty,tz]=tr,a=.5*Math.atan2(ty-h,Math.hypot(u-tx,v-tz));device.quaternion.set(Math.sin(a),0,0,Math.cos(a))}plan={tr,n,resolve,reject,count:3};if(!xr)requestAnimationFrame(arm)})
    return {gpu:gl.getParameter(e.UNMASKED_RENDERER_WEBGL),compact:w.compact,w:gl.drawingBufferWidth,h:gl.drawingBufferHeight,blocks:w.blocks.length,floors:w.floors.length}
 },xr)
 const poses={}
 for(let n of [true,false])for(const [k,tr]of Object.entries(views)){
   if(lite&&!['nose','eye','low','whisker','lips','seam','throat','smile','bow','mouth4','cheek','port','front','mouth14','arch'].includes(k))continue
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
