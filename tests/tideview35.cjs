'use strict'
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const label=process.argv.find(t=>t.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_]+$/.test(label))
const file=process.env.LAB_FILE||'work/lab.html',mobile=process.argv.includes('--mobile'),xr=process.argv.includes('--xr'),lite=process.argv.includes('--lite')
fs.mkdirSync('work/reports',{recursive:true})
const root='work/review/'+label
fs.mkdirSync(root,{recursive:true})
// u,h,v and target in metres relative to the star court. The last two
// fields are the selected lamp pattern and the controlled lift time.
const views={
 bridge:[-.073,1.811,10.893,.971,2.33,4.31,0,0],
 eastDoor:[3.462,1.711,8.42,3.462,.868,6.095,0,0],
 westDoor:[-3.462,1.711,8.42,-3.462,.868,6.095,0,0],
 down:[3.494,1.173,7.399,3.464,-.431,5.171,0,0],
 beneath:[-3.462,.628,6.4,-3.462,1.812,6.095,0,0],
 cap:[3.371,1.757,6.938,3.462,1.849,6.095,0,0],
 fans:[2.413,1.398,7.314,2.685,1.396,6.095,0,0],
 catch:[3.462,2.341,6.567,3.462,1.818,6.095,0,0],
 step:[3.485,.791,6.807,2.553,.646,6.095,0,0],
 side:[4.468,1.837,6.424,3.462,1.837,6.095,0,0],
 doorNight:[-3.254,1.652,7.231,-3.462,1.722,6.095,15,0],
 rise:[.2,1.811,7.422,.241,3.85,-.73,0,.42],
 flank:[-2.124,1.811,7.601,-3.462,1.502,6.095,0,0]
}
for(let n=0;n<12;n++){
  const a=n*Math.PI/6
  views['crown'+n]=[3.4625+.731*Math.sin(a),1.81+.188*Math.sin(2*a+.407),6.095+.731*Math.cos(a),3.4625,1.829,6.095,0,0]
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
    j.warp(3)
    let plan
    function arm(ms,frame){
      if(!plan)return
      const {tr,n,resolve,reject}=plan
      try{
        if(xr&&(!frame||!w.vr.collect(frame,1/60)))return
        const [u,h,v,tx,ty,tz]=tr
        j.t=51.32+(tr[7]||0);w.sky.set(n,0)
        j.pos.set(89+u,22+h,-30+v)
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
       w.realm.marks.set('annals',-500)
       if(w.starPassage){
          const f=w.starPassage.update
          const pt=new T.Vector3(89,23.81,-21)
          f(pt,0,true)
          for(let i=0;i<Math.round(tr[7]*120);i++)f(pt,1/120,false)
       }
       for(let k=0;k<4;k++){
          if(tr[6]&(1<<k))w.realm.marks.set('season-'+k,-100)
          else w.realm.marks.delete('season-'+k)
       }
       if(tr[6]===15)w.realm.marks.set('year',-100)
       else w.realm.marks.delete('year')
       if(xr){const [u,h,v,tx,ty,tz]=tr,a=.5*Math.atan2(ty-h,Math.hypot(u-tx,v-tz));device.quaternion.set(Math.sin(a),0,0,Math.cos(a))}plan={tr,n,resolve,reject,count:3};if(!xr)requestAnimationFrame(arm)})
    return {gpu:gl.getParameter(e.UNMASKED_RENDERER_WEBGL),compact:w.compact,w:gl.drawingBufferWidth,h:gl.drawingBufferHeight,blocks:w.blocks.length,floors:w.floors.length}
 },xr)
 const poses={}
 for(let n of [true,false])for(const [k,tr]of Object.entries(views)){
   if(lite&&!['isle','stir','rising','gate','under','dial','west','small','westFoot','pin','east','springLit','autumnLit'].includes(k))continue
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
