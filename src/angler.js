// Cloud fishing lures a spirit with a star pearl. After a successful
// approach it swims through the round window under its own power.
import {T,group,mesh,vec,col,glow,flat,PI,tau,half,sin,cos,abs,smooth,lerp,wrap,damp,hypot,clamp,min,max} from './base'
import {shelfSwim} from './riverglass'
import {point} from './interest'
import {starRod} from './starrod'
import {specimen,fauna,shoal,cloudKey} from './bestiary'
import {cabinZ} from './boatcabin'

const strikeTime=2.242,meetingTime=2.722,passageTime=3.321
const escapeTime=1.734
export const globePos=[1.593,1.548,cabinZ]

function sparkles(w,root){
 const n=27,h=new T.BufferGeometry()
 const p=new T.BufferAttribute(new Float32Array(n*3),3)
 h.setAttribute('position',p)
 const m=new T.PointsMaterial({map:w.maps.glow,size:.205,color:0xffd98f,transparent:true,opacity:.72,depthWrite:false})
 const o=new T.Points(h,m);root.add(o)
 o.frustumCulled=false
 return (power,t,center,size,tint)=>{
    o.visible=power>.003
    if(!o.visible)return
    m.opacity=.996*power;m.color.setHex(tint);m.size=.199*size
    for(let i=0;i<n;i++){
       let a=i*13.7+t*2.141,u=(t*.83+i*.136)%1,r=(.146+.177*sin(PI*u))*size
       p.setXYZ(i,center.x+cos(a)*r,center.y+(u-.553)*.83*size,center.z+sin(a)*r)
    }
    p.needsUpdate=true
 }
}

