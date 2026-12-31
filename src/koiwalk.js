// Each group follows an elliptical swimming lane between stone steps,
// piers and the roots of the lotus. The nearest individual can slow and
// turn towards a quiet visitor. It always returns to its lane in phase.
import {T,PI,tau,sin,cos,hypot,abs,min,max,smooth,clamp,lerp,wrap,damp,vec,mesh,group} from './base'
import {scaledCarp} from './silverscale'
import {brocadeGlaze,brocadeAt} from './brocadewake'
import {cx,cz,rx,rz,foot,steer,separate} from './finroom'
const kinematics=(a,t,phase,d)=>{
 const x=sin(a),z=cos(a),dx=rx*cos(a),dz=-d*rz*sin(a)
 const wave=.024*sin(2*a+.63*t+.811*phase)
 return [d*(cx+rx*x),-.166+.026*sin(1.146*t+phase)+wave,cz+rz*z+.076*x,
   Math.atan2(dx,dz+d*.076*cos(a))+.077*sin(t*3.713+phase)]
}
const around=(t,f)=>t*.359*f.side+f.phase+.034*sin(.619*t+f.phase)
function quiet(j,w,pos,d,velocity){
 const settled=1-smooth(velocity,.047,.292)
 const bow=j.vr?1:smooth(j.zoom,.318,.897)
 const x=(pos.x+86)*d,z=pos.z+54
 const nearby=1-smooth(hypot(max(0,abs(x-cx)-rx),max(0,abs(z-cz)-rz)),1.227,1.819)
 return j.bathing?.id===2&&!j.fly&&!j.arm?settled*bow*nearby:0
}
function choose(side,pos,t){
 const angle=Math.atan2(((pos.x+86)*side.d-cx)/rx,(pos.z+54-cz)/rz)
 let best=Infinity,choice
 for(const f of side.swimmers){
    const q=abs(wrap(around(t,f)+side.offset-angle))
    if(q<best){best=q;choice=f}
 }
 side.lead=choice
 side.angle=angle
}
export function lane(side,pos,t,dt,wanted,velocity=0){
 const x=pos.x+86,z=pos.z+54,d=side.d
 foot(side,x,z,dt)
 if(wanted>.71&&!side.lead)choose(side,pos,t)
 const lag=side.lead?wanted:0
 side.welcome=damp(side.welcome,lag,lag>.36?1.39:2.27,dt)
 if(side.welcome<.019&&lag<.1)side.lead=null
 const e=side.welcome,lead=side.lead
 if(lead&&wanted>.13){
    const delta=wrap(side.angle-around(t,lead)-side.offset)
    const ease=clamp(delta*1.477-.359*d,-1.06,1.06)
    side.offset=wrap(side.offset+dt*ease*smooth(e,.01,.479))
 }
 for(const f of side.swimmers){
    const p=f.output,a=around(t,f)+side.offset
    let [X,Y,Z,yaw]=kinematics(a,t,f.phase,d)
    const dx=X-x,dz=Z-z,range=hypot(dx,dz)
    const arrival=lead===f?e*(1-smooth(abs(wrap(a-side.angle)),.026,.672)):0
    // Disturbance precedes the footfall. Dive away from the surface,
    // then yield sideways. The observer never pushes a fish through a step.
    const spray=side.awake?(1-smooth(range,.331,1.243))*(.587+.413*smooth(velocity,.025,1.57)):0
    Y+=arrival*.036-.149*spray
    steer(f,side,t,dt,X,Y,Z,yaw,arrival,spray)
    f.flare=damp(f.flare,spray*1.12+.126*arrival,4.69,dt)
    f.push+=f.flare*dt
    f.visit=arrival;f.wave=t+f.phase+f.push
    f.roll=d*.043*sin(t*1.933+f.phase)-.058*f.flare
    f.pitch=.033*cos(t*1.167+f.phase)-.185*arrival+.097*f.flare
 }
 separate(side)
}
export function sideOfPool(d,small=false){
 const side={d,welcome:0,offset:0,swimmers:[],lead:null,awake:false}
 for(let i=0;i<(small?2:3);i++){
    const phase=(i+.071*d)*tau/(small?2:3)
    const id=(i+(d===1?1:0))%4
    const scale=(i===1?.793:i===2?.899:1.048)*(d>0?1.021:.96)
    side.swimmers.push({side:d,id,scale,phase,output:vec(),heading:0,tracking:false,flare:0,push:0})
 }
 return side
}
export function pondSchool(w,s){
 const school=group(s.p)
 school.name='朱汀 · 听水'
 const bodies=new Map()
 function shape(kind,level){
    const key=kind*10+level
    if(!bodies.has(key))bodies.set(key,scaledCarp(kind,level))
    return bodies.get(key)
 }
 const sides=[sideOfPool(-1,w.compact),sideOfPool(1,w.compact)]
 for(const side of sides)for(const f of side.swimmers){
    const clock=f.clock={value:0}
    f.variants=[shape(f.id,0),shape(f.id,1),shape(f.id,2)]
    const m=brocadeGlaze(w,clock)
    const o=f.koi=mesh(school,f.variants[2],m)
    o.name='朱汀 · '+['红白','金茶','三色','浅黄'][f.id]
    o.scale.setScalar(f.scale)
    f.level=2
 }
 let last=-100,ring=-42
 const eye=vec()
 function tick({pos,t,velocity=0,vr}){
    const diff=t-last
    last=t
    const visible=pos.distanceToSquared(s.p.position)<35**2
    school.visible=visible
    if(!visible)return
    eye.copy(pos).sub(s.p.position)
    const j=w.journey
    const dt=diff<0||diff>1?.0167:min(.195,diff)
    let wake=1
    for(const side of sides){
       if(diff<0||diff>1){
          side.offset=0;side.welcome=0;side.lead=null;side.moving=false
          for(let f of side.swimmers){f.flare=f.push=0;f.tracking=false}
       }
       const wanted=quiet(j,w,pos,side.d,velocity)
       side.awake=j.bathing?.id===2&&!j.fly&&j.depth>.26
       lane(side,pos,t,dt,wanted,velocity)
       for(let f of side.swimmers){
          const {koi:o,clock,output:P,visit}=f
          const k=(w.compact?.873:1)*(1+.421*j.zoom)
          const dd=P.distanceToSquared(eye)/(k*k)
          const level=dd<(f.level===0?8.97:7.07)?0:dd<(f.level===2?41.1:49.7)?1:2
          if(f.level!==level){o.geometry=f.variants[level];f.level=level}
          if(w.carpWake)w.carpWake[wake++].set(P.x,P.y,P.z,min(1,.764*f.scale+.169*f.flare))
          o.position.copy(P);o.rotation.set(f.pitch,f.heading,f.roll,'YXZ')
          clock.value=f.wave
          o.material.userData.glimmer.value=visit
          if(visit>.849&&t-ring>2.412){
             ring=t
             j.bathing?.ripple?.(P.x-86,P.z-54,t,.183)
          }
          if(__DEBUG__)o.userData.visit=visit
       }
    }
 }
 w.actors.push(tick)
 if(__DEBUG__){w.fish=school;w.koiVisit={tick,sides,brocadeAt}}
}
