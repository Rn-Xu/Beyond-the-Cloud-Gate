'use strict'
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const label=process.argv.find(t=>t.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_]+$/.test(label))
const file=process.env.LAB_FILE||'work/lab.html',mobile=process.argv.includes('--mobile'),xr=process.argv.includes('--xr'),lite=process.argv.includes('--lite')
fs.mkdirSync('work/reports',{recursive:true})
const root='work/review/'+label
fs.mkdirSync(root,{recursive:true})
// Same cameras, XR projection and time on the prior and current code.
// A short settling interval allows the torsion springs of the moving heads
// to follow an observer. The two axial closeups are inspection cameras.
const views={
  gate:[0,1.739,15.375,0,1.739,5], plaza:[-.236,1.739,15.375,.061,2.715,7.622],
  bridge:[.73,2.191,17.03,.16,.841,8.139],half:[-.21,1.783,13.23,-2.76,1.26,10.547],
  joint:[-.14,1.141,13.127,-.274,.107,11.861],
  tile:[-.42,.58,8.115,.08,.121,9.717],step:[.236,1.818,10.08,-.4,.103,8.183],
  low:[-1.442,.389,11.663,-2.674,.173,10.571],
  walk:[.261,1.813,8.42,-.942,1.634,-5.163],
  market:[-.432,1.771,3.917,2.007,1.522,-6.857],
  silk:[-13.077,2.428,2.132,-10.286,2.516,1.213],
  screen:[11.975,2.341,.418,10.286,2.65,.557],
  inside:[-4.751,1.89,-.364,-8.43,1.894,.235],
  pillars:[-.32,.708,9.924,3.07,.549,8.763],
  hearth:[-2.395,1.92,3.968,-6.53,1.693,.732]
}
for(let side of [-1,1]){
  const name=side===-1?'moon':'sun',x=2.676*side,z=10.976
  const local=(a,h,b)=>[x+a*Math.cos(.263)-side*b*Math.sin(.263),h,z+b*Math.cos(.263)+side*a*Math.sin(.263)]
  for(let [key,c,t] of [
    ['Face',[.19*side,1.801,1.93],[0,1.631,.276]],['Tag',[.195*side,.497,1.223],[0,.393,.602]],
    ['Base',[-.66*side,.522,1.676],[0,.413,.462]],['Eave',[-.956*side,1.136,2.283],[0,2.076,.082]],
    ['Feet',[-.135*side,.78,1.27],[-.097*side,.79,.383]],['Ear',[1.027*side,1.886,.119],[.274*side,1.743,.103]],
    ['Eye',[.274*side,1.872,.951],[.11*side,1.821,.416]],['Back',[-.228*side,2.261,-1.164],[0,1.623,-.108]]
  ])views[name+key]=[...local(...c),...local(...t)]
  for(let i=0;i<12;i++){
     const a=i*Math.PI/6
     views[name+'Angle'+i]=[...local(1.646*Math.sin(a),1.548+.428*Math.sin(a*2+.37),1.616*Math.cos(a)),...local(0,1.356,.058)]
  }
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
    let plan
    function arm(ms,frame){
      if(!plan)return
      const {tr,n,resolve,reject}=plan
      try{
        if(xr&&(!frame||!w.vr.collect(frame,1/60)))return
        const [u,h,v,tx,ty,tz]=tr
        j.t=51.32-plan.count*.161;w.sky.set(n,0)
        j.pos.set(-84+u,26+h,97+v)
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
       j.t=50.465
       if(xr){const [u,h,v,tx,ty,tz]=tr,a=.5*Math.atan2(ty-h,Math.hypot(u-tx,v-tz));device.quaternion.set(Math.sin(a),0,0,Math.cos(a))}plan={tr,n,resolve,reject,count:5};if(!xr)requestAnimationFrame(arm)})
    return {gpu:gl.getParameter(e.UNMASKED_RENDERER_WEBGL),compact:w.compact,w:gl.drawingBufferWidth,h:gl.drawingBufferHeight,blocks:w.blocks.length,floors:w.floors.length}
 },xr)
 const poses={}
 for(let n of [true,false])for(const [k,tr]of Object.entries(views)){
   if(lite&&!['gate','plaza','joint','tile','step','walk','market','moonEar','moonFace','moonTag','moonBase','sunFeet','sunBack','silk','screen'].includes(k))continue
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
