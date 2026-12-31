// The lake bed, walk query and underwater decoration share one height field.
// The plate of the island is annular so there is no second surface in the water.
import {T,PI,tau,half,sin,cos,hypot,abs,min,max,smooth,lerp,rng,clamp,tint,col,vec,group,mesh,flat,shader,surface,STONE,PAVE,MOSS,WOOD,WHITE} from './base'
import {weld} from './craft'
import {stoneTread} from './riverstep'
import {plantRiver} from './riverbed'
import {lotusPier,pierMap} from './riversill'
import {carve,chambers,inWell} from './seawell'

export const lakes={
 2:{center:-1.31,level:.109,r:8.13,bottom:-3.24},
 3:{center:-.37,level:.052,r:11.003,bottom:-8.91}
}
export const threshold=-7.986
export const bore=(1.31+threshold)*-Math.tan(3*tau/112)
export function belowOrchard(x,y,z){
 return y<6.041&&y>2.68&&abs(x+86)<4.6&&z<=-61.487&&z>-66.961
}
function naturalBed(id,x,z,soffit=null){
 const {r,center,level}=lakes[id],d=hypot(x,z-center),bank=r-d
 if(bank<-.44)return id===3&&hypot(x,z)<12.78?.009:-.027
 const edge=level+.008
 if(bank<=0)return lerp(edge,id===3?.009:-.027,smooth(-bank,0,.44))
 const north=smooth(-z,3.1,6.083)*(1-smooth(abs(x),2.4,5.74))
 const depth=id===2?.886+2.21*north:.749+.543*smooth(-z,1.4,7.68)
 const ripple=.049*sin(x*2.3+sin(z*2.6))+.046*sin(x*1.91+z*2.1)+.029*cos(z*2.9)
 let y=edge-(depth+ripple)*smooth(bank,0,id===2?1.82-north*.08:2.08)
 if(id===2&&z< -4&&abs(x)<1.77){
   // Let the submerged stair end on a slope with an unbroken swimming lane beyond.
   const shelf=lerp(-1.58,-3.08,smooth(-z,6.271,7.487))
   y=lerp(y,max(y,shelf),1-smooth(abs(x),.74,1.73))
 }
 // The lower path and a thin natural arch share the same XZ boundary,
 // but are distinct triangles with a real opening in between.
 if(id===2&&z< -6.08&&abs(x)<2.607){
   const weight=(1-smooth(abs(x),bore+.086,2.607))
   if(soffit??z<threshold){
     const cap=-.281+.211*smooth(-z,7.986,9.37)
     y=lerp(y,max(y,cap),weight)
   }else{
     const flat=-3.079+.031*cos(.93*x)
     // Keep the incline continuous on the return walk. A second eased
     // blend over the existing ramp previously doubled its mid-slope.
     const q=clamp((-z-6.135)/1.433)
     const path=lerp(-1.517,flat,q)
     const across=1-smooth(abs(x),.804,1.823)
     y=lerp(y,path,across*smooth(-z,6.08,6.169))
   }
 }
 return y
}

