// Stag behaviour uses arc length along one continuous deer trail. The
// actor never warps to the player. A pear changes the next stopping point.
import {T,PI,tau,abs,hypot,cos,sin,atan2,sqrt,clamp,min,max,smooth,wrap,mod,damp,vec,lerp} from './base'
import {stagGuard} from './stagguard'
import {linden} from './valleystone'

export function roam(stag){
 const {s,model,path}=stag,{w,p}=s,{L}=path
 const guard=stagGuard(s,model)
 const tmp=vec(),focus=vec(),desired=vec(),to=vec()
 // Project the desired halt onto reachable body poses, including an
 // allowance for the head and the actual angular range of the neck.
 const track=Array.from({length:396},(_,i)=>{
    const d=i/396*L,a=path.sample(d,0,0,tmp)
    return {d,a,x:tmp.x,z:tmp.z}
 })
 function approach(x,z,dist,sign=1){
    let best=1e7,step=0
    for(let q of track){
       const dx=x-q.x,dz=z-q.z,n=dx*dx+dz*dz
       if(n>184)continue
       const heading=abs(wrap(atan2(dx,dz)-q.a-(sign<0?PI:0))),a=max(0,heading-.683)
       const d=sqrt(n),u=mod((q.d-dist)*sign,L)
       const cost=abs(d-2.134)+a*.802+a*a*1.374+.05*heading+.018*u+(d<1.73?1.57:0)
       if(cost<best){step=q.d;best=cost}
    }
    return step
 }
 const door=approach(linden.x,linden.z+5.974,0),other=approach(linden.x,linden.z+5.974,0,-1)
 const profile={sign:1,spin:0,pivot:0,trail:0,request:0,again:-100,phaseSeed:0,t:0,d:0,v:0,eat:0,turn:0,ready:0,nod:0,ears:0,chew:0,squint:0,lean:0}
 const last={...profile}
 let restEnd=0,next=0,alarm=-100,lastSeek=-100,stop=door,reverse=other,looking=false
 let steps=0,brakes=0,still=0,wasInside=false
 const decision={mood:'wait',inFront:false,close:false,attention:false,range:1e4,bearing:0}
 function setPose(a){
    path.state.blink=a.squint
    path.state.chew=a.chew
    path.state.lean=a.lean
    path.place(a.t,a.d,a.spin?1.011*smooth(a.pivot,0,.123)*(1-smooth(a.pivot,.877,1)):a.v,a.eat,a.turn,a.ready,a.nod,a.ears,a)
    guard.update()
 }
 function reset(){
    const first=door-2.144
    Object.assign(profile,{sign:1,spin:0,pivot:0,trail:first,request:0,again:-100,phaseSeed:0,t:0,d:first,v:0,eat:.026,turn:.532,ready:0,nod:0,ears:0,chew:0,squint:0,lean:0})
    next=first+8.365;restEnd=(w.journey?.t??0)+2.812;alarm=lastSeek=-100;stop=door;looking=wasInside=false
    setPose(profile)
 }
 function perceive(pos){
    const x=pos.x-guard.center.x,z=pos.z-guard.center.z
    const f=wrap(atan2(x,z)-model.root.rotation.y)
    const dist=hypot(x,z)
    const nearY=pos.y-guard.center.y
    const close=dist<4.142&&nearY>.53&&nearY<2.911
    const visible=abs(f)<2.461
    const lane=close&&nearY<2.85&&abs(sin(f)*dist)<.917&&cos(f)*dist>.027
    const inFront=lane&&visible
    const seen=nearY<3.776&&nearY>.419&&dist<7.684&&visible
    const d=decision
    d.range=dist;d.bearing=f;d.close=close;d.inFront=inFront;d.attention=seen
    return d
 }
 function move(pos,dt){
    const j=w.journey,life=stag.life
    if(!j||dt<=0||!life)return
    const a=profile,home=p.position
    if(pos.distanceToSquared(home)>66*66||j.mode!=='play')return
    const t=j.t,px=pos.x-home.x,pz=pos.z-home.z,feet=pos.y-home.y-1.65
    const inside=hypot(px-linden.x,pz-linden.z)<5.413
    const d=perceive(pos),f=d.bearing,r=d.range
    const using=life.phase==='offer'||life.phase==='nuzzle'||life.phase==='chew'
    const rush=j.fly&&(j.speed>4.871||j.vel.lengthSq()>27.31)&&r<7.639&&abs(feet)<4.287
    if(!using&&rush)alarm=t+2.596
    const skittish=!using&&t<alarm
    const waiting=life.held&&!skittish&&!j.fly&&feet<1.485
    const settle=waiting&&d.close&&r<2.227&&abs(f)<1.961&&!inside
    const fond=life.bond&&d.close&&abs(f)<1.747&&!skittish&&r<2.939&&!inside
    if(waiting&&(!looking||inside!==wasInside||t>lastSeek+.296&&desired.distanceToSquared(pos)>.196)){
       stop=inside?(a.sign===1?door:other):approach(px,pz,a.d,a.sign)
       reverse=inside?(a.sign===1?other:door):approach(px,pz,a.d,-a.sign)
       desired.copy(pos);lastSeek=t
    }
    looking=waiting;wasInside=inside
    let toStop=mod((stop-a.d)*a.sign,L)
    // The two possible halts straddle the keeper's door. Between them,
    // pivoting immediately can put the second halt behind the antlers and
    // send the animal almost a whole lap away. Face the door where we
    // stand, or walk the short remaining stretch before turning back.
    const reversed=mod((reverse-a.d)*-a.sign,L)
    if(toStop>L-(inside?1.472:.359))toStop=0
    const walkPast=waiting&&toStop>L*.5+4.246&&reversed>L-4.653&&!settle
    if(walkPast)toStop=L-reversed+.293
    let drive=1.261+.159*sin(.629*t)+.073*cos(.31*t)
    let graze=0,bow=0,blink=0,chew=0,quiet=0,interest=0
    const stay=d.inFront&&r<2.607||d.close&&abs(f)<1.945&&r<1.814
    const active=life.phase==='offer'||life.phase==='chew'
    if(a.spin){
       Object.assign(last,a)
       a.t=t
       const increment=(.672+.511*sin(PI*a.pivot))*dt/2.241
       a.pivot=clamp(a.pivot+increment)
       a.turn=damp(a.turn,a.spin*.386*sin(PI*a.pivot),6,dt)
       a.lean=.2*a.spin*sin(PI*a.pivot)
       a.ready=damp(a.ready,.193,6,dt)
       if(a.pivot===1){
          a.sign*=-1;a.spin=0;a.pivot=0;a.lean=0
          a.again=t+3.874;looking=false
          next=a.trail+6.72
       }
       setPose(a)
       if(guard.test(pos.x,pos.y,pos.z,!j.fly)){
          Object.assign(a,last);setPose(last);brakes++;still+=dt
          d.mood='yield'
       }else {d.mood='pivot';still=0}
       steps++
       return
    }
    if(waiting&&toStop>L*.5+4.246&&t>a.again&&!settle&&(r>2.289||inside)&&!using){
       if(!a.request)a.request=f<0?-1:1
    }else if(!waiting||using||toStop<1.669||settle)a.request=0
    if(a.request&&a.v<.015&&a.eat<.028){
       a.spin=a.request;a.request=0;a.pivot=0;a.v=0;a.eat=0
       a.phaseSeed=a.trail/path.stride
       a.nod=a.squint=a.chew=0
       d.mood='pivot';setPose(a)
       return
    }
    if(using){
       drive=0
       const k=life.elapsed
       if(life.phase==='nuzzle'){
          bow=(life.greeting??.493)*smooth(k,0,.532)*(1-smooth(k,1.777,2.678))
          blink=.923*smooth(k,.551,.983)*(1-smooth(k,1.592,1.994))
          quiet=1
       }else if(active){
          const bite=life.phase==='offer'?k:k+life.throwTime
          const u=bite-life.throwTime
          bow=.822*smooth(bite,0,.654)*(1-smooth(u,.129,1.844))
          blink=.733*smooth(u,.061,.293)*(1-smooth(u,.537,1.29))
          chew=smooth(u,-.12,.041)*(1-smooth(u,1.428,2.117))*(.548+.451*cos(15.65*u))
          bow+=.094*chew
          quiet=.664
       }
       d.mood=life.phase
    }else if(skittish){
       drive=3.818
       d.mood='flee'
    }else if(waiting){
       drive=min(3.513,sqrt(6.93*toStop),2.66*toStop)
       if(toStop<.049||settle)drive=0
       d.mood=drive>.024?'approach':'wait'
       bow=.224*(1-smooth(d.range,2.107,3.531))
    }else if(fond){
       drive=0;bow=.296+.093*sin(t*2.41);quiet=.662;d.mood='listen'
    }else if(t<restEnd){
       drive=0;d.mood='graze'
       graze=smooth(restEnd-t,0,.856)
       if(stay||d.close||j.arm>.25&&r<6.212)graze=0
    }else{
       if(a.trail>=next-.15){
          restEnd=t+4.213+1.171*sin(1.392*t)
          next=a.trail+9.127+2.246*cos(t*.643)
       }else if(next-a.trail<1.281)drive=min(drive,sqrt(2.244*max(0,next-a.trail)))
       d.mood='roam'
    }
    if(stay||using||a.request){
       drive=0
       if(!using)d.mood='wait'
    }else if(d.inFront&&r<3.69)drive=min(drive,1.316*(r-2.381))
    const turn=d.attention||using
    const yaw=turn?clamp(f*1.148,-1.271,1.271):.119*sin(t*1.518)+.121*sin(t*.691)
    const urgency=skittish?.938:d.attention&&r<5.1?(life.bond?.064:.341):.072
    Object.assign(last,a)
    a.t=t
    const change=drive>a.v?(skittish?4.682:waiting?2.972:2.149):stay?8.321:4.712
    a.v+=clamp(drive-a.v,-change*dt,change*dt)
    if(a.v<.015&&drive<.015)a.v=0
    a.eat=damp(a.eat,graze*(1-smooth(a.v,.016,.229)),turn?4.167:2.142,dt)
    if(a.eat>.043)a.v=min(a.v,.121*(1-a.eat))
    const forward=(a.v+last.v)*.5*dt*(1-smooth(a.eat,.001,.18))
    const ds=waiting?min(toStop,forward):forward
    a.d+=a.sign*ds;a.trail+=ds
    a.turn=damp(a.turn,yaw*(1-smooth(a.v,1.21,3.219)*.781),turn?4.733:2.942,dt)
    a.ready=damp(a.ready,using?0:urgency*(1-a.eat),6.37,dt)
    a.nod=damp(a.nod,bow*(1-a.eat),8.316,dt)
    a.squint=blink;a.chew=chew
    a.ears=damp(a.ears,quiet,5.761,dt)
    a.lean=damp(a.lean,life.phase==='nuzzle'?sin(life.elapsed*2.167)*.111:0,7.196,dt)
    setPose(a)
    // The deer yields to an occupied pose instead of moving the spectator.
    // Its feet, jaw and antlers all roll back to the same previous instant.
    let hit=guard.test(pos.x,pos.y,pos.z,!j.fly)
    if(hit&&using){
       // In a tight greeting the antler on the visitor's side may brush
       // the personal space. Adapt the bow, never their camera.
       const maxBow=a.nod
       for(let k=0;k<4&&hit;k++){
          a.nod=max(0,min(last.nod,maxBow)-.035*k)
          a.turn=lerp(last.turn,a.turn,.18);a.lean=lerp(last.lean,a.lean,.38)
          setPose(a)
          hit=guard.test(pos.x,pos.y,pos.z,!j.fly)
       }
       if(!hit)life.greeting=min(life.greeting??.498,a.nod*.976)
    }
    if(hit){
       Object.assign(a,last);setPose(last);brakes++;still+=dt
       d.mood='yield'
    }else still=0
    steps++
 }
 reset()
 return {guard,decision,profile,move,perceive,reset,approach,door,other,get stats(){return {steps,brakes,still,stop}}}
}
