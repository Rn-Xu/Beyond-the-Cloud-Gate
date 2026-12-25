import {vec,abs,max,min,sqrt,cos,sin} from './base'
import {GATE} from './places'

// Limit reach against the actual set of solids for free movement. The origin
// stays at the rider. A shorter reach keeps the hilt, guard and tip aligned on
// screen, including the ribbon traced during the salute. Never fade the blade.
const ca=cos(GATE.turn),sa=sin(GATE.turn)
const samples=[
 [0,0,-5.671],[-.24,0,-2.841],[.24,0,-2.841],
 ...Array.from({length:13},(_,i)=>[0,-.086,-5.46+i*.607]),
 [-1.14,0,-.46],[1.14,0,-.46],[0,-.21,.11],[0,0,3.108]
]
function intersect(b,x,y,z,v,limit){
 let t0=0,t1=limit
 const sy=b.y+(b.walkable?.145:.089)-y,ly=b.low-.046-y
 if(abs(v.y)<.00001){if(sy<0||ly>0)return limit}
 else{
   let a=ly/v.y,c=sy/v.y
   t0=max(0,min(a,c));t1=min(t1,max(a,c))
   if(t0>t1)return limit
 }
 const X=b.rx+.045,Z=b.rz+.045
 if(b.kind==='cyl'){
    const a=v.x/X,d=v.z/Z,p=x/X,q=z/Z
    const f=a*a+d*d,g=a*p+d*q,h=p*p+q*q-1
    if(f<1e-9)return h>0?limit:t0
    const det=g*g-f*h
    if(det<0)return limit
    const root=sqrt(det)
    t0=max(t0,(-g-root)/f);t1=min(t1,(-g+root)/f)
 }else{
    if(abs(v.x)<.00001){if(abs(x)>X)return limit}
    else{
      let a=(-X-x)/v.x,c=(X-x)/v.x
      t0=max(t0,min(a,c));t1=min(t1,max(a,c))
      if(t0>t1)return limit
    }
    if(abs(v.z)<.00001){if(abs(z)>Z)return limit}
    else{
      let a=(-Z-z)/v.z,c=(Z-z)/v.z
      t0=max(t0,min(a,c));t1=min(t1,max(a,c))
    }
 }
 return t0<=t1?t0:limit
}
const caseSamples=[[0,0,.03],[-.435,0,0],[.435,0,0],[0,-.19,0],[0,.19,0],
 [0,0,-1.46],[0,0,-2.73],[0,0,-4.13],[-.3,0,-4.96],[.3,0,-4.96],[0,0,-5.48]]
export function freeReach(w,carrier,blade,sheath){
 // Floors use the height of the finished slab. Collision blocks for walking
 // stop slightly below that height to allow a character to climb the stairs.
 const volumes=w.blocks.concat(w.floors.map(f=>({...f,kind:f.circle?'cyl':'box',low:f.y-.28,walkable:true})))
 const all=samples.concat(caseSamples)
 const rays=all.map(()=>vec()),local=all.map(()=>vec())
 return function update(vr){
   const j=w.journey
   carrier.scale.setScalar(1)
   if(j.mode!=='play'||j.arm<.025)return
   const {x,y,z}=carrier.position
   const gx=ca*(x-GATE.x)-sa*(z-GATE.z)+GATE.x,gz=sa*(x-GATE.x)+ca*(z-GATE.z)+GATE.z
   let reach=0,limit=1
   const count=sheath.visible?all.length:samples.length
   for(let i=0;i<count;i++){
     const part=i<samples.length?blade:sheath
     const r=rays[i].fromArray(all[i]).multiply(part.scale).applyQuaternion(part.quaternion)
        .add(part.position).applyQuaternion(carrier.quaternion)
     local[i].set(ca*r.x-sa*r.z,r.y,sa*r.x+ca*r.z)
     reach=max(reach,r.length())
   }
   reach+=.136
   for(const b of volumes){
     if((b.kind!=='box'&&b.kind!=='cyl')||b.low-y>reach||y-b.y>reach)continue
     const dx=(b.rotate?gx:x)-b.x,dz=(b.rotate?gz:z)-b.z
     if(abs(dx)>b.rx+reach||abs(dz)>b.rz+reach)continue
     const list=b.rotate?local:rays
     for(let i=0;i<count;i++)limit=intersect(b,dx,y,dz,list[i],limit)
   }
   // Retain a comfortable minimum distance in binocular view.
   carrier.scale.setScalar(max(vr?.37:.104,limit))
 }
}