// Establish every walking height on the undisturbed bank. Sampling
// the finished cut here would recursively change the number of risers.
function stairs(id){
 const steps=[]
 function runIn(x,z,dx,dz,width,first,run,n,fall){
   const a=abs(dx)?run:width,c=abs(dx)?width:run
   for(let i=0;i<n;i++){
     const X=x+dx*(i+.5)*run,Z=z+dz*(i+.5)*run
     const cap=first-i*fall,natural=naturalBed(id,X,Z)
     if(cap<natural-.113)break
     steps.push({X,Z,dx,dz,width,run,i,a,c,y:max(natural+.018,cap)})
   }
 }
 if(id===2){
   // The rear steps descend between the two lantern masts into the grotto.
   runIn(0,-4.128,0,-1,1.79,.089,.288,7,.249)
   for(let d of [-1,1]){
     runIn(1.518*d,4.148,d,0,1.403,.533,.331,7,.182)
     runIn(d*5.345,-2.831,0,-1,1.24,.414,.343,7,.179)
   }
 }else{
   for(let d of [-1,1]){
     // The foot of each descent is a level turning landing. Continuing
     // the old transverse stair to the lip would expose two risers at once.
     runIn(d*2.405,8.237,d,0,1.61,.012,.346,1,.156)
     runIn(d*2.751,8.237,d,0,1.61,-.193,1.807,1,.156)
     runIn(d*4.558,8.237,d,0,1.61,-.377,.358,1,.156)
     runIn(d*6.095,-2.19,0,-1,1.379,-.036,.335,7,.162)
     runIn(d*6.095,1.219,0,1,1.379,-.036,.335,5,.162)
   }
   runIn(0,-5.27,0,-1,1.941,.082,.334,8,.184)
 }
 return steps
}
export const treadPlan={2:stairs(2),3:stairs(3)}
// Keep one unbroken cutting plane under the full width of a flag, then
// dress the adjacent bank back into the natural grade. The foot sampler
// and the floor generator both pass through this function.
const footings={}
for(let id of [2,3]){
 footings[id]=treadPlan[id].filter(q=>q.y<-.175).map(({X,Z,y,a,c})=>({X,Z,y:y-.123,h:a*.5,k:c*.5}))
}
export function bed(id,x,z,soffit=null){
 const initial=naturalBed(id,x,z,soffit)
 let height=initial
 if(height< -1.39)return height
 for(const f of footings[id]){
   if(height<=f.y)continue
   const dx=max(0,abs(x-f.X)-f.h),dz=max(0,abs(z-f.Z)-f.k)
   if(dx<.811&&dz<.811)height=min(height,lerp(f.y,initial,smooth(hypot(dx,dz),.219,.811)))
 }
 if(height===initial)return height
 const {r,center}=lakes[id]
 return lerp(initial,height,smooth(r-hypot(x,z-center),.008,.313))
}
export function basinCourt(s){
 const {b,pad,data:{id,r:outer,x:gx,y:gy,z:gz},w}=s
 const {center,level,r,bottom}=lakes[id]
 const lake={id,x:gx,y:gy+level,z:gz+center,r,bottom:bottom+gy}
 ;(w.lakes??=[]).push(lake)
 pad(0,0,0,outer*.991,outer*.991,true)
 const f=w.floors.at(-1)
 f.basin=id
 w.blocks.push({kind:'island',x:gx,y:gy+bottom-.09,z:gz,rx:outer,rz:outer,h:id===2?27:43})
 // Keep the 80 original meridians on the small tier, with six extra
 // spokes on either side of the near landing. At this radius the native
 // spacing was 80 cm, enough to join opposite sides of an inset flag.
 const tight=b.compact&&id===3
 const N=tight?92:112, rows=id===2?45:39
 const angle=i=>{
   const j=i%N
   if(!tight)return j*tau/N
   const k=min(j,N-j),p=k<3?k:k<15?3+.5*(k-3):k-6
   return (j>N/2?80-p:p)*tau/80
 }
 const band=(n,type,point)=>{
   const g=surface(N,n,(u,v,i,j)=>{
     let a=angle(i)
     const mouth=type===STONE&&id===2&&abs(i-N/2)<11
     if(mouth){
        const wall=(threshold-center)/(r*cos(a))
        const target=j<=36?wall*j/36:lerp(wall,1,(j-37)/(rows-37))
        v=lerp(v,target,1-smooth(abs(i-N/2),6,11))
     }
     const [x,z,c]=point(sin(a),cos(a),v,j)
     return [x,bed(id,x,z,mouth?j>=37:null),z,x/3.01,z/3.01,c]
   },true)
   if(type===STONE&&id===3)return carve(b,g)
    if(type===STONE&&id===2){
     const from=(36*N+N/2-3)*6,faces=Array.from(g.index.array)
     faces.splice(from,36)
     g.setIndex(faces);g.computeVertexNormals()
   }
   b.add(weld(g,N),WHITE,type)
   return g
 }
 const ground=band(rows,STONE,(sa,ca,v)=>{
   let x=sa*r*v,z=center+ca*r*v,h=level-bed(id,x,z)
   const c=col(id===2?0x84a99a:0x84a7be).lerp(col(id===2?0x38777e:0x376379),smooth(h,0,2.4)*.83)
   return [x,z,c.multiplyScalar(.971+.13*sin(x*5.76+z*4.02)+.097*sin(z*8.13-x*3.52))]
 })
 // Meet the existing serrated edge at ring 3, at identical sample angles.
 const border=(sa,ca,v)=>[sa*lerp(r,outer*.99,v),center*(1-v)+ca*lerp(r,outer*.99,v)]
 if(id===2){
   band(12,MOSS,(sa,ca,v)=>[...border(sa,ca,v),col(0x988e5b).lerp(col(0xdfdaaf),smooth(v,0,.171))])
 }else{
   const ring=(sa,ca,v)=>[sa*lerp(r,12.8,v),center*(1-v)+ca*lerp(r,12.8,v)]
   band(7,PAVE,(sa,ca,v)=>[...ring(sa,ca,v),tint(0x8094a5,1-.16*v)])
   band(4,MOSS,(sa,ca,v)=>[sa*lerp(12.8,outer*.99,v),ca*lerp(12.8,outer*.99,v),tint(0xdfdaaf,.97)])
 }
  if(w.pal&&s.p)plantRiver(s,lakes[id],ground,bed,inWell)
}

// The stairs go to the real bed on all four arms. Stair AABBs stop at the
// tread underneath an entering foot; their side faces are solid geometry.
export function jetty(s){
 const {b,pad,data:{id}}=s
 for(const {X,y,Z,dx,dz,a,c,i,width,run} of treadPlan[id]){
   const bottom=min(...[-1,1].flatMap(u=>[-1,1].map(v=>bed(id,X+u*a*.5,Z+v*c*.5))))-.128
   const h=max(.16,y-bottom)
   // The riser's shoulder sits just inside the bevel; leave the narrow
   // vertical joints between adjacent stone treads open to the water.
   const H=max(.062,h-.075)
   b.box(i%2?0x73786f:0x687473,X,y-H*.5-.094,Z,a-.027,H,c-.027,STONE,0,0,0,a*.47,c*.47)
   stoneTread(s,X,y,Z,dx,dz,width,run,i)
   pad(X,y,Z,a*.5+.008,c*.5+.008)
 }
 if(id===3)chambers(s)
 for(let [x,z,seat,arm] of pierMap(id))lotusPier(s,x,z,seat,arm,bed)
}
