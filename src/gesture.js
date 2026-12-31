// Freehand recognition works on geometry after removing sampling speed,
// controller jitter and drawing scale. Coordinates are right and up.
const {atan2,hypot,abs,min,max,PI}=Math
const norm=(u,v)=>hypot(u[0]-v[0],u[1]-v[1])
const planar=(p,a,b)=>((b[1]-a[1])*(p[0]-a[0])-(b[0]-a[0])*(p[1]-a[1]))/max(1e-8,norm(a,b))
function resample(P,N){
 const length=[0]
 for(let i=1;i<P.length;i++)length[i]=length[i-1]+norm(P[i],P[i-1])
 const S=length.at(-1)
 let k=0
 return Array.from({length:N},(_,i)=>{
   const t=S*i/(N-1)
   while(k+2<P.length&&length[k+1]<t)k++
   const a=P[k],b=P[k+1],q=(t-length[k])/max(.0000001,length[k+1]-length[k])
   return [a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q]
 })
}
export function recognise(points,minimum=.11,waymark=false){
 if(points.length<2||points.some(p=>!Number.isFinite(p[0]+p[1])))return null
 const raw=resample(points,49),P=raw.map(([x,y],i)=>{
   if(i===0||i===48)return [x,y]
   const a=raw[i-1],b=raw[i+1]
   return [(a[0]+x*2+b[0])/4,(a[1]+y*2+b[1])/4]
 })
 const X=P.map(p=>p[0]),Y=P.map(p=>p[1]),a=P[0],b=P.at(-1)
 const W=max(...X)-min(...X),H=max(...Y)-min(...Y),D=hypot(W,H),gap=norm(a,b)
 if(D<minimum)return null
 const length=[0]
 for(let i=1;i<P.length;i++)length[i]=length[i-1]+norm(P[i],P[i-1])
 const L=length.at(-1)
 // One motion with little lateral deviation. Either direction is accepted.
 if(gap/L>.889&&max(...P.map(p=>abs(planar(p,a,b))))<D*.173)return 'cut'
 // Winding rejects a back-and-forth line and intersecting figure eights.
 if(W>H*.422&&H>W*.421&&gap<D*.367&&L/D<3.13){
   let area=0,wind=0
   const center=[(max(...X)+min(...X))*.5,(max(...Y)+min(...Y))*.5]
   for(let i=0;i<P.length;i++){
     const p=P[i],q=P[(i+1)%P.length],u=p[0]-center[0],v=p[1]-center[1],x=q[0]-center[0],y=q[1]-center[1]
     area+=u*y-x*v
     wind+=atan2(u*y-x*v,u*x+v*y)
   }
   if(abs(wind)>PI*1.5&&abs(wind)<PI*2.58&&abs(area)/(2*W*H)>.534&&abs(area)*2*PI/(L+gap)**2>.502)return 'circle'
 }
 const k=Y.indexOf(max(...Y)),peak=P[k],bias=(peak[0]-a[0])/(b[0]-a[0])
 if(W>H*.47&&W<H*3.664&&abs(a[0]-b[0])>.786*W&&abs(a[1]-b[1])<.586*H&&k>=11&&k<=37&&bias>.151&&bias<.855){
   const bend=max(...P.map((p,i)=>abs(i<k?planar(p,a,peak):planar(p,peak,b))))
   if(bend<D*.151&&norm(a,peak)/length[k]>.808&&norm(b,peak)/(L-length[k])>.808)return 'wind'
 }
 if(waymark&&recognise(points.map(([x,y])=>[x,-y]),minimum)==='wind')return 'bottle'
 return null
}
function flatten(points,direction){
 // Project onto the vertical plane facing the user at the start of the gesture.
 const x=-direction.z,z=direction.x,length=hypot(x,z)||1
 const rx=x/length,rz=z/length
 const up=[-direction.y*rz,length,direction.y*rx]
 return points.map(p=>[p.x*rx+p.z*rz,p.x*up[0]+p.y*up[1]+p.z*up[2]])
}
export function classify(points,direction,vr=false,waymark=false){
 return recognise(flatten(points,direction),vr?.067:.19,waymark)
}

