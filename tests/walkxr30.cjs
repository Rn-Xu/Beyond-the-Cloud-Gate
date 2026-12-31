// Optical pinch locomotion through IWER joint poses. Use the runtime's
// two real projection matrices for the eye and boundary checks.
const assert=require('node:assert/strict'),fs=require('fs')
const capture=process.argv.includes('--capture'),dir='work/review/handwalk'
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
 await move(0,0,0,9)
 const home=await move(0,.231,0,63)
 console.log('home',home)
 assert.ok(Math.abs(home.z-26.48)<.06&&home.skip)
 await release();await shot('bridge')
 await move(0,0,0,8)
 const porch=await move(0,.017,-.191,222)
 console.log('porch',porch)
 assert.ok(porch.walking&&porch.z>32&&porch.z<34&&!porch.skip)
 await shot('porch')
 const house=await move(0,.026,-.192,170)
 console.log('house',house)
 await shot('house')
 assert.ok(house.z>37&&house.z<39.16&&house.clips===0&&house.eye===2)
 const stopped=await release(45)
 const stop=await release(60)
 assert.ok(Math.abs(stopped.z-stop.z)<.012&&!stop.walking&&!stop.sky)
 // A second hand arriving four frames later begins a stroke, never a flight.
 await move(0,0,0,4,0,1)
 const stroke=await move(0,0,0,6,1,1)
 assert.ok(!stroke.sky)
 await p.evaluate(async()=>{
   for(let i=0;i<15;i++){
     device.hands.right.position.set(.226-.024*i,1.353+.021*i,-.458)
     await handstep(1)
   }
 })
 const cast=await release()
 console.log('cast',cast)
 assert.ok(!cast.sky&&cast.cast==='cut')
 await move(0,0,0,1)
 const back=await move(0,0,.191,266)
 console.log('back through doors',back)
 assert.ok(back.walking&&back.z<31.36&&back.clips===0)
 await release()
 await move(0,0,0,1)
 const gate=await move(.011,.013,-.009,71)
 console.log('still pinch',gate)
 assert.ok(gate.skip&&!gate.walking&&gate.z<0)
 await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
},{width:2016,height:1104,secure:true,init:require('./rig.cjs')})
