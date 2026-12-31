const assert=require('node:assert/strict'),fs=require('fs'),run=require('./browser.cjs')
const mobile=process.argv.includes('--mobile'),capture=process.argv.includes('--capture')
const root='work/review/pottery'+(mobile?'phone':'')
if(capture)fs.mkdirSync(root,{recursive:true})
run(async p=>{
 const snap=async(name,hud=false)=>{
   if(!capture)return
   const path=root+'/'+name+'.jpg'
   if(hud)return p.screenshot({path,quality:96})
   fs.writeFileSync(path,Buffer.from(await p.evaluate(()=>dev.w.renderer.domElement.toDataURL('image/jpeg',.982).split(',')[1]),'base64'))
 }
 const tick=t=>p.evaluate(s=>{dev.advance(s)},t)
 const tap=async(id,k)=>{if(mobile)await p.locator(id).tap();else await p.keyboard.press(k);await tick(.171)}
 const {width,height}=p.viewportSize(),m=Math.min(width,height)
 const c=mobile?await p.context().newCDPSession(p):null
 const stroke=async(name,func)=>{
   for(let i=0;i<=48;i++){
      const [u,v]=func(i/48),x=width*.5+m*u,y=height*.5+m*v
      if(c)await c.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y}]})
      else{await p.mouse.move(x,y);if(!i)await p.mouse.down()}
   }
   await tick(.023);if(name)await snap(name,true)
   if(c)await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   else await p.mouse.up()
   await tick(.131)
 }
 const state=()=>p.evaluate(()=>{
   const {w,j,blocked}=dev,r=w.realm,b=w.kiln.bowl.geometry
   return {key:r.focus()?.key,body:!!blocked(w,...j.pos.toArray(),true),position:j.pos.toArray(),view:r.view,glaze:r.glaze,shape:r.vessel,marks:[...r.marks.keys()],
      triangles:b.index.count/3,invalid:Object.values(b.attributes).some(a=>a.array.some(n=>!Number.isFinite(n)))}
 })
 await p.evaluate(()=>{dev.j.start('explore');dev.advance(.22)})
 await tap('#atlas','KeyM')
 await snap('atlas',true)
 await p.locator('[data-workshop]').click()
 await tick(.326)
 const initial=await state()
 console.log('Arrive',initial)
 assert.equal(initial.key,'clay-throw');assert(!initial.body)
 await snap('workshop',true)
 await tap('#act','KeyF')
 assert(await p.locator('#clayguide').isVisible())
 await snap('guide',true)
 await stroke('stroke',t=>[.071+.093*Math.sin(t*5.8-2.262),-.25+t*.5])
 const first=await state()
 console.log('Throw',first)
 assert.equal(first.shape?.length,25)
 assert(first.shape[7]>first.shape[19]+.131&&!first.invalid)
 await tick(.841);await snap('fire')
 await tick(2.321);await snap('first')
 const face=async(x,z,y)=>p.evaluate(({x,z,y})=>{const {j,advance}=dev
    j.yaw=j.goalYaw=Math.atan2(x-j.pos.x,j.pos.z-z)
    j.pitch=j.goalPitch=Math.atan2(y-j.pos.y,Math.hypot(j.pos.x-x,j.pos.z-z));advance(.358)
 },{x,z,y})
 await face(-11.437,43.64,1.393)
 console.log('Potter focus',(await state()).key)
 assert.equal((await state()).key,'potter')
 await tap('#act','KeyF');await tick(.743)
 await snap('speak',true);await snap('wave')
 await face(-11.415,41.588,1.014)
 assert.equal((await state()).key,'glaze')
 await tap('#act','KeyF');await tick(3.1)
 assert.equal((await state()).glaze,1)
 await face(-11.583,42.617,1.449)
 await snap('blue')
 await tap('#act','KeyF')
 await stroke(null,t=>[.132-.101*Math.sin(t*3.15),t*.541-.269])
 await tick(3.1);const next=await state();await snap('second')
 console.log('Reshape',next.shape)
 assert.notDeepEqual(next.shape,first.shape)
 assert(next.shape[12]+.131<Math.min(next.shape[1],next.shape[23]),'Preserve the inward arc of an hourglass')
 assert(!next.invalid)
 // Store in the real underwater grotto. Moving slabs, air and walls cannot be saved.
 const before=await p.evaluate(()=>{
   const {j,w,platform,advance}=dev;j.warp(2)
   const p=platform(w,-86,-60.73,6.12)
   j.pos.set(-86,p.y+1.65,-60.73);j.yaw=j.goalYaw=.12;j.pitch=j.goalPitch=-.292
   advance(.42);return j.depth
 })
 console.log('At pond',before,await state())
 assert(before>1.61&&!(await state()).body)
 const vee=async(name=null)=>{
   await tap('#ink','KeyQ')
   if(name)await snap(name,true)
   await stroke(null,t=>[.383*(t-.5),.172-.662*Math.abs(t-.5)])
 }
 await vee('mark');const anchored=await state();console.log('Mark',anchored.view)
 assert.ok(anchored.view)
 await tick(.717);await snap('marked',true)
 await p.evaluate(()=>{dev.j.home();dev.advance(.259)})
 await vee('recall');await tick(.341)
 const returned=await state();console.log('Returned',returned.position,returned.body)
 assert(returned.marks.includes('return-view')&&!returned.body)
 assert.deepEqual(returned.position,anchored.position)
 await snap('returned')
 await p.reload({waitUntil:'load'})
 await p.waitForFunction(()=>!!window.dev,null,{timeout:55000})
 await p.evaluate(()=>{dev.j.start('explore');dev.advance(.346)})
 const restored=await state()
 assert.deepEqual(restored.view,anchored.view);assert.deepEqual(restored.shape,next.shape)
 await tap('#atlas','KeyM')
 await p.locator('[data-return-view]').click();await tick(.56)
 assert.deepEqual((await state()).position,anchored.position)
 await vee('remove')
 assert.equal((await state()).view,null)
 const safety=await p.evaluate(()=>{
   const {j,w,advance}=dev
   j.approach()
   const sky=w.memory.cast()
   j.warp(3)
   const l=w.lifts.find(k=>k.key==='starsE')
   if(l){j.pos.copy(l.p.localToWorld(new dev.T.Vector3(l.X,l.levels[0]+1.65,l.Z)))}
   const plate=w.memory.cast()
   j.start('watch');advance(.354)
   const tour=[!!w.realm.vessel,!!w.realm.view]
   j.start('explore')
   w.realm.restart()
   return {sky,plate,tour,reset:!!w.realm.vessel}
 })
 console.log('Safety',safety)
 assert.deepEqual(safety,{sky:false,plate:false,tour:[false,false],reset:false})
 if(c)await c.detach()
},{mobile,width:mobile?412:1440,height:mobile?882:810})
