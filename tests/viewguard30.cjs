// Freeze *one* live pose, then draw with and without CPU occlusion.
// No camera, timer or actor changes are allowed between the two passes.
const fs=require('node:fs'),assert=require('node:assert/strict')
const groupTest=process.argv.includes('--group')
const vr=process.argv.includes('--xr'),mobile=process.argv.includes('--mobile')
const tag=(process.argv.find(a=>a.startsWith('--label='))?.slice(8)||'guard')+(vr?'-xr':mobile?'-mobile':'')
require('./browser.cjs')(async p=>{
 if(vr){
   await p.waitForFunction(()=>document.body.dataset.xr==='ready')
   await p.evaluate(()=>{device.position.set(0,1.62,0);device.primaryInputMode='hand'})
 }
 await p.locator('#festival').click()
 if(vr){
    await p.locator('#vrBtn').click()
    await p.waitForFunction(()=>document.body.classList.contains('vr'))
 }
 await p.evaluate(({vr,groupTest})=>{
   const {w,j,draw,T}=dev,gl=w.renderer.getContext()
   let pictures=[],A,B,first=true,request=null
   window.guardShot=(pose)=>new Promise((resolve,reject)=>{
      request={pose,resolve,reject}
      if(!vr)requestAnimationFrame(sample)
   })
   function sample(ms,frame){
     if(!request)return
     const {pose,resolve,reject}=request
     try{
       if(vr&&(!frame||!w.vr.collect(frame,1/60)))return
       request=null
       const [x,y,z,yaw,pitch]=pose
       j.pos.set(x,y,z);j.t+=.137
       j.yaw=j.goalYaw=yaw;j.pitch=j.goalPitch=pitch
       draw()
       const vp=gl.getParameter(gl.VIEWPORT)
       const eyes=w.renderer.xr.getCamera()?.cameras||[]
       const W=vr?eyes.reduce((n,c)=>n+c.viewport.z,0):gl.drawingBufferWidth
       const H=vr?eyes[0].viewport.w:gl.drawingBufferHeight
       if(!A){A=new Uint8Array(W*H*4);B=new Uint8Array(A.length)}
       const pass=(off,to)=>{
          if(groupTest)w.splitFar=off
          else w.disablePanels=off
          const {triangles,calls}=w.lens.picture()
          gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,to)
          return [triangles,calls,gl.getError()]
       }
       const a=pass(true,A),b=pass(false,B)
       let peak=0,pixels=0,mean=0,nonzero=0,where=[]
       for(let i=0;i<A.length;i+=4){
          const v=Math.max(Math.abs(A[i]-B[i]),Math.abs(A[i+1]-B[i+1]),Math.abs(A[i+2]-B[i+2]))
          if(A[i]||A[i+1]||A[i+2])nonzero++
          if(v>4)pixels++
          mean+=v
          if(v>peak){peak=v;where=[i/4%W,Math.floor(i/(4*W))]}
       }
       const item={pose,W,H,eyes:eyes.length,a,b,saved:groupTest?a[1]-b[1]:a[0]-b[0],peak,mean:mean/(W*H),pixels,nonzero,where,
          view:w.eyeVolume.center.toArray(),direction:vr?w.vr.heading.toArray():undefined}
       if(pixels>3)item.frame=w.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
       resolve(item)
     }catch(e){reject(e.stack)}
   }
   if(vr)w.renderer.setAnimationLoop(sample)
 },{vr,groupTest})
 const poses=[]
 for(let [x,y,z] of [[-84,28.053,90.983],[-84,27.88,86],[-84,27.81,82.4],[-84,28.31,74.81],[-82.12,28.43,72.8],[-84,28.21,69.448],[-84,28.79,68.9],[-84,32.23,63],[-84,41,53.2],[-81,29.09,76.96],[-91.29,28.38,89],[-93.92,27.88,95],[-79.5,27.88,96],[-64,37,70]]){
    for(let i=0;i<4;i++)poses.push([x,y,z,[0,.691,-.662,2.807][i],[.051,-.322,.137,-.38][i]])
 }
 for(let [x,y,z] of [[0,2.232,36.17],[4.81,2.232,36.911],[5.21,4.381,39.622],[4.852,6.132,43.212],[-2.382,6.132,38.729],[-86,7.65,-55],[89,23.811,-20],[32,34.65,-82]]){
    for(let i=0;i<5;i++)poses.push([x,y,z,Math.PI*2*i/5,[-.054,.359,-.354,.669,-.627][i]])
 }
 if(groupTest)for(let i=0;i<32;i++){
    const a=i*.924,t=i*.232,z=78+Math.sin(t)*104,x=-96*Math.sin(a)
    poses.push([x,31+Math.cos(t)*19,z,Math.atan2(32-x,z+91),Math.sin(t)*.083])
 }
 const result=[],file='work/reports/'+tag+'.json'
 fs.mkdirSync('work/reports',{recursive:true})
 for(let [i,pose] of poses.entries()){
    if(vr)await p.evaluate(([x,y,z,yaw,pitch])=>{
       const q=new dev.T.Quaternion().setFromEuler(new dev.T.Euler(pitch,-yaw,0,'YXZ'))
       device.quaternion.set(q.x,q.y,q.z,q.w)
    },pose)
    const item=await p.evaluate(q=>guardShot(q),pose)
    if(item.frame){
       const folder='work/review/'+tag
       fs.mkdirSync(folder,{recursive:true})
       fs.writeFileSync(folder+'/'+i+'.jpg',Buffer.from(item.frame,'base64'))
       delete item.frame
    }
    assert(!item.a[2]&&!item.b[2]&&(!vr||item.eyes===2)&&item.nonzero>.5*item.W*item.H,JSON.stringify(item))
    result.push(item)
    if(i%20===0)console.log(i,item.W,item.H,item.a[0],item.b[0],item.peak,item.pixels)
    if(i%20===0)fs.writeFileSync(file,JSON.stringify(result))
 }
 fs.writeFileSync(file,JSON.stringify(result))
 const bad=result.filter(f=>f.pixels>3),cut=result.filter(f=>f.saved>0)
 console.log(tag,result.length,'changed',bad.length,JSON.stringify(bad[0]),'enabled',cut.length,'best',Math.max(...cut.map(a=>a.saved)),'peak',Math.max(...result.map(a=>a.peak)))
 if(vr)await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
 if(process.argv.includes('--check'))assert(!bad.length&&cut.length>10)
},{width:vr?2016:mobile?393:1280,height:vr?1104:mobile?852:720,secure:vr,mobile,init:vr?require('./rig.cjs'):''})
