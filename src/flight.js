import {T,PI,tau,half,rad,sin,cos,hypot,sqrt,abs,clamp,mod,lerp,smooth,vec,col,rng,floor,max,min,damp,wrap} from './base'
import {sites,GATE,localToWorld} from './locations'
import {tour,duration,lessonTime,sequence} from './tour'
import {power} from './ride'
import {bed,belowOrchard} from './basin'
import {inWell} from './seawell'
import {bendStep} from './bowview'
import {footing,clearFooting,noRoom} from './footwork'
import {diving} from './swimming'
const eye=1.65,ct=cos(GATE.turn),st=sin(GATE.turn)
export function gateX(x,z){return ct*(x-GATE.x)-st*(z-GATE.z)}
export function gateZ(x,z){return st*(x-GATE.x)+ct*(z-GATE.z)}
function within(x,z,b,r=0){
 const dx=x-b.x,dz=z-b.z,w=b.rx+r,h=b.rz+r
 return abs(dx)<=w&&abs(dz)<=h&&(!(b.kind==='cyl'||b.circle)||dx*dx/(w*w)+dz*dz/(h*h)<=1)
}
export function platform(w,x,z,ceiling=1000){
 let gx=gateX(x,z)+GATE.x,gz=gateZ(x,z)+GATE.z,hit=null
 for(const b of w.floors){
  if(b.off||!b.basin&&!b.slope&&!b.top&&(b.y>ceiling||(hit&&b.y<hit.y)))continue
  const X=b.rotate?gx:x,Z=b.rotate?gz:z
  if(!within(X,Z,b))continue
  if(b.top){
    const dx=abs(X-b.x),dz=abs(Z-b.z),{r,h}=b.top
    const v=clamp(min(1-dz/b.rz,(b.rx-dx)/(b.rx-r)))
    if(v>(b.top.extent??1))continue
    const u=min(1,dx/max(.01,b.rx+(r-b.rx)*v),dz/max(.01,b.rz*(1-v)))
    const y=b.y+.141+h*(v*(.46+.54*v)+(.413-.31*v-.103*v*v)*u**6)
    if(y<=ceiling&&(!hit||y>hit.y))hit={...b,y}
    continue
  }
  if(b.basin){
    if(b.basin===3&&inWell(X-b.x,Z-b.z))continue
    const y=b.y+bed(b.basin,X-b.x,Z-b.z)
    if(y<=ceiling&&(!hit||y>hit.y))hit={...b,y}
    continue
  }
  if(!b.slope){hit=b;continue}
  const height=b.y+(X-b.x)*b.slope.x+(Z-b.z)*b.slope.z
  if(height<=ceiling&&(!hit||height>hit.y))hit={...b,y:height}
 }
 if(w.foothold)hit=w.foothold(x,z,ceiling,hit)
 if(w.collision?.terrain)hit=w.collision.terrain(x,z,ceiling,hit)
 return w.petalWay?.active?w.petalWay.floorAt(x,z,ceiling,hit):hit
}
export function blocked(w,x,y,z,walk=false,ignore=null,margin=0){
 let gx=gateX(x,z)+GATE.x,gz=gateZ(x,z)+GATE.z
 for(let b of w.blocks){
  if(b.off)continue
  let X=b.rotate?gx:x,Z=b.rotate?gz:z
  if(b.kind==='gate'){
   const dx=X-b.x,dz=Z-b.z,dy=y-b.y
   // A small solid core for positions deep inside the rock. The gridded
   // vault triangles handle both openings and the flared tunnel. Its middle
   // is 2.85 m wider than the entrance and the cliff faces are uneven.
   if(abs(dz)<6.21&&abs(dx)<17.9&&dy>=-15.15&&dy<19.71&&hypot(dx,dy)>=12.21)return b
  }else if(b.kind==='island'){
    if(y>=b.y+1.228||y<b.y-b.h)continue
    let h=clamp((b.y-y+1)/b.h),r=1.003-.87*smooth(h,.128,1.1)
    if(((X-b.x)/b.rx)**2+((Z-b.z)/b.rz)**2<r*r)return b
  }else{
    if(y>b.y+(walk?1.35:1.362))continue
    if(y+.172<b.low){
      if(!b.keel||y+.172<b.low-b.keel)continue
      const k=(b.low-y-.172)/b.keel,s=.966-.966*k
      if(abs(X-b.x)<b.rx*s+.212&&abs(Z-b.z)<b.rz*s+.212)return b
      continue
    }
    // Allow enough standing room for the blade and a tracked hand around moving relics.
    if(within(X,Z,b,(walk?.205:.246)+margin+(walk?(b.walkBerth??b.berth??0):(b.berth||0))))return b
  }
 }
 if(w.stag&&ignore!==w.stag){
   const deer=w.stag.test(x,y,z,walk)
   if(deer)return deer
 }
 return w.instrument?.test(x,y,z,walk)??w.smith?.test(x,y,z,walk)??w.smith?.wheel?.test(x,y,z,walk)??w.reef?.test(x,y,z,walk)??w.finContact?.(x,y,z,walk)??w.collision?.body(x,y,z,walk,false,0,1,margin)??null
}
// A sword can skim the underside of a sloped eave. Only bias its
// velocity if a probe with the *full body* fits just below a head-height
// triangle. Never move through the mesh, bypass a seal, or crouch on foot.
function skim(j,requested,dt){
 const w=j.w,P=j.pos,V=j.vel,h=hypot(requested.x,requested.z)
 if(h<.29||V.y<-.22||P.y-(j.floor?.y??-99)<eye+.243||!w.collision)return
 const dx=requested.x/h,dz=requested.z/h,speed=hypot(V.x,V.z)
 const reach=clamp(.193+max(dt,.052)*speed,.216,1.087)
 const ceiling=P.y+clamp(V.y*dt,.025,.123)
 let drop=0
 for(let i=1;i<=3;i++){
    const a=reach*i/3,x=P.x+dx*a,z=P.z+dz*a
    const top=w.collision.body(x,ceiling,z,false,true,.316)
    if(top>=.312)continue
    // A vertical slab is still solid at the lower test height.
    const low=P.y-.434
    if(blocked(w,x,low,z)||blocked(w,P.x,low,P.z))continue
    let limit=ceiling
    const head=w.collision.body(x,limit,z)
    if(!head){if(V.y>0)V.y=0;continue}
    if(head.y<P.y-.139)continue
    let safe=low
    for(let m=0;m<4;m++){
       const mid=(limit+safe)*.5
       if(w.collision.body(x,mid,z))limit=mid
       else safe=mid
    }
    if(V.y>0)V.y=0
    drop=max(drop,P.y-safe+.021)
 }
 if(drop>.001)V.y=-min(j.vr?.972:2.184,drop/dt,.429+14*drop)
}
// Protect the straight span between display samples as well as the
// short physical steps. In the footprint of the dish, sample at most
// 42 mm apart. For the 194 mm capsule, hypot(.194,.021) - .194
// is under 1.14 mm. A 1.16 mm allowance covers the chord between
// those samples, without replacing the twelve lobes with a wall.
function clearRim(w,plate,start,x,y,z){
 const dx=x-start.x,dy=y-start.y,dz=z-start.z
 if(abs(x-plate.x)>1.393||abs(z-plate.z)>1.393)return true
 const n=Math.ceil(hypot(dx,dy,dz)/.042)
 for(let i=n;i>=1;i--){
    const u=i/n
    if(blocked(w,start.x+u*dx,start.y+u*dy,start.z+u*dz,true,null,.00116))return false
 }
 return true
}
// A player pressed right up against the offering bowl can start a
// sideways step a few millimetres inside the adjacent scallop. Dropping
// X or Z independently then removes all motion. Try small rotations away
// from the rim, preserving only the velocity along that tangent. Each
// trial still goes through the ordinary floor, toe and capsule checks.
const ways=[.069,.156,.269,.408,.578,.781,.988].map(a=>[cos(a),sin(a)])
function roundDish(plate,pos,dx,dz,move){
 const x=pos.x-plate.x,z=pos.z-plate.z,r2=x*x+z*z
 if(r2>1.37**2||r2<.59**2||abs(pos.y-plate.y)>1.42)return false
 const cross=z*dx-x*dz
 // Pushing straight into the dish must stop. Don't choose a side for
 // the visitor, or use sliding during landing, flight, or idle drift.
 if(cross*cross<.4225*r2*(dx*dx+dz*dz))return false
 const side=Math.sign(cross)
 for(const [c,s] of ways){
    const xx=(dx*c-side*dz*s)*c,zz=(dz*c+side*dx*s)*c
    if(move(xx,zz))return true
 }
 return false
}
const targets=[{id:0,zh:'穿越天门',en:'Fly through the gate',pos:vec(32,13,-91)}]
export class Journey {
 constructor(w){
  this.w=w;this.pos=vec();this.vel=vec();this.speed=0;this.t=0
  this.mode='title';this.begun=false;this.pathTime=0;this.path='';this.fly=false;this.flight=1;this.arm=1
  this.turn=0;this.zoom=0;this.step=0;this.stepDistance=0;this.inputLock=0;this.actionTime=-100;this.landing=false
  this.saved=new Set();this.lastSite=0;this.vr=false;this.tourEpoch=0;this.eyeH=eye
  this.goalYaw=this.goalPitch=0;this.lastGate=-100;this.dragon=-1000;this.loft=0
  this.dive=diving(this,platform,blocked)
  this.notify=()=>{};this.startTrail=0;this.at(0)
  this.targets=[targets[0],...w.nodes.slice(1)]
 }
 at(i=0){
  this.boarding=null;this.bow=this.zoom=this.dip=0
  this.w.leap?.clear()
  let [x,y,z,yaw,pitch]=sites[i].spawn
  this.dive.reset()
  this.w.edition?.cancel()
  this.w.petalWay?.stop(true)
  if(this.w.ship?.piloting)this.w.ship.anchor(true)
  this.w.festival?.stop();this.w.angling?.reset();this.w.borrow?.reset();this.w.ink?.reset();this.w.inkroad?.release();this.w.moon?.reset();this.riding=null
  this.pos.set(x,y,z);this.vel.set(0,0,0);this.speed=0
  this.w.movingParts?.forEach(m=>m.update(this.pos,0,true))
  this.goalYaw=this.yaw=yaw;this.goalPitch=this.pitch=pitch
  this.dock=-1;this.prepare=false;this.bladeHand=1;this.turn=0;this.startTrail++;this.lastSite=i;this.landing=false;this.floor=platform(this.w,x,z,y+.13)
  this.depth=0;this.bathing=null;this.wetFoot=0;this.motion='';this.stow=0;this.stowOnCatch=false;this.catchTime=0
  this.actionTime=this.liftAt=-100;this.liftSpan=1.13
 }
 resetEvents(){
  this.w.sky.set(false,0);this.saved.clear();this.lastGate=-100;this.dragon=-1000;this.loft=0
  for(let n of this.w.nodes)if(n){n.when=-100;n.previousStrike=-100;n.active=false;n.accents=[];n.turns=0}
 }
 setMode(mode){
  this.mode=mode;this.notify('mode',mode)
 }
 start(kind='lesson'){
  this.at();this.w.realm?.start(kind);this.begun=true;this.fly=false;this.zoom=0;this.pathTime=0;this.tourEpoch=this.t;this.path=''
  if(kind==='watch'||kind==='lesson'){
   if(kind==='watch')this.resetEvents()
   this.path=kind;this.arm=this.flight=1;this.fly=true
   this.setMode('tour')
  }else{
   this.arm=this.flight=0;this.setMode('play')
   if(kind==='explore')this.home()
  }
  this.notify('start',kind)
 }
 takeOver(){
  if(this.mode!=='tour')return
  // A spectator's automatic strikes are a preview. Keep the player's
  // discoveries independent even when taking over mid-flight.
  if(this.path==='watch')this.w.realm?.start('play')
  if(this.w.realm)this.w.realm.active=true
  this.path='';this.fly=true;this.goalYaw=this.yaw;this.goalPitch=this.pitch;this.vel.set(0,0,0)
  this.setMode('play');this.notify('control')
 }
 titlePose(){
  // Take a step past the pavilion's eave on portrait displays. Both the
  // sword and the listener remain attached to the same point of view.
  const narrow=this.w.eye.aspect<1,t=this.t
  this.pos.set((narrow?-.092:-.892)+.045*sin(.441*t),1.65+.018*sin(.483*t),narrow?-3.297:-2.032+.024*sin(.27*t))
  this.yaw=.017+.009*sin(.34*t);this.pitch=(narrow?-.063:.034)+.007*sin(.531*t)
  this.speed=0
 }
 title(){
  this.w.sky.set(false,0);this.at();this.fly=false;this.begun=false;this.path='';this.arm=this.flight=1;this.setMode('title');this.titlePose()
 }
 home(){
   this.path='';this.begun=true;this.at(0);this.fly=false;this.flight=this.arm=0
   this.pos.set(.009,1.712,26.483);this.goalYaw=this.yaw=PI;this.pitch=this.goalPitch=.072
   this.floor=platform(this.w,this.pos.x,this.pos.z,2.1);if(this.floor)this.pos.y=this.floor.y+eye
   this.setMode('play');this.notify('home')
 }
 warp(i){
  this.path='';this.begun=true;this.at(i);this.fly=false;this.flight=0
  // Atlas destinations are walking starts, not a continuation of the previous flight.
  this.arm=0
  this.setMode('play');this.notify('arrive',i)
 }
 approach(){
  this.path='';this.begun=true;this.at(0);this.pos.set(25.576,13,-67.31)
  this.yaw=this.goalYaw=.265;this.pitch=this.goalPitch=0
  this.fly=true;this.flight=this.arm=1;this.floor=null;this.actionTime=-100
  this.setMode('play');this.notify('approach')
 }
 // One input for the labelled button. Descending to a terrace with C leaves the
 // sword ready to ride. Explicitly putting it away also requests a landing.
 rideAction(){
  if(this.boarding){this.boarding=null;return}
  if(this.w.leap?.busy)return
  this.w.leap?.cancel()
  if(this.dive.toggle())return
  if(this.w.borrow?.on)return this.w.borrow.restore()
  if(this.mode==='tour'){this.takeOver();return}
  if(this.fly)return this.land(true)
  if(this.arm&&this.motion!=='sheathe'&&!this.stowOnCatch){
    this.stowOnCatch=true
    return
  }
  this.takeoff()
 }
 takeoff(){
  if(this.boarding)return
  if(this.w.leap?.busy)return
  this.w.leap?.cancel()
  this.w.edition?.cancel()
  if(this.w.dream?.travelling)return
  if(this.dive.on||this.dive.toggle())return
  if(this.w.borrow?.on)return this.w.borrow.restore()
  if(this.w.ship?.piloting||this.w.ship?.returning&&this.floor?.ship)this.w.ship.anchor(true)
  if(this.riding){if(this.riding===this.w.ferry)this.riding.leave();return}
  this.takeOver()
  if(this.fly)return this.land(true)
  const step=footing(this,blocked,platform)
  if(step===false){noRoom(this);return}
  if(step){
     this.vel.set(0,0,0);this.boarding=step
     return
  }
  this.mount()
 }
 mount(){
  this.w.petalWay?.stop()
  this.landing=this.stowOnCatch=false;this.fly=true
  this.startTrail++;this.actionTime=this.t;this.liftAt=-100
  this.vel.set(0,0,0)
  if(!this.arm||this.motion==='sheathe'){
    // Draw or reverse a partially sheathed blade from its *current* pose.
    if(!this.arm)this.stow=this.w.verse?.handover()??1
    this.arm=1;this.flight=0;this.dock=1;this.motion='draw'
    this.liftSpan=.79
  }else{
    this.liftSpan=1.13
  }
  this.notify('summon')
 }
 land(stow=false){
  if(!this.fly)return
  const pos=this.pos,h=platform(this.w,pos.x,pos.z,pos.y-eye+.32)||this.w.petalWay?.open()
  if(!h){this.notify('noFloor');return false}
  for(let y=h.y+eye;y<pos.y;y+=.28)if(blocked(this.w,pos.x,y,pos.z)){this.notify('roof');return false}
  if(stow)this.stowOnCatch=true
  if(stow&&this.motion==='draw'){
    this.motion='sheathe';this.fly=this.landing=false;this.vel.set(0,0,0)
    return true
  }
  this.landing=true;this.vel.set(0,0,0);this.notify('landing');return true
 }
 advanceSword(dt,moving){
  if(!this.fly&&this.arm&&moving)this.stowOnCatch=true
  if(this.motion){
    // This is a reversible distance along one track. Never spawn a second
    // blade when the player changes their mind in the middle of a draw.
    const before=this.stow,putting=this.motion==='sheathe'
    this.stow=clamp(before+(putting?dt/1.68:-dt/1.27))
    if(putting&&before<.47&&this.stow>=.47)this.notify('slide')
    if(putting&&before<.764&&this.stow>=.764)this.notify('seat')
    if(this.stow===1){
      this.arm=0;this.motion='';this.dock=-1;this.stowOnCatch=false
      this.notify('sheathed')
    }else if(this.stow===0)this.motion=''
    return
  }
  if(this.dock<0)return
  if(this.dock<1){
    this.dock=min(1,this.dock+dt/(this.vr?2.731:2.181))
    if(this.dock===1)this.catchTime=this.t
  }else if(this.fly||this.dock>1){
    if(this.dock===1)this.liftAt=this.t
    this.dock=min(2,this.dock+dt/this.liftSpan)
  }else if(this.stowOnCatch&&this.t-this.catchTime>=(moving?0:.205)){
    this.motion='sheathe';this.stow=0
  }
  this.arm=1;this.flight=power(this.dock)
  if(this.dock>=2)this.dock=-1
 }
 get target(){
  const list=[0,4,2,3,1]
  for(let id of list)if(!this.saved.has(id))return this.targets[id]
  return null
 }
 nearest(){
  let d=Infinity,n=null
  for(let o of this.w.nodes)if(o){
   let dist=this.pos.distanceTo(o.pos)
   if(dist<d){d=dist;n=o}
  }
  return d<7.395?n:null
 }
 touch(){
  if(this.w.realm)return this.w.realm.touch()
  let n=this.nearest()
  if(!n){this.notify('far');return false}
  return this.wake(n.id)
 }
 wake(id,force=false){
  if(id===0){
   if(!force&&this.t-this.lastGate<2)return
   this.lastGate=this.t;this.gateEpoch=this.startTrail;this.gateDir=vec(sin(this.yaw),0,-cos(this.yaw));this.saved.add(0);this.w.realm?.save();this.notify('gate');return true
  }
  let n=this.w.nodes[id];if(!force&&this.t-n.when<1.4)return false
  if(id===1)n.previousStrike=n.when
  n.when=this.t
  n.accents.push(this.t)
  while(n.accents.length&&n.accents[0]<this.t-6){n.turns++;n.accents.shift()}
  if(id===1&&this.saved.size<4){
    this.notify('waitBell',1);return false
  }
  n.active=true;this.saved.add(id)
  if(id===3)this.w.sky.set(true,4.36)
  if(id===1){
    // Ringing a second time must not teleport an airborne dragon to the
    // launch point or instantly drop a flock that has already climbed.
    if(this.t-this.dragon>=109){
       this.loft=this.w.rise(this.t)
       this.dragon=this.t
    }
    this.w.sky.set(false,6.21)
  }
  this.w.realm?.save();this.notify('wake',id)
  return true
 }
 aim(dyaw,dpitch){
  this.takeOver()
  if(this.mode==='title')return
  this.goalYaw+=dyaw;this.goalPitch=clamp(this.goalPitch+dpitch,-1.451,1.451)
 }
 pathStep(time){
  const prev=this.pathTime,p=tour(time)
  this.pathTime=time
  this.pos.set(p.x,p.y,p.z);this.goalYaw=this.yaw=p.yaw;this.goalPitch=this.pitch=p.pitch
  const lesson=this.path==='lesson'&&p.dock>=0
  this.dock=lesson?-1:p.dock;this.bladeHand=p.hand
  this.flight=lesson?1:p.flight;this.arm=p.arm;this.fly=true
  this.turn=clamp((tour(time+.015).yaw-p.yaw)*34,-1,1)
  for(let [s,k] of sequence){
   if(prev>=s||time<s)continue
   if(k==='summon'||k==='wind')this.notify(k)
   else this.wake(k==='gate'?0:k,true)
  }
 }
 advance(dt,input={}){
  if(dt<=0)return
  bendStep(this,dt,input.bend)
  this.t+=dt;this.w.gatePulse=max(0,1-(this.t-this.lastGate)/3.546)
  const old=this.pos.clone()
  this.w.movingParts?.forEach(m=>m.update(this.pos,dt,false))
  let {f=0,right=0,up=0,boost=false,turn=0,tilt=0,thrust=null}=input
  if(this.riding){f=right=up=0;thrust=null;this.vel.set(0,0,0)}
  if(this.mode==='title'){
   this.titlePose();return
  }
  if(this.mode==='tour'&&(abs(f)+abs(right)+abs(up)+abs(turn)+abs(tilt)>.08||thrust))this.takeOver()
  if(this.mode==='tour'){
   this.pathStep(this.pathTime+dt)
   this.speed=damp(this.speed,this.pos.distanceTo(old)/dt,6,dt)
   if(this.pathTime>=(this.path==='lesson'?lessonTime:duration))this.takeOver()
   return
  }
  if(this.w.dream?.moving())return
  if(!this.vr){
    this.goalYaw+=turn*1.783*dt
    this.goalPitch=clamp(this.goalPitch+tilt*1.282*dt,-1.451,1.451)
    let y=this.yaw
    this.yaw=damp(this.yaw,this.goalYaw,25,dt);this.pitch=damp(this.pitch,this.goalPitch,25,dt)
    this.turn=damp(this.turn,clamp((this.yaw-y)*.263/dt,-1,1),7.4,dt)
  }
  if(this.w.leap?.active&&this.w.leap.step())return
  if(this.riding&&this.w.ferry===this.riding){
    // The moving support already transported us. Don't let walking floor
    // projection snap the rider to the quay while stepping off either end.
    this.speed=damp(this.speed,this.pos.distanceTo(old)/dt,8,dt)
    this.floor=null;this.depth=0;this.bathing=null
    return
  }
  this.w.realm?.tick(dt)
  this.w.angling?.tick(dt,input)
  if(this.w.ship?.update(dt,input,old))return
  if(this.dive.update(dt,input,old))return
  if(this.w.borrow?.move(dt,input)){
    const scale=this.w.borrow.scale
    this.water(eye*scale,hypot(this.pos.x-old.x,this.pos.z-old.z),false,scale)
    return
  }
  if(this.boarding&&clearFooting(this,dt,blocked))return
  const fly=this.fly
  // A player can take over the introductory flight before its lift finishes.
  if(this.prepare){
    // A second press during the initial summon still completes the catch.
    this.arm=damp(this.arm,1,14,dt)
    this.flight=damp(this.flight,1,8.84,dt)
    if(this.flight>.973&&this.arm>.968){this.prepare=false;this.dock=0}
  }else if(this.dock<0){
    this.arm=damp(this.arm,fly?1:0,fly?7.323:5.236,dt)
    this.flight=damp(this.flight,fly&&this.t-this.actionTime>(this.vr?.23:.52)?1:0,fly?4.14:6.931,dt)
    if(this.arm<.013)this.arm=0
  }
  const pos=this.pos,vel=this.vel
  const yaw=this.yaw,pitch=this.pitch
  const p=fly?pitch:0,dy=sin(p),c=cos(p)
  const speed=fly?(this.vr?boost?11:5.816:boost?30.1:13.871):(this.vr?1.83:boost?5.63:3.341)
  const target=vec(sin(yaw)*f*c+cos(yaw)*right,up+(abs(p)<.047?0:dy)*f,-cos(yaw)*f*c+sin(yaw)*right)
  if(thrust)target.add(thrust)
  if(target.lengthSq()>1)target.normalize()
  let go=target.lengthSq()>.008
  target.multiplyScalar(speed*(fly?1:1-.375*smooth(this.depth,.2,1.832))*(boost&&this.w.realm?.has('elixir')?1.2:1))
  const draft=this.t-(this.w.realm?.draft??-100)
  if(fly&&!this.landing&&up>=-.12&&draft>0&&draft<2.69)target.y+=(this.vr?2.11:6.47)*sin(PI*draft/2.69)
  const mounting=fly&&(this.motion==='draw'||this.dock>=0&&this.dock<1.365)
  if(fly&&this.t-this.liftAt<1.08&&up>=0&&!mounting&&!this.landing){
    target.y+=this.vr?.602:1.513
    target.multiplyScalar(.38+.62*this.flight)
  }
  if(this.landing&&(up>.26||!this.stowOnCatch&&abs(right)+abs(f)>.36)&&this.dock<0){
    this.landing=this.stowOnCatch=false
  }
  if(mounting&&!this.landing)target.set(0,0,0)
  if(fly&&this.landing){
    let h=platform(this.w,pos.x,pos.z,pos.y-eye+.451)
    if(!h){this.landing=this.stowOnCatch=false;this.notify('noFloor')}
    else if(this.dock>=1)target.set(0,0,0)
    else if(pos.y<=h.y+eye+((h.site===-4||h.site===-5)?.013:.14)){
     pos.y=h.y+eye;target.set(0,0,0);vel.set(0,0,0);this.fly=false;this.landing=false;this.notify('landed',h.site)
    }else target.set(0,-clamp((pos.y-h.y-eye)*3.121,.23,this.vr?2.712:6.76),0)
  }
  if(fly&&this.dock<0&&(this.landing||!this.fly)){
    const h=platform(this.w,pos.x,pos.z,pos.y-eye+.452)
    if(h&&pos.y-h.y<eye+.749){
      if(this.flight<.973||this.arm<.968)this.prepare=true
      else this.dock=0
      this.bladeHand=this.lastSite===2||this.lastSite===1?-1:1
    }
  }
  if(this.w.inkroad?.piloting&&this.w.inkroad.steer(target,go,mounting,dt))go=true
  this.advanceSword(dt,abs(f)+abs(right)>.084)
  if(!fly){
    target.y=0;vel.y=0
    // Let the blade clear the player's stance before a first step. Looking
    // around, interacting and reversing the draw stay live throughout.
    if(this.arm)target.multiplyScalar(this.motion==='sheathe'?smooth(this.stow,.136,.224):0)
  }
  vel.lerp(target,1-Math.exp(-(fly?(go?4.68:7.359):14.173)*dt))
  if(fly&&go&&!mounting&&!this.landing&&!this.w.inkroad?.piloting)skim(this,target,dt)
  if(fly&&!mounting&&!this.landing&&this.t-this.dragon<109)this.w.dragonGuard.steer(pos,vel,this.vr)
  if(vel.lengthSq()<.000064)vel.set(0,0,0)
  const w=this.w
  // Include the short deceleration after a key or stick is released.
  const plate=!fly&&vel.lengthSq()>0&&this.floor?.site===-4?w.marketRite?.center:null
  const close=plate&&abs(pos.x-plate.x)<1.818&&abs(pos.z-plate.z)<1.818&&abs(pos.y-plate.y)<1.42
  const N=max(1,Math.ceil(dt*vel.length()/(close?.046:.146))),sub=dt/N
  for(let i=0;i<N;i++){
   if(!fly){
     let move=(dx,dz)=>{
      const x=pos.x+dx,z=pos.z+dz
      if(w.petalWay?.active&&!w.petalWay.extent(x,z))return false
      const surf=platform(w,x,z,pos.y-eye+.475)
      if(!surf||surf.y<pos.y-eye-1.132){
       // Stepping over an open edge calls the same physical sword used
       // by manual takeoff. No new platform is inserted on the far side.
       if(!go||this.fly||this.motion||dx*dx+dz*dz<1e-8||blocked(w,x,pos.y,z))return false
       const reach=.269/hypot(dx,dz)
       const ahead=platform(w,x+dx*reach,z+dz*reach,pos.y-eye+.42)
       if(ahead&&ahead.y>=pos.y-eye-.721&&!blocked(w,x,ahead.y+eye,z,true)){
          let y=damp(pos.y,ahead.y+eye,17,sub)
          if(blocked(w,x,y,z,true))y=pos.y
          pos.set(x,y,z)
          return true
       }
       pos.x=x;pos.z=z
       if(this.dive.toggle(true))return true
       this.takeoff();this.notify('catch')
       return true
      }
      const aim=surf.y+eye,water=this.dive.ready()||surf.site===-8||surf.rock
      let height=damp(pos.y,aim,23,sub)
      if(blocked(w,x,aim,z,true)){
         // On a submerged lip the toes clear the previous tread last.
         // Keep drifting across it at the last safe height, then settle.
         // The *whole* body must fit, including the freshly stepped axis.
         if(!water||pos.y-aim<.351||dx*dx+dz*dz<1e-10||blocked(w,x,pos.y,z,true))return false
         height=pos.y
      }else if(abs(height-aim)>.000001&&blocked(w,x,height,z,true)){
         // The endpoint can fit while the smoothed camera still clips
         // the side of a rock. Find the first safe intermediate height.
         let safe=aim
         if(aim<pos.y){
            if(blocked(w,x,pos.y,z,true))return false
            safe=pos.y
         }
         let unsafe=height
         for(let k=0;k<5&&abs(unsafe-safe)>.0021;k++){
            const y=(unsafe+safe)*.5
            if(blocked(w,x,y,z,true))unsafe=y
            else safe=y
         }
         height=safe
      }
      if(close&&!clearRim(w,plate,old,x,height,z))return false
      pos.x=x;pos.z=z;this.floor=surf
      pos.y=height
      return true
     }
     if(this.fly||this.dive.on)break
     if(!move(vel.x*sub,vel.z*sub)){
      if(close&&go&&roundDish(plate,pos,vel.x*sub,vel.z*sub,move))continue
      if(!move(vel.x*sub,0))vel.x=0
      if(!this.fly&&!move(0,vel.z*sub))vel.z=0
     }
   }else{
    for(let k of ['x','z','y']){
     const old=pos[k]
     pos[k]+=vel[k]*sub
     if(blocked(w,pos.x,pos.y,pos.z)){pos[k]=old;vel[k]=0}
    }
    let h=platform(w,pos.x,pos.z,pos.y-.933)
    if(h&&pos.y<h.y+eye+((h.site===-4||h.site===-5)?0:.011)&&pos.y>h.y+.92){
      pos.y=h.y+eye;vel.y=max(0,vel.y)
      if(up<-.27&&abs(f)+abs(right)<.271&&!mounting)this.landing=true
    }
    pos.y=clamp(pos.y,-23,97);pos.x=clamp(pos.x,-164,166);pos.z=clamp(pos.z,-228,153)
   }
  }
  this.w.moon?.tick()
  this.w.inkroad?.tick(old)
  const dz=gateZ(pos.x,pos.z)
  if(fly&&dz*gateZ(old.x,old.z)<=0&&abs(dz)<2&&hypot(gateX(pos.x,pos.z),pos.y-13)<12.18)this.wake(0)
  this.speed=damp(this.speed,pos.distanceTo(old)/dt,8,dt)
  const ds=hypot(old.x-pos.x,old.z-pos.z)
  this.water(eye,ds,fly,1)
  if(!fly){
   this.step+=ds*4.331;this.stepDistance+=ds
   if(this.stepDistance>.726){this.stepDistance-=.726;this.notify('step')}
  }
  this.floor=platform(w,pos.x,pos.z,pos.y-.841)
  w.festival?.tick()
  w.petalWay?.follow()
  if(this.floor&&this.floor.site>=0&&pos.y-this.floor.y<9.41&&this.floor.site!==this.lastSite){
    this.lastSite=this.floor.site;this.notify('discover',this.lastSite)
  }
 }
 water(height,ds,fly,scale){
  const pos=this.pos
  const pool=this.w.lakes?.find(o=>pos.y-height<o.y&&pos.y>o.bottom&&(o.inside?o.inside(pos):hypot(pos.x-o.x,pos.z-o.z)<o.r-.013||o.id===2&&belowOrchard(pos.x,pos.y,pos.z)))
  const wet=this.depth
  this.depth=pool?pool.y-(pos.y-height):0
  this.bathing=pool||null
  if(pool&&(!fly||this.depth>.21)){
    this.wetFoot+=ds
    if(this.wetFoot>.574*scale||wet<.078&&this.depth>=.078||wet<height&&this.depth>=height){
      pool.ripple?.(pos.x,pos.z,this.t,Math.sqrt(scale)*(.774-.493*smooth(this.depth,1.1,2.46)))
      this.wetFoot=0
    }
  }
 }
}

