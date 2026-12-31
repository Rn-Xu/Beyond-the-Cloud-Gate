// Optical pinch locomotion through IWER joint poses. Use the runtime's
// two real projection matrices for the eye and boundary checks.
const assert=require('node:assert/strict'),fs=require('fs')
const capture=process.argv.includes('--capture'),dir='work/review/handpot'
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
 await release()
 const arrive=await p.evaluate(async()=>{dev.w.memory.visit();return handstep(27)})
 console.log('Wheel',arrive)
 assert.equal(arrive.focus,'clay-throw')
 await shot('begin')
 async function draw(type){
   const v=await p.evaluate(async type=>{
      const {w,j}=dev
      device.hands.left.updatePinchValue(1)
      device.hands.right.updatePinchValue(1)
      for(let k=0;k<29;k++){
         const t=k/28
         const x=type===0?.132+.087*Math.sin(t*5.8-2.262):type===1?.181-.129*Math.sin(t*3.15):-.101+t*.338
         const y=type===2?1.294+Math.abs(t-.5)*.476:1.57-t*.338
         device.hands.right.position.set(x,y,-.514);await handstep(1)
      }
      return {points:w.ink.count,air:j.fly}
   },type)
   if(type===0)await shot('shape')
   console.log('stroke',type,v)
   return release()
 }
 const state=()=>p.evaluate(()=>{
    const {w,j}=dev
    return {glaze:w.realm.glaze,shape:w.realm.vessel,view:w.realm.view,pos:j.pos.toArray(),key:w.realm.focus()?.key,fly:j.fly}
 })
 await draw(0)
 const first=await state()
 console.log('first',first)
 assert(first.shape?.length===25&&first.shape[6]>first.shape[17]&&!first.fly)
 await release(191);await shot('fired')
 await move(0,0,0,8);await release(5)
 await draw(1)
 await release(183)
 const second=await state()
 assert(second.shape[13]+.089<second.shape[0]&&second.shape[13]<second.shape[24])
 await shot('next')
 console.log('second',second.shape)
 await draw(2)
 const mark=await state()
 console.log('saved',mark.view)
 assert(mark.view)
 // Use a prolonged raised pinch to return to the porch, then retrace
 // the same glyph to travel back to the physical spot of the original mark.
 await move(0,0,0,9);await move(0,.231,0,63);await release()
 assert((await state()).pos[2]<27)
 const last=await draw(2)
 const back=await state()
 await shot('back')
 console.log('returned',last)
 assert.deepEqual(back.pos,mark.pos)
 assert(!last.sky&&last.clips===0&&last.eye===2)
 await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
},{width:2016,height:1104,secure:true,init:require('./rig.cjs')})
