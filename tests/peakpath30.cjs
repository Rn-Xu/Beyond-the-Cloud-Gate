// No position, pose, clock or inventory writes. Enter at the public Turtle
// Market destination, use normalized Journey controls, walk and come back.
// The chosen summit landing is clear for a full standing capsule. Forced
// LOD reference renders are separate and are never included in timing.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs')
const mobile=process.argv.includes('--mobile'),visual=process.argv.includes('--capture')
const every=process.argv.includes('--every'),exact=process.argv.includes('--mesh')
const lens=process.argv.includes('--lens')
if(lens)assert(every&&exact&&!mobile,'Use --lens with --every --mesh on the desktop build')
const tag=process.argv.find(q=>q.startsWith('--label='))?.slice(8)||'windward'
assert(/^[a-zA-Z0-9_-]+$/.test(tag))
const dir='work/review/'+tag
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 if(exact)await p.addScriptTag({path:'tests/treeblade30.js'})
 if(lens)await p.addScriptTag({path:'tests/returnlens30.js'})
 const data=await p.evaluate(({visual,every,exact,lens})=>{
   const playback=lens?captureReturnLens(dev):null
   const {w,T,j,platform,blocked,draw}=dev,dt=1/60,gl=w.renderer.getContext()
   const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x)),limit=x=>Math.max(-1,Math.min(1,x))
   const {sin,cos,abs,atan2,hypot}=Math
   const round=x=>+x.toFixed(5),arr=v=>v.toArray().map(round)
   const levels=w.ranges.filter(q=>q.o.name.includes('松干与盘根'))
   const tree=levels[0]?.o,frames=[],fringe=[],shots=[],issues=[],inputs=[]
   const trail={steps:0,images:0,meters:0,maxStep:0,blocked:0,ghost:0,invalid:0,flight:0,minScale:1,hits:0,touches:0,ground:0}
   const P=new T.Vector3(),D=P.clone(),compare=exact?summitTrace(dev):null
   function checkBody(){
      const {x,y,z}=j.pos
      if(blocked(w,x,y,z,!j.fly)){
         if(!trail.blocked)issues.push(['body',trail.steps,arr(j.pos),j.motion])
         trail.blocked++
      }
   }
   function audit(){
      const {x,y,z}=j.pos
      compare?.observe(j,trail.steps)
      playback?.capture(trail.steps)
      if(!j.arm&&w.blade.carrier.visible&&!w.blade.offering)trail.ghost++
      if(j.arm&&w.blade.carrier.visible){
         const s=w.blade.o.scale.x*w.blade.carrier.scale.x
         if(!Number.isFinite(s)||s<=0)trail.invalid++
         if(j.arm>.999&&!j.motion&&j.fly){
            trail.flight++
            trail.minScale=Math.min(trail.minScale,s)
         }
         for(const [o,row] of [[w.blade.o,[[0,0,-5.655],[0,0,1.731],[1.118,0,-.557],[-1.118,0,-.557],[-.15,.014,-3.426],[.15,.014,-3.426]]],
           [w.blade.sheath,[[0,0,-5.48],[.411,.095,0],[-.411,.095,0],[.277,.112,-3.35],[-.277,.112,-3.35]]]]){
            if(!o.visible)continue
            o.updateWorldMatrix(true,false)
            for(const local of row){
               P.fromArray(local).applyMatrix4(o.matrixWorld);D.subVectors(P,j.pos)
               trail.touches++
               const d=w.collision.cast(x,y,z,D,1,0)
               if(d<.9999){
                  if(!trail.hits)issues.push(['blade',trail.steps,arr(j.pos),j.motion,d,arr(P)])
                  trail.hits++
               }
            }
         }
      }
   }
   function mark(name){
      const spot={name,t:round(j.t),pos:arr(j.pos),yaw:round(j.yaw),pitch:round(j.pitch),fly:j.fly,arm:j.arm,motion:j.motion,rock:!!j.floor?.rock,step:trail.steps}
      frames.push(spot)
      playback?.mark(name,trail.steps)
      if(visual)shots.push([name,w.renderer.domElement.toDataURL('image/jpeg',.966).split(',')[1]])
   }
   const view=tree?tree.onBeforeRender.bind(tree):null
   let calls=0
   if(tree)tree.onBeforeRender=function(r,s,c,g,...args){
      if(c===w.eye)calls++
      return view(r,s,c,g,...args)
   }
   function ref(){
      // Compare full-detail and selected-index images at actual distances.
      const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
      const raw=()=>{const a=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a);return a}
      const a=raw(),prev=levels.map(v=>v.range)
      let b
      try{for(const q of levels)q.range=1e5;w.lens.picture();b=raw()}
      finally{levels.forEach((v,i)=>v.range=prev[i])}
      let peak=0,changed=0,sum=0,high=0
      for(let i=0;i<a.length;i+=4){
         const k=Math.max(abs(a[i]-b[i]),abs(a[i+1]-b[i+1]),abs(a[i+2]-b[i+2]))
         peak=Math.max(peak,k);sum+=k;if(k>5)changed++;if(k>64)high++
      }
      return {W,H,peak,changed,high,mean:round(sum/(W*H))}
   }
   let last=null,label='',ending=false
   const pose=()=>{
      const before=calls
      draw()
      trail.images++;audit()
      if(!tree||ending||!visual)return
      const d=levels[0].bounds.distance(j.pos)
      const focus=w.lastSiteFocus||1
      const level=levels.filter(q=>d>Math.max(31.25,q.range*focus)).length
      if(last!==level){
         const test={step:trail.steps,dist:round(d),focus:round(focus),level,drawn:calls>before,pos:arr(j.pos)}
         test.match=ref()
         fringe.push(test);last=level
      }
   }
   function tick(v={}){
      const before=j.pos.clone()
      j.advance(dt,v)
      const d=before.distanceTo(j.pos);trail.steps++;trail.meters+=d;trail.maxStep=Math.max(d,trail.maxStep)
      if(trail.steps%6===0)inputs.push([trail.steps,arr(j.pos),j.fly,j.motion,j.arm,round(j.yaw),round(j.pitch)])
      checkBody()
      if(every)pose()
      else if(!visual){if(trail.steps%24===0)pose()}
      else if(trail.steps%3===0)pose()
   }
   function frame(key){if(!every)pose();mark(key)}
   const aim=(x,y,z)=>{
      const dx=x-j.pos.x,dz=j.pos.z-z
      return {turn:limit(wrap(atan2(dx,dz)-j.goalYaw)*9),tilt:limit((atan2(y-j.pos.y,hypot(dx,dz))-j.goalPitch)*9)}
   }
   function rest(n,look){for(let i=0;i<n;i++)tick(look?aim(...look):{})}
   function move(to,look,walk=false){
      let reached=false
      for(let k=0;k<512;k++){
         let [x,y,z]=to,dx=x-j.pos.x,dy=walk?0:y-j.pos.y,dz=z-j.pos.z
         if(hypot(dx,dy,dz)<.037&&j.vel.length()<.21){reached=true;break}
         const v=walk?3.341:13.871,kp=walk?5.76:2.882,kd=walk?.213:.479
         dx=(dx*kp-j.vel.x*kd)/v;dz=(dz*kp-j.vel.z*kd)/v;dy=(dy*kp-j.vel.y*kd)/v
         const yaw=j.yaw,pitch=walk?0:j.pitch,F=(sin(yaw)*dx-cos(yaw)*dz)/Math.max(.3,cos(pitch))
         const R=cos(yaw)*dx+sin(yaw)*dz,U=dy-(abs(pitch)<.047?0:sin(pitch))*F
         const k0=1/Math.max(1,abs(F),abs(R),abs(U))
         tick({f:F*k0,right:R*k0,up:U*k0,...aim(...look)})
      }
      rest(22,look)
      if(!reached){issues.push(['stuck',label,to,arr(j.pos),j.motion]);throw Error('cannot reach '+label)}
   }
   function find(){
      let best=-Infinity,pick=null
      for(let i=0;i<32;i++)for(let span=1.36;span<3.25;span+=.127){
         const a=i*Math.PI/16,dx=cos(a),dz=sin(a),x=-102+span*dx,z=46+span*dz
         const floor=platform(w,x,z,31)
         if(!floor?.rock||floor.y<24.71)continue
         const y=floor.y+1.65
         let ok=true
         for(let t=0;t<7.5;t+=.173)if(blocked(w,x,y+t,z)){ok=false;break}
         if(!ok)continue
         for(const side of [-1,1]){
            let len=0
            for(let n=1;n<=18;n++){
               const u=x-dz*side*n*.079,v=z+dx*side*n*.079,h=platform(w,u,v,31)
               if(!h?.rock||abs(h.y-floor.y)>.37||blocked(w,u,h.y+1.65,v,true))break
               len+=.079
            }
            const score=len*2+.6*floor.y+.38*dz-.077*span+.1*dx
            if(len>=.948&&score>best){
               pick={at:[x,33.184,z],walk:[x-dz*side*(len-.12),0,z+dx*side*(len-.12)],y,score}
               best=score
            }
         }
      }
      return pick
   }
   const summit=[-102,27.141,46],market=[-84,28.381,101.3]
   let spot=null
   try{
      j.start('play')
      if(!w.memory.market())throw Error('market closed')
      w.sky.set(false,0)
      rest(17);frame('depart')
      const home=arr(j.pos)
      j.rideAction();rest(166);frame('rise')
      const to=(name,pt,focus,walk=false)=>{label=name;move(pt,focus,walk);frame(name)}
      to('overhead',[home[0],40.29,home[2]],summit)
      to('between',[-96.73,38.318,73.369],summit)
      spot=find()
      if(!spot)throw Error('no clear summit')
      to('fall',spot.at,summit)
      if(!j.land(false))throw Error('landing refused')
      rest(104,summit);frame('circle')
      rest(187,summit);frame('land')
      j.rideAction();rest(102,summit);frame('sheathed')
      const at=j.pos.clone()
      to('walk',spot.walk,summit,true);trail.ground=at.distanceTo(j.pos)
      rest(44,[-102,25.83,46]);frame('roots')
      to('back',at.toArray(),summit,true)
      rest(149,market);frame('turn')
      j.rideAction();rest(168,market);frame('call')
      ending=true
      to('lift',[j.pos.x,39,j.pos.z],market)
      to('sea',[-96.73,39,73.369],market)
      to('above',[home[0],39,home[2]],market)
      if(!j.land(true))throw Error('landing at home refused')
      rest(394,market);frame('home')
      trail.home=hypot(j.pos.x-home[0],j.pos.z-home[2],j.pos.y-home[1])
   }catch(e){issues.push(e.message)}
   return {frames,trail,mesh:compare?.out,playback:playback?.data,shots,inputs,spot,issues,fringe,err:gl.getError(),view:{width:gl.drawingBufferWidth,height:gl.drawingBufferHeight}}
 },{visual,every,exact,lens})
 if(data.playback){
    const {geometry,sequence}=data.playback
    const page=process.env.LAB_FILE||'work/lab.html'
    const lab=require('node:crypto').createHash('sha256').update(fs.readFileSync(page)).digest('hex')
    fs.writeFileSync(dir+'/playback.json',JSON.stringify({lab,geometry,sequence}))
    console.log('Recorded frames',sequence.length,sequence[0]?.step,sequence.at(-1)?.step,geometry.map(q=>[q.verts,q.count]))
    delete data.playback
 }
 for(let [k,value] of data.shots)fs.writeFileSync(dir+'/'+k+'.jpg',Buffer.from(value,'base64'))
 delete data.shots
 fs.writeFileSync(dir+'/path.json',JSON.stringify(data,null,1))
 console.table(data.frames.map(({name,pos,fly,arm,motion,rock})=>({name,pos,fly,arm,motion,rock})))
 console.log('Journey',JSON.stringify(data.trail),JSON.stringify(data.issues).slice(0,752),JSON.stringify(data.fringe))
 if(exact){
    const m=data.mesh
    const {gaps,...summary}=m
    const circle=data.frames.find(q=>q.name==='circle')?.step
    console.log('Terrain clearance',JSON.stringify(summary),gaps.find(q=>q[0]===circle))
    assert(!m.hits&&(!every||m.samples>200)&&m.meshes>m.samples&&m.movableFaces>100&&m.skipped.length===0)
 }
 assert.equal(data.err,0)
 assert.deepEqual(data.issues,[])
 const at=k=>data.frames.find(v=>v.name===k)
 assert(at('rise').fly&&at('call').fly)
 assert(at('land').rock&&!at('land').fly&&at('land').arm>.997)
 assert(!at('sheathed').arm&&!at('walk').arm&&at('walk').rock)
 assert(!at('home').fly&&!at('home').arm)
 assert.equal(data.trail.invalid+data.trail.ghost,0)
 assert(data.trail.flight>12&&data.trail.minScale>0)
 if(every)assert.equal(data.trail.images,data.trail.steps)
 assert(data.trail.ground>.76&&data.trail.home<.16)
 assert(data.trail.touches>500&&!data.trail.blocked&&!data.trail.hits)
 assert(data.trail.maxStep<.266)
 if(visual)assert(data.fringe.length>=2&&data.fringe.every(x=>x.match.high/(x.match.W*x.match.H)<.0002))
},{width:mobile?393:1600,height:mobile?852:900,mobile})