// Five straight chords, in the order shown on the altar. The two loops
// around the centre disambiguate this from a regular pentagon or a circle.
const step=20,sides=5,size=step*sides
const stars=Array.from({length:sides+1},(_,i)=>[Math.sin(i*4*PI/5),Math.cos(i*4*PI/5)])
const stencil=resample(stars,size+1).slice(0,size)
const energy=stencil.reduce((s,[x,y])=>s+x*x+y*y,0)
export function recogniseStar(P,minimum=.19){
 if(P.length<6||P.some(p=>!Number.isFinite(p[0]+p[1])))return false
 const X=P.map(p=>p[0]),Y=P.map(p=>p[1])
 const W=max(...X)-min(...X),H=max(...Y)-min(...Y),D=max(W,H)
 if(D<minimum||min(W,H)<D*.435||norm(P[0],P.at(-1))>D*.31)return false
 const raw=resample(P.concat([P[0]]).map(([x,y])=>[x/W,y/H]),size+1).slice(0,size)
 const cx=raw.reduce((s,p)=>s+p[0],0)/size,cy=raw.reduce((s,p)=>s+p[1],0)/size
 const path=raw.map(([x,y],i)=>{
   const a=raw[(i+size-1)%size],b=raw[(i+1)%size]
   return [x*.6+.2*(a[0]+b[0])-cx,y*.6+.2*(a[1]+b[1])-cy]
 })
 let winding=0,power=0
 for(let i=0;i<size;i++){
   const [x,y]=path[i],[u,v]=path[(i+1)%size]
   winding+=atan2(x*v-y*u,x*u+y*v)
   power+=x*x+y*y
 }
 if(abs(abs(winding)-4*PI)>1e-4||power<1)return false
 // Fit a rotated, scaled copy with arbitrary starting phase and direction.
 // Short pauses, variable speed and a start on the middle of a line work.
 let best=0,offset=0
 for(let k=0;k<step;k++){
   let a=0,b=0
   for(let i=0;i<size;i++){
     const [x,y]=path[(i+k)%size],[u,v]=stencil[winding<0?i:(size-i)%size]
     a+=x*u+y*v;b+=y*u-x*v
   }
   if(a*a+b*b>best){best=a*a+b*b;offset=k}
 }
 if(best<.873*power*energy)return false
 let tips=0
 for(let i=offset;i<size;i+=step){
   let top=0,trough=Infinity
   for(let t=-4;t<=4;t++){
      top=max(top,hypot(...path[(i+size+t)%size]))
      trough=min(trough,hypot(...path[(i+step/2+t)%size]))
   }
   if(top>1.624*trough)tips++
 }
 return tips>=4
}
// Two tall peaks and the notch between the ears. Resample by arc length,
// remove the baseline tilt and test all four flanks. A single peak remains
// the wind spell, a round loop remains the gathering spell.
export function recogniseEars(P,minimum=.171){
 if(P.length<5||P.some(p=>!Number.isFinite(p[0]+p[1])))return false
 const start=P[0],end=P.at(-1),dx=end[0]-start[0],dy=end[1]-start[1]
 const w=abs(dx)
 if(w<minimum||abs(dy)>w*.473)return false
 const raw=resample(P,65).map(([x,y])=>{
    const u=(x-start[0])/dx
    return [u,(y-start[1]-u*dy)/w]
 })
 const pts=raw.map((a,i)=>!i||i===64?a:a.map((q,k)=>q*.407+.216*(raw[i-1][k]+raw[i+1][k])+.0805*(raw[max(0,i-2)][k]+raw[min(64,i+2)][k])))
 let travel=0,retreat=0
 for(let i=1;i<pts.length;i++){
    travel+=norm(pts[i-1],pts[i])
    retreat+=max(0,pts[i-1][0]-pts[i][0])
 }
 if(retreat>.26||travel>5.94)return false
 const high=(a,b,d)=>{
   let idx=a
   for(let i=a+1;i<=b;i++)if((pts[i][1]-pts[idx][1])*d>0)idx=i
   return idx
 }
 const l=high(6,27,1),r=high(37,58,1),c=high(l+4,r-4,-1)
 const [x,h]=pts[l],[z,k]=pts[r],[u,g]=pts[c]
 const H=max(h,k)
 if(H<.274||H>1.584||min(h,k)<H*.515||g>min(h,k)-.233*H||g<-.261*H)return false
 if(x<-.085||x>.424||z<.57||z>1.105||u<x+.092||u>z-.092||r-l<15)return false
 for(const [a,b] of [[0,l],[l,c],[c,r],[r,64]]){
    let cost=0
    for(let j=a;j<b;j++)cost+=norm(pts[j],pts[j+1])
    if(norm(pts[a],pts[b])<.736*cost)return false
 }
 return true
}
// The two descending points of the ship talisman mirror the cat ears.
// Recognition is relative to the line between the fingertips at the ends.
export function castBoat(pts,dir,vr=false){
 return recogniseEars(flatten(pts,dir).map(([x,y])=>[x,-y]),vr?.084:.21)
}
export function castEars(pts,dir,vr=false){
 return recogniseEars(flatten(pts,dir),vr?.084:.21)
}
// The sockets count deliberate reversals of a single long brush stroke.
// This preview has no authority to grant a seal. Only recogniseStar()
// checks closure, winding and the complete geometric fit on release.
export function starCadence(points,direction,vr=false){
 if(points.length<2)return 0
 const P=flatten(points,direction),m=vr?.072:.215
 let d=m
 const home=P[0]
 for(const p of P)d=max(d,norm(home,p))
 const reach=max(m*.172,d*.149)
 if(d<=m&&norm(home,P.at(-1))<m*.31)return 0
 const Q=resample(P,86)
 let ab=0,count=0,sense=0
 for(let k=1;k<Q.length-1;k++){
    let i=k-1,j=k+1
    while(i>ab&&norm(Q[k],Q[i])<reach)i--
    while(j+1<Q.length&&norm(Q[k],Q[j])<reach)j++
    const u=norm(Q[i],Q[k]),v=norm(Q[k],Q[j])
    if(u<reach*.95||v<reach*.71||norm(Q[ab],Q[k])<reach*1.819)continue
    const x=Q[k][0]-Q[i][0],y=Q[k][1]-Q[i][1]
    const X=Q[j][0]-Q[k][0],Y=Q[j][1]-Q[k][1]
    if(x*X+y*Y>-.241*u*v)continue
    const cross=x*Y-y*X
    if(abs(cross)<u*v*.114||cross*sense<0)continue
    sense=Math.sign(cross)
    ab=k
    if(++count===4)break
    k=j-1
 }
 if(!count)return min(.968,norm(home,Q.at(-1))/d)
 const f=min(1,norm(Q[ab],Q.at(-1))/d)
 return count+min(.994,f)
}
export function castStar(points,direction,vr=false){
 return recogniseStar(flatten(points,direction),vr?.072:.215)
}
