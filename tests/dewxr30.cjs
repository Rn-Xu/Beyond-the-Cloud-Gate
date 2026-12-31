// Optical pinch locomotion through IWER joint poses. Use the runtime's
// two real projection matrices for the eye and boundary checks.
const assert=require('node:assert/strict'),fs=require('fs')
const capture=process.argv.includes('--capture'),dir='work/review/handdew'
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
     const N=request?.n??1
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

 const state=()=>p.evaluate(()=>{const {w,j}=dev,r=w.realm;return {count:r.painting?.length,season:r.season,site:j.floor?.site,marks:[...r.marks.keys()],cast:w.ink.count,focus:r.focus()?.key,eye:j.pos.toArray()}})
 async function stroke(type){
   await p.evaluate(async type=>{
      const {w,j,T}=dev
      device.hands.left.updatePinchValue(1);device.hands.right.updatePinchValue(1)
      const right=new T.Vector3(1,0,0).applyQuaternion(device.quaternion)
      const front=new T.Vector3(0,0,-1).applyQuaternion(device.quaternion)
      const up=new T.Vector3(0,1,0).applyQuaternion(device.quaternion)
      for(let k=0;k<=52;k++){
         const t=k/52
         const x=.169*Math.sin(t*6.283),y=.164*Math.cos(t*6.283)
         const q=right.clone().multiplyScalar(x+.034).addScaledVector(front,.419).addScaledVector(up,y-.071)
         device.hands.right.position.set(q.x,1.62+q.y,q.z)
         await handstep(1)
      }
   },type)
   console.log('stroke',type,await state())
   await shot(type)
   return release(2)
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
 console.log('start',begin.eye,begin.eyeSpan,begin.x,begin.y,begin.z)
 await move(0,0,0,9)
 const home=await move(0,.231,0,63)
 console.log('bridge',home.x,home.y,home.z,home.clips)
 assert(Math.abs(home.z-26.48)<.06&&home.skip)
 await release(25);await shot('bridge')
 await stroll([.009,31.405],[.015,32.583],[2.387,32.584],[4.559,32.621])
 await lookAt('flower-1');await shot('flowers')
 await stroke('dew')
 await p.evaluate(()=>{
    window.distanceToGlove=P=>{
       const {w,T}=dev,H=w.cursors.left.hand
       const local=H.root.worldToLocal(P.clone()),A=H.geo.attributes.position,I=H.geo.index.array
       const face=new T.Triangle(),v=new T.Vector3()
       let gap=Infinity
       for(let k=0;k<I.length;k+=3){
          face.a.fromBufferAttribute(A,I[k]);face.b.fromBufferAttribute(A,I[k+1]);face.c.fromBufferAttribute(A,I[k+2])
          face.closestPointToPoint(local,v)
          gap=Math.min(gap,local.distanceToSquared(v))
       }
       return Math.sqrt(gap)
    }
 })
 const test=()=>p.evaluate(()=>{
    const {j,w,T}=dev
    const crop=w.sprigs.find(q=>q.key==='flower-1'),d=crop.extract.dew,point=new T.Vector3(),m=new T.Matrix4(),hand=new T.Vector3()
    const tracked=w.vr.offerPoint(hand,crop.extract.hub)
    d.getMatrixAt(0,m);point.setFromMatrixPosition(m)
    if(!d.geometry.boundingSphere)d.geometry.computeBoundingSphere()
    const sphere=d.geometry.boundingSphere.clone().applyMatrix4(m)
    const margin=distanceToGlove(sphere.center)-sphere.radius
    return {age:w.realm.elapsed(crop.key),herb:w.realm.has('herb'),garden:w.realm.casting?.garden,shape:w.realm.casting?.type,clip:w.vr.state.dim,
       petal:crop.full.head.morphTargetInfluences,point:point.toArray(),margin,tracked:!!tracked,hand:hand.toArray(),gap:point.distanceTo(hand),
       drops:crop.extract.rig.visible?d.count:0,root:crop.anchor.position.toArray(),sky:j.fly}
 })
 const rest=async(n,t=1)=>p.evaluate(async({n,t})=>{
    let state
    for(let i=0;i<(t<1?1:7);i++){
       const f=t<1?t:(i+1)/7
       const {T}=dev
       for(const who of ['right','left']){
          const hand=device.hands[who]
          const point=who==='right'?new T.Vector3(.341,-.279,-.317):new T.Vector3(-.178,-.074,-.446)
          point.applyQuaternion(device.quaternion);point.y+=1.62
          hand.position.set(hand.position.x+(point.x-hand.position.x)*f,hand.position.y+(point.y-hand.position.y)*f,hand.position.z+(point.z-hand.position.z)*f)
       }
       state=await handstep(t<1?n:1)
    }
    return state
 },{n,t})
 let q=await test()
 console.log('cast',JSON.stringify(q))
 assert(q.garden&&q.shape==='circle'&&q.herb&&q.age<.31&&!q.sky)
 await rest(7);q=await test()
 for(let [t,name] of [[.479,'thaw'],[.851,'rise'],[1.249,'join'],[1.528,'hand'],[1.816,'close'],[2.49,'bud'],[12.39,'renew']]){
    let k
    if(t>1.8&&t<1.85){
       const n=Math.max(1,Math.round((t-q.age)*60))
       let closest=Infinity
       for(let i=0;i<n;i++){
          k=await rest(1,.001)
          const contact=await test()
          closest=Math.min(closest,contact.margin)
          assert(contact.margin>=0,JSON.stringify(contact))
       }
       console.log('gesture closing',n,'min clearance',closest)
    }else k=await rest(Math.max(1,Math.round((t-q.age)*60)),.001)
    assert(!k.clips&&k.eye===2&&k.hands&&!k.sky&&k.dim<.05)
    q=await test();console.log('age',q.age.toFixed(3),q.gap.toFixed(4),q.drops,q.petal)
    assert(q.tracked)
    if(t>1.8&&t<1.85)assert(q.gap<.072&&q.drops>0,JSON.stringify(q))
    if(t>2&&t<3)assert(q.drops===0&&q.petal[1]>.999)
    if(t>12)assert(q.drops===3&&q.petal[1]===0)
    await shot(name)
 }
 const rotations=await p.evaluate(async()=>{
    const {w,T}=dev,hand=device.hands.left
    const normal=new T.Quaternion().copy(hand.quaternion),hub=w.sprigs.find(q=>q.key==='flower-1').extract.hub
    let bad=0,lo=Infinity,hi=0
    for(let i=0;i<24;i++){
       const angle=i/24*Math.PI*2,q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),angle).multiply(normal)
       hand.quaternion.set(q.x,q.y,q.z,q.w)
       await handstep(1)
       const point=new T.Vector3()
       if(!w.vr.offerPoint(point,hub)){bad++;continue}
       const distance=distanceToGlove(point)
       lo=Math.min(lo,distance);hi=Math.max(hi,distance)
    }
    hand.quaternion.set(normal.x,normal.y,normal.z,normal.w)
    await handstep(1)
    return {bad,lo,hi}
 })
 console.log('left glove 24 rolls',rotations)
 assert(!rotations.bad&&rotations.lo>.003&&rotations.hi<.08)
 await stroll([2.364,32.563],[.009,32.578],[.009,30.937],[.009,26.501])
 const end=await release()
 console.log('return',end.x,end.y,end.z,end.eyeSpan,end.center,end.clips)
 assert(!end.sky&&!end.clips&&end.eye===2&&Math.abs(end.eyeSpan-.063)<.00002&&end.center<.0001)
 await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
 console.log('PASS IWER walk, optical harvest, grip, regrow, walk back')
},{width:2016,height:1104,secure:true,init:require('./rig.cjs')})
