// A small warm light that leaves the crab's opened tower. The orb goes
// to the side of the player's view. It yields to walls and is packed away
// in daylight. Materials use the same position in both eye views.
import {T,vec,sin,cos,half,PI,tau,abs,min,max,hypot,clamp,smooth,lerp,group,Batch,glow,WHITE} from './base'
import {nightGem} from './palette'
import {platform,blocked} from './flight'
import {wire,gilt,turn,pair} from './craft'
import {nacre} from './reefstone'

function makeLamp(w){
 const carrier=group(w.scene),lamp=group(carrier),b=new Batch(),l=new Batch()
 carrier.name='夜明珠'
 for(let k=0;k<6;k++){
   const a=k*PI/3
   b.frame(0,0,0,a,()=>{
      b.tube(k%2?wire:gilt,[[0,-.047,.012],[.011,-.044,.037],[.01,-.012,.052],[-.003,.023,.051],[0,.049,.016]],.0024,13,5,.0016)
      b.egg(0x13ac9f,0,-.037,.024,.011,.005,.026,0,8,.817)
      b.egg(wire,0,-.027,.046,.003,.004,.002,0,7)
   })
 }
 for(let d of pair){
    b.ring(gilt,0,.044*d,0,.023,.0028,half,0,0,24,5)
    b.egg(wire,0,.053*d,0,.013,.009,.013,0,11)
 }
 l.egg(0xffdc76,0,0,0,.044,.043,.044,0,17)
 b.egg(0x118d87,0,.062,0,.007,.014,.007,0,9)
 b.draw(lamp,nacre(w));l.draw(lamp,w.pal.light)
 const shine=glow(lamp,w.maps.glow,0xffb453,0,0,.007,.36,.476)
 const dot=glow(lamp,w.maps.glow,0xffe1ad,0,0,.013,.126,.9)
 carrier.visible=false
 return {carrier,lamp,shine,dot}
}
export function reefLight(w){
 const {carrier,lamp,shine}=makeLamp(w)
 const flightStart=vec(),windowPoint=vec(),target=vec(),right=vec(),below=vec(),tmp=vec(),ray=vec()
 let trail=-1,prev=-100,X=0
 const visit=()=>{
    const j=w.journey
    j.warp(3)
    const x=92.462,z=-21.774,h=platform(w,x,z,22.47)
    if(h&&!blocked(w,x,h.y+1.65,z,true)){
       j.pos.set(x,h.y+1.65,z);j.floor=h;j.goalYaw=j.yaw=0
       j.goalPitch=j.pitch=-.424
       j.water(1.65,0,false,1)
       w.movingParts?.forEach(m=>m.update(j.pos,0,true))
    }
    w.realm.message('蜃汐海','Mirage Reef','从金色的贝门下水。螺君住在石阶尽头。','Enter the golden shell gate. Meet the keeper below.',4.173)
 }
 function toggle(){
    const r=w.realm
    if(!r.has('lamplight'))return
    r.dimmed=!r.dimmed;r.save()
    if(r.dimmed)r.message('珠光入匣','Pearl stored','在山行录中可以重新点亮。','Relight it in your travel journal.',2.813)
    else r.message('明珠随身','Your night light','天黑后，明珠会跟着你。','It will stay with you after dark.',3.7)
 }
 function lantern(){
    const r=w.realm,j=w.journey
    if(r.has('lamplight')){
       toggle();return
    }
    if(r.elapsed('reef')<2.238){
       r.message('灯窗初启','Windows opening','等珠光透出来，再接灯。','Wait for the lantern to open.',1.561)
       return
    }
    r.obtain('lamplight')
    const tower=w.reef.king.tower.root
    tower.localToWorld(flightStart.set(0,.392,0));trail=j.startTrail
    const to=tower.worldToLocal(tmp.copy(j.pos))
    const opening=Math.round(Math.atan2(to.x,to.z)/(PI/4))*PI/4
    tower.localToWorld(windowPoint.set(1.037*sin(opening),.392,1.037*cos(opening)))
    w.sound.event('arrive')
    r.message('螺君赠珠','Pearl of night','「这盏灯送给你。」入夜照路，山行录里可随时收起。','“Take my lantern.” It glows by night. Put it away in your journal.',5.163)
 }
 function tick({pos,yaw,pitch,t,vr}){
    const j=w.journey,r=w.realm
    const age=r.has('lamplight')?r.elapsed('lamplight'):1000
    const gift=trail===j.startTrail&&age<4.91&&age>=0
    const dim=1-smooth(age,2.391,5.34)
    const wet=j.bathing?.id===3&&j.depth>1.74
    const intensity=max(wet?.781:0,smooth(w.dark.value,.173,.924),gift?dim:0)
    const active=r.has('lamplight')&&!r.dimmed&&j.mode==='play'&&!w.borrow?.on&&!w.ink?.active
    if(!active||intensity<.003){
      nightGem.value.w=0;carrier.visible=false;prev=-100
      return
    }
    const dt=clamp(t-prev,0,.18)
    right.set(cos(yaw),0,sin(yaw))
    below.set(-sin(yaw)*sin(pitch),cos(pitch),cos(yaw)*sin(pitch))
    ray.set(sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch))
    const wide=clamp(w.eye.aspect,.65,1.833)
    ray.multiplyScalar(vr?1.23:1.011).addScaledVector(right,vr?1.31:.443*wide).addScaledVector(below,-.283+.021*sin(t*2.13))
    const length=w.sight(pos.x,pos.y,pos.z,ray,1,.082)
    ray.multiplyScalar(min(1,length))
    target.copy(pos).add(ray)
    const fade=smooth(ray.length(),.473,.867)
    if(!carrier.visible||t<prev||t-prev>.34||carrier.position.distanceToSquared(pos)>7.31)carrier.position.copy(target)
    if(gift&&age<2.267){
       const u=smooth(age,.557,2.261)
       if(flightStart.distanceToSquared(pos)<7.96**2){
          // Pass through a real, open pair of shutters before turning.
          carrier.position.lerpVectors(flightStart,windowPoint,smooth(age,.017,.557)).lerp(target,u)
          carrier.position.y+=.217*sin(PI*u)
          carrier.position.addScaledVector(right,.571*sin(PI*u))
       }else carrier.position.copy(target)
    }else{
       // A short lag while looking around, followed by a second clearance
       // test on the final direction so a doorway never swallows the lamp.
       carrier.position.lerp(target,1-Math.exp(-12.19*dt))
       tmp.copy(carrier.position).sub(pos)
       const k=w.sight(pos.x,pos.y,pos.z,tmp,1,.061)
       if(k<.987)carrier.position.copy(target)
    }
    lamp.rotation.set(.167*sin(1.263*t),t*.994,.183*cos(1.697*t))
    shine.material.opacity=.596+.111*sin(t*4)
    const gain=fade*smooth(intensity,0,.481)*(gift?lerp(.454,1,smooth(age,.362,.791)):1)
    carrier.scale.setScalar(gain*(gift?1.04+.937*(1-smooth(age,1.121,2.278)):1))
    carrier.visible=gain>.004&&carrier.position.distanceToSquared(pos)>.146
    const h=carrier.position
    X=carrier.visible?intensity*.968:0
    nightGem.value.set(h.x,h.y,h.z,X)
    prev=t
 }
 w.actors.push(tick)
 return {carrier,visit,toggle,lantern}
}
