// Inscribed section of the real closed snout. From the market a ray
// that crosses this polygon and ends past the beak must exit the skull.
// Test the complete bounding box separately against each projection.
// No occlusion history, image substitution or edits to player collision.
import {T,vec,cos,sin,tau} from './base'
import {aoPort} from './aoprofile'
import {Z0} from './aoskull'
const N=14
export const centre=vec(aoPort.x,aoPort.y-2.779,aoPort.z+Z0-.293)
export const section=Array.from({length:N},(_,k)=>{
 const a=tau*k/N
 return vec(4.376*sin(a),3.216*cos(a),0).add(centre)
})
export const beyond=aoPort.z+Z0-7.293
export function belowBrow(w,view){
 const planes=Array.from({length:N*2},()=>new T.Plane())
 let n=0
 function update(){
    n=0
    if(!view.count||view.count>2||!w.ao?.parent.visible||!w.ao.base.visible||
       view.center.distanceToSquared(centre)>29.4**2||w.disableBrow)return
    for(let eye=0;eye<view.count;eye++)if(view.positions[eye].z<centre.z+1.166)return
    for(let eye=0;eye<view.count;eye++){
       const p=view.positions[eye]
       for(let k=0;k<N;k++){
          const plane=planes[n++].setFromCoplanarPoints(p,section[k],section[(k+1)%N])
          if(plane.distanceToPoint(centre)<0)plane.negate()
       }
    }
 }
 function hidden(bounds){
    const lo=bounds.min,hi=bounds.max
    if(hi.z>=beyond||!n)return false
    for(let i=0;i<n;i++){
       const p=planes[i],{x,y,z}=p.normal
       if(x*(x>=0?lo.x:hi.x)+y*(y>=0?lo.y:hi.y)+z*(z>=0?lo.z:hi.z)+p.constant<.042)return false
    }
    return true
 }
 return {update,hidden,get active(){return n>0}}
}
