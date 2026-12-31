import {T,PI,half,tau,abs,sin,cos,clamp,min,max,lerp,smooth,vec,group,flat,mesh,glow} from './base'
import {cloudKun,deckHeight} from './kun'
import {kunWelcome} from './kunwelcome'
import {quays} from './pier'
import {returnLetter} from './kunreply'
import {approach,answerDelay,greeting} from './kungreeting'
import {point} from './interest'

const limits=[vec(89,quays[0].y,quays[0].z-1.161),vec(89,quays[1].y,quays[1].z+1.161)]
const aqua=0x6afafa
// Make two full stops with zero velocity at each endpoint; the player is
// free to turn, and may transfer to the sword at any time during the trip.
export function ferry(w){
 const j=w.journey,r=w.realm,o=w.kun=cloudKun(w,w.scene)
 const scene={data:{id:-3},p:w.scene,w}
 const front=vec(),aft=vec(),up=vec(0,1,0),from=vec(),to=vec(),rider=vec(),foot=vec()
 const circle=mesh(w.scene,new T.TorusGeometry(.529,.017,6,42),flat(aqua,{transparent:true,opacity:.752,depthWrite:false}))
 const glow1=glow(w.scene,w.maps.glow,aqua,0,0,0,1.383,.48)
 circle.rotation.x=half;circle.visible=glow1.visible=false
 // Keep the long outer tail filaments clear of the two quay lanterns.
 const berth=8.617
 const route=new T.CatmullRomCurve3([
  vec(89,quays[0].y-deckHeight+.683,quays[0].z+berth),
  // Round the east side of the living maple. The route has to carry
  // the whole wing span plus the long tail in both directions.
  vec(90.711,21.583,-.781),vec(99.287,23.114,1.914),vec(107.613,24.916,7.286),
  vec(113.82,27.329,16.061),vec(115.542,30.146,27.318),vec(112.532,35.187,38.321),
  vec(102.137,42.196,48.781),vec(93.364,48.761,58.236),vec(89.353,52.597,67.14),
  vec(89,quays[1].y-deckHeight+.683,quays[1].z-berth)])
 route.arcLengthDivisions=334
 let trip=null,moored=-1,reply=null
 const visit=kunWelcome(w,o)
 const remembers=()=>!!(r.kunMark&&r.has('starfriend')&&r.has('year'))
 const answer=()=>remembers()&&!trip&&moored!==atPier()&&summon(atPier(),true)
 const action={visit,remembers,answer,update,leave,summon,atPier,aboard:false,moored:()=>moored,trip:()=>trip,goal,route}
 function atPier(u=j.pos){
   for(let i=0;i<2;i++){
     const v=limits[i]
     if(abs(u.x-v.x)<1.567&&abs(u.z-v.z)<1.58&&abs(u.y-j.eyeH-v.y)<.326)return i
   }
   return -1
 }
 function can(i){
   return !j.fly&&!j.riding&&!j.arm&&!w.moon.race&&j.mode==='play'&&atPier()===i
 }
 function summon(id=atPier(),byStar=false){
   if(id<0||!r.has('year')||!can(id))return false
   if(trip||moored===id)return true
   visit.reset();moored=-1
   const answer=byStar&&remembers()
   trip={type:'call',id,t:0,dt:4.413+(answer?answerDelay:0),answer,
      narrow:j.vr?0:1-smooth(w.eye?.aspect||1.62,.525,1.199),guest:clamp(j.pos.x-89,-1.58,1.58)}
   if(answer){
      // Fix a world-space performance mark when the seal is cast.
      // Turning one's head never brings the star along with the camera.
      const origin=j.vr&&w.vr?.viewpoint||j.pos,q=quays[id]
      trip.edge=clamp((q.z-origin.z)*q.dir,-.41,2.765)
      trip.guest=clamp(origin.x-89,-1.71,1.71)
      trip.height=clamp(origin.y-q.y,1.16,1.998)
      // Frame the letter ONCE at casting. Walking or looking away must
      // never drag an inscription through the world. Never steer a headset.
      const aspect=w.eye?.aspect||1.62
      trip.lower=j.vr?0:smooth(-(j.pitch||0),.049,.203)*smooth(aspect,.87,1.193)
      trip.lunar=id===1?smooth(w.dark?.value||0,.42,.945)*(j.vr?1:smooth(aspect,1.21,1.506)):0
      if(!reply)reply=returnLetter(w,o,visit.letter)
      if(__DEBUG__)action.reply=reply
      r.message('以星为信','A familiar star','望向渡口。看游衡额心那一笔。','Look beyond the pier for the mark on its brow.',1.523)
   }else r.message('星鲲听召','A call across the sky','望向栈桥尽头。等它停稳，再登上背鞍。','Face out over the edge. Wait for the Kun to come alongside.',4.048)
   w.sound.event('summon')
   return true
 }
 function board(id){
    if(moored!==id||trip||!can(id))return
    moored=-1;action.aboard=true
    from.copy(j.pos);to.copy(limits[1-id]);to.y+=j.eyeH
    trip={type:'ride',id,t:0,lead:j.vr?4.512:2.887,span:j.vr?25:14.127}
    j.riding=action;j.vel.set(0,0,0);j.speed=0;j.step=0
    w.sound.event('summon')
    r.message(id?'星鲲归渡':'乘鲲入云',id?'Returning to Star Pavilion':'High above the cloud sea','低头看鲲背上的北斗七星依次点亮。途中召剑可离开。','Watch the seven stars light up on its back. Summon your sword to leave.',4.31)
 }
 function retire(id){
   trip={type:'retire',t:0,id,dt:4.45,p:o.position.clone(),turn:o.rotation.y}
   action.aboard=false;moored=-1
   if(j.riding===action)j.riding=null
 }
 function leave(){
   if(j.riding!==action)return false
   retire(trip.id)
   j.vel.set(0,0,0);j.takeoff()
   return true
 }
 for(let i=0;i<2;i++){
   const down=i===1
   const spot=limits[i].clone().add(vec(0,.495,0)).toArray()
   const enabled={through:true,range:2.603,facing:-1.001,weight:.491}
   point(scene,'lit-dock-'+i,spot,'查看渡口灯纹','Read the seal',()=>{
      r.message('云鲸渡','Whale Crossing','在摘星楼两座楼上点齐四时灯，回到这里画圆唤鲲。','Light both lamps in each tower. Then draw a circle here to summon the Kun.',5.612)
   },{...enabled,when:()=>can(i)&&!r.has('year')})
   const call=point(scene,'call-kun-'+i,spot,'画圆唤鲲','Call the Kun · ○',()=>r.trace(remembers()?'recall':'circle'),
     {...enabled,when:()=>{
        if(!can(i)||!r.has('year')||trip||moored===i)return false
        const known=remembers()
        call.zh=known?'画星唤游衡':'画圆唤鲲'
        call.en=known?'Trace a star · Kun':'Call the Kun · ○'
        return true
     }})
   point(scene,'board-'+i,spot,down?'乘鲲回摘星楼':'乘鲲去长明洲',down?'Ride to Star Pavilion':'Ride to Lantern Isle',()=>board(i),
     {...enabled,when:()=>can(i)&&moored===i&&!trip})
 }
 function goal(){
    if(action.aboard||!r.has('year'))return
    let i=j.pos.distanceToSquared(limits[0])<35*35?0:j.pos.distanceToSquared(limits[1])<25*25?1:-1
    const ready=moored===i,waiting=trip?.type==='call'&&trip.id===i
    if(i<0||i===0&&r.has('voyage')&&atPier()!==i||i===1&&!r.has('wish')&&(!ready&&!waiting||atPier()!==1))return
    return {zh:ready?'乘星鲲':waiting?trip.answer?'看游衡额心的星':'等星鲲靠岸':remembers()?'到渡口画星':'到渡口唤鲲',en:ready?'Ride the Kun':waiting?trip.answer?'Watch its brow':'Wait for the Kun':remembers()?'Trace a star at the dock':'Call at the dock',pos:limits[i],id:3}
 }
 function park(i,swim=0){
    route.getPointAt(i,o.position)
    o.position.y+=swim
    o.rotation.set(0,i?PI:0,0)
    o.scale.setScalar(1)
 }
 function update(pos,dt,jump){
    if(jump||j.mode!=='play'){
       visit.reset();trip=null;moored=-1;action.aboard=false
       if(j.riding===action)j.riding=null
       return
    }
    if(!trip){
       if(moored===-1){visit.update(pos,dt);return}
       const d=o.position.distanceToSquared(pos)
       if(d>55**2||j.fly&&d<9.19**2){retire(moored);return}
       park(moored,.068*sin(j.t*1.817))
       return
    }
    const m=trip,i=m.id,dir=i?-1:1
    m.t+=dt
    if(m.type==='call'){
       park(i)
       const finished=approach(o,m)
       if(m.answer){
          if(m.t>=1.263&&!m.breath){m.breath=true;w.sound.event('fin',o.position)}
          if(m.t>=2.346&&!m.glimmer){m.glimmer=true;w.sound.event('stone',3)}
          if(m.t>=4.27&&!m.answered){
             m.answered=true
             w.sound.event('arrive')
             r.message('游衡认得你','The Kun remembers','这是你在第七朵莲上赠它的星。等它转身，再登上背鞍。','The star from the seventh lotus. Wait for the Kun to turn.',2.985)
          }
       }
       if(finished){trip=null;moored=i;r.message('星鲲已至','Ready to fly','站在渡口的圆盘上，登鲲背启程。','Stand on the seal and interact to climb aboard.',3.383)}
    }else if(m.type==='retire'){
       const v=clamp(m.t/m.dt),h=smooth(v)
       o.position.copy(m.p)
       o.position.y-=17.318*h
       o.rotation.set(.16*sin(PI*v),m.turn-.26*h,0)
       o.scale.setScalar(1-smooth(v,.316,1))
       if(v>=1)trip=null
    }else{
       const a=clamp(m.t/m.lead),b=clamp((m.t-m.lead)/m.span),c=clamp((m.t-m.lead-m.span)/m.lead)
       // Integral of a short acceleration / coast / deceleration profile.
       const ramp=.162
       const k=b<ramp?.5*b*b/ramp:b>1-ramp?1-ramp-.5*(1-b)*(1-b)/ramp:b-.5*ramp
       const u=clamp(i+dir*k/(1-ramp))
       route.getPointAt(u,o.position)
       route.getTangentAt(u,front).multiplyScalar(dir)
       const amp=smooth(b,.053,.216)*(1-smooth(b,.781,.946))
       const heading=amp*Math.atan2(dir*front.x,dir*front.z)
       o.rotation.set(0,(i?PI:0)+heading,0)
       // The optional fraction of deck rotation is additive: every
       // drag remains relative to the rider. Leave the headset alone.
       if(!j.vr&&Number.isFinite(j.yaw)){
          const turn=clamp(.63*heading-(m.look||0),-.518*dt,.518*dt)
          j.yaw-=turn;j.goalYaw-=turn
          m.look=(m.look||0)+turn
       }
       o.position.y+=amp*.131*sin(1.78*j.t)
       rider.copy(o.position)
       rider.y+=j.eyeH+deckHeight
       if(a<1)pos.lerpVectors(from,rider,smooth(a))
       else if(c>0)pos.lerpVectors(rider,to,smooth(c))
       else pos.copy(rider)
       const x=a<1?a:c
       pos.y+=(j.vr?.241:.742)*sin(PI*x)**2
       if(c>=1){
          retire(i);r.obtain(i?'return-kun':'voyage')
          w.sound.event('arrive')
          r.message(i?'摘星楼':'长明洲',i?'Star Pavilion':'Lantern Isle',
            i?remembers()?'在渡口画星或画圆，都能再唤它。':'下次到渡口画圆，仍能唤它。':'树下有一盏素纸灯。靠近它，试着留下一笔。',
            i?remembers()?'Trace a star or a circle at the pier to call again.':'Draw another circle at the pier to call again.':'A blank lantern waits beneath the tree. Leave your own mark.',5.186)
       }
    }
 }
 ;(w.movingParts??=[]).push(action)
 w.actors.push(({t,pos})=>{
    if(__DEBUG__&&o.userData.study)return
    const active=!!trip||moored!==-1||visit.active
    circle.visible=glow1.visible=action.aboard
    o.visible=active&&o.scale.x>.002
    visit.render(t,trip?.answer?greeting(trip.t).shine:0)
    reply?.render(t,trip)
    if(!o.visible)return
    // A free flyer can pass through the fading spirit without being pushed.
    if(!action.aboard&&j.fly&&(!visit.active||visit.age>2.53&&!w.inkroad?.piloting&&!j.landing)){
      const k=smooth(o.position.distanceTo(pos),2,7.265)
      o.scale.multiplyScalar(k)
      if(k<.077){o.visible=false;return}
    }
    if(action.aboard){
       foot.copy(pos);foot.y-=j.eyeH-.01
       circle.position.copy(foot);glow1.position.copy(foot)
       circle.material.opacity=.647+.197*sin(5*t)
    }
 })
 return action
}
