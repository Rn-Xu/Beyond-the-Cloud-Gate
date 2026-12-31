'use strict'
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const label=process.argv.find(t=>t.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_]+$/.test(label))
const file=process.env.LAB_FILE||'work/lab.html',mobile=process.argv.includes('--mobile'),xr=process.argv.includes('--xr'),lite=process.argv.includes('--lite')
fs.mkdirSync('work/reports',{recursive:true})
const root='work/review/'+label
fs.mkdirSync(root,{recursive:true})
const views={
 palace:[0,7,36,0,6.37,-2],
 front:[0,8.983,5.213,0,8.665,.83],
 entrance:[.005,10.944,2.546,0,10.84,-6.9],
 threshold:[.005,10.949,1.393,0,10.25,-4.37],
 room:[.073,10.917,-.139,.037,10.444,-4.37],
 book:[.00539,10.92237,-2.13013,.00539,10.16,-4.16],
 unroll:[-.179,10.667,-3.126,.124,10.12,-4.13],
 ink:[.49,10.436,-3.59,.299,10.127,-4.146],
 plum:[-1.264,10.993,-2.992,-1.417,10.99,-4.235],
 branch:[-1.645,11.232,-3.498,-1.504,11.191,-4.173],
 anther:[-1.356,11.101,-3.866,-1.405,11.135,-4.171],
 pot:[-1.342,10.537,-3.544,-1.363,10.448,-4.225],
 bronze:[1.196,10.51,-3.564,1.437,10.306,-4.254],
 shoulder:[1.972,10.353,-3.964,1.437,10.351,-4.254],
 wick:[1.403,10.711,-3.943,1.437,10.387,-4.254],
 thread:[1.343,10.732,-3.24,1.437,10.56,-4.254],
 screen:[1.733,10.844,-2.397,-1.744,10.733,-5.818],
 west:[-2.246,10.931,-5.65,-2.246,10.958,-7.891],
 east:[2.246,10.931,-5.65,2.246,10.958,-7.891],
 behind:[-.496,10.91,-6.12,0,10.365,-4.112],
 kneel:[-.602,10.127,-2.164,-.46,10.234,-4.192],
 seat:[-.768,10.282,-2.274,-.55,9.415,-2.901],
 cushion:[.404,9.884,-2.532,.59,9.409,-2.917],
 return:[.17,10.922,-1.39,0,10.912,1.37],
}
const paper=process.argv.includes('--paper')
if(paper){
 for(const k of Object.keys(views))delete views[k]
 const read=[.293,10.484,-3.458,.295,10.246,-4.156]
 const left=[-.346,10.648,-3.675,.292,10.234,-4.245]
 const right=[.893,10.39,-3.602,.291,10.261,-4.207]
 const live=[.00539,10.92237,-2.13013,.00539,10.245,-4.16]
 const on=[[0,'cold',2.81],[1,'spring',3.471],[3,'west',4.051],[7,'autumn',5.144],[15,'lit',5.612]]
 for(let[m,k,e]of on){
    views[k]=[...read,m,e];views[k+'Walk']=[...live,m,e]
    if(!m||m===15)for(let[tag,x]of Object.entries({Left:left,Right:right,Above:[.285,10.695,-3.941,.293,10.24,-4.161],
       Rear:[.301,10.6,-4.813,.295,10.281,-4.159],Summer:[.11,10.354,-3.885,.133,10.279,-4.176],
       Table:[-.254,10.663,-2.871,.144,10.29,-4.156]}))views[k+tag]=[...x,m,e]
 }
 if(process.argv.includes('--states')){
    for(let [m]of on)for(let [i,e]of [.012,.254,.536,.853,1.27,1.859,3.817,5.213,9.075,9.96,10.52].entries())
       views['leaf'+m+'p'+i]=[...read,m,e]
 }
 for(let e of [.012,.254,.45,.712,.925,1.117,1.37,1.68,1.996,2.273,8.87,9.31,9.96,10.52])views['t'+Math.round(e*1000)]=[...read,9,e]
}
if(process.argv.includes('--orbit')){
 for(let [tag,x,h,z,R,up]of [['jade',-1.363,10.927,-4.225,1.26,.126],['smoke',1.437,10.328,-4.254,.685,.196]]){
   for(let k=0;k<12;k++){
      let a=Math.PI*k/6
      views[tag+'Turn'+k]=[x+R*Math.sin(a),h+up,z+R*Math.cos(a),x,h,z]
   }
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
    const C=Math.cos(.265),S=Math.sin(.265)
    let plan
    function arm(ms,frame){
      if(!plan)return
      const {tr,n,resolve,reject}=plan
      try{
        if(xr&&(!frame||!w.vr.collect(frame,1/60)))return
        const [u,h,v,tx,ty,tz]=tr
        j.t=51.32+(tr[7]||0);w.sky.set(n,0)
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
        resolve({bytes,study:w.readStudy?.inspect(),at:j.pos.toArray(),eyes,dark:w.dark.value,t:j.t,near:w.eye.near,error:gl.getError(),hit:!!blocked(w,...j.pos.toArray(),true),tri:stat?.triangles})
      }catch(err){plan=null;reject(err.stack)}
    }
    if(xr)w.renderer.setAnimationLoop(arm)
    window.take=([tr,n])=>new Promise((resolve,reject)=>{
       if(tr.length>6){
          j.t=51.32
          if(!window.studySeed){
             w.realm.obtain('annals');window.studySeed=true
          }
          for(let k=0;k<4;k++){
             if(tr[6]&(1<<k))w.realm.marks.set('season-'+k,-100)
             else w.realm.marks.delete('season-'+k)
          }
       }
       if(xr){const [u,h,v,tx,ty,tz]=tr,a=.5*Math.atan2(ty-h,Math.hypot(u-tx,v-tz));device.quaternion.set(Math.sin(a),0,0,Math.cos(a))}plan={tr,n,resolve,reject,count:3};if(!xr)requestAnimationFrame(arm)})
    return {gpu:gl.getParameter(e.UNMASKED_RENDERER_WEBGL),compact:w.compact,w:gl.drawingBufferWidth,h:gl.drawingBufferHeight,blocks:w.blocks.length,floors:w.floors.length}
 },xr)
 const poses={}
 for(let n of [true,false])for(const [k,tr]of Object.entries(views)){
   if(lite&&!['room','book','branch','plum','bronze','wick','seat','west','east','kneel','unroll'].includes(k))continue
   let v=k+(n?'':'Day')
   const {bytes,...frame}=await p.evaluate(args=>take(args),[tr,n])
   if(paper&&frame.study.active)assert(Math.abs(frame.study.e-tr[7])<.00001&&frame.study.mask===tr[6])
   assert(!frame.error&&frame.eyes.length===(xr?2:1)&&frame.dark===+n)
   fs.writeFileSync(root+'/'+v+'.jpg',Buffer.from(bytes,'base64'))
   poses[v]={tr,...frame}
   console.log(v,frame.eyes.length,frame.hit,frame.tri)
 }
 fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify({sha:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),info,poses},null,1))
 if(xr)await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
},{file,mobile,width:xr?2016:mobile?393:1920,height:xr?1104:mobile?852:1080,secure:xr,init:xr?require('./rig.cjs'):''}).catch(e=>{console.error(e);process.exitCode=1})
