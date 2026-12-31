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
 isle:[-13.218,11.03,23.3,0,3.48,0,0,0],
 stair:[0,1.811,10,0,3.67,-.73,0,0],
 stir:[0,1.811,7.36,0,4.23,-.73,0,.617],
 rising:[.51,1.811,5.78,0,5.17,-.73,0,1.12],
 gate:[0,1.91,4.284,0,5.044,-.73,0,2],
 under:[.181,1.91,1.143,0,6.331,-.73,0,3],
 dial:[.02,2.43,1.6,0,.251,-.73,0,3],
 entryW:[-.1,1.91,.128,-8.8,1.47,-.183,0,3],
 approachW:[-5.233,1.807,-.12,-10.857,1.95,-.428,0,3],
 west:[-10.857,1.869,.091,-10.857,1.46,-1.583,0,3],
 small:[-10.537,1.77,-.142,-10.857,1.56,-1.583,0,3],
 pin:[-10.983,1.893,-.824,-10.857,1.674,-1.583,0,3],
 westFoot:[-10.561,1.27,-.851,-10.857,1.054,-1.583,0,3],
 gilt:[-11.837,1.496,-.95,-10.857,1.536,-1.583,0,3],
 bell:[-11.027,2.46,-.924,-10.857,2.02,-1.583,0,3],
 east:[10.857,1.869,.091,10.857,1.46,-1.684,3,3],
 wind:[11.187,1.44,-.693,11.118,1.028,-1.667,3,3],
 groundW:[-10.857,1.61,.188,-10.857,.219,.086,0,3],
 bridgeE:[-4.42,1.807,-.43,10.857,1.02,-.339,3,3],
 dock:[.438,1.91,-1.213,0,1.02,9.888,15,3],
 westRoll:[-11.512,1.201,-.836,-11.59,.996,-1.51,0,3],
 westPages:[-10.317,1.538,-1.085,-10.105,1.012,-1.616,0,3],
 eastRock:[11.812,1.116,-1.061,11.62,1.123,-1.684,3,3],
 eastRoll:[10.983,1.243,-1.036,10.499,1.004,-1.586,3,3],
 groundE:[10.857,1.61,.188,10.857,.219,.086,3,3],
 lapW:[-9.39,.989,.347,-10.857,.219,.086,0,3],
 lapE:[9.39,.989,.347,10.857,.219,.086,3,3],
 course:[.167,1.81,8.127,0,.195,4.31,0,3],
 courseW:[-5.37,1.81,.118,-8.21,.157,-.492,0,3],
 courseE:[5.37,1.81,.118,8.21,.157,-.492,3,3],
 courseS:[.167,1.81,4.369,0,.163,9.412,15,3]
}
for(let i=0;i<4;i++){
 const x=i<2?-10.857:10.857,h=i%2?8.20752:4.39342,z=-.31-3.78*(i%2?.802:.901)/2+.492
 const mark=(1<<i)-1,j=['spring','summer','autumn','winter'][i]
 views[j]=[x,h+1.65,.09,x-.151,h+1.369,z,mark,0]
 views[j+'Lit']=[x,h+1.65,.09,x-.151,h+1.369,z,mark+(1<<i),0]
 views[j+'Paper']=[x-.11,h+1.43,z+.97,x-.41,h+1.343,z+.016,mark+(1<<i),0]
 views[j+'Books']=[x+.252,h+1.311,z+.921,x+.473,h+1.014,z,mark+(1<<i),0]
 views[j+'Vase']=[x+.728,h+1.125,z+.628,x+.677,h+.962,z+.054,mark+(1<<i),0]
 views[j+'Glaze']=[x+1.062,h+1.318,z+.383,x+.671,h+1.041,z+.047,mark+(1<<i),0]
 views[j+'Seal']=[x+.391,h+1.379,z+.389,x+.278,h+.873,z+.058,mark+(1<<i),0]
}
for(let i=0;i<12;i++){
 const a=i*Math.PI/6,x=-10.857,y=1.595,z=-1.583
 // Stay in front of the actual window for the rear oblique captures.
 views['rotor'+i]=[x+1.313*Math.sin(a),y+.141+(i%3)*.219,z+.41+.88*Math.cos(a),x,y,z,0,0]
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
