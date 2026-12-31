// Five stations, a fluted bronze offering dish and a hand-drawn star.
// Written in the market's local frame so the altar also works in stereo.
import {T,tau,half,sin,cos,clamp,hypot,smooth,group,glow,flat,mesh,vec,STONE} from './base'
import {gilt} from './craft'
import {starLamp,enamelLamp} from './aster'
import {tracePlan,skyLetter} from './penflight'
import {flightPoint,lampRadius} from './lampflight'
import {flyingSilk,tail} from './lampsilk'
import {point} from './interest'
import {offeringPlate,offeredCakes} from './offeringplate'
import {moonTray} from './cakesleeve'
import {skyPlinth} from './starplinth'
import {starLoom} from './skyloom'
const Z=-8.218,H=.403,level=1.191
const iris=[0x86ffff,0xffc589,0x9efb96,0xff8f73,0xe7c4ff]
const station=(i,r)=>[sin(2*tau*i/5)*r,-cos(2*tau*i/5)*r]
function pavement(s){
 const {b,pad}=s
 // Three shallow rings. Crossing the seams from any direction is possible.
 for(const [y,r,c] of [[.245,3.617,0xb58049],[.331,3.33,0xdac790],[H,3.038,0x235762]]){
   b.cyl(c,0,y-.055,Z,r,.109,r-.02,STONE,80,1.6,1.6)
   b.ring(gilt,0,y-.026,Z,r-.004,.021,half,0,0,80,6)
   pad(0,y,Z,r-.009,r-.009,true)
 }
 return skyPlinth(s,Z,H,station,iris)
}
function lights(w,root,world){
 const loom=starLoom(w,root,world)
 const sites=Array.from({length:5},(_,i)=>{
   const [x,z]=station(i,2.184)
   const [u,v]=station(i,.374)
   return {x,z,u,v}
 })
 const waves=Array.from({length:2},(_,i)=>{
   const ring=mesh(root,new T.TorusGeometry(1,.009,6,112),flat(i?0xffd26b:0x80ffed,{transparent:true,depthWrite:false,side:T.DoubleSide}))
   ring.rotation.x=half;ring.position.y=H+.149
   return ring
 })
 return {sites,loom,waves}
}
function messengers(w,root){
 const form=starLamp(w.compact)
 const trails=iris.map((color,i)=>{
   const [x,z]=station(i,2.184),goal=w.ao.stations[i].clone()
   goal.z-=Z
   const seed=2*i*tau/5
   const spark=group(root)
   const {jewel,power}=enamelLamp(w,spark,form,i)
   const bloom=glow(root,w.maps.glow,color,0,0,0,1.175,.433)
   const silk=flyingSilk(root,{x,z,goal,seed},color,w.compact)
   return {x,z,seed,goal,jewel,power,bloom,spark,silk,strip:silk.line}
 })
 const eye=vec(),letter=skyLetter(w,root)
 let plan=null,mark
 function cast(phase,pos){
   if(phase<5.34&&mark!==w.realm.fiveMark){
      mark=w.realm.fiveMark
      plan=tracePlan(mark)
      letter.set(plan)
   }
   letter.animate(phase)
   if(phase<5.34){eye.copy(pos).sub(root.parent.position);eye.z-=Z}
   for(let [i,a] of trails.entries()){
      const t=(phase-.12*i-.41)/3.69
      const on=t>0&&t<1+tail
      a.strip.visible=on;a.spark.visible=a.bloom.visible=on&&t<1
      if(!on)continue
      a.tip=plan?.tips[i]
      a.splay=plan?.splay
      a.silk.update(t,a.tip,a.splay)
      if(t>=1)continue
      flightPoint(a,t,a.spark.position)
      a.bloom.position.copy(a.spark.position)
      const vanish=smooth(eye.distanceToSquared(a.spark.position),.296,.94)
      const k=vanish*smooth(t,0,.085)*(1-smooth(t,.927,1))
      const stretch=smooth(t,.254,.477)*(1-smooth(t,.751,.981))
      const flare=.918+.082*sin(t*32.647+a.seed)
      const grow=.345+.655*smooth(t,.317,.669)
      a.spark.scale.setScalar(lampRadius(t)*vanish)
      a.spark.rotation.set(.284*sin(6*t+a.seed)+.071,.471*sin(8*t+.5*a.seed),.5*a.seed+3.717*t+.847*stretch)
      a.jewel.morphTargetInfluences[0]=1-stretch*flare
      a.power.value=flare*(1.153+.438*stretch)
      a.bloom.material.opacity=k*flare*.468
      a.bloom.scale.setScalar((.57+grow*.703)*k)
   }
 }
 cast.bearing=letter.bearing
 if(__DEBUG__)Object.assign(cast,{lights:trails,letter})
 return cast
}
export function ritual(s){
 const {p,w}=s
 const plinth=pavement(s)
 const cup=offeringPlate(s,Z,H)
 const root=group(p,0,0,Z)
 const tray=group(root,0,level+.002,0),world=vec(0,level,Z).add(p.position)
 const cakes=offeredCakes(w,tray)
 const carry=moonTray(w,world,cakes,cup)
 const {sites,loom,waves}=lights(w,root,world),sparks=messengers(w,root)
 const {sigil,stars}=loom
 const near=()=>{
   const j=w.journey
   if(j.mode!=='play'||j.fly||j.riding||j.pos.distanceToSquared(world)>3.683**2)return false
   const dx=world.x-j.pos.x,dz=world.z-j.pos.z,d=hypot(dx,dz)
   const u=j.vr&&w.vr?.heading
   const dot=u?dx*u.x+dz*u.z:dx*sin(j.yaw)-dz*cos(j.yaw)
   return d<.517||dot>d*.232
 }
 // The last cake finishes its hop at 1.048 s. The plate is interactive
 // again only once the shadow, pastry and tray have met. One early key
 // press can be honoured if the visitor is still looking at that plate.
 const seated=1.062
 let armedAt=null,heldAt=null
 const settling=()=>w.realm.has('offering')&&w.realm.elapsed('offering')<seated&&near()
 const request=()=>{
   if(!settling())return false
   if(!w.journey.vr)armedAt=w.journey.startTrail
   return true
 }
 const quiet=()=>heldAt===w.journey.startTrail&&w.festival?.guiding
 const eligible=()=>w.realm.has('offering')&&w.realm.elapsed('offering')>=seated&&w.realm.elapsed('awaken')>6.68&&near()&&(!w.festival?.guiding||!w.verse.active)
 const available=()=>eligible()&&(!quiet()||w.ink?.retry)
 const ignite=mark=>{
   const r=w.realm
   if(!eligible())return false
   const first=r.obtain('awaken')
   if(first)r.obtain('parade')
   if(mark){r.fiveMark=mark;r.obtain('five-blade')}
   loom.close()
   if(w.journey.vr)w.vr?.dismissLabel?.()
   w.verse?.begin('five');w.festival?.lit()
   heldAt=w.festival?.guiding?w.journey.startTrail:null
   pending=first?1:2
   w.sound.event('arrive')

   return true
 }
 point(s,'altar',[0,level+.14,Z],'供上桂花团','Offer the mooncakes',(r,j)=>{
   if(!r.has('buns')){
     r.message('负春爱吃甜','A sweet tooth','去红檐的桂月坊。帮团雪捣三杵，记得从蒸笼里取走桂花团。','Visit the red stall. Pound rice three times, then collect the cakes from the steamer.',5.31)
     return
   }
   armedAt=null;heldAt=null
   carry.present()
   r.obtain('offering');w.sound.event('summon')
   if(!j.vr)r.message('五曜阵','Five stars','等团子落稳，按「连星唤鳌」，沿金线一笔画出五角星。','Let the cakes settle. Choose Join the five stars, then trace the gold thread.',5.123)
   else r.message('五曜阵','Five stars','等团子落稳，双手捏合，右手一笔连星。','Let the cakes settle. Pinch both hands and trace the star with your right.',3.56)
 },{range:3.631,when:r=>!r.has('offering')&&near()})
 point(s,'pentagram',[0,level+.389,Z],'连星唤鳌','Join the five stars',r=>r.trace('constellation'),{range:3.695,when:available})
 let pending=0
 w.marketRite={center:world,bearing:sparks.bearing,root,cup,plinth,carry,loom,sigil,tray,cakes,stars,sites,waves,eligible,settling,request,ignite}
 function illuminate({t,pos}){
   const r=w.realm,d=pos.distanceToSquared(world)
   if(d>4.36**2||!quiet())heldAt=null
   if(armedAt!==null){
      const wait=r.elapsed('offering')
      if(armedAt!==w.journey.startTrail||!near()||w.ui?.panel||w.journey.vr||wait>1.741)armedAt=null
      else if(wait>=seated){
         armedAt=null
         if(eligible()&&!w.ink.active&&!w.ink.armed)r.trace('constellation')
      }
   }
   root.visible=d<60*60
   if(!root.visible){plinth.paint(t,0,false,false,0);return}
   const has=r.has('offering'),gift=r.elapsed('offering'),age=r.elapsed('awaken'),awake=r.has('awaken')
   const pulse=awake&&age<6.48
   // Announce the turn of the light just before the guard unfolds.
   // The raised seal occupies this part of the view from 5.03 s.
   if(pending&&age>(w.verse?.active?3.156:4.211)){
      if(d<28**2){
         if(w.verse?.active&&age<4.313)
            r.message(pending===1?'负春醒了':'五曜回星',pending===1?'Fuchun wakes':'The stars return','五盏星灯，照着你的笔迹回来了。','Five lights return along your stroke.',4.672-age,null,true)
         else if(!w.verse?.active&&age<5.18)
            r.message(pending===1?'负春醒了':'五曜回星',pending===1?'Fuchun wakes':'The stars return','沿着流光走向双角。','Follow the light towards the horns.',2.719)
      }
      pending=0
   }
   // Palm poses are only current after XR.pose has updated the hands.
   const down=w.journey.vr?(w.vr?.heading?.y??0):sin(w.journey.pitch)
   const resting=quiet()&&w.ink?.symbol!=='constellation'&&!w.ink?.retry
   const retrace=awake&&age>9.493?resting?0:smooth(-down,.169,.317):1
   loom.animate(t,pos,gift,age,awake,pulse,has,retrace,d)
   plinth.paint(t,age,awake,has,w.ink?.cadence||0)
   for(let [i,a] of waves.entries()){
      const v=(age-.331*i-.373)/1.721
      a.visible=v>0&&v<1
      if(a.visible){a.material.opacity=.914*(1-smooth(v,.413,1));a.scale.setScalar(.302+5.817*v)}
   }
   sparks(age,pos)
 }
 w.actors.push(illuminate)
 if(__DEBUG__)Object.assign(w.marketRite,{illuminate,lights:sparks.lights,letter:sparks.letter})
}
