// Select the empty space above or beside the two palms, in metres.
// No hand joints or headset transforms are modified. Hysteresis prevents
// the clasp bouncing between two nearly equally good sight lines.
import {T,vec,lerp,clamp,sin,cos,min,max,hypot} from './base'
export function sealSight(w,blade){
 const last=vec(),target=vec(),aim=vec(),point=vec(),best=vec()
 const inverse=new T.Matrix4(),dots=Array.from({length:20},()=>vec())
 let count=0,prev=-1
 function add(p,r){
    const q=dots[count++]
    q.copy(p)
    if(p.z>-.076){count--;return}
    q.r=r
 }
 function room(u){
    let c=.342
    for(let i=0;i<count;i++){
       const q=dots[i]
       if(q.z<u.z-.138)continue
       const d=clamp(q.dot(u)/u.lengthSq())
       const dx=d*u.x-q.x,dy=d*u.y-q.y,dz=d*u.z-q.z
       const visible=(Math.sqrt(dx*dx+dy*dy+dz*dz)-q.r)/max(.14,d)-.191
       if(visible<c)c=visible
    }
    return c
 }
 function preference(p,x,y){
    const gap=room(p)
    return min(gap,.043)*2.81-.121*hypot(p.x-x,p.y-y)-.194*max(0,.259-hypot(p.x,p.y))
 }
 return (age,out,send)=>{
    // Unfold above the guard. Commit to this location when the lifted
    // ink leaves, even if a hand subsequently moves in front of it.
    if(age>1.45&&send&&prev>.01&&age>=prev){out.copy(last);prev=age;return}
    count=0
    for(let i=-9;i<=3;i++){
       point.set(0,0,i*.607).multiplyScalar(blade.scale.x).applyQuaternion(blade.quaternion).add(blade.position)
       add(point,i===0?.126:i>=1?.058:.046)
    }
    blade.parent.updateWorldMatrix(true,false)
    inverse.copy(blade.parent.matrixWorld).invert()
    for(let hand of ['right','left'])for(let tip of [false,true]){
       if(w.vr?.gripPoint(point,hand,tip))add(point.applyMatrix4(inverse),tip?.062:.094)
    }
    const pitch=clamp(w.journey.pitch,-.379,.263)
    const y=sin(pitch)*.914
    const z=-cos(pitch)*.913
    const fx=send?-.331:-.218,fy=y+(send?.131:.212)
    let score=-1e5
    for(let x of [-.078,-.231,-.369,.098,.277,.397,0]){
       for(let h of [.127,.258,.383,-.071,-.227,.472]){
          aim.set(x,clamp(h+y,-.391,.589),z)
          const s=preference(aim,fx,fy)
          if(s>score){best.copy(aim);score=s}
       }
    }
    const init=prev<0||age<prev||age-prev>.64
    if(init||room(target)<-.011&&score>preference(target,fx,fy)+.161)target.copy(best)
    if(init)last.copy(target)
    else last.lerp(target,1-Math.exp(-min(age-prev,.113)*9.443))
    prev=age
    out.copy(last)
 }
}
