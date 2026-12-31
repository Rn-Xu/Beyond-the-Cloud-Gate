import {vec,abs,max,min,sqrt,cos,sin,smooth} from './base'
import {GATE} from './locations'
import {armatureBounds} from './hulls'

// Limit reach against the actual set of solids for free movement. The origin
// stays at the rider. A shorter reach keeps the hilt, guard and tip aligned on
// screen, including the ribbon traced during the salute. Never fade the blade.
const ca=cos(GATE.turn),sa=sin(GATE.turn)
const samples=[
 [0,0,-5.671],[-.24,0,-2.841],[.24,0,-2.841],
 ...Array.from({length:13},(_,i)=>[0,-.086,-5.46+i*.607]),
 [-1.18,0,-.535],[1.18,0,-.535],[0,-.245,.11],[0,.245,.11],[0,0,3.108],
 ...[-1,1].flatMap(d=>[
  ...[0,.18,.36,.54,.72,.84,.935].map(t=>[d*(.32-.17*t)*(t>.9?.58:1),.028,-t*5.66]),
  [d*.65,.125,-.064],[d*.82,.09,-.45],[d*.494,.052,.306],[d*.151,0,1.62]
 ])
]
export function intersect(b,x,y,z,v,limit,pad=.045){
 let t0=0,t1=limit
 const sy=b.y+(b.walkable?.145:.044+pad)-y,ly=b.low-(pad+.001)-y
 if(abs(v.y)<.00001){if(sy<0||ly>0)return limit}
 else{
   let a=ly/v.y,c=sy/v.y
   t0=max(0,min(a,c));t1=min(t1,max(a,c))
   if(t0>t1)return limit
 }
 const X=b.rx+pad,Z=b.rz+pad
 if(b.kind==='cyl'){
    const a=v.x/X,d=v.z/Z,p=x/X,q=z/Z
    const f=a*a+d*d,g=a*p+d*q,h=p*p+q*q-1
    if(f<1e-9)return h>0?limit:t0
    const det=g*g-f*h
    if(det<0)return limit
    const root=sqrt(det)
    t0=max(t0,(-g-root)/f);t1=min(t1,(-g+root)/f)
 }else{
    if(abs(v.x)<.00001){if(abs(x)>X)return limit}
    else{
      let a=(-X-x)/v.x,c=(X-x)/v.x
      t0=max(t0,min(a,c));t1=min(t1,max(a,c))
      if(t0>t1)return limit
    }
    if(abs(v.z)<.00001){if(abs(z)>Z)return limit}
    else{
      let a=(-Z-z)/v.z,c=(Z-z)/v.z
      t0=max(t0,min(a,c));t1=min(t1,max(a,c))
    }
 }
 return t0<=t1?t0:limit
}
// Moving doors, shelves and floating steps are not in the static index.
// Keep interaction and magic behind the same surfaces as the player.
export function lineOfSight(w){
 const items=w.blocks.filter(b=>b.mobile),v=vec(),o=vec()
 return (x,y,z,delta,stop=1,pad=0,skip=null)=>{
   let limit=w.collision.cast(x,y,z,delta,stop,pad)
   o.set(ca*(x-GATE.x)-sa*(z-GATE.z)+GATE.x,y,sa*(x-GATE.x)+ca*(z-GATE.z)+GATE.z)
   v.set(ca*delta.x-sa*delta.z,delta.y,sa*delta.x+ca*delta.z)
   for(const b of items){
     if(b.off||b===skip)continue
     limit=intersect(b,(b.rotate?o.x:x)-b.x,y,(b.rotate?o.z:z)-b.z,b.rotate?v:delta,limit,pad)
   }
   return limit
 }
}
// Physical head movement is independent of artificial locomotion. Probe the
// swept sight line so that stepping fully through a thin screen also counts.
// Distances are in metres, using the same local-floor units as WebXR.
export function headClearance(w){
 const delta=vec(),P=vec(),D=vec(),relics=w.blocks.filter(b=>b.berth||b.mobile)
 return (body,head)=>{
    delta.subVectors(head,body)
    const n=delta.length()
    if(n<.001)return 1
    const outer=.194*(w.borrow?.scale??1)
    let gap=w.collision.body(head.x,head.y,head.z,false,true,outer)
    if(w.stag?.driver)gap=min(gap,w.stag.driver.guard.near(head,outer))
    if(w.collision.cast(body.x,body.y,body.z,delta,1,0)<1)return 0
    P.set(ca*(body.x-GATE.x)-sa*(body.z-GATE.z)+GATE.x,body.y,sa*(body.x-GATE.x)+ca*(body.z-GATE.z)+GATE.z)
    D.set(ca*delta.x-sa*delta.z,delta.y,sa*delta.x+ca*delta.z)
    for(const b of relics){
      if(b.off)continue
      const q=b.rotate?P:body,v=b.rotate?D:delta
      const t=intersect(b,q.x-b.x,q.y,q.z-b.z,v,1,outer)
      if(t<1)gap=min(gap,max(0,outer-(1-t)*n))
    }
    return smooth(gap,outer*.474,outer)
 }
}
const caseSamples=[[0,0,.03],[-.435,0,0],[.435,0,0],[0,-.19,0],[0,.19,0],
 [0,0,-1.46],[0,0,-2.73],[0,0,-4.13],[-.3,0,-4.96],[.3,0,-4.96],[0,0,-5.48]]
