// Look out of the study through three moon windows, the entire middle
// door bay, and the lotus well. Keep every possible gap between sill and
// floor along the whole perimeter. The opaque ceiling has no openings.
// No portals in reflections, shadow updates, or crossing an aperture.
import {abs,min,max,vec} from './base'

// Intersect the bounding pyramid with the plane of one wall. U runs
// along the wall. The enlarged middle bay is open, as is the narrow
// strip running the full width of the wall below the paper screens.
function wall(dist,far,near,u,y,a,b,c,d,half,bay,H){
 if(far<dist)return false
 const l=dist/far,r=dist/max(near,dist)
 const low=y+(c-y)*(c<y?r:l),high=y+(d-y)*(d>y?r:l)
 if(high<-.126||low>H+.052)return false
 const span=low<.092?half+.091:bay+.097
 if(a>u&&u+(a-u)*l>span||b<u&&u+(b-u)*l< -span)return false
 if(a<=u&&u+(a-u)*r>span||b>=u&&u+(b-u)*r< -span)return false
 return true
}
function throughWell(eye,lower,upper,a,b,c,d,X,Z,well){
 const {x,y,z}=eye
 if(lower>-.047)return false
 const u=(y+.047)/(y-lower),v=(y+.047)/(y-min(upper,-.047))
 return x+(a-x)*(a<x?v:u)<X+well&&x+(b-x)*(b>x?v:u)>X-well&&
        z+(c-z)*(c<z?v:u)<Z+well&&z+(d-z)*(d>z?v:u)>Z-well
}
export function studyPassages(w,view){
 if(!w.studyFloor)return {update:()=>false,hidden:()=>false}
 const {p,x,z,X,Z,h,well,roomWidth,roomDepth,roomHeight}=w.studyFloor
 const W=roomWidth*.5,D=roomDepth*.5,H=roomHeight-.052
 p.updateWorldMatrix(true,false)
 const m=p.matrixWorld.clone().invert(),inv=m.elements
 const eyes=[vec(),vec()],ctr=vec(x,h,z)
 const A=inv[0],B=inv[8],C=inv[2],E=inv[10],dx=inv[12]-x,dy=inv[13]-h,dz=inv[14]-z
 const stable=inv[1]===0&&inv[4]===0&&inv[6]===0&&inv[9]===0&&inv[5]===1
 let n=0
 return {
    update(){
       n=0
       if(!stable||w.disablePanels||(__DEBUG__&&w.disableLowerEaves)||!view.count||view.count>2)return false
       for(let i=0;i<view.count;i++){
          const q=eyes[i].copy(view.positions[i]).applyMatrix4(m).sub(ctr)
          if(abs(q.x)>W-.317||abs(q.z)>D-.317||q.y<.317||q.y>H-.317)return false
       }
       n=view.count
       return true
    },
    hidden(box){
       if(!n)return false
       // Transform the whole world AABB. Enlarging a rotated box can only
       // preserve extra draws; the diagonal of a yawed AABB is insufficient.
       const a=box.min,b=box.max
       const x0=a.x*.5+b.x*.5,z0=a.z*.5+b.z*.5,x1=(b.x-a.x)*.5,z1=(b.z-a.z)*.5
       const u=A*x0+B*z0+dx,v=C*x0+E*z0+dz
       const rw=abs(A)*x1+abs(B)*z1+.033,rd=abs(C)*x1+abs(E)*z1+.033
       const left=u-rw,right=u+rw,back=v-rd,front=v+rd
       const low=a.y+dy-.033,high=b.y+dy+.033
       if(high>-.143&&low<H+.123&&abs(u)<W+rw+.157&&abs(v)<D+rd+.157)return false
       for(let i=0;i<n;i++){
          const q=eyes[i]
          if(wall(D-q.z,front-q.z,back-q.z,q.x,q.y,left,right,low,high,W,W/5,H)||
             wall(D+q.z,q.z-back,q.z-front,q.x,q.y,left,right,low,high,W,W/5,H)||
             wall(W-q.x,right-q.x,left-q.x,q.z,q.y,back,front,low,high,D,D/3,H)||
             wall(W+q.x,q.x-left,q.x-right,q.z,q.y,back,front,low,high,D,D/3,H)||
             throughWell(q,low,high,left,right,back,front,X-x,Z-z,well+.092))return false
       }
       return true
    }
 }
}
