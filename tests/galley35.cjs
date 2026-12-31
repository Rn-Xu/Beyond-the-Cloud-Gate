'use strict'
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const label=process.argv.find(t=>t.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_]+$/.test(label))
const file=process.env.LAB_FILE||'work/lab.html',mobile=process.argv.includes('--mobile'),xr=process.argv.includes('--xr'),lite=process.argv.includes('--lite')
fs.mkdirSync('work/reports',{recursive:true})
const root='work/review/'+label
fs.mkdirSync(root,{recursive:true})
// Same cameras, XR projection and time on the prior and current code.
// Gate, visitor stance, shelf study, raised lid, glaze and strike.
// Coordinates are local to the actual 桂月坊 table, Y up. The narrow
// inspection lenses are freely positioned, not recorded walking routes.
const views={
  outside:[-1.19,1.622,5.048,-.173,1.517,.874],street:[1.16,1.639,3.915,-.592,1.586,.87],
  counter:[-.574,1.573,2.554,-.433,1.382,1.061],child:[.676,1.137,2.4,.264,1.056,1.052],
  behind:[-2.431,1.638,.991,-.597,1.32,.859],fromStove:[2.163,1.576,-.162,.338,1.169,1.163],
  hairpin:[-.677,1.804,.819,-.967,1.762,.087],smile:[-.568,1.589,.883,-1.048,1.608,-.011],
  board:[.001,1.854,-.962,.017,1.871,-2.479],
  stack:[-1.978,1.432,-1.441,-1.989,1.184,-2.374],
  drawer:[2.674,.633,-1.077,2.592,.663,-2.408],
  lattice:[.746,2.319,-1.614,.493,2.126,-2.168],
  hook:[-.293,2.821,-1.696,-.457,2.579,-2.314],
  leftJars:[-2.027,1.815,-1.17,-2.317,1.763,-2.383],
  rightJars:[2.756,1.91,-1.076,2.588,1.751,-2.363],
  knot:[-2.313,1.976,-1.899,-2.381,1.924,-2.354],
  tag:[-2.156,1.71,-1.971,-2.45,1.769,-2.294],
  lid:[2.746,2.121,-1.97,2.883,1.935,-2.441],
  chilis:[-3.421,2.625,-1.111,-3.15,2.442,-1.951],
  beans:[-1.275,1.395,2.078,-1.519,1.063,1.353],
  rice:[-.11,1.631,1.976,-.496,1.101,1.159],
  malt:[.523,1.361,1.853,.36,1.076,1.13],
  neck:[.404,1.669,1.379,.362,1.249,1.133],
  lip:[.341,1.377,1.481,.364,1.248,1.133],
  foot:[.482,.877,1.517,.362,.91,1.133],
  scent:[.36,1.788,1.213,.362,1.251,1.133],
  glaze:[.305,1.129,1.551,.377,1.091,1.204],
  fall:[.511,1.675,1.445,.362,1.218,1.133,.399],
  touch:[.511,1.675,1.445,.362,1.218,1.133,.482],
  surge:[.511,1.675,1.445,.362,1.218,1.133,.581],
  return:[.511,1.675,1.445,.362,1.218,1.133,.884],
  impact:[.516,1.74,1.918,-.443,1.229,1.185,.438],
  scatter:[.516,1.74,1.918,-.443,1.229,1.185,.627],
  bloom:[.46,1.471,2.186,.391,1.369,1.185,1.551,3],
  brew:[1.493,1.694,2.177,1.189,1.207,1.345,3.499,3]
}
for(let i=0;i<12;i++){
  const a=i*Math.PI/6
  const [r,h]=[[.685,1.31],[.586,1.47],[.321,1.71],[.343,1.626],[.627,1.362],[.651,1.218],[.601,1.187],[.369,1.425],[.382,1.522],[.35,1.619],[.411,1.679],[.639,1.289]][i]
  views['potAngle'+i]=[.362+r*Math.sin(a),h,1.133+r*Math.cos(a),.362,h>1.61?1.187:1.092,1.133]
}
for(let k of Object.keys(views)){
  const [x,y,z,q,b,c,...p]=views[k]
  views[k]=[-7.406+z,.231+y,.318-x,-7.406+c,.231+b,.318-q,...p]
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
        const [,,,,,,phase,made=1]=tr
        for(let [i,name]of ['press-a','press-b','press-c'].entries()){
           const start=51.32-phase-(made-1-i)*1.217
           if(phase&&i<made&&j.t>=start)w.realm.marks.set(name,start)
           else w.realm.marks.delete(name)
        }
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
        resolve({bytes,table:w.kitchen.p.matrixWorld.toArray(),phase:w.realm.elapsed('press-a'),at:j.pos.toArray(),eyes,dark:w.dark.value,t:j.t,near:w.eye.near,error:gl.getError(),hit:!!blocked(w,...j.pos.toArray(),true),tri:stat?.triangles})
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
   if(lite&&(!n||!['outside','counter','board','lattice','hook','stack','leftJars','rightJars','knot','tag','malt','neck','glaze','foot','touch','surge','impact','bloom','potAngle3','potAngle6'].includes(k)&&!k.startsWith('potAngle')))continue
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
