// 檐下 · boards follow the concave roof surface and the rafters taper
// toward the wall. The high and low roofs use the same family of sections.
// P(u,v) traverses the span from 0 to 1. v runs inward from the tile edge.
import {PI,cos,hypot,abs,min,ceil,lerp,tint,surface,WHITE} from './base'
import {pair,fine} from './craft'
const red=0xb46243,old=0x83412e,ink=0x11414a,green=0x39716a,ochre=0xce955c,brass=0xb18255
const bevel=[[-.811,-1],[.811,-1],[1,-.621],[1,.674],[.791,1],[-.791,1],[-1,.674],[-1,-.621],[-.811,-1]]
const trim=[0x914831,0x723327,0x683426,0x8d4934]
const profile=[.71,.947,1,.77,.37,.48,.813,1,.71]
export function soffit(b,F,width,top=false,reverse=false){
 const count=ceil(width/(top?.343:.321))
 const depth=top?.318:1
 const steps=top?7:9,band=top?.052:.043
 const P=(u,v,h=0)=>{
    const q=F(u,v*depth)
    q[1]+=h-(top?.271+.1339*v:.084+.014*v)
    return q
 }
 // Short breaks in the grain under the eave are joints of individual boards.
 const span=ceil(width/.297)
 b.add(surface(span*3,steps,(u,v,i,j)=>{
    const [x,y,z]=P(u,v)
    const c=trim[Math.floor(i/3)%4]
    const m=(i%3?.947:.639)*(.826+.123*cos(5.1*v))*(1-.312*v*v)
    return [x,y-(i%3?.001:-.003),z,u*width*.42,v*.81,tint(c,m)]
 },reverse),WHITE,65)
 // Close the narrow strip at the outer fascia.
 if(!top)b.add(surface(span*2,1,(u,v)=>{
    const p=P(u,0,.079*v)
    return [...p,u*width*.34,v*.12,tint(0x673323,1-.38*v)]
 }),WHITE,65)
 if(top){
   // The inset frieze follows the last pressure line on the hip. Its
   // four edges share *both* corner stations with the neighbouring frame.
   // No exposed reverse side of the ceramic sheet between plane and lintel.
   const U=.898,base=P(.5,0)[1]+.153
   const side=ceil(width/.753),m=side*2
   const bay=(u,v,s=0)=>{
      const [x,y,z]=P(u,U-s)
      return [x,lerp(base,y,v),z]
   }
   const banding=[0x502b27,0x96402b,0x8c432e,0x78402d,0x623328,0x4a2421]
   b.add(surface(m*2,5,(u,v,i,k)=>{
      const pos=bay(u,v)
      return [...pos,u*width*.289,(pos[1]-base)*.453,tint(banding[k],i%4?.816:.602)]
   },reverse),WHITE,65)
   const frieze=(v0,dy,scale,c0,c1)=>{
     b.add(surface(m*2,3,(u,v,i,k)=>{
       const [x,y,z]=bay(u,v0,(k===1||k===2?.034:.007)*scale)
       return [x,y+dy*(v-.5),z,u*width*.26,v*.21,k===1?c1:c0]
     }),WHITE,65)
   }
   frieze(.215,.101,1,0x78442c,0x17615c)
   frieze(.648,.066,.644,0x83402b,0xa67442)
   fine(b,d=>{
     for(let i=0;i<side;i++){
       const t=(i+.5)/side
       // Red uprights join the frieze to the head of the wall.
       const q=P(t,U),start=bay(t,0,.024),end=bay(t,1,.024)
       d.rod(old,start,end,.063,.053,65,8)
       for(let f of [.24,.776]){
          const y=lerp(base,q[1],f)
          d.rod(f>.4?ink:brass,[start[0],y-.027,start[2]],[start[0],y+.027,start[2]],.071,.072,65,8)
       }
       if(i%2===0&&q[1]>base+.654){
         for(let sign of pair){
            const left=bay(t,.46,.037),right=bay(t+sign*.337/side,.911,.037)
            d.rod(0xb25935,left,right,.046,.064,65,8)
         }
       }
     }
   })
 }
 const size=min(.056,width/count*.205)
 for(let i=0;i<count;i++){
   const a=(i+.5)/count,isHip=i===0||i===count-1
   const W=isHip?size*1.144:size
   const fy=isHip?1.11:1,C=i%4?red:0xc37a51
   // Each collar and its recessed button use the true transverse section,
   // even where the two end rafters lean into the hip. All rings at a
   // given station coincide at the same eight 3-D coordinates.
   const section=(k,t,scale=1)=>{
      const [h,y]=bevel[k],du=h*W/width*(1+.128*t)*scale
      return P(a+du,t,band*(y*fy*scale-.782))
   }
   const join=(dest,t0,t1,w0,w1,c,mat=0,n=1)=>{
      dest.add(surface(8,n,(u,v,k)=>{
         const t=lerp(t0,t1,v)
         return [...section(k,t,lerp(w0,w1,v)),t*.794,u*.418,tint(c,profile[k]*(1-.228*t))]
      },reverse),WHITE,mat)
   }
   const cap=(dest,t,r,c)=>{
      dest.add(surface(3,1,(u,v,k)=>{
         const j=v?7-k:k
         return [...section(j,t,r),u,v,tint(c,.883+.087*v)]
      },reverse!==(t<.3)),WHITE)
   }
   join(b,.048,.994,1,1,C,65,steps)
   cap(b,.994,1,old)
   join(b,.013,.048,1.062,1,i%4===0?green:ink)
   join(b,.009,.013,.913,1.062,ochre,66)
   join(b,.008,.009,.626,.913,ink)
   join(b,.005,.008,.512,.626,ochre,66)
   cap(b,.005,.512,ink)
   fine(b,d=>{
      if(!d.compact){
         join(d,.032,.037,1.046,1.043,brass,66)
         join(d,.037,.04,1.043,1,0x8e5737,66)
         join(d,.001,.005,.271,.335,i%4?ochre:brass,66)
         cap(d,.001,.271,0xf7c483)
      }
      // Reuse the exact lower edge of each section. Thin painted bands
      // must stay on the plank as the concave roof curves upward.
      if(i%3===1&&!d.compact){
         d.add(surface(2,steps,(u,v)=>{
            const t=.048+.946*v
            const A=section(0,t),B=section(1,t)
            const p=A.map((x,k)=>lerp(x,B[k],.162+.676*u))
            return [p[0],p[1]-.0029,p[2],u,v,tint(0x2b746d,u===.5?1.083:.813)]
         },reverse),WHITE)
      }
   })
 }
 // The cross purlin touches the underside of the primary members, and
 // ends on the two intersecting hips. Its section rotates with the curve.
 const qrow=top?.682:.704
 const rail=surface(8,span*2,(u,v,i)=>{
    const [r,h]=bevel[i],f=lerp(.003,.997,v)
    const t=qrow+r*.043
    const [x,y,z]=P(f,t,h*.064-(1.722*band+.059))
    return [x,y,z,v*width*.397,u*.613,tint(0x97492a,.57+profile[i]*.51)]
 })
 b.add(rail,WHITE,65)
 fine(b,d=>{
    for(let sign of pair){
       const u0=qrow+sign*.043
       d.add(surface(2,span*2,(u,v,i)=>{
          const [x,y,z]=P(lerp(.003,.997,v),u0+sign*(i===1?.003:.001),-.054-1.722*band+(u-.5)*.059)
          return [x,y,z,v,u,i===1?0x2c6963:0xb6743d]
       }),WHITE)
    }
 })
 if(__DEBUG__&&b.audit)(b.audit.fascia??=[]).push({top,width,count})
}

