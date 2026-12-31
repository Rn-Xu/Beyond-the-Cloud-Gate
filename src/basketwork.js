// Two-over two-under basketwork with a reversed diagonal at each axis.
// The lift sign at an intersection is decided once, from the two strip
// numbers. The other strip sees the opposite sign at that same crossing.
// Edge chains end at their own chord length on the circular retaining lip.
import {T,abs,sqrt,cos,floor,max,min,lerp,col,WHITE} from './base'
const pale=0xe6b266,honey=0xc48544,reed=0xf2ce94,tobacco=0xad5d28
const q=t=>t*t
export const canePlan=(small)=>({count:small?10:13,step:.412/(small?10.5:13.5)})
function above(i,j){
   const r=abs(i)+abs(j)
   const dark=r>=9&&r<=10
   const pick=(r+(dark?1:0))%4<2
   return pick?1:-1
}
function strip(i,warp,d,count,step){
   const points=[],colors=[],uv=[],idx=[]
   const up=d*warp>0
   const compact=count===10
   const reach=d>0?(compact?.427:.4256):.4311
   const lift=.0026,edge=compact?.4:.417,hinge=compact?.326:.316,height=d>0?.0579:.0136
   const seed=cos(i*37.173+warp)
   const hue=col(warp>0?pale:honey).lerp(col(warp>0?reed:tobacco),.193+.144*seed)
   const section=(s,coat,shade)=>{
      const p=(i+s)*step
      const limit=sqrt(q(reach)-p*p)/step
      const v=[-limit]
      for(let j=-count-2;j<count+2;j++){
         const a=above(i,j),b=above(i,j+1)
         const add=x=>{if(abs(x)<limit-.0009)v.push(x)}
         if(a===b)add(j+.5)
         else{add(j+hinge);add(j+1-hinge)}
      }
      v.push(limit)
      const path=[]
      for(const f of v){
         const t=f*step
         const x=warp>0?p:t,z=warp>0?t:p
         const j=floor(f)
         const mix=max(0,min(1,(f-j-hinge)/(1-2*hinge)))
         const ride=warp*lerp(above(i,j),above(i,j+1),mix)
         const crown=d>0?.017*max(0,1-(x*x+z*z)/.186):0
         const h=height+crown+d*(ride*lift+coat)
         const gradient=.949+.041*seed+.061*cos(f*.651+i)+.123*ride
         const C=hue.clone().multiplyScalar(shade*gradient)
         path.push(points.length/3)
         points.push(x,h,z);colors.push(C.r,C.g,C.b)
         uv.push((s+.5)*.383+i*.438,f*.096)
      }
      return path
   }
   function band(a,b,rev){
      let j=0,k=0
      while(j<a.length-1||k<b.length-1){
         const left=a[j],right=b[k],l=a[j+1],r=b[k+1]
         const advance=r===undefined||(l!==undefined&&Math.abs(uv[2*l+1]-uv[2*right+1])<=Math.abs(uv[2*left+1]-uv[2*r+1]))
         if(advance)j++;else k++
         const next=advance?l:r
         if(rev)idx.push(left,right,next)
         else idx.push(left,next,right)
      }
   }
   // The tips enter the rolled rim. Give the visible face a rounded
   // bevel and a fine change in tone along the split edge.
   const face=[section(-edge,.00016,.59),section(-edge+.077,.00059,.937),
               section(edge-.078,.000596,1.087),section(edge,.00023,.729)]
   const back=[section(-edge,-.00051,.351),section(edge,-.00051,.357)]
   for(let k=0;k<3;k++)band(face[k],face[k+1],!up)
   band(back[0],back[1],up)
   band(back[0],face[0],!up)
   band(face[3],back[1],!up)
   const g=new T.BufferGeometry()
   for(const [key,p,n]of [['position',points,3],['color',colors,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(p,n))
   g.setIndex(idx);g.computeVertexNormals()
   return g
}
export function twill(b,small,exam){
   const {count,step}=canePlan(small)
   for(let d of [1,-1])for(let warp of [1,-1])for(let i=-count;i<=count;i++){
      const g=strip(i,warp,d,count,step)
      b.add(g,WHITE)
      if(exam)exam(g,d,warp,i)
   }
}
