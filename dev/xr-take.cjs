// Render the two IWER eye views at equal time intervals, with real WebXR
// frame poses and scripted controller/hand inputs. Only used by the lab build.
const fs=require('node:fs'),assert=require('node:assert/strict')
const rig=require('../tests/rig.cjs'),browser=require('../tests/browser.cjs')
const first=process.argv.includes('--preview'),fps=30,n=first?425:1200
const dir='output/playwright/'+(first?'stereo-test':'stereo')
fs.mkdirSync(dir,{recursive:true})
browser(async(p,errors)=>{
 const url='https://cloud-gate.test/?manual'
 const html=fs.readFileSync('work/lab.html')
 await p.route('**/*',route=>route.request().url()===url?route.fulfill({status:200,contentType:'text/html;charset=utf-8',body:html}):route.abort())
 await p.goto(url)
 await p.waitForFunction(()=>!!window.dev&&document.body.dataset.xr==='ready')
 await p.evaluate(()=>{
   device.position.set(0,1.62,0)
   device.controllers.left.position.set(-.206,1.351,-.446)
   device.controllers.right.position.set(.207,1.358,-.426)
 })
 await p.click('#vrBtn')
 await p.waitForFunction(()=>document.body.classList.contains('vr'))
 await p.evaluate(fps=>{
   const {w,j,draw}=dev,canvas=w.renderer.domElement
   let pending=null,index=0
   const cues=window.takeCues={},notify=j.notify
   j.notify=(name,i)=>{
    if(['gate','approach','summon','landing','sheathed','wake','arrive'].includes(name)){
     const tag=name+(typeof i==='number'?i:'')
     if(!(tag in cues))cues[tag]=index/fps
    }
    notify(name,i)
   }
   const smooth=(x,a,b)=>{const q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q)}
   window.simulate=i=>{
     index=i
     const c=device.controllers,h=device.hands
     if(i===18)c.right.updateButtonValue('trigger',1)
     if(i===68)c.right.updateButtonValue('trigger',0)
     if(i===85||i===244)c.left.updateButtonValue('trigger',1)
     if(i===92||i===284)c.left.updateButtonValue('trigger',0)
     if(i===291){
       device.primaryInputMode='hand'
       h.right.position.set(.191,1.36,-.418);h.left.position.set(-.191,1.36,-.418)
     }
     if(i>=301&&i<335){
       const u=smooth(i,301,334)
       h.right.position.set(.191-.353*u,1.36+.106*u,-.418-.106*u)
       h.left.position.set(-.191-.061*u,1.36-.064*u,-.418+.049*u)
     }
     if(i===301||i===406)h.right.updatePinchValue(1)
     if(i===328||i===531)h.right.updatePinchValue(0)
     if(i===335){cues.draw=i/fps;h.left.updatePinchValue(1);h.right.updatePinchValue(1)}
     if(i>=335&&i<380){
       const u=smooth(i,335,379)
       h.right.position.set(-.162+.435*u,1.466+.093*Math.sin(u*Math.PI*2),-.524-.067*Math.sin(u*Math.PI))
     }
     if(i>=380&&i<=405){
       const u=smooth(i,380,405)
       h.right.position.set(.273-.082*u,1.466-.106*u,-.524+.106*u)
       h.left.position.set(-.252+.061*u,1.296+.064*u,-.369-.049*u)
     }
     if(i===380){cues.cast=i/fps;h.right.updatePinchValue(0);h.left.updatePinchValue(0)}
     if([539,588,604,652,679,727,755,803].includes(i))h.left.updatePinchValue(1)
     if([578,596,643,661,718,736,794,812].includes(i))h.left.updatePinchValue(0)
     const a=Math.PI*smooth(i,832,899)/2
     if(i>=832)device.quaternion.set(0,Math.sin(a),0,Math.cos(a))
     return new Promise((resolve,reject)=>{pending={resolve,reject}})
   }
   w.renderer.setAnimationLoop((ms,frame)=>{
     if(!frame||!pending)return
     try{
       const input=w.vr.collect(frame,1/fps)
       if(!input)return
       j.advance(1/fps,input);draw()
       const jpg=canvas.toDataURL('image/jpeg',.967).split(',')[1]
       pending.resolve([jpg,j.motion,j.stow,j.dock,j.saved.size,j.pos.toArray(),w.ink.count])
     }catch(e){pending.reject(e.message)}
     pending=null
   })
 },fps)
 const start=Date.now()
 for(let i=0;i<n;i++){
   const [jpg,motion,stow,phase,seals,pos,ink]=await p.evaluate(i=>window.simulate(i),i)
   const frame=Buffer.from(jpg,'base64')
   if(frame.length<22000||errors.length)throw Error('Invalid frame '+i+' '+frame.length)
   fs.writeFileSync(dir+'/'+String(i).padStart(4,'0')+'.jpg',frame)
   if(i%120===0||i===n-1)console.log(i,motion,stow.toFixed(3),phase.toFixed(3),seals,pos.map(p=>+p.toFixed(2)),frame.length,Math.round((Date.now()-start)/1000)+'s')
   if(i===36)assert.equal(motion,'draw')
   if(i===202)assert.equal(motion,'sheathe')
   if(i===240)assert.equal(stow,1)
   if(i===377)assert.ok(ink>5)
   if(i===538)assert.equal(seals,1)
   if(i===820)assert.equal(seals,5)
 }
 const [cues,warnings]=await p.evaluate(async()=>{
   const cues=window.takeCues
   await dev.w.renderer.xr.getSession().end()
   return [cues,window.xrLog]
 })
 assert.deepEqual(warnings,[])
 if(!first){
   for(const k of ['summon','landing','sheathed','approach','draw','cast','gate','arrive4','wake4','arrive2','wake2','arrive3','wake3','arrive1','wake1'])assert.ok(Number.isFinite(cues[k]),k)
   cues.frames=n;cues.end=n/fps
   fs.writeFileSync('work/xr-cues.json',JSON.stringify(cues))
 }
 fs.writeFileSync(dir+'/cues.json',JSON.stringify(cues))
 console.log(cues)
},{q:'manual',init:rig,width:1600,height:900})
