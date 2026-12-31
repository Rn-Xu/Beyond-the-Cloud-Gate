// Optical pinch locomotion through IWER joint poses. Use the runtime's
// two real projection matrices for the eye and boundary checks.
const assert=require('node:assert/strict'),fs=require('fs')
const stalls=process.argv.includes('--stalls'),tag=process.argv.find(q=>q.startsWith('--label='))?.slice(8)||'sleeveFlight34',capture=process.argv.includes('--capture'),dir='work/review/'+tag
assert(/^[a-z0-9_-]+$/i.test(tag))
fs.mkdirSync('work/reports',{recursive:true})
fs.mkdirSync(dir,{recursive:true})
assert(process.argv.includes('--room')&&process.argv.includes('--near')&&!stalls,'Use --room --near --check')
// This sibling of palacexr34 records an uninterrupted shot. No direct
// camera, player, time or world-state edits. Ease the head orientation
// while travelling and execute one tracked sample for every 1/60 s step.
// Write every second completed stereo draw at native resolution.
const path=require('node:path'),cp=require('node:child_process'),ff=require('@ffmpeg-installer/ffmpeg').path
const movie='production/Film/'+tag+'.mp4'
fs.mkdirSync('production/Film',{recursive:true})
if(fs.existsSync(movie))throw Error('choose a fresh label for the take')
async function recorder(p){
   const shots=path.resolve(dir,'stereo'),times=[]
   fs.mkdirSync(shots,{recursive:true})
   let stride=0,error='',events=[]
   await p.exposeFunction('outputImage',(text,i,when)=>{
      const jpeg=Buffer.from(text,'base64')
      assert(jpeg.length>47000&&jpeg[0]===255&&jpeg[1]===216)
      assert(i===stride++)
      times.push(when)
      fs.writeFileSync(path.join(shots,String(i).padStart(5,'0')+'.jpg'),jpeg)
   })
   await p.evaluate(()=>{
      const frame=window.rawInputStep=window.handstep
      let step=0
      window.handstep=async(n=1,dt=1/60)=>{
         let q
         if(!n)return frame(n,dt)
         if(dt!==1/60)throw Error('Film requires 60 Hz inputs')
         for(let i=0;i<n;i++){
            const save=step++%2===0
            window.needCapture=save
            q=await frame(1,dt)
            if(save)await outputImage(window.xrImage,(step-1)/2,q.t)
         }
         return q
      }
      window.film=true
   })
   return {
      point:k=>events.push([stride,k]),
      end:async()=>{
         await p.evaluate(()=>{window.film=false;window.handstep=window.rawInputStep})
         assert(stride>740&&times.slice(1).every((t,i)=>Math.abs(t-times[i]-1/30)<1e-5))
         const info={width:2016,height:1104,frames:stride,times,events,rate:30}
         fs.writeFileSync(dir+'/take.json',JSON.stringify(info,null,1))
         console.log('TAKE',stride,times[0],times.at(-1),events)
      }
   }
}
function encode(){
 const f=JSON.parse(fs.readFileSync(dir+'/take.json','utf8'))
 const proc=cp.spawnSync(ff,['-loglevel','error','-nostdin','-framerate','30','-i',dir+'/stereo/%05d.jpg','-frames:v',String(f.frames),'-an',
    '-vf','scale=iw:ih:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
    '-c:v','libx264','-crf','16','-preset','fast','-threads','3','-profile:v','high','-level:v','4.2',
    '-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-movflags','+faststart',movie],
    {encoding:'utf8',windowsHide:true})
 assert.equal(proc.status,0,proc.stderr)
 console.log(movie,fs.statSync(movie).size)
}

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
       const r={n:N,dt,roomHint,labels:w.vr.state.hint?[...labels]:null,gl:gl.getError(),sight:(1-w.sight(j.pos.x,j.pos.y,j.pos.z,w.nodes[1].pos.clone().sub(j.pos),1,0))*w.nodes[1].pos.distanceTo(j.pos),where:relative(w.nodes[1].pos),vel:local(j.vel),xyz:relative(j.pos),view:relative(w.vr.viewpoint),arm:j.arm,flight:j.flight,state:j.motion,faces:stats.triangles,ray:local(w.cursors.right.ray),active,...w.vr.state,eye:w.renderer.xr.getCamera().cameras.length,clips,t:j.t,x:j.pos.x,y:j.pos.y,z:j.pos.z,sky:j.fly,site:j.lastSite,relief:w.readStudy?.inspect(),focus:w.realm.focus()?.key,cast:w.realm.casting?.type}
       if(!start){start=true;resolve(r);return}
       if(N>0)window.records.push(r); request.resolve(r);request=null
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
 await open()
 await shot('map')
 await gaze(3,2)
 const selected=await gaze(3,28)
 assert(selected.ready&&selected.selection===1)
 let r=await release(10)
 assert(!r.chart&&!r.sky&&r.site===1)
 async function stage(a,n,h=null){
   r=await p.evaluate(async([a,n,h,stalls])=>{
     if(!window.film){
        window.aim(a,h)
        let q
        for(let k=0;k<n;k++)q=await window.handstep(1)
        return q
     }
     const getHead=()=>{const {x,y,z,w}=device.quaternion;return new dev.T.Quaternion(x,y,z,w)}
     const prev=getHead()
     window.aim(a,h)
     const next=getHead(),T=dev.T
     const from=new T.Quaternion(prev.x,prev.y,prev.z,prev.w),to=new T.Quaternion(next.x,next.y,next.z,next.w)
     const q=from.clone(),length=Math.min(32,n)
     let data
     for(let k=0;k<n;k++){
        const at=Math.min(1,(k+1)/length)
        const u=n<=4?at:at*at*(3-2*at)
        q.slerpQuaternions(from,to,u)
        device.quaternion.set(q.x,q.y,q.z,q.w)
        data=await window.handstep(1)
     }
     return data
   },[a,n,h,stalls])
   assert(!r.gl&&r.eye===2)
   return r
 }
 function brief(k){console.log(k,...[r.t,r.xyz,r.view,r.vel,r.active,r.ray,r.labels,r.clips,r.dim].map(q=>JSON.stringify(q,(k,v)=>typeof v==='number'?+v.toFixed(3):v)))}
 await stage(null,6,[0,.35,-1]);brief('map-arrived')
 await shot('court')
 const slate=await recorder(p)
 slate.point('court')
 await stage(null,56,[0,.335,-1])
 const up=[0,1,-.046]
 for(let i=0;i<38;i++){
   await stage(up,6,[0,.419,-1])
   if(i%2===0)brief('takeoff'+i)
   if(r.xyz[1]>8.17)break
 }
 await stage(null,31,[0,.03,-1]);brief('air')
 await shot('air');slate.point('air')
 for(let i=0;i<20;i++){
    await stage([0,0,-1],5,[0,-.11,-1])
    if(i%2===0)brief('in'+i)
    if(r.xyz[2]<3.584)break
 }
 await stage(null,52,[0,-.12,-1]);brief('close')
 await shot('close');slate.point('close')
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
       slate.point(key)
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
    await stage(null,24,[0,-1,-.639])
    await move(0,0,0,5)
    r=await release(1)
    await stage(null,44,[0,-.553,-1]);await note('returnArc')
    await stage(null,163,[0,-.282,-1]);await note('stowing')
    for(let i=0;i<28&&(r.arm||r.state);i++)await stage(null,4,[0,-.237,-1])
    await note('sheathed')
    const close=process.argv.includes('--near')
    await travel(close?58:31)
    await stage(null,25,close?[.184,-.593,-1]:[0,-.375,-1]);await note('book')
    await move(0,0,0,6)
    r=await release(16)
    await note('read')
    const head=close?[.234,-.573,-1]:[.135,-.331,-1]
    for(let [label,frame]of [['ink',27],['towers',44],['lead',46],['lamp',96],['turnPage',219],['closed',218]]){
        await stage(null,frame,head)
        await note(label)
    }
    await travel(close?51:24,1)
    for(let i=1;i<=80;i++){
       const t=(1-Math.cos(Math.PI*i/80))*.5,a=t*(Math.PI-.22)
       await stage(null,3,[Math.sin(a),-.375+.414*t,-Math.cos(a)])
       if(i===40)await note('shelf')
    }
    await note('facingOut')
    await stage([0,.012,1],40,[0,.15,1]);await note('draw')
    await stage([0,.012,1],72,[0,.112,1])
    for(let q=0;q<11&&r.xyz[2]<3.271;q++)await stage([0,.012,1],5,[0,.065,1])
    await stage(null,68,[0,.065,1]);await note('outside')
    await slate.end()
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
    await open()
    await gaze(3,2);await gaze(3,28)
    await release(10)
    await stage(null,3,[0,.19,-1])
    await move(0,0,0,4)
    for(let i=0;i<7;i++){
      r=await move(0,0,-.26,26)
      brief("walk"+i)
      if(r.xyz[2]<4.43)break
    }
    await release(28)
    await shot('approach')
    const before=await p.evaluate(()=>dev.w.nodes[1].when)
    await move(0,0,0,6)
    r=await release(12)
    brief("after tap")
    const after=await p.evaluate(()=>dev.w.nodes[1].when)
    console.log('bell',before,after)
    await shot('chime')
 const result=await p.evaluate(()=>({gpu:window.adapter,frames:window.records}))
 const {frames}=result
 const byBeam=frames.slice(0,process.argv.includes('--room')?beamEnd:frames.length).filter(f=>f.sky&&f.xyz[1]>8.5&&f.xyz[2]<4.05)
 const cue=q=>q.labels?.[0]
 const sample={
    labelsAbove:byBeam.filter(q=>q.focus==='bell'||cue(q)==='叩响天钟').length,
    byBeam:byBeam.length,
    lastOccluder:byBeam.at(-1)?.sight,
    flight:frames.filter(q=>q.sky&&cue(q)==='御剑').length,
    walkInFlight:frames.filter(q=>q.sky&&q.labels?.[1]?.includes('推左手往前走')).length,
    clips:frames.at(-1).clips,
    warning:frames.filter(q=>q.dim>.012).length,
    impact:after>before
 }
 const file=process.env.LAB_FILE||'work/lab.html'
 const sha=require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex')
 fs.writeFileSync('work/reports/'+tag+'.json',JSON.stringify({sha,stalls,sample,...result,before,after}))
 console.log(JSON.stringify(sample))
 if(process.argv.includes('--check')){
   assert(frames.every(q=>!q.gl&&q.eye===2))
   assert(byBeam.length>=30&&byBeam.at(-1).sight>2&&byBeam.at(-1).xyz[2]<3.21)
   assert(sample.flight>0&&!sample.labelsAbove&&!sample.walkInFlight&&!sample.clips&&!sample.warning&&sample.impact)
   assert(!byBeam.at(-1).hint)
 }
 await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
},{file:process.env.LAB_FILE||'work/lab.html',width:2016,height:1104,secure:true,init:require('./rig.cjs')}).then(encode).catch(e=>{console.error(e);process.exitCode=1})
