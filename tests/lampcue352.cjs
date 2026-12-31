// Optical pinch locomotion through IWER joint poses. Use the runtime's
// two real projection matrices for the eye and boundary checks.
const assert=require('node:assert/strict'),fs=require('fs')
const file=process.env.LAB_FILE||'work/lab.html'
const tag=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'lampcue352'
const locale=process.argv.includes('--en')?'en-US':'zh-CN'
const turn=Number(process.argv.find(k=>k.startsWith('--turn='))?.slice(7)||0)
assert(Number.isFinite(turn)&&Math.abs(turn)<=18)
const dir='work/review/'+tag
assert(/^[a-zA-Z0-9_-]+$/.test(tag)&&!fs.existsSync(dir))
fs.mkdirSync(dir,{recursive:true})
const digest=f=>require('crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const data={locale,turn,driver:digest(__filename),sensor:digest(require.resolve('./cuepixels352.cjs')),lab:digest(file),route:[],finished:false,
  scope:'IWER joint poses and pinch walking, simulated game time. No teleport after map selection and no camera writes except tracked headset orientation. Each JPEG records the normal frame, before the separate colour and depth readback passes.'}
const save=()=>fs.writeFileSync(dir+'/report.json',JSON.stringify(data))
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
 await p.evaluate(require('./cuepixels352.cjs'))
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
           window.measured=window.measuredCue()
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
    const out=await p.evaluate(async()=>{window.needCapture=true;const v=await handstep(0);return {v,measure:window.measured,jpeg:window.xrImage}})
    const b=Buffer.from(out.jpeg,'base64')
    assert(b.length>56000,'Missing view '+name+' '+b.length)
    const f=dir+'/'+name+'.jpg'
    fs.writeFileSync(f,b,{flag:'wx'})
    const q=out.measure
    const stats=q.eyes.flatMap(v=>v.lines).map(v=>v.hidden+'/'+v.expected)
    console.log('Cue',name,q.focus,q.opacity,stats,q.eyes.map(v=>v.unstable))
    data.route.push({name,sha:digest(f),ipd:out.v.eyeSpan,center:out.v.center,clips:out.v.clips,...q})
    save()
    assert(!q.error&&!out.v.clips&&out.v.eye===2&&out.v.center<.0001&&Math.abs(out.v.eyeSpan-.063)<.00002)
 }
 const gaze=(x,y,z,aim=0)=>p.evaluate(({x,y,z,aim})=>{
   const {T,j,w}=dev,axis=new T.Vector3(0,1,0)
   const v=new T.Vector3(x,y,z).sub(j.pos).normalize().applyAxisAngle(axis,w.vr.state.turn)
   const q=new T.Quaternion().setFromEuler(new T.Euler(Math.asin(v.y),Math.atan2(-v.x,-v.z)+aim*Math.PI/180,0,'YXZ'))
   device.quaternion.set(q.x,q.y,q.z,q.w)
   return handstep(4)
 },{x,y,z,aim})
 const stroll=async(...points)=>{
    let here=await release(22)
    for(let [x,z] of points){
       const margin=here.scale<.5?.061:.129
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

 const slot=async(i,duration,nudge=0)=>p.evaluate(async({i,duration,nudge})=>{
    const {T}=dev
    const v=new T.Vector3()
    if(i>15)v.set(i===18?-.512:i===16?-.774:.774,.484+nudge,-1.643)
    else if(i>=8)v.set((i-11.5)*.241,-.544+nudge,-1.643)
    else if(i>=0)v.set((i%4-1.5)*.481,(i<4?.214:-.201)+nudge,-1.643)
    else v.set(0,0,-1)
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,-1),v.normalize())
    device.quaternion.set(q.x,q.y,q.z,q.w)
    return handstep(duration)
 },{i,duration,nudge})
 async function open(){
    await release()
    await slot(-1,4)
    await move(0,0,0,4)
    const pulled=await move(.012,-.217,-.004,14)
    assert(pulled.chart&&!pulled.walking&&pulled.selection===-1&&pulled.eye===2,JSON.stringify(pulled))
    return pulled
 }

 const choose=async(i,name)=>{
    await open();await shot(name+'map')
    await slot(i,3)
    const sel=await slot(i,33)
    assert(sel.selection===i&&sel.ready,JSON.stringify(sel))
    await shot(name)
    return release(13)
 }
 const status=()=>p.evaluate(()=>{
    const {j,w,T}=dev,r=w.realm,{driver:{decision:d,profile:a,guard:g},life,counter}=w.stag
    const left=new T.Vector3()
    const seen=w.vr.gripPoint(left)
    return {phase:life.phase,mode:d.mood,held:life.held,marks:[...r.marks.keys()],pos:j.pos.toArray(),
       grip:seen?+left.distanceTo(counter.picked.position).toFixed(5):null,focus:r.focus()?.key,
       flowers:w.keeper.springs.flowers.count,speed:a.v,head:g.cheek.toArray(),brow:g.crown.toArray(),
       range:j.pos.distanceTo(g.cheek),near:j.pos.distanceTo(g.crown),pear:counter.home.toArray()}
 })
 const valley=await choose(18,'stagwood')
 console.log('staging',valley.x,valley.y,valley.z,valley.clips)
 assert(!valley.sky&&!valley.clips&&Math.abs(valley.z-38.467)<.037)
 await slot(-1,8)
 const W=(x,z)=>[91.972+x,35.341+z]
 await stroll(W(-4.213,-.27),W(-4.214,-3.483),W(-3.798,-5.669))
 // Aim at a fixed point inside both mesh revisions. A small difference
 // in the stack height must not move a comparison camera.
 const pear=[89.757,12.968775,29.648]
 const fruit=(await status()).pear
 assert(Math.hypot(...fruit.map((x,i)=>x-pear[i]))<.012)
 const lamp=await p.evaluate(()=>dev.w.stag.s.bore.toArray())
 await gaze(...pear,turn);await release(14);await shot('basket')
 // The player can naturally look from the fruit to the pendant and back.
 // Sample multiple tracked pitches, at a standing height, with time moving.
 for(let [id,y] of [['base',2.531],['stem',2.789],['shade',3.118],['mount',3.93],['roof',4.88]]){
    await gaze(lamp[0],lamp[1]+y,lamp[2],turn);await release(13);await shot(id)
 }
 const tray=await gaze(...pear,turn)
 await release(12)
 console.log('tray',tray.focus)
 assert(tray.focus==='stag-pick')
 await shot('fruit')
 await tap(23);await shot('pear')
 await release(63)
 const pick=await status()
 console.log('pick',pick.phase,pick.held,pick.grip)
 assert(pick.held&&pick.grip!==null&&pick.grip<.006)
 await shot('carry')
 await stroll(W(-4.188,-3.73),W(-4.214,-.296))
 for(let y=0;y<32;y++){
    const k=await status()
    if(k.speed<=.722&&k.range<2.3&&k.mode!=='pivot')break
    await release(29)
 }
 const focus=await gaze(...(await status()).head,turn)
 console.log('here',await status())
 assert(focus.focus==='stag-offer')
 await tap(17);await shot('feeding')
 await release(29);await shot('gift')
 await release(47);await shot('taste')
 await release(131)
 const here=await status()
 assert(here.marks.includes('stag-fed'))
 const dx=here.brow[0]-here.pos[0],dz=here.brow[2]-here.pos[2],n=Math.hypot(dx,dz)
 if(n>.802)await stroll([here.brow[0]-.639*dx/n,here.brow[2]-.639*dz/n])
 await gaze(...(await status()).brow,turn)
 console.log('close-up',await status())
 await tap(66);await shot('crown')
 const end=await release(123)
 await shot('bond')
 const earned=await status()
 console.log('bond',earned,end.clips,end.eyeSpan,end.center)
 assert(earned.marks.includes('stag-touch')&&earned.flowers>=8&&!end.sky&&!end.clips&&end.eye===2&&Math.abs(end.eyeSpan-.063)<.00002&&end.center<.0001)
 data.end={flowers:earned.flowers,marks:earned.marks,clips:end.clips,eyeSpan:end.eyeSpan,centre:end.center}
 data.xrLog=await p.evaluate(()=>window.xrLog)
 await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
 assert.equal(data.lab,digest(file))
 const lines=data.route.flatMap(q=>q.eyes).flatMap(e=>e.lines)
 assert(lines.length>=16,lines.length)
 assert(!data.xrLog.length)
 data.measured={lines:lines.length,hidden:lines.filter(k=>k.hidden).length,missing:lines.filter(k=>!k.expected).length,
   max:Math.max(...lines.map(k=>k.expected?k.hidden/k.expected:0))}
 console.log('Visible ink diagnostics',data.measured)
 save()
 if(process.argv.includes('--check-ink')){
    assert.equal(lines.length,56)
    assert(lines.every(k=>k.expected>80&&!k.hidden&&!k.partial&&k.ink>.99),'Text hidden or clipped')
    assert(data.route.flatMap(q=>q.eyes).every(v=>!v.unstable&&v.peak<=2),'Readback not stable')
    assert(data.route.filter(q=>q.layout).every(q=>q.layout==='letter'))
 }
 data.finished=true;save()
},{file,locale,width:2016,height:1104,secure:true,init:require('./rig.cjs')}).catch(e=>{console.error(e);process.exitCode=1})