export function freeReach(w,carrier,blade,sheath,rig,preview){
 const {steel,casing}=armatureBounds(blade,sheath,rig)
 if(__DEBUG__)w.hulls={steel,casing}
 // Floors use the height of the finished slab. Collision blocks for walking
 // stop slightly below that height to allow a character to climb the stairs.
 const volumes=w.blocks.concat(w.floors.filter(f=>!f.basin&&!f.top&&f.cloud==null&&!f.lift).map(f=>({...f,kind:f.circle?'cyl':'box',low:f.y-.28,walkable:true})))
 const all=samples.concat(caseSamples)
 let recent=1,when=-1,epoch=-1,planned=1
 const lead=vec(),from=vec(),last=vec()
 let stroke='',slide=0
 const priorShift=vec(),target=vec()
 let shiftedAt=-1
 const rays=all.map(()=>vec()),local=all.map(()=>vec())
 const origin=vec(),shift=vec(),hand=vec(),right=vec(),sole=vec(0,-.489,0)
 // Test both the authored sweep and the displaced rig from the original
 // player position. A safe pivot alone cannot protect a long edge or cord.
 function clearance(size=1,offset=null){
   const {x,y,z}=origin
   const gx=ca*(x-GATE.x)-sa*(z-GATE.z)+GATE.x,gz=sa*(x-GATE.x)+ca*(z-GATE.z)+GATE.z
   let reach=0,limit=1
   const count=sheath.visible?all.length:samples.length
   for(let i=0;i<count;i++){
     const part=i<samples.length?blade:sheath
     const r=rays[i].fromArray(all[i]).multiply(part.scale).applyQuaternion(part.quaternion)
        .add(part.position).applyQuaternion(carrier.quaternion)
     if(offset)r.multiplyScalar(size).add(offset)
     local[i].set(ca*r.x-sa*r.z,r.y,sa*r.x+ca*r.z)
     reach=max(reach,r.length())
   }
   reach+=.136
   for(const b of volumes){
     if(b.off)continue
     if((b.kind!=='box'&&b.kind!=='cyl')||b.low-y>reach||y-b.y>reach)continue
     const dx=(b.rotate?gx:x)-b.x,dz=(b.rotate?gz:z)-b.z
     if(abs(dx)>b.rx+reach||abs(dz)>b.rz+reach)continue
     const list=b.rotate?local:rays
     for(let i=0;i<count;i++)limit=intersect(b,dx,y,dz,list[i],limit)
   }
   if(w.collision){
      carrier.updateWorldMatrix(true,true)
      for(const part of steel)limit=w.collision.limitBox(origin,part,limit)
      if(sheath.visible)for(const part of casing)limit=w.collision.limitBox(origin,part,limit)
   }
   if(w.instrument)limit=w.instrument.limit(origin,rays,count,limit)
   if(w.dragonGuard)limit=w.dragonGuard.rays(origin,rays,count,reach,limit)
   return limit
 }
 return function update(vr,offer=false){
   const j=w.journey
   carrier.scale.setScalar(1)
   if(j.mode!=='play'||j.arm<.025&&!offer)return
   origin.copy(carrier.position)
   // A sudden radial contraction can be invisible in the centre of
   // a flat image but produces a jump in stereo disparity. Ease towards
   // a forecast before the long edge passes a post. This can only shorten
   // reach: the current frame is always checked again in the real pose.
   const dt=j.t-when
   // A second press can reverse the same blade while the scabbard is
   // still moving. The flight trail is new in that case, the physical
   // reach is not. Only inherit it on the very next launch at this hip.
   const reverse=stroke==='sheathe'&&j.fly&&j.dock===1&&j.startTrail===epoch+1&&
       j.stow<=slide+1e-7&&last.distanceToSquared(origin)<.214
   const continuous=(epoch===j.startTrail||reverse)&&dt>=0&&dt<.22
   const follow=continuous&&shiftedAt===when&&when>=0
   shiftedAt=-1
   stroke=j.motion;slide=j.stow;last.copy(origin)
   let ahead=1
   if(vr&&continuous&&!offer&&!w.leap?.busy){
      if(preview&&j.motion&&j.dock===1){
         ahead=preview(j,.146,clearance)
      }else if(preview&&!j.motion&&j.dock>.08&&j.dock<.898){
         ahead=preview(j,.185,clearance)
      }else if(preview&&j.fly&&!j.landing&&j.dock>1&&j.dock<1.972){
         ahead=preview(j,.126,clearance)
      }else if(j.dock<0&&j.fly&&!j.landing&&j.flight>.97&&j.vel.lengthSq()>.0036){
         // A slow vertical rise past a lintel can move the eligible
         // guard point by much more than the head travels. Look slightly
         // further in time at low speeds. Keep probes this side of walls.
         const span=.153+.046*(1-smooth(j.vel.lengthSq(),.54,4.1))
         lead.copy(j.vel).multiplyScalar(span)
         const step=w.sight?.(origin.x,origin.y,origin.z,lead,1,.194)??1
         if(step>.012){
            from.copy(origin)
            origin.addScaledVector(lead,step)
            carrier.position.copy(origin)
            try{
               ahead=clearance()
               if(step*step*lead.lengthSq()>.378){
                  // Check the interval between here and the prediction.
                  // A narrow post may be clear at both endpoints.
                  origin.copy(from).addScaledVector(lead,.497*step)
                  carrier.position.copy(origin)
                  ahead=min(ahead,clearance())
               }
            }finally{origin.copy(from);carrier.position.copy(from)}
         }
      }
   }
   planned=continuous&&vr&&!offer?
      planned+(max(.166,ahead)-planned)*(1-Math.exp(-dt*11.3)):1
   let limit=min(clearance(),planned+.024)
   // Retract immediately but extend gradually as the obstacle falls away.
   // A new location, cut or replay does not inherit the previous restriction.
   if(continuous){
      limit=min(limit,recent+(limit-recent)*(1-Math.exp(-dt*10.8)))
      // At the wide part of the salute the pommel is up to 3.5m away.
      // Ease the extension after a post clears. Retraction stays immediate.
      if(vr&&j.dock>.125&&j.dock<.897&&!j.motion)limit=min(limit,recent+2.687*dt)
   }
   recent=limit;when=j.t;epoch=j.startTrail
   const size=max(.021,limit)
   carrier.scale.setScalar(size)
   if(!vr||offer||size>=.71)return
   // Guard the reversible draw and the transfer out of the hand. Cruise
   // and the wide sweep of the returning blade keep their authored pivots.
   const rise=j.fly&&!j.landing?1-smooth(j.t-j.liftAt,.70,1.39):0
   const transport=j.motion?1:j.dock>=0?smooth(j.dock,.80,.99):rise
   const effort=transport*(1-smooth(size,.184,.71))
   if(effort<=0)return
   // In a stereo view shrinking about the head can put the quillons and
   // pommel between the two eyes. Let the tucked blade stay near the
   // projected grip, then transfer its pivot to the foot as the rider rises.
   // Both halves of the scabbard motion retain the same rigid transform.
   const settle=smooth(j.flight,.08,.91)*smooth(-blade.position.y,.42,1.21)
   hand.set(0,0,.86*blade.scale.x).applyQuaternion(blade.quaternion).add(blade.position)
   hand.set(max(-.024,min(.034,hand.x*.08)),max(-.284,min(-.164,hand.y)),0)
   shift.copy(hand).lerp(sole,settle)
   // For a low balustrade just ahead, the hand-to-foot arc must crest
   // the top while the rider gains altitude. Use the actual local height
   // and stay out of the high-wall case. Gradually release at the ends.
   let lift=0,side=0
   if(size<.687){
     const {x,y,z}=origin
     const gx=ca*(x-GATE.x)-sa*(z-GATE.z)+GATE.x,gz=sa*(x-GATE.x)+ca*(z-GATE.z)+GATE.z
     right.set(1,0,0).applyQuaternion(carrier.quaternion)
     for(const b of volumes){
        if(b.off||b.walkable||b.y<y-1.38||b.y>y+.21||b.kind!=='box')continue
        const u=(b.rotate?gx:x)-b.x,v=(b.rotate?gz:z)-b.z
        const dx=max(0,abs(u)-b.rx)
        if(dx>.79)continue
        const dz=max(0,abs(v)-b.rz)
        const gap=sqrt(dx*dx+dz*dz)
        if(gap>.79)continue
        const factor=(1-smooth(gap,.36,.79))*(1-smooth(b.y-y,.061,.21))
        const rim=b.y+.089-y
        const high=min(.57,.313+min(0,rim)+4.8*max(0,rim))
        const arc=(high-shift.y)*factor*smooth(rim,-1.29,-.51)
        if(arc<=lift)continue
        lift=arc
        const rx=b.rotate?ca*right.x-sa*right.z:right.x,rz=b.rotate?sa*right.x+ca*right.z:right.z
        side=(Math.sign(u)*dx*rx+Math.sign(v)*dz*rz)/max(.001,gap)
     }
   }
   lift*=1-smooth(size,.29,.687)
   const high=smooth(lift,.03,.27)
   shift.y+=lift
   const descend=smooth(-blade.position.y,.42,1.23)
   shift.z=(-.721-.131*descend)*high
   shift.x*=1-.46*high
   // Thread the seated case around the nearer hip. The same distance
   // along the sheath gives the same arc when reversing midway.
   const hip=(sheath.visible?smooth(j.stow,.703,.913):0)*high
   shift.x+=side*.703*hip
   shift.y-=.387*hip*abs(side)
   shift.z+=.397*hip*abs(side)
   const length=max(size,(.317-.124*descend+high*(-.081+.038*descend))*effort)
   shift.multiplyScalar((1-length)*effort).applyQuaternion(carrier.quaternion)
   carrier.scale.setScalar(length)
   carrier.position.copy(origin).add(shift)
   let fit=clearance(length,shift)
   // A post or an overhanging cabinet can rule out the lateral swing.
   // Ease toward the vertical line through the body. Never extend a
   // blocked trajectory to make the weapon appear larger.
   if(length*fit<size*.955){
      const tuck=1-smooth(length*fit/size,.468,.955)
      shift.multiplyScalar(1-tuck)
      shift.y-=.216*tuck*effort
      carrier.position.copy(origin).add(shift)
      fit=clearance(length,shift)
   }
   // Side-stepping the hip of a low rail should not swap the hand from
   // one side to the other in a frame. Approach the feasible pose at a
   // bounded speed, then check BOTH moving volumes at that pose again.
   if(follow&&fit>.02){
      const gap=shift.distanceTo(priorShift),step=dt*3.74
      if(gap>step+1e-8){
        target.copy(shift)
        shift.copy(priorShift).lerp(target,step/gap)
        carrier.position.copy(origin).add(shift)
        const room=clearance(length,shift)
        if(room>=fit*.784||length*room>.113)fit=room
        else shift.copy(target)
      }
   }
   if(!(fit>.02)){carrier.position.copy(origin);carrier.scale.setScalar(size);return}
   shiftedAt=j.t
   priorShift.copy(shift)
   carrier.position.copy(origin).addScaledVector(shift,fit)
   carrier.scale.setScalar(length*fit)
 }
}