export function balconyBeams(b,x,y,z){
 b.frame(x,y,z,0,()=>{
    // Leave the two circular hook plates clear. They land on their own
    // short blocking pieces and can be seen between adjacent mouldings.
    for(let i=-7;i<=7;i++){
       const t=i*.382
       if(abs(abs(t)-2.117)<.204)continue
       b.box(i%2?old:red,t,-.047,.008,.116,.096,1.655,65)
       b.box(i%2?ink:green,t,-.097,.008,.092,.016,1.646)
       fine(b,d=>{for(let e of pair)d.box(ochre,t+e*.046,-.097,.008,.0063,.0086,1.632,66)})
    }
    for(let sign of pair){
       const Z=sign*.686
       b.box(0x683226,0,-.148,Z,5.863,.101,.159,65)
       b.box(ink,0,-.204,Z,5.866,.028,.166)
       b.box(brass,0,-.218,Z,5.821,.007,.108,66)
       fine(b,d=>{
          for(let i=-7;i<=7;i++){
             const X=i*.382
             d.box(0x366d6b,X,-.15,Z+.077*sign,.116,.063,.019)
             d.box(brass,X,-.15,Z+.091*sign,.051,.051,.011,66,0,0,PI/4)
          }
       })
    }
    for(let sign of pair){
       b.box(0x764232,2.117*sign,-.024,0,.354,.049,1.246,65)
       for(let k of pair)b.box(0x284a4b,2.117*sign+.17*k,-.052,0,.02,.048,1.237)
    }
 })
}
