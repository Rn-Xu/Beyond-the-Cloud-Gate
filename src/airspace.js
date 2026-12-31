import {vec,max,mod,smooth,lerp,sqrt} from './base'

// Traffic at the gateway shares the same metres and arc length as the dragon.
// Reserve the launch arc even when the bell has not rung. Once the bell sounds
// every flock banks onto a second clear lane, joining it over several seconds.
export function reserveSky(w,curve,timing){
 const L=curve.getLength(),p=vec(),entries=[],lift=5.4,start=-85,end=timing(lift)+14.5
 const step=L/Math.ceil(L/.837)
 for(let d=start;d<start+L;d+=step){
   curve.getPointAt(mod(d/L),p)
   entries.push([p.x,p.z,p.y,d<=end])
 }
 if(w.ship)w.ship.dragonLane=entries
 w.reserve=(position,layer)=>{
   let normal=position.y,high=position.y
   const radius=15.751
   for(let k=0;k<entries.length;k++){
      const q=entries[k],dx=position.x-q[0],dz=position.z-q[1]
      if(dx>radius||dx< -radius||dz>radius||dz< -radius)continue
      const r2=radius*radius-dx*dx-dz*dz
      if(r2<=0)continue
      const top=q[2]+sqrt(r2)+2.056+layer
      high=max(high,top)
      if(q[3])normal=max(normal,top)
   }
   return [normal,high]
 }
 w.rise=t=>{
   const dt=t-w.journey.dragon
   return dt<0?0:lerp(w.journey.loft||0,1,smooth(dt,0,lift))*(1-smooth(dt,109,117))
 }
}

// A flying visitor may come from above as well as below. Close a vertical
// approach by banking to the side. Keep the offset in world space, including
// during a turn, and never duck below the established rock clearance.
export function airYield(radius,centre,hand=1){
 const delta=vec(),offset=vec(),goal=vec(),away=vec()
 let last=-10
 return function bank(p,eye,t){
    const dt=t-last
    last=t
    if(!eye)return offset.set(0,0,0)
    delta.subVectors(p,eye);delta.y+=centre
    const n=delta.length()
    if(n>radius+7.91||dt<0||dt>.237)offset.set(0,0,0)
    if(n>radius+7.91)return offset
    const fall=1-smooth(n,radius+.25,radius+7.91)
    const side=1-smooth(delta.y,-.11,1.67)
    // Keep the same turn during a close crossing. Once a side pass has
    // begun, projector contact below is the only reason to widen the arc.
    goal.set(hand*side*.914,1-side*.93,side*.417).normalize().multiplyScalar((radius+.584)*fall)
    if(dt<=0||dt>.237)offset.copy(goal)
    else offset.lerp(goal,1-Math.exp(-dt*7.95))
    away.addVectors(offset,delta)
    const length=away.length()
    if(length<radius){
       if(length<.0001)away.set(.91*hand,0,.41).normalize()
       away.setLength(radius)
       if(away.y<delta.y){
         const r=sqrt(max(.0001,radius*radius-delta.y*delta.y))
         away.y=0
         if(away.lengthSq()<1e-6)away.set(hand,0,.3)
         away.setLength(r);away.y=delta.y
       }
       offset.subVectors(away,delta)
    }
    return offset
 }
}
