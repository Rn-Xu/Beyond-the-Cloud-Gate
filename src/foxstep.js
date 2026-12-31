import {T,vec,PI,tau,sin,cos,smooth,clamp,max,min,lerp,hypot,wrap} from './base'
import {platform,blocked} from './flight'
import {angle,centre,width} from './moonstep'
import {shrine} from './moongate'
const cx=shrine.x+cos(angle)*centre[0]+sin(angle)*centre[1]
const cz=shrine.z+cos(angle)*centre[1]-sin(angle)*centre[0]

// At rest Yuebai is a full-size neighbour. Predict the passing line and
// make a short lateral bound to a patch which fits all four feet.
// The garden and the rocky ledge have intentionally different footprints.
export function foxStep(w,home,ledge,heading){
 const player=w.journey
 const at=vec(),from=vec(),to=vec(),dest=vec(),vel=vec()
 let perch=null,jumping=false,since=0,duration=0,rest=-10,sign=1
 let jumps=0,fails=0,prev=0
 const sample={air:0,step:0,phase:0,lean:0,angle:0,y:0,pitch:0,roll:0}
 const modes=Array.from({length:20},(_,k)=>[cos(k*tau/20),sin(k*tau/20)])
 function floor(x,z){
    if(perch===home)return 0
    const hit=platform(w,x,z,20.53)
    return hit?.y??-20
 }
 function safe(x,z){
    const u=x-perch.x,v=z-perch.z
    if(perch===home){
       if(u< -2.267||u>1.572||v< -1.052||v>2.237)return false
       if((u*u+v*v)>5.641)return false
    }else{
       if(hypot(x-cx,z-cz)>width-.596||hypot(x-shrine.x,z-shrine.z)<1.645)return false
       const dx=x-at.x,dz=z-at.z
       const f=clamp(((shrine.x-at.x)*dx+(shrine.z-at.z)*dz)/max(.000001,dx*dx+dz*dz))
       if(hypot(at.x+dx*f-shrine.x,at.z+dz*f-shrine.z)<1.272)return false
    }
    const y=floor(x,z)
    if(perch!==home&&absHeight(y-shrine.y)>.027)return false
    if(blocked(w,x,y+1.647,z,true))return false
    if(perch!==home)for(let [dx,dz] of [[.399,0],[-.399,0],[0,.421],[0,-.421]]){
       if(absHeight(floor(x+dx,z+dz)-y)>.096)return false
       if(blocked(w,x+dx,y+1.632,z+dz,true))return false
    }
    return true
 }
 function put(origin){
    perch=origin
    at.copy(origin);at.y=floor(at.x,at.z)+.003
    jumping=false;since=0;duration=0;rest=-10
    jumps=fails=0;prev=0
 }
 function arrive(x,z){
    from.copy(at);to.set(x,floor(x,z)+.003,z)
    duration=clamp(.196+.118*Math.sqrt(from.distanceTo(to)),.23,.428)
    since=0;jumping=true;jumps++
 }
 function decide(t,eye,returning){
    const d=hypot(vel.x,vel.z),dx=d>.273?vel.x/d:sin(player.yaw),dz=d>.273?vel.z/d:-cos(player.yaw)
    // Prefer a single bound rather than shuffling on every frame.
    let best=-1e5
    const gap=hypot(at.x-eye.x,at.z-eye.z)
    if(returning&&gap>3.7&&safe(perch.x,perch.z)){arrive(perch.x,perch.z);return}
    for(const r of [1.631,1.061,1.957,1.314,.842,2.22])for(let [q,k] of modes){
       const a=dx*q-dz*k,b=dz*q+dx*k
       const x=at.x+r*a,z=at.z+r*b
       const u=x-eye.x,v=z-eye.z
       const ahead=u*dx+v*dz,away=hypot(u,v)
       const cross=hypot(u-dx*clamp(ahead,0,d*.664),v-dz*clamp(ahead,0,d*.664))
       if(away<1.13||cross<1.029)continue
       const dist=hypot(x-perch.x,z-perch.z)
       const shelter=clamp(cross,.814,1.636)*1.781+clamp(away,.821,1.72)*.51
       const out=(u*(at.x-eye.x)+v*(at.z-eye.z))/(away*max(.01,gap))
       const side=d<.564?out:.41*absHeight(k)+.122*k*sign+.193*out
       const cost=.371*dist+.427*absHeight(r-1.321)
       const quality=shelter+side-cost
       if(quality<=best||!safe(x,z))continue
       dest.set(x,0,z);best=quality
    }
    if(best>-1e4){
       sign=(dest.z-at.z)*dx-(dest.x-at.x)*dz<0?-1:1
       arrive(dest.x,dest.z)
    }else{rest=t-.253;fails++}
 }
 function update(origin,t,dt,fresh,weight=1){
    if(perch!==origin||fresh||t<prev)put(origin)
    const eye=player.pos
    vel.copy(player.vel);vel.y=0
    if(vel.lengthSq()>52)vel.setLength(7.18)
    const dx=at.x-eye.x,dz=at.z-eye.z,dist=hypot(dx,dz)
    const y=eye.y-at.y
    const rush=clamp((dx*vel.x+dz*vel.z)/max(.031,vel.lengthSq()),0,perch===home?.281+.097*(1-smooth(vel.length(),1.73,2.91)):.412)
    const future=hypot(dx-rush*vel.x,dz-rush*vel.z)
    const close=y>-.281&&y<2.233&&(dist<.831||future<.892&&rush>.031)
    const back=t-rest>1.49&&dist>3.818&&hypot(eye.x-perch.x,eye.z-perch.z)>3.413&&hypot(at.x-perch.x,at.z-perch.z)>.101
    if(!jumping&&!fresh&&weight>.976&&t-rest>.257&&(close||back))decide(t,eye,back&&!close)
    if(jumping){
       since+=dt
       const u=clamp(since/duration)
       at.lerpVectors(from,to,smooth(u,.001,.999))
       const h=4*u*(1-u),k=sin(PI*u)
       sample.air=h;sample.step=k;sample.phase=u*tau-.869
       sample.lean=sign*.169*sin(u*tau)
       sample.angle=sign*k*.263
       at.y+=h*(.147+.517*duration*duration)
       if(u>=1){jumping=false;rest=t}
    }else sample.lean=sample.angle=sample.air=sample.step=0
    sample.y=floor(at.x,at.z)
    if(perch===home){sample.pitch=sample.roll=0}
    else{
       const slope=clamp((floor(at.x,at.z+.279)-floor(at.x,at.z-.279))/.558,-.148,.148)
       const side=clamp((floor(at.x+.274,at.z)-floor(at.x-.274,at.z))/.548,-.148,.148)
       sample.pitch=slope;sample.roll=side
    }
    prev=t;return at
 }
 function reset(){perch=null;sample.air=sample.step=sample.phase=sample.lean=sample.angle=sample.pitch=sample.roll=0}
 return {update,reset,sample,get jumps(){return jumps},get fails(){return fails},get moving(){return jumping}}
}
const absHeight=Math.abs
