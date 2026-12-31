// Optical pinch locomotion through IWER joint poses. Use the runtime's
// two real projection matrices for the eye and boundary checks.
const assert=require('node:assert/strict'),fs=require('fs')
const capture=process.argv.includes('--capture'),dir='work/review/handreef'
if(capture)fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 await p.waitForFunction(()=>document.body.dataset.xr==='ready')
 await p.evaluate(()=>{
    device.position.set(0,1.62,0)
    device.primaryInputMode='hand'
    device.hands.left.position.set(-.226,1.313,-.357)
    device.hands.right.position.set(.226,1.353,-.458)
 })
 await p.locator('#vrBtn').click()
 await p.waitForFunction(()=>document.body.classList.contains('vr'))
 const begin=await p.evaluate(()=>new Promise((resolve,reject)=>{
   const {w,j,draw,blocked}=dev
   let request=null,start=false,clips=0
   window.handstep=(n=1)=>new Promise((resolve,reject)=>{
      request={n,resolve,reject}
   })
   w.renderer.setAnimationLoop((ms,frame)=>{
     if(!frame||(!request&&start))return
     const N=request?.n||1
     try{
       for(let i=0;i<N;i++){
          const input=w.vr.collect(frame,1/60)
          if(!input||!w.cursors.left.hand.root.visible)return
          j.advance(1/60,input)
          if(w.borrow.change)continue
          if(w.borrow.on?!w.borrow.smallFree(j.pos.x,w.borrow.floorY,j.pos.z):blocked(w,...j.pos.toArray(),true))clips++
       }
       draw()
       if(window.needCapture){
           window.xrImage=w.renderer.domElement.toDataURL('image/jpeg',.981).split(',')[1]
           window.needCapture=false
       }
       // Three assigns eye matrices directly from the XR dolly. Calling an
       // Object3D world helper on these unparented cameras overwrites them.
       const [left,right]=w.renderer.xr.getCamera().cameras.map(c=>new dev.T.Vector3().setFromMatrixPosition(c.matrixWorld))
       const r={...w.vr.state,eye:w.renderer.xr.getCamera().cameras.length,clips,t:j.t,swim:j.dive.on,scale:w.borrow.scale,hands:w.cursors.right.hand.root.visible,transition:w.borrow.change,rate:w.tiny.drum.rate,eyeSpan:left.distanceTo(right),center:left.lerp(right,.5).distanceTo(w.vr.viewpoint),x:j.pos.x,y:j.pos.y,z:j.pos.z,sky:j.fly,site:j.lastSite,focus:w.realm.focus()?.key,cast:w.realm.casting?.type}
       if(!start){start=true;resolve(r);return}
       request.resolve(r);request=null
     }catch(e){(request?.reject||reject)(e.stack)}
   })
 }))
 const move=async(x=0,y=0,z=0,n=1,left=1,right=0)=>p.evaluate(({x,y,z,n,left,right})=>{
    device.hands.left.position.set(-.226+x,1.313+y,-.357+z)
    device.hands.left.updatePinchValue(left);device.hands.right.updatePinchValue(right)
    return handstep(n)
 },{x,y,z,n,left,right})
 const release=async(n=18)=>move(0,0,0,n,0)
 async function shot(name){
    if(!capture)return
    const b=Buffer.from(await p.evaluate(async()=>{window.needCapture=true;await handstep(0);return window.xrImage}),'base64')
    assert.ok(b.length>56000,'black frame '+b.length)
    fs.writeFileSync(dir+'/'+name+'.jpg',b)
 }
 const gaze=(x,y,z)=>p.evaluate(({x,y,z})=>{
   const {T,j,w}=dev,axis=new T.Vector3(0,1,0)
   const v=new T.Vector3(x,y,z).sub(j.pos).normalize().applyAxisAngle(axis,w.vr.state.turn)
   const q=new T.Quaternion().setFromEuler(new T.Euler(Math.asin(v.y),Math.atan2(-v.x,-v.z),0,'YXZ'))
   device.quaternion.set(q.x,q.y,q.z,q.w)
   return handstep(4)
 },{x,y,z})
 const stroll=async(...points)=>{
    let here=await release(22)
    for(let [x,z] of points){
       const margin=here.scale<.5?.061:.145
       for(let i=0;i<5;i++){
          let dx=x-here.x,dz=z-here.z,d=Math.hypot(dx,dz)
          if(d<margin)break
          await gaze(x,here.y,z)
          const c=Math.cos(here.turn),s=Math.sin(here.turn),gain=.185/d
          await move(0,0,0,3)
          const a=await move((dx*c+dz*s)*gain,0,(dz*c-dx*s)*gain,Math.max(3,Math.round(d/(here.scale<.5?.421:1.83)*60)))
          assert(a.walking&&!a.sky&&!a.skip&&!a.clips,JSON.stringify({x,z,d,a}))
          here=await release(22)
       }
       console.log('walk',here.x.toFixed(3),here.y.toFixed(3),here.z.toFixed(3),here.clips)
       assert(Math.hypot(x-here.x,z-here.z)<margin,JSON.stringify({x,z,here}))
    }
    return here
 }
 const tap=async(n=18)=>{await move(0,0,0,7);return release(n)}

 const state=()=>p.evaluate(()=>{const {w,j}=dev,r=w.realm;return {count:r.puppet?.length,marks:[...r.marks.keys()],cast:w.ink.count,focus:r.focus()?.key,eye:j.pos.toArray()}})
 async function stroke(type){
   await p.evaluate(async type=>{
      const {w,j,T}=dev
      const pts=[[-.20,-.109],[-.117,.153],[0,-.001],[.117,.153],[.20,-.109]]
      device.hands.left.updatePinchValue(1);device.hands.right.updatePinchValue(1)
      const right=new T.Vector3(1,0,0).applyQuaternion(device.quaternion)
      const front=new T.Vector3(0,0,-1).applyQuaternion(device.quaternion)
      const up=new T.Vector3(0,1,0).applyQuaternion(device.quaternion)
      for(let k=0;k<=52;k++){
         const t=k/52,i=Math.min(3,Math.floor(4*t)),h=4*t-i
         let x=pts[i][0]*(1-h)+pts[i+1][0]*h,y=pts[i][1]*(1-h)+pts[i+1][1]*h
         if(type==='ring'){x=.195*Math.sin(t*6.283);y=.139*Math.sin(t*12.566)}
         if(type==='bloom'){x=.17*Math.sin(t*6.283)*(1-.25*Math.cos(31.416*t));y=.181*Math.cos(t*6.283)*(1-.25*Math.cos(31.416*t))}
         if(type==='dragon'){x=-.224+.448*t;y=.156*Math.cos(t*Math.PI*2.563)}
         const q=right.clone().multiplyScalar(x+.034).addScaledVector(front,.419).addScaledVector(up,y-.071)
         device.hands.right.position.set(q.x,1.62+q.y,q.z)
         await handstep(1)
      }
   },type)
   console.log('stroke',type,await state())
   await shot(type)
   return release(49)
 }
 const lookAt=async key=>{
   const xy=await p.evaluate(k=>{
      const {w}=dev,object=w.sightsByName.get(k)
      return object.parent.localToWorld(object.at.clone()).toArray()
   },key)
   const c=await gaze(...xy)
   assert.equal(c.focus,key,JSON.stringify({xy,c}))
   return c
 }
 await p.evaluate(()=>dev.j.warp(3))
 const start=await release(22)
 console.log('VR landing',JSON.stringify([start.clips,start.turn,start.x,start.y,start.z]))
 const myWalk=(...pts)=>stroll(...pts.map(([x,z])=>[x+89,z-30]))
 await myWalk([0,8.235],[3.457,8.235],[3.457,4.717])
 await gaze(92.46,16.947,-29.249);await shot('stair')
 await myWalk([3.457,.629],[3.457,-1.18],[0,-.386])
 await lookAt('keeper');await shot('king')
 await tap(63);await shot('offering');await release(138)
 assert((await state()).marks.includes('seed'))
 for(const key of ['coral-west','coral-east']){
   const right=key.endsWith('east')
   if(right)await myWalk([0,-.333])
   await myWalk([right?3.693:-3.69,-1.159])
   await lookAt(key);await stroke(right?'bloom':'ring')
   await p.evaluate(()=>device.hands.right.position.set(.271,1.243,-.374))
   await release(228);await shot(key);assert((await state()).marks.includes(key))
 }
 await myWalk([.03,1.033])
 await lookAt('keeper');await shot('restored')
 await tap(67);await shot('spark');await release(114)
 const finish=await state()
 assert(finish.marks.includes('lamplight'))
 await gaze(89,16.604,-33.616)
 await shot('light')
 await p.evaluate(()=>{
   const {T,w}=dev
   const h=device.hands.right,q=new T.Quaternion().setFromEuler(new T.Euler(.43,-w.vr.state.turn,0,'YXZ'))
   h.position.set(.213,1.465,-.341)
   h.quaternion.set(q.x,q.y,q.z,q.w)
 })
 await move(0,0,0,12,0,1)
 const a=await move(0,0,0,51,0,1)
 console.log('Swim',a.swim,a.sky,a.x,a.y,a.z,a.clips)
 assert(!a.clips&&!a.sky&&a.swim)
 await release(25);await shot('hover')
 await gaze(89,14.077,-29.823)
 const end=await tap(147)
 console.log('Settled',end.swim,end.sky,end.clips,'interocular',end.eyeSpan,'center',end.center,end.x,end.y,end.z)
 assert(!end.swim&&!end.sky&&!end.clips&&end.eye===2&&Math.abs(end.eyeSpan-.063)<.00002&&end.center<.0001)
 await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
},{width:2016,height:1104,secure:true,init:require('./rig.cjs')})
