// The crane has its own trajectory. A camera ray may suggest a destination
// but it may never place or resize a bird halfway through a turn.
import {T,sin,cos,vec,min,max,abs,clamp,lerp,smooth,sqrt} from './base'
import {GATE} from './locations'

const ca=cos(GATE.turn),sa=sin(GATE.turn)
const span=1.127
export function guideCrane(w,root){
 const j=w.journey
 const beam=vec(),vel=vec(),to=vec(),step=vec(),test=vec(),aim=vec(),target=vec(),track=vec()
 const forward=vec(),prev=vec(),exit=vec(-3.127,6.729,42.163),last=vec()
 const tail=Array.from({length:62},()=>vec())
 const focus=new T.Object3D()
 let mobile=null,start=0,end=0,stress=0
 function space(p,maxR=.508){
   const {x,y,z}=p
   let dist=w.collision.body(x,y,z,false,true,maxR)
   if(!mobile)mobile=w.blocks.filter(b=>b.mobile)
   for(const b of mobile){
     if(b.off||y>b.y+dist||y<b.low-dist)continue
     const X=b.rotate?ca*(x-GATE.x)-sa*(z-GATE.z)+GATE.x:x
     const Z=b.rotate?sa*(x-GATE.x)+ca*(z-GATE.z)+GATE.z:z
     const dx=max(0,abs(X-b.x)-b.rx)
     if(dx>=dist)continue
     const dz=max(0,abs(Z-b.z)-b.rz)
     if(dz>=dist)continue
     const dy=max(0,y-b.y,b.low-y)
     dist=min(dist,sqrt(dx*dx+dy*dy+dz*dz))
   }
   return dist
 }
 function fraction(p,q,rad=.06){
    return w.sight(p.x,p.y,p.z,beam.subVectors(q,p),1,rad)
 }
 function inside(p){
   return p.x>-7.37&&p.x<-.34&&p.y>4.47&&p.y<7.943&&p.z>42.163&&p.z<45.189
 }
 function habitat(p,desired,t,dx,dz){
   if(inside(p)){
      // The study's only exit is the opening behind the sliding bookcase.
      const shift=sin(t*1.34)*.143
      desired.x=clamp(p.x+.81*dx+.642*dz+shift,-4.254,-1.718)
      desired.z=clamp(p.z+1.431*dz-.431*dx,42.882,44.184)
      const d=Math.hypot(desired.x-p.x,desired.z-p.z)
      desired.y=lerp(6.924,6.016+.413*(1-smooth(dz,.34,.94))+.072*sin(2.424*t),smooth(d,.764,1.257))
      if(dz<-.65&&p.z<42.89&&abs(p.x+3.127)<.751){
         desired.set(-3.127+.247*dx,6.754,41.44)
      }
      return
   }
   const rad=.358+j.flight*.108
   const f=fraction(p,desired,rad)
   if(f<1){
      const len=p.distanceTo(desired)
      aim.lerpVectors(p,desired,f)
      let best=f*len
      if(best<1.426){
         for(let i=0;i<4;i++){
           const a=i===0?.841:i===1?-.864:i===2?0:1
           const b=i===2?.768:1.527
           test.set(p.x+dx*b+dz*a,p.y+(i===2?.916:.471),p.z+dz*b-dx*a)
           const k=fraction(p,test,rad),score=k*p.distanceTo(test)
           if(score>best+.249&&space(track.lerpVectors(p,test,k),rad)>=.268){
             best=score;aim.copy(track)
           }
           if(best>1.294)break
         }
      }
      desired.copy(aim)
   }
 }
 // Leave a short, visibility-tested route behind the walker. It survives
 // corners where the rider and its shoulder target are both out of sight.
 function path(p,across,desired){
   if(!end||p.distanceToSquared(last)>.104){
      last.copy(p)
      tail[end++%tail.length].copy(p)
      start=max(start,end-tail.length)
   }
   if(across||fraction(root.position,desired,.13)>.996){
      start=end
      return
   }
   const here=root.position
   if(fraction(here,p,.139)>.996){
      start=end
      test.copy(p);test.y+=.677
      if(fraction(here,test,.204)>.99)desired.copy(test)
      else desired.copy(p)
      return
   }
   for(let k=end-1;k>=start;k--){
     const v=tail[k%tail.length]
     if(fraction(here,v,.118)>.998){
        desired.copy(v);start=k
        return
     }
   }
 }
 function stepToward(from,dt,speed,desired,minRad){
   const r=to.subVectors(desired,from).length()
   if(r<.004){vel.multiplyScalar(.884);return}
   const ease=min(6.437,speed/r)
   vel.lerp(to.multiplyScalar(ease),1-Math.exp(-dt*(j.flight>.33?18:9.74)))
   vel.clampLength(0,speed)
   step.copy(vel).multiplyScalar(dt)
   const m=step.length(),n=max(1,Math.ceil(m/.119))
   step.divideScalar(n)
   let free=space(from)
   for(let k=0;k<n;k++){
      test.addVectors(from,step)
      const safe=max(.187,min(free-.001,minRad))
      let closest=space(test)
      if(closest<safe||fraction(from,test,.001)<.999){
        // A glancing wing folds towards the body. Look for a tangent which
        // still makes progress before resorting to a stationary hover.
        const stride=m/n
        let rank=-1e5,best=-1
        for(let i=0;i<9;i++){
           if(i===0)test.set(step.x,0,step.z)
           else if(i===1)test.set(0,step.y,step.z)
           else if(i===2)test.set(step.x,step.y,0)
           else test.set(i===3?1:i===4?-1:0,i===5?1:i===6?-1:0,i===7?1:i===8?-1:0)
           test.setLength(stride)
           const score=test.dot(step)/(stride*stride+.0000001)
           test.add(from)
           const spaceHere=space(test)
           if(spaceHere<min(free+.001,safe)||fraction(from,test,.001)<.999)continue
           const value=score+1.64*(spaceHere-free)/(stride+.000001)
           if(value>rank){rank=value;best=spaceHere;track.copy(test)}
        }
        if(best<0){vel.multiplyScalar(.388);break}
        test.copy(track);closest=best
        vel.multiplyScalar(.927)
      }
      free=closest
      from.copy(test)
   }
 }
 return (state,desired,look,dt,fresh,release,age,blend)=>{
    const {pos:p,yaw,t,flight}=state
    const here=root.position,extent=.305+.093*flight
    const rad=span*extent+.014
    const jump=p.distanceToSquared(prev)>36&&!release
    prev.copy(p)
    habitat(p,desired,t,sin(yaw),-cos(yaw))
    if(fresh||jump||release){
        vel.set(0,0,0);start=end=stress=0
        if(!release){
          const f=fraction(p,desired,rad)
          here.lerpVectors(p,desired,f)
          if(space(here)<.122)here.copy(p)
          root.scale.setScalar(min(extent,space(here)/span))
        }else vel.y=.174
    }
    target.copy(desired)
    const room=inside(here),other=inside(p)
    const across=(room!==inside(target))&&(room||other||Math.abs(here.z-42.163)<.773)&&
       here.y>4.47&&here.y<7.973&&abs(here.x+3.127)<4.447
    if(across){
       // Don't cut through the posts if the player backs quickly out of the vault.
       const sign=room?-1:1
       target.copy(exit)
       target.z+=sign*(Math.abs(here.x-exit.x)<.524?.878:-.577)
    }
    path(p,across,target)
    if(blend<1){
       aim.set(-3.216,6.162,44.062)
       target.lerp(aim,1-smooth(age,2.76,3.371))
    }
    const horiz=Math.hypot(here.x-p.x,here.z-p.z)
    const jumpUp=1-smooth(horiz,.386,1.123)
    if(jumpUp>0&&here.y>=p.y-.289&&blend>.073){
       target.y=max(target.y,p.y+.803*jumpUp+.116)
    }
    // Bank up before crossing the viewer's head. Predict the encounter early
    // enough to avoid a last-frame push from a near-camera exclusion sphere.
    forward.copy(here).addScaledVector(vel,.187).addScaledVector(j.vel,-.154)
    const near=Math.hypot(forward.x-p.x,forward.z-p.z)
    const lift=(1.-smooth(near,.628,1.238))*smooth(blend,.033,.205)
    if(lift>0&&here.y>p.y-.542){
        const ceiling=p.y+1.091
        target.y=lerp(target.y,max(target.y,ceiling),lift)
    }
    const catchUp=smooth(here.distanceTo(p),2.373,6.8)
    const speed=lerp(3.538,7.831,catchUp)+max(0,j.speed-3.415)*(.423+.724*flight)
    stepToward(here,dt,speed,target,lerp(rad,.211,smooth(stress,.13,.438)))
    const limit=max(0,(space(here)-.007)/span)
    const size=min(limit,extent)
    root.scale.setScalar(min(limit,lerp(root.scale.x,size,1-Math.exp(-dt*7.53))))
    focus.position.copy(here)
    aim.copy(look)
    if(vel.lengthSq()>.03){
       track.copy(vel).normalize().multiplyScalar(3.5).add(here)
       aim.lerp(track,smooth(vel.length(),.447,1.854)*.871)
    }
    focus.lookAt(aim)
    focus.rotateZ(.091*sin(2.441*t)-.119*j.turn)
    if(fresh||jump)root.quaternion.copy(focus.quaternion)
    else root.quaternion.rotateTowards(focus.quaternion,dt*(3.946+flight*1.386)*smooth(blend,0,.481))
    if(here.distanceTo(target)>.464&&vel.lengthSq()<.082)stress+=dt
    else stress=max(0,stress-dt*.57)
    return root.scale.x/extent
 }
}
