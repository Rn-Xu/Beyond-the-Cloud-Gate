const fs=require('fs'),assert=require('assert'),rig=require('./rig.cjs')
const release=process.argv.includes('--release'),record=process.argv.includes('--capture')
// The shared driver already serves a single local document at this secure
// origin and blocks all other requests. Observe that first navigation too.
// Loading the same build twice counted the second cold start against a
// 30-second gesture wait and discarded the first graphics context.
const local='https://cloud-gate.test/'
const others=[]
let navigations=0
const before=async p=>p.on('request',request=>{
 const u=request.url()
 if(u===local&&request.isNavigationRequest()){navigations++;return}
 if(!u.includes('favicon'))others.push(u.slice(0,55))
})
require('./browser.cjs')(async(p,errors)=>{
 assert.strictEqual(p.url(),local)
 assert.strictEqual(navigations,1)
 assert.strictEqual(await p.evaluate(()=>typeof window.dev==='undefined'),release)
 await p.waitForFunction(()=>document.body.dataset.xr==='ready'&&document.body.classList.contains('ready'))
 const prefix=release?'work/xr-release-':'work/xr-'
 const shot=async k=>{await p.waitForTimeout(230);await p.screenshot({path:prefix+k+'.jpg',quality:94})}
 const state=async()=>p.evaluate(()=>{let x=window.dev;return [document.body.className,window.xrLog,x?.w.vr.state,x?.j.pos.toArray(),x?.j.fly,x?.j.saved.size]})
 await p.evaluate(()=>{device.position.set(0,1.62,0);device.controllers.left.position.set(-.206,1.351,-.446);device.controllers.right.position.set(.207,1.358,-.426)})
 await p.click('#vrBtn');await p.waitForFunction(()=>document.body.classList.contains('vr'),null,{timeout:7200})
 if(record){
   fs.writeFileSync('work/xr-live.webm','')
   await p.exposeFunction('writeVideo',st=>fs.appendFileSync('work/xr-live.webm',Buffer.from(st,'base64')))
   await p.evaluate(()=>{
    let stream=document.querySelector('#scene').captureStream(30)
    const opts={mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:11600000}
    let last=Promise.resolve()
    const a=window.xrRec=new MediaRecorder(stream,opts)
    a.ondataavailable=e=>{
     last=last.then(async()=>{
       let raw=new Uint8Array(await e.data.arrayBuffer()),s=''
       for(let i=0;i<raw.length;i+=26000)s+=String.fromCharCode(...raw.subarray(i,i+26000))
       await window.writeVideo(btoa(s))
     })
    }
    window.stopRec=()=>new Promise(resolve=>{a.onstop=()=>last.then(resolve);a.stop()})
    let begin=performance.now()
    window.videoCues={}
    window.cue=(key)=>{window.videoCues[key]=+(Math.max(0,performance.now()-begin)*.001).toFixed(3)}
    const notify=window.dev?.j?.notify
    if(notify)window.dev.j.notify=(name,i)=>{
      if(['gate','approach','summon','wake','arrive'].includes(name)){
        const tag=name+(typeof i==='number'?i:'')
        if(!(tag in window.videoCues))window.cue(tag)
      }
      notify.call(window.dev.j,name,i)
    }
    a.start(600)
   })
  }
 await p.waitForTimeout(1509);console.log('entered',await state());await shot('home')
 if(!record&&!release){
   // A tracked lean and a large physical step deliberately cross the tile
   // floor. Only the comfort veil changes, not the virtual rider's anchor.
   const anchor=await p.evaluate(()=>dev.j.pos.toArray())
   await p.evaluate(()=>device.position.set(.33,1.46,.03))
   await p.waitForTimeout(138)
   assert.ok(await p.evaluate(()=>dev.w.vr.state.dim<.01))
   await p.evaluate(()=>device.position.set(0,.11,0))
   await p.waitForFunction(()=>dev.w.vr.state.dim>.07&&dev.w.vr.state.dim<.93)
   await p.evaluate(()=>device.position.set(0,.013,0))
   await p.waitForFunction(()=>dev.w.vr.state.dim>.995)
   await shot('boundary')
   await p.evaluate(()=>device.position.set(0,-.819,0))
   await p.waitForTimeout(220)
   assert.ok(await p.evaluate(()=>dev.w.vr.state.dim>.995))
   await p.evaluate(()=>device.position.set(0,1.62,0))
   await p.waitForFunction(()=>dev.w.vr.state.dim<.01)
   // Step beyond the entry pillar to verify swept, not just end-point, detection.
   await p.evaluate(()=>device.position.set(-2.621,1.62,-1.053))
   await p.waitForFunction(()=>dev.w.vr.state.dim>.995)
   await p.evaluate(()=>device.position.set(0,1.62,0))
   await p.waitForFunction(()=>dev.w.vr.state.dim<.01)
   assert.deepEqual(await p.evaluate(()=>dev.j.pos.toArray()),anchor)
   console.log('Room-scale view, boundary fade and return verified')
   // Check a complete cycle with short trigger presses at the starting terrace,
   // where the left input cannot be mistaken for a shrine interaction.
   const press=(side,value)=>p.evaluate(([s,v])=>device.controllers[s].updateButtonValue('trigger',v),[side,value])
   await press('right',1)
   await p.waitForFunction(()=>dev.j.motion==='draw'&&dev.w.blade.sheath.visible)
   await press('right',0)
   await p.waitForFunction(()=>dev.j.stow<.68&&dev.j.motion==='draw')
   await p.screenshot({path:'work/xr-unjacket.jpg',quality:94})
   await p.waitForFunction(()=>dev.j.fly&&dev.j.flight>.99&&dev.j.dock===-1)
   await press('left',1)
   await p.waitForFunction(()=>dev.w.vr.state.leftDown)
   await press('left',0)
   await p.waitForFunction(()=>dev.j.dock>.33&&dev.j.dock<.92)
   await p.waitForFunction(()=>dev.j.motion==='sheathe'&&dev.j.stow>.5)
   await p.screenshot({path:'work/xr-sheathe.jpg',quality:94})
   await p.waitForFunction(()=>!dev.j.fly&&!dev.j.arm&&!dev.w.blade.carrier.visible&&!dev.w.blade.sheath.visible)
   await shot('foot')
   console.log('XR draw, return, sheathe and clear foot view verified')
 }
 await p.evaluate(()=>device.controllers.right.updateButtonValue('trigger',1))
 await p.waitForTimeout(252);await shot('sword')
 await p.waitForTimeout(1100);await shot('flight')
 await p.evaluate(()=>device.controllers.right.updateButtonValue('trigger',0))
 console.log('right',await state())
 await p.evaluate(()=>device.controllers.left.updateButtonValue('trigger',1))
 await p.waitForTimeout(1673)
 await p.evaluate(()=>device.controllers.left.updateButtonValue('trigger',0))
 await p.waitForTimeout(321)
 console.log('warp',await state());await shot('gate')
 await p.evaluate(()=>{device.primaryInputMode='hand';device.hands.right.position.set(.191,1.36,-.418);device.hands.left.position.set(-.191,1.36,-.418)})
 await p.waitForTimeout(338)
 if(!release)await require('./gesture.cjs')(p)
 await p.evaluate(()=>device.hands.right.updatePinchValue(1));await p.waitForTimeout(711);await shot('hand');console.log('pinch',await state())
 await p.evaluate(()=>device.hands.right.updatePinchValue(0))
 await p.waitForTimeout(141)
 await p.evaluate(()=>{window.cue?.('draw');device.hands.left.updatePinchValue(1);device.hands.right.updatePinchValue(1)})
 for(let i=0;i<=27;i++){
  await p.evaluate(i=>device.hands.right.position.set(-.162+.435*i,1.466+.093*Math.sin(i*6.282),-.524-.067*Math.sin(i*3.14159)),i/27)
  await p.waitForTimeout(22)
 }
 await shot('ink')
 if(!release)assert.ok(await p.evaluate(()=>dev.w.ink.count>4))
 await p.evaluate(()=>{window.cue?.('cast');device.hands.left.updatePinchValue(0);device.hands.right.updatePinchValue(0)})
 await p.waitForTimeout(172);await shot('cast')
 await p.evaluate(()=>device.hands.right.updatePinchValue(1))
 if(!release)await p.waitForFunction(()=>dev.j.saved.has(0),null,{timeout:10836})
 else await p.waitForTimeout(4190)
 await p.evaluate(()=>device.hands.right.updatePinchValue(0))
 await require('./spellxr.cjs')(p,release,shot)
 console.log('completed',await state())
 for(let i=0;i<=39;i++){
   await p.evaluate(u=>device.quaternion.set(0,Math.sin(Math.PI*u/2),0,Math.cos(Math.PI*u/2)),i/39)
   await p.waitForTimeout(37)
 }
 await p.waitForTimeout(3620);await shot('dragon')
 await p.waitForTimeout(5501)
 if(record){
   const cues=await p.evaluate(async()=>{window.cue('end');await window.stopRec();return window.videoCues})
   console.log('Video cues',cues)
   fs.writeFileSync('work/xr-cues.json',JSON.stringify(cues))
 }
 await p.evaluate(()=>device.quaternion.set(0,0,0,1))
 await p.waitForTimeout(196)
 if(!release){
  const s=await state();assert.ok(s[2].handled>=3);assert.ok(!s[4]);assert.equal(s[5],5);assert.ok(s[3][2]<-66)
  await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
  await p.waitForFunction(()=>!document.body.classList.contains('vr'))
  await shot('return')
  console.log('exit',await state())
 }
 assert.strictEqual(navigations,1)
 assert.strictEqual(others.length,0)
 assert.deepEqual(errors,[])
 console.log('One secure navigation, local build only, no page errors',release?'release':'lab')
 assert.deepEqual((await state())[1],[])
},{q:'',secure:true,before,init:rig,width:record?1600:1300,height:record?900:760,file:release?(process.env.PROD_FILE||'production/index.html'):(process.env.LAB_FILE||'work/lab.html')})

