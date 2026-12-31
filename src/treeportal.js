// Cull only the *main* colour pass after water and the shadow atlas.
// The lower maple room has two openings. The plank floor (r=2.928) and
// deck cap (r=3.629) overlap the entire bore (r<=2.925). Both arches
// are inside the following conservative cuboids, including the reveal.
// A ray leaving the room must first intersect one of these openings.
import {abs,max,min,vec,T} from './base'

function arch(X,Y,Z,sign,span,high){
 let left=0,right=0,top=0,foot=0
 function update(eye){
    const x=eye.x-X,y=eye.y-Y,z=sign*(eye.z-Z)
    const c=1/(2.377-z),d=1/(3.04-z)
    left=min((-span-x)*c,(-span-x)*d)
    right=max((span-x)*c,(span-x)*d)
    top=max((high-y)*c,(high-y)*d)
    foot=min((.021-y)*c,(.021-y)*d)
 }
 function covers(box,eye){
    const a=box.min,b=box.max
    const far=sign>0?b.z-eye.z:eye.z-a.z
    if(far<.001)return false
    const near=max(0,sign>0?a.z-eye.z:eye.z-b.z)
    if(b.x-eye.x<left*(left<0?far:near)-.087)return false
    if(a.x-eye.x>right*(right>0?far:near)+.087)return false
    if(b.y-eye.y<foot*(foot<0?far:near)-.087)return false
    if(a.y-eye.y>top*(top>0?far:near)+.087)return false
    return true
 }
 return {update,covers}
}
export function viewsThroughTree(w,view){
 const {x:X,y:Y,z:Z}=w.stag?.s.bore||vec()
 const eyes=Array.from({length:2},()=>({head:vec(),front:arch(X,Y,Z,1,1.527,3.85),back:arch(X,Y,Z,-1,1.245,3.191)}))
 const keep=new T.Box3(vec(X-3.179,Y-.19,Z-3.179),vec(X+3.179,Y+6.341,Z+3.179))
 let n=0
 return {
    update(){
       n=0
       if(w.disablePanels||w.disableTreePortal||!w.stag?.s.bore||!view.count||view.count>2)return false
       for(let i=0;i<view.count;i++){
          const {head,front,back}=eyes[i]
          head.copy(view.positions[i])
          if(abs(head.z-Z)>2.207||head.y-Y<.511||head.y-Y>5.344||(head.x-X)**2+(head.z-Z)**2>2.568**2)return false
          front.update(head);back.update(head)
       }
       n=view.count
       return true
    },
    hidden(box){
       if(!n||keep.intersectsBox(box))return false
       for(let i=0;i<n;i++){
          const {head,front,back}=eyes[i]
          if(front.covers(box,head)||back.covers(box,head))return false
       }
       return true
    }
 }
}
