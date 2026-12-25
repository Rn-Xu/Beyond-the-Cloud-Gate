import {T,tau,vec,clamp,sin,smooth,lerp} from './base'
import {tailMesh} from './wake'

// A single, continuous transform of the rider's sword. Phase 0-1 is a salute,
// phase 1 is rest underfoot, 1-2 is lift. Angles are unwrapped for one turn.
const center=1.324
const poses=[
 // t       right    height   depth    size    yaw     tilt    bank
 [0,        0,      -1.0284, 1.06485,  1,      0,      .111,   0],
 [.126,     .121,   -.947,   1.44,     .774,   .063,   .133,  -.137],
 [.233,     .405,   -.776,   2.087,    .469,   .296,   .158,   .389],
 [.344,     .674,   -.544,   2.553,    .323,   1.12,   .142,   1.048],
 [.44,      .598,   -.388,   2.788,    .296,   2.212,  -.158,   .911],
 [.521,     .184,   -.307,   2.831,    .287,   3.209,  -.342,   .029],
 [.62,     -.347,   -.459,   2.711,    .298,   4.391, -.176,  -.964],
 [.733,    -.55,    -.721,   2.419,    .353,   5.541,  .119,  -1.063],
 [.858,    -.168,  -1.047,   1.816,    .369,   6.162,  .142,  -.251],
 [1,        0,     -1.229,   1.129,    .342,   tau,    .119,   0],
 [1.19,     .061,  -1.181,   1.255,    .387,   tau+.027,.13,   .068],
 [1.45,     .151,  -1.119,   1.438,    .658,   tau+.082,.142,  .143],
 [1.73,     .043,  -1.035,   1.195,    .938,   tau+.032,.113,  .039],
 [2,        0,     -1.0284,  1.06485,  1,      tau,    .111,   0]
]
// Monotone Hermite interpolation suppresses overshoot at the catch.
const slopes=poses.map((p,i)=>{
 const a=poses[i-1],b=poses[i+1]
 return p.map((x,j)=>{
   if(!a||!b||i===9)return 0
   let l=(x-a[j])/(p[0]-a[0]),r=(b[j]-x)/(b[0]-p[0])
   return l*r>0?2*l*r/(l+r):0
 })
})
export function power(phase){
 return 1-smooth(phase,0,.306)+smooth(phase,1.276,1.943)
}
export function reading(phase,out){
 let i=0
 while(i<poses.length-2&&poses[i+1][0]<phase)i++
 const a=poses[i],b=poses[i+1],d=b[0]-a[0],k=clamp((phase-a[0])/d),u=smooth(k)
 for(let j=1;j<a.length;j++){
   out[j]=lerp(a[j],b[j],u)+k*(1-k)*d*((1-k)*slopes[i][j]-k*slopes[i+1][j])
 }
 return out
}

export function ride(w,carrier,blade){
 const state=[],dummy=new T.Object3D(),edge=vec(),axis=vec(),side=vec(),align=vec()
 const N=34,tip=tailMesh(w,N,0x8bf9ff,.692),line=tailMesh(w,N,0xffcb61,.729)
 carrier.add(tip.o,line.o)
 const hide=()=>{tip.o.visible=line.o.visible=false}
 hide()
 function pose(o,t,phase,hand,turn,vr){
   const [,x,y,z,s,a,b,c]=reading(phase,state)
   const steering=power(phase),radius=vr?.764:clamp(w.eye.aspect*1.02,.405,1)
   const spread=smooth(phase,.118,.327)*(1-smooth(phase,.727,.872)),height=vr?.232:0
   const bank=sin(t*1.335)*.012-turn*.21
   const grip=s*(1-spread*(1-radius)*.392)
   o.scale.setScalar(grip)
   o.rotation.set(b+steering*.003*sin(t*1.71),a*hand+turn*.048*steering,c*hand+steering*bank,'YXZ')
   o.position.set(x*hand*radius+turn*.082*steering,
     y-height*spread+sin(t*1.79)*(vr?.008:.023),-z-spread*(1-radius)*.795)
   // Match the cruising origin exactly, even during a banked turn.
   const join=1-smooth(phase,0,.188)+smooth(phase,1.812,2)
   edge.set(0,0,center*grip).applyQuaternion(o.quaternion)
   o.position.add(edge.lerp(align.set(0,-.1466*grip,1.31585*grip),join))
 }
 function move(t,phase,hand,turn,vr){
   if(phase<0){hide();return false}
   pose(blade,t,phase,hand,turn,vr)
   const strength=smooth(phase,.176,.32)*(1-smooth(phase,.734,.933))
   if(strength<.0001){hide();return true}
   tip.o.visible=line.o.visible=true
   for(let i=0;i<N;i++){
    const u=i/(N-1)
    pose(dummy,t-u*.379,phase-.131*u,hand,turn,vr)
    const scale=dummy.scale.x
    edge.set(0,0,-5.598*scale).applyQuaternion(dummy.quaternion).add(dummy.position)
    axis.set(0,1,0).applyQuaternion(dummy.quaternion)
    side.set(1,0,0).applyQuaternion(dummy.quaternion)
    tip.set(i,edge,axis,strength*(.035+.018*u))
    line.set(i,edge.addScaledVector(axis,.027).addScaledVector(side,.072*hand),axis,.0098*strength)
   }
   tip.o.material.opacity=.624*strength;line.o.material.opacity=.873*strength
   tip.commit();line.commit()
   return true
 }
 return {hide,move}
}

