// A guide, never a recogniser. The actual stroke and the five-point fit
// keep their original samples. Choosing an arbitrary tip and reversing the
// winding both work. Freehand and hand tracking can ignore the stencil.
import {tau,sin,cos,hypot,min,max,clamp,lerp,smooth} from './base'

export const radius=.374
export const starAt=i=>[sin(tau*.4*i),cos(tau*.4*i)]
const tips=Array.from({length:5},(_,i)=>starAt(i))
const size=(width,height)=>min(width*.68,height*.51)*.44
const segment=2*sin(.2*tau)
export function needle(){
 const g={count:0,first:-1,sign:0,fraction:0,span:0,press,clear,aim,react}
 let scale=1,started=false,announced=0,last=-10,peak=0
 function clear(){
    g.count=0;g.first=-1;g.sign=g.fraction=g.span=0
    scale=1;started=false;announced=0;peak=0
 }
 function press(x,y,width,height,start=false){
    const r=size(width,height),u=(x-width*.5)/r,v=(height*.52-y)/r
    if(start){
       clear();started=true
       const L=hypot(u,v)
       if(L<.474||L>1.546)return
       scale=clamp(L,.54,1.38)
       let nearest=.466
       for(let i=0;i<5;i++){
          const d=hypot(u/scale-tips[i][0],v/scale-tips[i][1])
          if(d<nearest)nearest=d,g.first=i
       }
       return
    }
    if(!started||g.first<0||g.count>=5)return
    const at=(g.first+g.sign*g.count+5)%5
    const a=tips[at],dx=u/scale-a[0],dy=v/scale-a[1]
    if(!g.sign){
       const d=hypot(dx,dy)
       if(d<.196)return
       const one=tips[(at+1)%5],two=tips[(at+4)%5]
       const delta=(one[0]-two[0])*dx+(one[1]-two[1])*dy
       // Resolve the winding only once there is enough sideways motion.
       if(d<.75&&Math.abs(delta)<.064)return
       g.sign=delta<0?-1:1
    }
    const b=tips[(at+g.sign+5)%5],bx=b[0]-a[0],by=b[1]-a[1]
    const q=clamp((dx*bx+dy*by)/(segment*segment))
    const offset=hypot(dx-q*bx,dy-q*by)
    if(offset<.487)peak=max(peak,q)
    g.fraction=min(.978,peak)
    if(hypot(dx-bx,dy-by)<.244&&q>.871){
       g.count++;peak=0;g.fraction=0
    }
 }
 function aim(width,height,projection,distance){
    const span=2*distance/projection
    // Projection of the three-dimensional knot centres coincides with
    // the landscape and portrait drawing surface, even at reduced DPR.
    return {scale:span*size(width,height)/(height*radius),offset:-.02*span}
 }
 function react(active,vr,cadence,t,play){
    const manual=active&&!vr&&started&&g.first>=0
    const v=manual?g.count+g.fraction:cadence
    if(active){
       const n=manual?g.count:Math.floor(v+.067)
       if(n>announced){
          announced=n
          if(t-last>.096){last=t;play(n)}
       }
    }else announced=0
    const known=manual&&!!g.sign
    const dir=known?g.sign:1,first=manual?g.first:0
    const p=active?v:(t*1.244)%5
    return {p,first,dir,free:active&&!manual&&!vr,armed:active&&(known||vr),complete:manual&&g.count===5}
 }
 return g
}
