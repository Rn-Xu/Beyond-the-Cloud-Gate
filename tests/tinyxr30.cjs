// Optical pinch locomotion through IWER joint poses. Use the runtime's
// two real projection matrices for the eye and boundary checks.
const assert=require('node:assert/strict'),fs=require('fs')
const capture=process.argv.includes('--capture'),dir='work/review/handstage'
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
       const r={...w.vr.state,eye:w.renderer.xr.getCamera().cameras.length,clips,t:j.t,scale:w.borrow.scale,hands:w.cursors.right.hand.root.visible,transition:w.borrow.change,rate:w.tiny.drum.rate,eyeSpan:left.distanceTo(right),center:left.lerp(right,.5).distanceTo(w.vr.viewpoint),x:j.pos.x,y:j.pos.y,z:j.pos.z,sky:j.fly,site:j.lastSite,focus:w.realm.focus()?.key,cast:w.realm.casting?.type}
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
 await release(2)
 await move(0,0,0,9)
 const home=await move(0,.231,0,63)
 assert.ok(Math.abs(home.z-26.48)<.06&&home.skip)
 console.log('home',home.eyeSpan)
 await release()
 await stroll([.153,35.947],[.678,40.533],[3.671,40.547],[3.778,39.477])
 const next=await gaze(4.365,1.565,39.449)
 assert.equal(next.focus,'small-door')
 await shot('gate')
 await tap()
 const little=await stroke('ears')
 console.log('small',little)
 assert(little.hands&&little.center<.002&&!little.transition&&little.scale<.18&&!little.sky&&little.dim<.2)
 assert(Math.abs(little.eyeSpan/home.eyeSpan-little.scale)<.017)
 await gaze(4.478,.855,39.447);await release(37);await shot('arch')
 await stroll([4.604,39.456],[5.346,39.493])
 const view=await gaze(5.304,.904,38.354)
 console.log('silk',view.focus)
 assert(view.focus==='strings'&&!view.clips&&view.hands&&view.eye===2)
 await shot('stage')
 await stroke('dragon');await release(78);await shot('dance')
 assert.equal((await state()).count,49)
 const [x,y,z]=await p.evaluate(()=>dev.w.tiny.drum.spot.toArray())
 const near=await gaze(x,y,z)
 assert.equal(near.focus,'drummer')
 const beat=await tap(36)
 assert.equal(beat.rate,1.46)
 await shot('drum')
 await stroll([5.315,38.944])
 await move(0,0,0,16,0,1)
 const back=await release(64)
 console.log('return',back)
 assert(!back.transition&&back.scale===1&&back.dim<.18&&!back.sky&&back.eye===2&&back.clips===0)
 assert(Math.abs(back.eyeSpan-home.eyeSpan)<.002)
 await shot('back')
 await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
},{width:2016,height:1104,secure:true,init:require('./rig.cjs')})
