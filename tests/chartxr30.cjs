// Optical pinch locomotion through IWER joint poses. Use the runtime's
// two real projection matrices for the eye and boundary checks.
const assert=require('node:assert/strict'),fs=require('fs')
const capture=process.argv.includes('--capture'),dir='work/review/handmap'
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
          if(blocked(w,...j.pos.toArray(),true))clips++
       }
       draw()
       if(window.needCapture){
           window.xrImage=w.renderer.domElement.toDataURL('image/jpeg',.981).split(',')[1]
           window.needCapture=false
       }
       const r={...w.vr.state,eye:w.renderer.xr.getCamera().cameras.length,clips,t:j.t,x:j.pos.x,y:j.pos.y,z:j.pos.z,sky:j.fly,site:j.lastSite,focus:w.realm.focus()?.key,cast:w.realm.casting?.type}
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
 const gaze=async(i,duration,nudge=0)=>p.evaluate(async({i,duration,nudge})=>{
    const {T}=dev
    const v=new T.Vector3()
    if(i>=8)v.set((i-11.5)*.241,-.544+nudge,-1.643)
    else if(i>=0)v.set((i%4-1.5)*.481,(i<4?.214:-.201)+nudge,-1.643)
    else v.set(0,0,-1)
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,-1),v.normalize())
    device.quaternion.set(q.x,q.y,q.z,q.w)
    return handstep(duration)
 },{i,duration,nudge})
 async function open(){
    await release()
    await gaze(-1,4)
    await move(0,0,0,4)
    const pulled=await move(.012,-.217,-.004,14)
    assert(pulled.chart&&!pulled.walking&&pulled.selection===-1&&pulled.eye===2,JSON.stringify(pulled))
    return pulled
 }
 const beginChart=await open()
 console.log('Map open',beginChart)
 await shot('initial')
 await gaze(7,1)
 const quick=await gaze(7,7)
 assert(!quick.ready&&quick.selection===7)
 const cancelled=await release(4)
 assert(!cancelled.chart&&Math.abs(beginChart.x-cancelled.x)<.01)
 await open();await gaze(2,3)
 const hovered=await gaze(2,28)
 await shot('pond')
 assert(hovered.ready)
 await gaze(-1,3)
 const lost=await release()
 assert(!lost.chart&&Math.abs(beginChart.z-lost.z)<.01)
 let count=0
 const sites=[0,4,2,1,5,3,6,7,8,9,10,11,12,13,14,15]
 for(let i of [7,4,0,1,2,3,5,6,8,9,10,11,12,13,14,15]){
    await open()
    await gaze(i,2)
    const selected=await gaze(i,28)
    assert(selected.ready&&selected.selection===sites[i],'island '+i+' '+JSON.stringify(selected))
    if(i===7)await shot('fair')
    if(i===11)await shot('craft')
    const r=await release(10)
    console.log(i,r.sky,r.site,[r.x,r.y,r.z],r.clips)
    assert(!r.chart&&!r.sky&&!r.clips)
    if(i===8)assert(Math.abs(r.x-14.432)<.03)
    else if(i===15)assert(Math.abs(r.x+5.465)<.042)
    else if(i===14)assert.equal(r.site,3)
    else if(i===13)assert(Math.abs(r.x+9.968)<.03)
    else if(i>=9)assert.equal(r.site,1)
    else if(i===7)assert(Math.abs(r.x+84)<.03)
    else if(i===6)assert(Math.abs(r.x-89)<.05)
    else if(i===4)assert(Math.abs(r.z-26.48)<.05)
    else assert.equal(r.site,sites[i])
    if(i===7)await shot('landing')
    count++
 }
 console.log('Reached',count)
 await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
},{width:2016,height:1104,secure:true,init:require('./rig.cjs')})
