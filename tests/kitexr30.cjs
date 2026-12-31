// Optical pinch locomotion through IWER joint poses. Use the runtime's
// two real projection matrices for the eye and boundary checks.
const assert=require('node:assert/strict'),fs=require('fs')
const capture=process.argv.includes('--capture'),dir='work/review/handwingsky'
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

 const lookAt=async key=>{
   const xy=await p.evaluate(k=>{
      const {w}=dev,object=w.sightsByName.get(k)
      return object.parent.localToWorld(object.at.clone()).toArray()
   },key)
   const c=await gaze(...xy)
   assert.equal(c.focus,key,JSON.stringify({xy,c}))
   return c
 }
 await release(25)
 await p.evaluate(()=>dev.w.memory.studio('highE'))
 await release(21)
 const loc=await p.evaluate(()=>{
    const {w,T}=dev,a=w.lifts.find(a=>a.key==='highE')
    return [a.p.localToWorld(new T.Vector3(a.X,a.levels[0]+1.65,a.Z)),w.desks.highE.p.localToWorld(new T.Vector3(0,.871,1.978))].map(q=>[q.x,q.z])
 })
 await stroll(loc[0])
 await lookAt('lift-highE-0');await tap(310)
 await stroll(loc[1])
 for(let key of ['tying-1','tying-0','kite']){
    await lookAt(key)
    await tap(99)
 }
 assert(await p.evaluate(()=>dev.w.realm.has('kite')))
 await shot('set')
 await p.evaluate(()=>dev.w.memory.pier())
 await release(41)
 await stroll([21,39.55],[23.77,39.52],[23.82,42.61],[23.82,46.18],[22.56,46.27],[22.5,47.16])
 await lookAt('kite-out');await shot('fold')
 await tap(198)
 for(let n=0;n<3;n++){
    await release(61)
    if(!n)await shot('launch')
    for(let a=0;a<14;a++){
       const xyz=await p.evaluate(()=>{let k=dev.w.kite;return k.root.localToWorld(k.spot.clone()).toArray()})
       const state=await gaze(...xyz)
       const next=await release(11)
       assert(next.eye===2&&!next.clips&&Math.abs(next.eyeSpan-.063)<.001)
       const phase=await p.evaluate(()=>{const {index,following,location,spot}=dev.w.kite;return {index,following,or:location.toArray(),spot:spot.toArray()}})
       if(!a)await shot('chase'+n)
       if(phase.index===n+1)break
       if(a===13)throw Error(JSON.stringify(phase))
    }
    console.log('Chime',n+1)
 }
 assert(await p.evaluate(()=>dev.w.realm.has('kiteflight')))
 await release(108)
 await shot('tail')
 await lookAt('kite-in')
 const a=await tap(201)
 await shot('back')
 assert(!a.clips&&await p.evaluate(()=>!dev.w.kite.away&&dev.w.kite.progress===0))
 console.log('Retrieved, stereo span',a.eyeSpan,'clips',a.clips)
 await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
},{width:2016,height:1104,secure:true,init:require('./rig.cjs')})
