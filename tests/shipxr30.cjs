// Optical pinch locomotion through IWER joint poses. Use the runtime's
// two real projection matrices for the eye and boundary checks.
const assert=require('node:assert/strict'),fs=require('fs')
const capture=process.argv.includes('--capture'),dir='work/review/handship'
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
       const r={...w.vr.state,eye:w.renderer.xr.getCamera().cameras.length,clips,t:j.t,scale:w.borrow.scale,hands:w.cursors.right.hand.root.visible,transition:w.borrow.change,course:w.ship.passage?.dest?.id,dock:w.ship.atPort(),aboard:w.ship.aboard(),pilot:w.ship.piloting,travel:w.ship.returning,air:w.ship.clearance,fish:w.angling.phase,h:w.angling.tension,f:w.angling.progress,pull:w.angling.held,warning:w.angling.warning,friend:w.realm.familiar,eyeSpan:left.distanceTo(right),center:left.lerp(right,.5).distanceTo(w.vr.viewpoint),x:j.pos.x,y:j.pos.y,z:j.pos.z,sky:j.fly,site:j.lastSite,focus:w.realm.focus()?.key,cast:w.realm.casting?.type}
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

 async function aim(key){
    const tip=await p.evaluate(k=>{
       const a=dev.w.sightsByName.get(k)
       return a.parent.localToWorld(a.at.clone()).toArray()
    },key)
    const h=await gaze(...tip)
    assert.equal(h.focus,key,JSON.stringify(h))
    return h
 }
 await release(2)
 await move(0,0,0,9)
 const home=await move(0,.231,0,64)
 assert(Math.abs(home.z-26.48)<.06)
 await release()
 await stroll([0,34.1],[0,36.054],[0,42.103],[3.869,42.124],[5.269,42.162],[7.023,43.573],[9.977,43.604],[10.742,39.616],[17.063,39.587])
 await gaze(24,1.871,39.587)
 await shot('arrival')
 const aboard=await stroll([23.811,39.627],[25.716,39.614])
 assert(aboard.aboard&&aboard.eye===2&&!aboard.clips)
 await aim('ship-fish')
 await gaze(31.108,1.325,39.611)
 await shot('bamboo')
 let f=await tap(153)
 assert(f.fish==='draw'&&!f.sky&&f.aboard,JSON.stringify(f))
 let hold=true,held=0,pulls=0,brakes=0
 for(let i=0;i<70&&f.fish==='draw';i++){
    if(hold&&f.warning){hold=false;brakes++}
    if(!hold&&f.h<.219)hold=true
    f=hold?await move(0,0,0,10):await release(10)
    held+=f.pull?10:0
    if(hold)pulls++
    assert(f.aboard&&!f.sky&&!f.clips,JSON.stringify(f))
    if(hold&&f.warning)await shot('let-go')
 }
 assert.equal(f.fish,'greet')
 await release(63)
 await shot('friend')
 console.log('Friend',held,brakes,pulls,f.f)
 await stroll([24.066,39.605],[23.849,42.01],[23.83,43.429])
 await release(115)
 await aim('ship-mirror')
 await shot('globe')
 let v=await tap(32)
 assert(v.friend)
 await aim('chart-open')
 await tap(58)
 await aim('chart-blade')
 await shot('routes')
 await aim('chart-open');await tap(56)
 await stroll([23.901,41.717],[23.831,39.673],[22.28,39.234],[22.28,36.094],[23.8,34.593])
 await aim('ship-wheel')
 let ready=await tap(685)
 console.log('at the helm',ready)
 assert(ready.pilot&&ready.air&&ready.aboard&&!ready.clips)
 await shot('aloft')
 await move(0,0,0,3)
 const push=await move(0,0,-.181,164)
 assert(push.pilot&&push.aboard&&!push.sky&&!push.clips)
 await release()
 await shot('underway')
 const stop=await tap()
 assert(!stop.pilot&&!stop.travel&&stop.aboard)
 await tap()
 const returned=await move(0,0,0,14,1,1)
 assert(returned.travel&&!returned.pilot&&returned.aboard,JSON.stringify(returned))
 const end=await release(2768)
 console.log('Returned',end)
 assert(end.aboard&&!end.sky&&!end.clips&&!end.pilot&&end.dock&&end.eye===2&&end.center<.002)
 await shot('return')
 await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
},{width:2016,height:1104,secure:true,init:require('./rig.cjs')})