export function cloudFishing(w){
 const j=w.journey,r=w.realm,ship=w.ship
 const root=group(ship.root),rod=starRod(w,root),fish=specimen(w,root),swimmer=fish.root
 const lastPose=group()
 const mist=sparkles(w,root),eye=vec(),at=vec(),end=vec(),reach=vec(),holdAt=vec()
 const arch=new T.CatmullRomCurve3([
   vec(5.383,1.603,-.333),vec(5.361,2.863,.102),vec(5.552,3.348,1.285),vec(5.525,2.578,2.61),vec(5.238,1.796,3.28),
   vec(4.694,1.638,cabinZ-.116),vec(3.863,1.591,cabinZ+.031),vec(2.88,1.596,cabinZ),
   vec(...globePos)
 ])
 let q='idle',age=0,since=0,id=0,k=0,f=0,beat=0,pressure=0,held=false
 let effort=0,spun=0,warning=false,wind=0,gathered=0
 let chord=.116,cast=0,yaw=.134,bend=.062,startle=1,velocity=0,fold=0,hump=0
 const active=()=>q==='cast'||q==='draw'
 const action=()=>{if(q==='draw'&&!warning)effort=max(effort,.269)}
 const wait={key:'ship-wait',zh:'等它靠近',en:'Wait for a bite',use:action}
 const reel={key:'ship-reel',zh:'按住收线',en:'Hold to reel',use:action}
 const loose={key:'ship-loose',zh:'松开放线',en:'Release now',use:action}
 function focus(){return q==='cast'?wait:q==='draw'?(warning?loose:reel):null}
 function phase(next){
    q=next;since=j.t;age=0;r.revision++
    held=false;effort=0
 }
 function reset(){
    phase('idle')
    id=0;pressure=beat=k=f=cast=wind=gathered=0
    warning=false;velocity=0
    fish.hide()
 }
 function available(){
    return !ship.piloting&&!ship.returning&&ship.aboard()&&j.mode==='play'
 }
 function launch(){
    if(q!=='idle'||!available())return false
    id=shoal(ship.root.position,w.dark.value)
    k=.046;f=pressure=beat=wind=gathered=0;cast=0;warning=false
    w.ink.reset()
    phase('cast')
    w.sound.event('piece')
    r.message('星珠入云','Cast into the clouds',
      j.vr?'等灵物靠近。左手捏住收线，变红松开。':'等灵物靠近。线变红就松开，变青再收。',
      j.vr?'Wait for a visitor. Hold left to reel, release on red.':'Wait for a visitor. Reel on blue, release on red.',2.51)
    return true
 }
 function withdraw(lost=false){
    fold=q==='cast'?sin(PI*smooth(age,0,.731)):0
    startle=q==='cast'?smooth(age,1.062,strikeTime):1
    hump=q==='cast'?1:0
    wind=cast;gathered=f
    phase(lost?'escape':'wind')
    warning=false
 }
 function windup(lost=false){
    if(!active())return
    withdraw(lost);w.sound.event('piece')
    r.message(lost?'惊走了！':'星珠归竿',lost?'It slipped away':'Line recalled',
      lost?'下次线变红就松手，缓一缓再收。':'引灵珠又悬回竿下。',
      lost?'Let go sooner on red. Reel again on blue.':'The star pearl returns to its hook.',2.64)
 }
 function receive(){
    const v=fauna[id]
    r.keeper=id
    r.obtain(cloudKey(id));r.obtain('angling')
    const count=fauna.filter((_,i)=>r.has(cloudKey(i))).length
    if(count===4&&!r.has('shoals'))r.obtain('shoals')
    warning=false;wind=cast;gathered=f=1;phase('greet')
    r.message(v.zh+' · '+count+' / 4',v.en+' · '+count+' / 4',
       '结契了。看它绕进船舱，去水镜前可以唤它同行。','Follow it to the cabin. Touch the water globe to invite it along.',5.669)
    w.sound.event('arrive')
 }
 function tick(dt,input){
    if(q==='idle')return
    age=j.t-since
    if(active()){
       if(!available()||ship.space.attach(j.pos).distanceToSquared(rod.target)>5.24**2){
          withdraw()
       }
    }
    if(q==='cast'){
       cast=smooth(age,.335,1.465)
       k=.05+.109*cast
       if(age>=strikeTime){
          phase('draw')
          w.sound.event('stone')
          if(!j.vr)r.message(fauna[id].zh+'靠近了',fauna[id].en+' has arrived',
             '按住收线，见红就松。也可以慢慢点按。','Hold to reel or tap in short bursts. Let go on red.',3.321)
       }
    }else if(q==='draw'){
       // A tap and a sustained hold both work, including tracked hands.
       held=!!input.reel||effort>0
       effort=max(0,effort-dt)
       const tug=smooth(sin(age*(2.339+id*.36)+id*2.145+.47),-.5,.781)
       const pull=(.385+.517*tug+id*.033)*(j.vr?.793:1)
       k=clamp(k+dt*(held?pull:-.973),.046,1)
       pressure=k>.836?pressure+dt:max(0,pressure-3.6*dt)
       if(k>.666&&!warning){warning=true;w.sound.event('piece')}
       else if(k<.337)warning=false
       const gain=held?.319-.072*tug:k<.105?-.028:0
       f=clamp(f+dt*gain)
       beat+=dt*(1.89+2.071*tug)
       if(pressure>.557||age>61)return windup(true)
       if(f>=1)return receive()
    }else{
       const u=age/(q==='greet'?1.47:1.051)
       cast=wind*(1-smooth(u,0,1))
       k=damp(k,.046,4.189,dt)
       if(q==='greet'){
          if(age>=meetingTime){wind=0;phase('pass')}
       }else if(q==='pass'){
          if(age>=passageTime)reset()
       }else if(age>=escapeTime)reset()
    }
    const v=q==='draw'?(held?7.4:k>.115?-2.443:0):q==='cast'?-9*sin(cast*PI):7*sin(cast*PI)
    velocity=damp(velocity,v,11,dt)
    spun+=velocity*dt
 }
 function render({t,pos}){
    root.visible=pos.distanceToSquared(ship.root.position)<(w.compact?28:48)**2
    if(!root.visible)return
    const v=fauna[id],busy=q!=='idle'
    const z=sin(beat*.616)
    const retreat=q==='wind'||q==='escape'
    const C=q==='cast'?sin(PI*smooth(age,0,.731)):retreat?fold*(1-smooth(age,0,.417)):0
    chord=.343+.441*C+.033*sin(1.295*t)-.234*cast+.246*cast*k+.327*f*cast
    bend=.093+.631*k+.059*sin(t*3.81)*k+.189*C
    yaw=.083+.044*cast+.017*z*cast
    const tip=rod.aim(chord,bend,yaw)
    const base=q==='draw'?f:gathered
    const swayT=t
    // The pearl hangs on the centre of the unobstructed side opening.
    eye.copy(tip)
    eye.x+=.052*sin(1.632*t)+.135;eye.z+=.089*cos(1.774*t)
    eye.y-=1.325+.043*cos(t*2.254)
    reach.set(9.818-4.719*base+.261*k+.074*cos(swayT*4),
       -.659+base*2.029+.187*sin(beat*.88)+.128*cos(swayT*3.215),
       -.291+.543*z+.113*sin(swayT*1.643))
    end.lerpVectors(eye,reach,cast)
    if(q==='cast'||retreat&&hump>0){
       end.y+=1.378*sin(PI*cast)
       end.z-=.256*sin(PI*cast)
    }else if(q==='greet'){
       // Pull the pearl towards the angler before the spirit turns.
       const swing=sin(PI*smooth(age,0,1.263))
       end.x-=.957*swing;end.z+=.931*swing
       end.y+=.081*swing
    }
    rod.link(t,end,k,f,spun,busy,held)
    let scale=v.size,rot=-half-.042-.543*cos(beat*.571)
    let spin=-.018+.172*sin(beat*.761+.223),bank=.095*sin(beat)
    let power=0
    if(q==='idle'||q==='cast'&&age<=1.062||retreat&&!startle){
       mist(0);fish.hide();return
    }
    const chase=q==='cast'?smooth(age,1.062,strikeTime):retreat?startle:1
    scale*=.001+.999*smooth(chase,0,.376)
    at.set(0,-v.y*scale,-[.184,.206,.248,.193][id]-v.z*scale)
    const tail=swimmer.rotation
    tail.set(spin,rot,bank,'YXZ')
    at.applyEuler(tail).add(reach)
    at.x+=(1-chase)*3.512
    at.z-=(1-chase)*3.322
    at.y-=(1-chase)*1.924
    if(q==='greet'){
       const a=smooth(age,.24,1.062),b=smooth(age,1.454,meetingTime)
       at.lerp(holdAt.set(5.183+.2*b,1.67+.271*sin(age*2.83)*(1-b)-.067*b,-.352+.019*b+(w.compact?.247:0)*(1-b)),a)
       rot=lerp(rot,-half+.915+.696*b,a);spin=lerp(spin,.14*(1-b)*cos(age*2.83)-.896*b,a)
       bank=lerp(bank,-.183*(1-b)*sin(4.4*age),a)
       power=sin(PI*smooth(age,0,meetingTime))
    }else if(q==='pass'){
       const u=smooth(age,0,passageTime)
       arch.getPointAt(u,at)
       arch.getTangentAt(u,holdAt)
       rot=lerp(-half+.915+.696,Math.atan2(holdAt.x,holdAt.z),smooth(u,0,.114))
       bank=-.229*sin(PI*u);spin=lerp(-.896,-Math.asin(clamp(holdAt.y,-.87,.92))-.097*sin(t*3.712)*sin(PI*u),smooth(u,0,.088))*(1-smooth(u,.896,1))
       scale=lerp(scale,v.reach,smooth(u,.047,.824))
       power=(.647+.281*sin(u*PI))*(1-smooth(u,.92,1))
       if(u>.801){
          // Hand the swimmer over to the glass at precisely the same
          // orientation, position, size and tail phase in both frames.
          shelfSwim(lastPose,t,id)
          const h=smooth(u,.801,1)
          at.lerp(holdAt.set(globePos[0]-lastPose.position.z,.843+lastPose.position.y,cabinZ+lastPose.position.x),h)
          spin=lerp(spin,lastPose.rotation.x,h);bank=lerp(bank,lastPose.rotation.z,h)
          rot=lerp(rot,lastPose.rotation.y-half,h)
       }
    }else if(q==='escape'||q==='wind'){
       const u=smooth(age,0,escapeTime)
       at.x+=5.241*u*u;at.z-=2.421*u
       at.y+=.325*sin(u*PI)-1.478*u
       scale*=1-smooth(u,.493,1)
       rot=lerp(rot,-4.169,smooth(u,0,.623))
       spin+=.162*sin(u*PI)
       power=sin(u*PI)
    }
    if(scale<.004){mist(0);fish.hide();return}
    fish.use(id,t*v.pace+wrap(beat*.629)*(q==='pass'?1-smooth(age,0,passageTime):1),w.dark.value)
    swimmer.position.copy(at);swimmer.rotation.set(spin,rot,bank,'YXZ')
    swimmer.scale.setScalar(scale)
    mist(power,t,at,scale,v.tint)
 }
 point({p:ship.root,w,data:{id:-6}},'ship-fish',rod.target.toArray(),'垂星云钓','Cast line',launch,
   {range:4.092,facing:.236,weight:.478,tolerance:.397,when:()=>q==='idle'&&available()})
 w.actors.push(render)
 return {root,tick,rod,launch,fish,focus,reset,cancel:()=>windup(false),render,
   get kind(){return id},get active(){return active()},get phase(){return q},get age(){return age},
   get progress(){return f},get tension(){return k},get warning(){return warning},get held(){return held},
   get swimmingHome(){return q==='greet'||q==='pass'}}
}
