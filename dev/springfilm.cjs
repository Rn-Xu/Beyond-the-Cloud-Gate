// A continuous take using movement controls, the actual opening door,
// crouch and interact commands. No camera placement, inventory injection
// or time jumps. The sample and movie runs use identical movement input.
const fs=require('node:fs'),cp=require('node:child_process'),{once}=require('node:events'),assert=require('node:assert/strict')
const full=process.argv.includes('--movie'),fps=30,total=855
const tag=process.argv.find(s=>s.startsWith('--tag='))?.slice(6)||'springtrial'
const directory='work/review/'+tag
fs.mkdirSync(directory,{recursive:true})
const keys=new Map([[274,'c+'],[311,'f'],[821,'c-']])
const samples=new Set([0,66,116,144,158,191,227,260,275,285,294,300,309,324,336,357,380,401,416,439,459,485,513,558,596,642,681,734,781,808,823,841,854])
function controls(frame){
   const {w,j,draw,blocked}=dev,P=j.pos
   const sin=Math.sin,cos=Math.cos,PI=Math.PI,dist=Math.hypot,mix=(a,b,t)=>a+(b-a)*t
   function ease(t,a,b){const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)}
   const ramp=(t,a,b,u)=>{
      t=Math.max(0,Math.min(b-a,t-a));const T=b-a
      return (t<u?t*t/(2*u):t>T-u?(T-u)-(T-t)**2/(2*u):t-u*.5)/(T-u)
   }
   const smoothPath=t=>{
      const enter=ramp(t,.583,5.841,.657)
      const turn=ramp(t,4.988,8.598,.769)
      const side=ease(t,14.262,19.993)
      const track=ease(t,21.432,25.728)
      return [.009-3.236*turn-.563*side+.375*track,
          26.483+12.481*enter-.492*ease(t,6.117,8.571)-.123*side+.036*track]
   }
   let start=window._walkThrough??={ticks:0,wrong:0,length:0,peak:0,worst:0,twist:0}
   const p=P.clone()
   for(let s=0;s<2;s++){
      const t=(2*frame+s)/60
      const point=smoothPath(t),b=smoothPath(t+.01),vx=(b[0]-point[0])*100,vz=(b[1]-point[1])*100
      const input=w.controls.sample(),u0=(point[0]-P.x)*4.329,u1=(point[1]-P.z)*4.329
      const A=(vx+u0)/3.341,B=(vz+u1)/3.341
      input.f=sin(j.yaw)*A-cos(j.yaw)*B
      input.right=cos(j.yaw)*A+sin(j.yaw)*B
      const tx=-3.744+.158*ease(t,13.711,15.448)-.058*ease(t,25.,27.141)
      const y=1.412+.14*ease(t,10.477,11.093)-.109*ease(t,12.712,13.933)+.046*ease(t,14.167,15.574)
      const tz=37.581-.06*ease(t,14.711,16.494)
      const offset=ease(t,3.679,6.59)
      const yaw=Math.atan2(tx-P.x,P.z-tz)+2*PI
      const ey=P.y-.654*j.zoom
      const pitch=Math.atan2(y-ey,dist(tx-P.x,tz-P.z))
      const desired=mix(PI,yaw,offset),tilt=mix(.072-.093*ease(t,.645,3.068),pitch,offset)
      j.aim(desired-j.goalYaw,tilt-j.goalPitch)
      p.copy(P)
      const a=j.yaw
      j.advance(1/60,input);start.ticks++
      start.twist=Math.max(start.twist,Math.abs(a-j.yaw))
      start.length+=p.distanceTo(P);start.peak=Math.max(start.peak,p.distanceTo(P))
      start.worst=Math.max(start.worst,dist(P.x-point[0],P.z-point[1]))
      if(blocked(w,P.x,P.y,P.z,true))start.wrong++
   }
   return frame===307||frame===312||frame===854?{...start,tea:w.realm.has('tea'),key:w.realm.focus()?.key,p:P.toArray(),zoom:j.zoom}:null
}
function camera(){
 const stat=dev.draw()
 return {jpeg:dev.w.renderer.domElement.toDataURL('image/jpeg',.969).split(',')[1],tris:stat.triangles}
}
const start=Date.now()
require('../tests/browser.cjs')(async(p,errors)=>{
 await p.locator('#enter').click()
 let sink,finish,log,bytes=0,peak=0
 if(full){
    const ff=require('@ffmpeg-installer/ffmpeg').path
    fs.mkdirSync('production/Film',{recursive:true})
    const file='production/Film/'+tag+'.mp4'
    if(fs.existsSync(file))throw Error('Use a new tag to preserve a previous take')
    log=fs.openSync('work/logs/'+tag+'-ffmpeg.log','w')
    sink=cp.spawn(ff,['-v','error','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-an',
       '-vf','scale=iw:ih:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
       '-c:v','libx264','-crf','16','-preset','fast','-threads','4','-profile:v','high','-level:v','4.2',
       '-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-movflags','+faststart',file],{stdio:['pipe','ignore',log],windowsHide:true})
    finish=once(sink,'close')
 }
 try{
   for(let i=0;i<total;i++){
     const key=keys.get(i)
     if(key==='c+')await p.keyboard.down('c')
     if(key==='c-')await p.keyboard.up('c')
     if(key==='f')await p.keyboard.press('f')
     const report=await p.evaluate(controls,i)
     if(report){
       console.log('input',i,JSON.stringify(report))
       if(i===307)assert.equal(report.key,'tea-home')
       else assert.equal(report.tea,true)
       if(i===854)assert.equal(report.zoom,0)
       assert.equal(report.wrong,0)
     }
     if(full||samples.has(i)){
       const {jpeg,tris}=await p.evaluate(camera)
       const data=Buffer.from(jpeg,'base64')
       bytes+=data.length;peak=Math.max(peak,tris)
       assert.ok(data.length>60000&&!errors.length)
       if(samples.has(i))fs.writeFileSync(directory+'/'+i+'.jpg',data)
       if(sink&&!sink.stdin.write(data))await once(sink.stdin,'drain')
       if(i%60===0||i===total-1)console.log('frames',i+1,'of',total,Math.round((Date.now()-start)/1000)+' s',peak)
     }
   }
 }finally{
   if(sink){
      sink.stdin.end()
      const [status]=await finish
      fs.closeSync(log)
      assert.equal(status,0)
   }
 }
 console.log('compiled',tag,'bytes',bytes,'peakTris',peak)
},{width:1920,height:1080})
