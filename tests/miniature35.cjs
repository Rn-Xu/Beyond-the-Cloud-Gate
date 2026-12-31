'use strict'
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const label=process.argv.find(t=>t.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_]+$/.test(label))
const file=process.env.LAB_FILE||'work/lab.html',mobile=process.argv.includes('--mobile'),xr=process.argv.includes('--xr'),lite=process.argv.includes('--lite')
fs.mkdirSync('work/reports',{recursive:true})
const root='work/review/'+label
fs.mkdirSync(root,{recursive:true})
// Document fixed view positions. These are inspection cameras; the
// corresponding ride follows live input in inkroute35 --on-foot --well.
const views={}
for(let i=0;i<4;i++){
  const x=Math.sin(Math.PI*i/2),z=-Math.cos(Math.PI*i/2)
  const side=['South','East','North','West'][i]
  for(let [key,h,d,r,y,dx] of [
    ['Hall',8.194,-.55,.061,8.207,0],['Crest',8.266,.163,-.037,8.232,0],
    ['Aster',8.904,.329,-.115,8.887,.017],
    ['Tide',7.49,.147,-.081,7.517,0],['Angle',8.442,.386,-.598,8.296,.035],
    ['Side',8.331,.667,-.527,8.248,.193]
  ])views[side+key]=[6.48+x*d-z*r,h,-.845+z*d+x*r,6.48+x*.87-z*dx,y,-.845+z*.87+x*dx,1]
}
for(let [key,c,t] of [
  ['Walk',[5.432,3.552,.771],[6.48,2.04,-.733]],
  ['Board',[6.462,3.392,-.822],[6.51,1.889,-1.142]],
  ['Low',[6.06,2.153,-.117],[6.419,1.878,-.919]],
  ['Stone',[6.574,2.316,-.371],[6.529,1.894,-.702]],
  ['Portal',[6.356,5.133,.255],[6.366,7.639,-1.214]],
  ['Return',[5.671,10.742,-1.372],[6.648,7.851,-.598]]
])views['Lotus'+key]=[...c,...t,1]
for(let d of [-1,1]){
   const X=(10.287-5.762*.326*.5)*d,C=.231+1.042+((d>0?4.581:4.187)-.417-1.042)*.5,Z=4.556
   for(let [key,c,t] of [
     ['Gate',[-2.449,-.462,5.37],[.438,-.106,0]],['Path',[-1.955,-.572,2.127],[.147,-.139,0]],
     ['Full',[-.147,-.107,1.784],[0,0,0]],['Near',[.087,-.029,.83],[0,0,0]],
     ['Face',[.066,.056,.487],[.175,.086,0]],['Link',[-.174,-.089,.506],[-.176,-.086,0]],
     ['Hinge',[-.578,.143,.533],[.189,.067,0]],['Edge',[.864,.027,.337],[.019,-.133,0]],
     ['Back',[.024,-.056,-1.572],[0,-.183,0]],
   ])views[(d<0?'Hare':'Carp')+key]=[X+d*c[0],C+c[1],Z+c[2],X+d*t[0],C+t[1],Z+t[2],0]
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
        if(tr[6]){
           const c=Math.cos(.265),s=Math.sin(.265)
           j.pos.set(32+c*u-s*v,33+h,-91+s*u+c*v)
        }else j.pos.set(-84+u,26+h,97+v)
        j.yaw=j.goalYaw=Math.atan2(tx-u,v-tz)+.265*tr[6]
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
   if(lite&&!['SouthHall','SouthCrest','SouthTide','EastHall','NorthHall','WestHall','LotusBoard','HareFull','CarpFull','HareNear','CarpNear','HareEdge','CarpEdge'].includes(k))continue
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
