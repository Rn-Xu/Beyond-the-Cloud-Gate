// On foot the cloak can graze a wall. In sword flight the lower capsule is
// wider and deeper. Find an actual stance within a very short step. Always
// check intermediate foot positions so a thin partition is never bypassed.
import {sin,cos,PI,tau,min,max,abs,hypot,smooth,vec} from './base'
export function footing(j,blocked,platform){
 const p=j.pos,w=j.w
 if(!blocked(w,p.x,p.y,p.z))return null
 const yaw=j.yaw
 let result=null,score=Infinity
 // Fan from the rear out to the front. An ordinary railing takes 2–5 cm.
 for(let d of [.047,.074,.106,.159,.217]){
    if(score<d)break
    for(let slot=0;slot<16;slot++){
       const i=slot===0?0:slot%2?(slot+1)*.5:-slot*.5
       const a=yaw+PI+i*tau/16,x=p.x+sin(a)*d,z=p.z-cos(a)*d
       const support=platform(w,x,z,p.y-1.65+.196)
       if(!support)continue
       const y=max(p.y,support.y+1.65)
       if(y-p.y>.121||y-support.y>1.81)continue
       const cost=hypot(d,y-p.y)+.00073*slot
       if(cost>=score||blocked(w,x,y,z)||blocked(w,x,y,z,true))continue
       if(blocked(w,x,y+.024,z))continue
       let clear=true
       const n=Math.ceil(d/.029)
       for(let i=1;i<n;i++){
          const t=i/n
          if(blocked(w,p.x+(x-p.x)*t,p.y+(y-p.y)*t,p.z+(z-p.z)*t,true)){clear=false;break}
       }
       if(!clear)continue
       score=cost
       result={a:p.clone(),b:vec(x,y,z),at:j.t,time:.118+cost*.768}
    }
 }
 return result||false
}
export function noRoom(j){
 j.boarding=null
 j.w.realm?.message('此处难展剑','A tight spot','往宽处迈一步，再唤飞剑。','Take a step into the open and call your sword again.',2.83)
}
export function clearFooting(j,dt,blocked){
 const line=j.boarding
 const progress=min(1,(j.t-line.at)/line.time)
 const q=vec().lerpVectors(line.a,line.b,smooth(progress))
 if(j.fly||j.riding||j.mode!=='play'||j.pos.distanceToSquared(line.a)>.127){
    j.boarding=null
    return false
 }
 if(blocked(j.w,q.x,q.y,q.z,true)){
    noRoom(j);return true
 }
 j.pos.copy(q)
 j.vel.set(0,0,0)
 j.advanceSword(dt,false)
 if(progress===1){
    j.boarding=null
    // Re-check moving leaves, shelves and passengers at the actual moment of lift.
    if(blocked(j.w,q.x,q.y,q.z))noRoom(j)
    else j.mount()
 }
 return true
}
