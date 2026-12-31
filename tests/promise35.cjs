// Optical pinch locomotion through IWER joint poses. Use the runtime's
// two real projection matrices for the eye and boundary checks.
const assert=require('node:assert/strict'),fs=require('fs')
const promise=process.argv.includes('--gift'),limit=process.argv.includes('--dense')?1:process.argv.includes('--fast')?16:5
const stalls=process.argv.includes('--stalls'),tag=process.argv.find(q=>q.startsWith('--label='))?.slice(8)||'starlit35',capture=process.argv.includes('--capture'),dir='work/review/'+tag
assert(/^[a-z0-9_-]+$/i.test(tag))
fs.mkdirSync('work/reports',{recursive:true})
if(capture)fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 await p.waitForFunction(()=>document.body.dataset.xr==='ready')
 await p.evaluate(()=>{
    device.position.set(0,1.62,0)
    device.primaryInputMode='hand'
    device.hands.left.position.set(-.226,1.313,-.357)
    device.hands.right.position.set(.226,1.353,-.458)
 })
 if(promise){
    await p.locator('#festival').click()
    assert(await p.evaluate(()=>dev.w.festival?.attending&&dev.j.mode==='play'&&!dev.w.realm.marks.size))
 }
 await p.locator('#vrBtn').click()
 await p.waitForFunction(()=>document.body.classList.contains('vr'))
 await p.evaluate(require('./caption35.cjs'))
 if(process.argv.includes('--mooncheck'))await p.evaluate(require('./moonwatch35.cjs'))
 const begin=await p.evaluate(()=>new Promise((resolve,reject)=>{
   const {w,j,draw,blocked,T}=dev
   const labels=[]
   const baseText=CanvasRenderingContext2D.prototype.fillText
   CanvasRenderingContext2D.prototype.fillText=function(s,...args){
      if(this.canvas.width===1536&&this.canvas.height===230){labels.push(s);if(labels.length>2)labels.shift()}
      return baseText.call(this,s,...args)
   }
   const gl=w.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
   window.adapter=gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
   const ax=new T.Vector3(0,1,0),ref=new T.Vector3(32,33,-91),forward=new T.Vector3(0,0,-1)
   const local=(v)=>v.clone().applyAxisAngle(ax,.265).toArray()
   const relative=(v)=>local(v.clone().sub(ref))
   window.aim=(a,h=null)=>{
      const map=(v,devicePose)=>{
         const toward=new T.Vector3(...v).normalize().applyAxisAngle(ax,w.vr.state.turn-.265)
         const q=new T.Quaternion().setFromUnitVectors(forward,toward)
         if(devicePose===device&&window.upright)q.setFromEuler(new T.Euler(Math.asin(toward.y),Math.atan2(-toward.x,-toward.z),0,'YXZ'))
         devicePose.quaternion.set(q.x,q.y,q.z,q.w)
      }
      if(h)map(h,device)
      if(a)map(a,device.hands.right)
      device.hands.right.updatePinchValue(a?1:0)
   }
   window.records=[]

   let request=null,start=false,clips=0
   window.handstep=(n=1,dt=1/60)=>new Promise((resolve,reject)=>{
      request={n,dt,resolve,reject}
   })
   w.renderer.setAnimationLoop((ms,frame)=>{
     if(!frame||(!request&&start))return
     const N=request?.n??1,dt=request?.dt??1/60
     try{
       let active
       for(let i=0;i<N;i++){
          const input=w.vr.collect(frame,dt)
          if(!input||!w.cursors.left.hand.root.visible)return
          active=input.thrust&&local(input.thrust);j.advance(dt,input)
          if(blocked(w,...j.pos.toArray(),true))clips++
       }
       const stats=draw()
       if(window.needCapture){
           window.xrImage=w.renderer.domElement.toDataURL('image/jpeg',.981).split(',')[1]
           window.needCapture=false
       }
       let roomHint
       if(w.studyCue){
          const h=w.studyCue,t=h.localToWorld(new T.Vector3())
          const checks=[],eyes=[]
          for(let c of w.renderer.xr.getCamera().cameras){
             // ArrayCamera eyes have no scene-graph parent. getWorldPosition
             // would recompute matrixWorld from the room-scale local pose.
             const head=new T.Vector3().setFromMatrixPosition(c.matrixWorld)
             eyes.push(head.distanceTo(w.vr.viewpoint))
             for(let u of [-.631,0,.631])for(let v of [-.093,0,.093]){
                const target=h.localToWorld(new T.Vector3(u,v,0))
                const d=target.clone().sub(head)
                checks.push(w.sight(head.x,head.y,head.z,d,1,0))
             }
          }
          roomHint={center:t.toArray(),eyes,min:Math.min(...checks),checks:checks.length}
       }
       const m=w.ferry.trip()
       const r={n:N,dt,age:w.realm.elapsed('awaken'),phase:w.verse?.phase,arrival:w.ferry?.visit?.age,exchange:w.ferry?.visit?.exchange,object:w.blade.carrier.visible,inscribed:w.ferry?.visit?.letter.heart.visible,trip:w.ferry.trip()?.type,roomHint,labels:w.vr.state.hint?[...labels]:null,gl:gl.getError(),sight:(1-w.sight(j.pos.x,j.pos.y,j.pos.z,w.nodes[1].pos.clone().sub(j.pos),1,0))*w.nodes[1].pos.distanceTo(j.pos),where:relative(w.nodes[1].pos),vel:local(j.vel),xyz:relative(j.pos),view:relative(w.vr.viewpoint),arm:j.arm,flight:j.flight,state:j.motion,faces:stats.triangles,ray:local(w.cursors.right.ray),active,...w.vr.state,eye:w.renderer.xr.getCamera().cameras.length,clips,t:j.t,x:j.pos.x,y:j.pos.y,z:j.pos.z,sky:j.fly,site:j.lastSite,relief:w.readStudy?.inspect(),focus:w.realm.focus()?.key,cast:w.realm.casting?.type}
       if(m?.answer&&m.type==='call'&&m.answered)r.caption=window.reviewCaption()
       if(m?.answer&&m.type==='call'){
          const a=w.ferry.reply,mark=a.hand
          const should=m.t>1.684&&m.t<4.29
          const eyeCheck=[]
          if(mark.visible){
             const g=mark.geometry.attributes.position
             for(const c of w.renderer.xr.getCamera().cameras){
                const v=new T.Vector3(),span=[1,1,-1,-1],eye=new T.Vector3().setFromMatrixPosition(c.matrixWorld)
                let min=Infinity
                for(let i=0;i<g.count;i++){
                   v.fromBufferAttribute(g,i)
                   min=Math.min(min,v.distanceTo(eye))
                   v.project(c)
                   span[0]=Math.min(span[0],v.x);span[1]=Math.min(span[1],v.y)
                   span[2]=Math.max(span[2],v.x);span[3]=Math.max(span[3],v.y)
                }
                const lunar=window.auditLunarWire?.(g,c,eye)
                eyeCheck.push({span,min,inView:span.every(n=>Math.abs(n)<1),lunar})
             }
          }
          const near=mark.visible&&a.mark===w.realm.kunMark
          r.letter={t:m.t,id:m.id,drawn:mark.visible,glyph:w.ferry.visit.letter.glyph.visible,
             focus:w.kunEye.value.toArray(),light:w.kunSignal.value.toArray(),matching:!mark.visible||near,
             expected:should,bends:mark.visible?a.bends:[],eyeCheck,answer:m.answer}
       }
       if(!start){start=true;resolve(r);return}
       if(N>0)window.records.push(r); request.resolve(r);request=null
     }catch(e){(request?.reject||reject)(e.stack)}
   })
 }))
 let offer=null
 const take=process.argv.includes('--movie')?await require('./passage35.cjs')(p,dir):null
 const pan=process.argv.includes('--pan')
 if(pan)await p.evaluate(require('./turn35.cjs'))
 if(promise){
    await p.evaluate(limit=>{
       const tick=window.handstep
       window.handstep=async(n=1,dt=1/60)=>{
          while(n>limit){await tick(limit,dt);n-=limit}
          return tick(n,dt)
       }
    },limit)
    offer=await require('./marketpromise35.cjs')(p,dir+'/market',capture,take)
    console.log('Promise',offer.h.mark,offer.home.clips,offer.home.z)
    await p.evaluate(async()=>{
       device.hands.right.position.set(.226,1.353,-.458)
       if(window.rest35)await rest35(()=>device.quaternion.set(0,0,0,1))
       else device.quaternion.set(0,0,0,1)
       await handstep(112)
    })
 }
 const move=async(x=0,y=0,z=0,n=1,left=1,right=0)=>p.evaluate(({x,y,z,n,left,right})=>{
    device.hands.left.position.set(-.226+x,1.313+y,-.357+z)
    device.hands.left.updatePinchValue(left);device.hands.right.updatePinchValue(right)
    return handstep(n)
 },{x,y,z,n,left,right})
 const release=async(n=18)=>move(0,0,0,n,0)
 async function shot(name){
    if(!capture)return
    take?.mark(name)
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
    const look=()=>device.quaternion.set(q.x,q.y,q.z,q.w)
    if(window.rest35)await rest35(look);else look()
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
 let r
 async function stage(a,n,h=null){
   r=await p.evaluate(async([a,n,h,stalls])=>{
       const target=()=>window.aim(a,h)
       const sample=window.turn35?turn35(target,n):target()
       let q;const stride=stalls?3:1
       for(let k=0;k<n;k+=stride){sample?.(k+1);q=await window.handstep(1,Math.min(stride,n-k)/60)}
       return q
    },[a,n,h,stalls])
   assert(!r.gl&&r.eye===2)
   return r
 }
 function brief(k){console.log(k,...[r.t,r.xyz,r.view,r.vel,r.active,r.ray,r.labels,r.clips,r.dim].map(q=>JSON.stringify(q,(k,v)=>typeof v==='number'?+v.toFixed(3):v)))}
 if(process.argv.includes('--room')){
 await open()
 await shot('map')
 await gaze(3,2)
 const selected=await gaze(3,28)
 assert(selected.ready&&selected.selection===1)
 r=await release(10)
 assert(!r.chart&&!r.sky&&r.site===1)
 await stage(null,pan?22:6,[0,.35,-1]);brief('map-arrived')
 await shot('court')
 const up=[0,1,-.046]
 for(let i=0;i<38;i++){
   await stage(up,6,[0,.419,-1])
   if(i%2===0)brief('takeoff'+i)
   if(r.xyz[1]>8.17)break
 }
 // Ease toward the inner door before the five-tick forward samples.
  await stage(null,31,[0,pan?-.004:.03,-1]);brief('air')
 await shot('air')
 for(let i=0;i<20;i++){
    await stage([0,0,-1],5,[0,-.11,-1])
    if(i%2===0)brief('in'+i)
    if(r.xyz[2]<3.584)break
 }
 await stage(null,52,[0,-.12,-1]);brief('close')
 await shot('close')
 await p.evaluate(()=>device.hands.right.position.set(.41,.912,-.144))
 for(let i=0;i<5;i++){
   await stage(null,15,[0,-.12,-1])
   if(i===2||i===4){brief('held'+i);await shot('hold'+i)}
 }
 const beamEnd=await p.evaluate(()=>window.records.length)
 if(process.argv.includes('--room')){
    // From the moon relief, climb to the centre of the doorway in world
    // coordinates. All motion below is through tracked IWER joint input.
    await p.evaluate(()=>{window.upright=true})
    const room={}
    const note=async key=>{
       room[key]={...r,annals:await p.evaluate(()=>dev.w.realm.has('annals'))}
       console.log('ROOM',key,...r.xyz.map(a=>a.toFixed(3)),r.sky,r.state,r.arm,r.focus,room[key].annals,r.clips)
       await shot(key)
    }
    const travel=async(n,z=-1)=>{
       await move(0,0,0,4)
       const [x,v]=await p.evaluate(z=>{
         const v=new dev.T.Vector3(0,0,z*.251).applyAxisAngle(new dev.T.Vector3(0,1,0),dev.w.vr.state.turn-.265)
         return [v.x,v.z]
       },z)
       await p.evaluate(async({x,v,n})=>{
           device.hands.left.position.set(-.226+x,1.313,-.357+v)
           for(let i=0;i<n;i++)await handstep(1)
       },{x,v,n})
       r=await release(17)
    }
    await stage(up,23,[0,.24,-1])
    await stage(null,42,[0,-.02,-1]);await note('loft')
    await stage([0,0,-1],22,[0,-.014,-1])
    await note('threshold')
    await stage([0,0,-1],21,[0,-.026,-1])
    await stage(null,49,[0,-.092,-1]);await note('desk')
    await stage(null,pan?48:7,[0,-1,-.639])
    await move(0,0,0,5)
    r=await release(1)
    await stage(null,44,[0,-.553,-1]);await note('returnArc')
    await stage(null,163,[0,-.282,-1]);await note('stowing')
    for(let i=0;i<28&&(r.arm||r.state);i++)await stage(null,4,[0,-.237,-1])
    await note('sheathed')
    const close=process.argv.includes('--near')
    await travel(close?58:31)
    await stage(null,pan?24:6,close?[.184,-.593,-1]:[0,-.375,-1]);await note('book')
    await move(0,0,0,6)
    r=await release(16)
    await note('read')
    const head=close?[.234,-.573,-1]:[.135,-.331,-1]
    for(let [label,frame]of [['ink',27],['towers',44],['lead',46],['lamp',96],['turnPage',219],['closed',218]]){
        await stage(null,frame,head)
        await note(label)
    }
    await travel(close?51:24,1)
    const exitView=pan?144:40
    for(let i=1;i<=exitView;i++){
       const t=(1-Math.cos(Math.PI*i/exitView))*.5
       const a0=pan?Math.atan(head[0]):0,y0=pan?head[1]/Math.hypot(head[0],head[2]):-.375
       const a=a0+(Math.PI-.22-a0)*t
       await stage(null,pan?1:2,[Math.sin(a),y0+(.039-y0)*t,-Math.cos(a)])
       if(i===(pan?72:21))await note('shelf')
    }
    await note('facingOut')
    await stage([0,.012,1],40,[0,.15,1]);await note('draw')
    await stage([0,.012,1],72,[0,.112,1])
    for(let q=0;q<11&&r.xyz[2]<3.271;q++)await stage([0,.012,1],5,[0,.065,1])
    await stage(null,35,[0,.065,1]);await note('outside')
    fs.writeFileSync('work/reports/'+tag+'-room.json',JSON.stringify(room,null,1))
    if(process.argv.includes('--check')){
        assert(room.desk.sky&&room.desk.xyz[2]<-.43)
        assert(room.returnArc.arm&&room.stowing.state==='sheathe')
        assert(!room.sheathed.sky&&!room.sheathed.arm&&!room.sheathed.state)
        assert(room.sheathed.xyz[2]-room.book.xyz[2]>.43)
        assert(!room.book.annals&&room.book.focus==='chronicle'&&room.read.annals)
        if(!process.argv.includes('--prior')){
           for(let view of ['book','lead','lamp','closed'])assert(room[view].roomHint?.checks===18&&room[view].roomHint.eyes.every(a=>a>.021&&a<.055)&&room[view].roomHint.min>.998,view+' '+JSON.stringify(room[view].roomHint))
           assert(room.lamp.relief.ink===1)
           assert(!room.book.relief.active&&room.read.relief.active)
           assert(room.ink.relief.open>0&&room.towers.relief.heights[0]>room.towers.relief.heights[1])
           assert(room.lead.relief.heights.every(v=>v===1))
           assert(room.lamp.relief.mask===0&&room.lamp.relief.next===0&&room.lamp.relief.grain[0]<-.12)
           assert(room.turnPage.relief.active&&!room.closed.relief.active&&room.closed.focus==='chronicle')
        }
        assert(room.outside.sky&&room.outside.xyz[2]>3.1&&!room.outside.clips)
    }
 }
 }
// Continue after reading the actual paper atlas (or choose the clock
// immediately when running the shorter route). No position, quest or
// lamp values are set by this test. The calls below only change IWER joints.
 const size=process.argv.includes('--dense')?1:4
 const report={},roomRead=process.argv.includes('--room'),roundTrip=process.argv.includes('--round')
 await open()
 await gaze(5,3)
 const here=await gaze(5,30)
 assert(here.ready&&here.selection===3)
 r=await release(12)
 assert(!r.chart&&!r.sky&&r.site===3)
 await p.evaluate(()=>{
    window.upright=true
    const axis=new dev.T.Vector3(0,1,0)
    window.faceTarget=(X,Y,Z)=>window.aim(null,new dev.T.Vector3(X,Y,Z).applyAxisAngle(axis,.265).toArray())
    window.pinchMove=(X,Z)=>{
       const v=new dev.T.Vector3(X,0,Z).applyAxisAngle(axis,dev.w.vr.state.turn)
       const L=device.hands.left
       L.position.set(-.226+v.x,1.313,-.357+v.z)
    }
    device.hands.right.position.set(.196,1.061,-.236)
 })
 const step=async(n,dx=null,dz=0)=>p.evaluate(async([n,dx,dz,size,stalls])=>{
    let r
    if(dx!=null)window.pinchMove(dx,dz)
    if(stalls){
       for(let i=0;i<n;i+=3)r=await handstep(1,Math.min(3,n-i)/60)
    }else{
       for(let i=0;i<n;i+=size)r=await handstep(Math.min(size,n-i))
    }
    return r
 },[n,dx,dz,size,stalls])
 async function note(key,expectation){
    const q=await p.evaluate(()=>{
       const {j,w}=dev
       return {focus:w.realm.focus()?.key,climb:w.starPassage.height,season:[0,1,2,3].map(i=>w.realm.has('season-'+i)),
          dark:w.dark.value,marks:[...w.realm.marks.keys()],heading:w.vr.heading.toArray(),trip:w.ferry.trip()?.type,level:w.lifts.filter(v=>v.key.startsWith('stars')).map(v=>v.station)}
    })
    const xyz=[r.x-89,r.y-22,r.z+30]
    report[key]={...q,xyz,clips:r.clips,gl:r.gl,dim:r.dim,eye:r.eye,t:r.t,flight:r.flight,arm:r.arm}
    fs.writeFileSync('work/reports/'+tag+'-path.json',JSON.stringify(report,null,1))
    console.log(key,...xyz.map(n=>n.toFixed(3)),q.focus,q.climb.toFixed(2),q.dark.toFixed(2),q.trip,'clips',r.clips,'dim',r.dim)
    await shot(key)
    assert(!r.gl&&r.eye===2&&!r.sky&&!r.arm,key+' invalid walk')
    if(expectation)assert.equal(q.focus,expectation,key+' expected '+expectation)
    return q
 }
 async function face(dx=0,dy=0,dz=-1,n=9){
    await p.evaluate(([x,y,z])=>window.rest35?rest35(()=>window.faceTarget(x,y,z)):window.faceTarget(x,y,z),[dx,dy,dz])
    r=await step(n)
 }
 async function walk(dx,dz,label=null){
    const distance=Math.hypot(dx,dz),span=Math.round(distance/1.83*60)
    await move(0,0,0,5)
    const X=.219*dx/distance,Z=.219*dz/distance
    if(label){
       const a=59,b=123
       r=await step(a,X,Z);await note(label+'Rise')
       r=await step(b,X,Z);await note(label+'Bridge')
       r=await step(span-a-b,X,Z)
    }else r=await step(span,X,Z)
    r=await release(31)
 }
 async function tap(n=8){
    await move(0,0,0,6)
    r=await release(2)
    if(n>2)r=await step(n-2)
 }
 const start=await p.evaluate(()=>records.length)
 await face(0,.025,-1,23)
 const pond=await note('pond')
 if(roomRead)assert(pond.marks.includes('annals')&&!pond.focus)
 await face(0,.553,-1)
 await note('north','cloud-stair')
 await face(0,.043,-1)
 await walk(0,-9.91,'walk')
 let center=await note('center')
 if(roomRead)assert(!center.focus)
 assert.equal(center.climb,3.36)
 await face(-1,.027,0)
 await walk(-10.857,0)
 async function tower(east){
    const name=east?'east':'west',id='stars'+(east?'E':'W'),offset=east?2:0
    await face(0,-.225,-1)
    await note(name+'Deck','lift-'+id+'-0')
    if(!east){
       await walk(0,-.672)
       const before=await note('compass','compass')
       await tap(68);await note('turning')
       r=await step(178)
       const night=await note('night','compass')
       assert(Math.abs(night.dark-before.dark)>.975&&night.marks.includes('compass')&&!night.marks.includes('incense'))
       await tap(247)
       assert(Math.abs((await note('day','compass')).dark-before.dark)<.02)
       await walk(0,.672)
       await note('backOn','lift-'+id+'-0')
    }
    for(let i=0;i<2;i++){
       await tap(99)
       await note(name+'Ride'+i)
       r=await step(187)
       await face(-.235,-.152,-1)
       await note(name+'Floor'+i,'season-'+(offset+i))
       await tap(46)
       await note(name+'Open'+i)
       r=await step(88)
       const status=await note(name+'Lit'+i,'lift-'+id+'-'+(i+1))
       assert(status.season[offset+i])
    }
    await tap(471)
    await note(name+'Ground','lift-'+id+'-0')
 }
 await tower(false)
 await face(1,.021,0)
 await walk(10.857,0,'toEast');await note('cross')
 await walk(10.857,0)
 await tower(true)
 await face(-1,.041,0)
 await walk(-10.857,0,'toSouth');await note('south')
 await face(0,-.124,1)
 await walk(0,16.797)
 await note('dock','call-kun-0')
 async function crossing(id){
    // Set the physical trace plane at arm's reach in front of the headset.
    await face(0,-.088,id===0?1:-1,18)
    r=await p.evaluate(async([id,promise])=>{
       const f=new dev.T.Vector3(0,0,id===0?1:-1).applyAxisAngle(new dev.T.Vector3(0,1,0),dev.w.vr.state.turn)
       let r
       const count=promise?75:54
       for(let i=0;i<=count;i++){
          const a=i/count*Math.PI*2
          const u=i/count*5,k=Math.floor(u),v=u-k
          const axis=fn=>.168*((1-v)*fn(k*2.513274+.171)+v*fn((k+1)*2.513274+.171))
          const x=.077+(promise?(id?-1:1)*axis(Math.sin):.155*Math.cos(a)),y=1.384+(promise?axis(Math.cos):.142*Math.sin(a))
          device.hands.right.position.set(.493*f.x-x*f.z,y,.493*f.z+x*f.x)
          if(!i){
             device.hands.right.updatePinchValue(1)
             device.hands.left.updatePinchValue(1)
          }
          r=await handstep(1)
       }
       return r
    },[id,promise])
    await note('trace'+id)
    r=await release(23)
    const called=await note('call'+id)
    assert.equal(called.trip,'call')
    if(promise){
       await p.evaluate(()=>{device.hands.right.position.set(.161,1.014,-.177)})
       await face(0,.028,id===0?1:-1,8)
       for(const [t,key] of [[1.3,'head'],[1.867,'shine'],[2.473,'opening'],[2.967,'portrait'],[3.723,'fold'],[4.29,'remember'],[5.58,'turning'],[6.412,'reply'],[8.09,'hold']]){
          const from=await p.evaluate(()=>dev.w.ferry.trip()?.t||0)
          r=await step(Math.max(1,Math.round((t-from)*60)))
          await note(key+id)
       }
    }else r=await step(289)
    await note('moored'+id,'board-'+id)
    await face(0,-.33,id===0?1:-1,6)
    await tap(147);await note('board'+id)
    for(const [label,n]of [['launch',278],['clouds',527],['approach',589],['lastTurn',283],['land',253]]){
       r=await step(n)
       await note(label+id)
    }
    assert(report['land'+id].marks.includes(id?'return-kun':'voyage'))
    r=await step(273)
    await note('wharf'+id,'call-kun-'+(1-id))
 }
 if(roundTrip){
    await crossing(0)
    await crossing(1)
 }
 const result=await p.evaluate(()=>({gpu:window.adapter,frames:window.records,xrLog:window.xrLog,pans:window.panDiary}))
 const {frames}=result
 const atGate=frames.slice(start)
 const echo=frames.filter(f=>f.letter).map(f=>f.letter)
 const visible=echo.filter(a=>a.drawn)
 const checks=visible.flatMap(q=>q.eyeCheck)
 const views=frames.filter(q=>q.caption).flatMap(q=>q.caption)
 const sample={
    caption:{count:views.length,overlap:views.filter(v=>Math.min(...v.space)<=0).length,
       margin:[0,1,2].map(k=>Math.min(...views.map(v=>v.space[k]))),boundary:Math.min(...views.map(v=>v.border))},
    promise,letter:{samples:echo.length,seen:visible.length,both:[0,1].map(i=>visible.filter(a=>a.id===i).length),
       mismatch:echo.filter(a=>!a.matching||a.expected!==a.drawn||a.glyph===a.drawn||a.drawn&&a.bends.length!==5).length,
       eyes:checks.length,misses:checks.filter(q=>!q.inView).length,minEye:checks.length?Math.min(...checks.map(a=>a.min)):null},
    entries:frames.length,steps:frames.reduce((n,q)=>n+q.n,0),eye:frames.filter(q=>q.eye===2).length,
    clips:frames.at(-1).clips,gl:frames.filter(q=>q.gl).length,dims:frames.filter(q=>q.dim>.012).length,
    star:{entries:atGate.length,arms:atGate.filter(q=>q.arm||q.sky).length,walking:atGate.filter(q=>q.walking).length,
       competing:atGate.filter(q=>q.focus==='cloud-stair').length,
       ride:atGate.filter(q=>q.trip==='ride').length,marks:report[roundTrip?'wharf1':'dock'].marks}
 }
 const file=process.env.LAB_FILE||'work/lab.html'
 const sha=require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex')
 fs.writeFileSync('work/reports/'+tag+'.json',JSON.stringify({sha,stalls,roomRead,roundTrip,sample,offer,...result}))
 console.log(JSON.stringify(sample))
 if(process.argv.includes('--check')){
    assert.equal(sample.entries,sample.eye)
    assert(!sample.clips&&!sample.gl&&!sample.dims&&!sample.star.arms)
    assert(sample.star.walking>88&&sample.star.marks.includes('year'))
    if(roundTrip)assert(sample.star.marks.includes('return-kun')&&sample.star.ride>100)
    assert.deepEqual(result.xrLog,[])
    if(promise&&roundTrip){
       assert(offer.h.mark&&sample.star.marks.includes('starfriend'))
       assert(sample.letter.both.every(v=>v>15))
       assert(!sample.letter.mismatch&&sample.letter.minEye>1.18)
       assert.equal(sample.letter.eyes,2*sample.letter.seen)
       assert.equal(sample.letter.misses,0)
       if(process.argv.includes('--clear')){
          assert(views.length>40&&sample.caption.overlap===0&&sample.caption.boundary>.1)
       }
    }
 }
 take?.finish(sample.steps)
 await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
},{file:process.env.LAB_FILE||'work/lab.html',width:2016,height:1104,secure:true,init:require('./rig.cjs')}).catch(e=>{console.error(e);process.exitCode=1})
