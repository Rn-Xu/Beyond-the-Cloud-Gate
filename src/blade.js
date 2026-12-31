import {T,PI,tau,half,sin,cos,hypot,sqrt,pow,abs,clamp,lerp,smooth,vec,col,rng,floor,max,min,group,mesh,surface,tint,flat,lit,shader,glow,Batch,WHITE} from './base'
import {fitBrand} from './blademark'
import {freeReach} from './clearance'
import {ride} from './ride'
import {stance,cruise} from './cruise'
import {scabbard} from './scabbard'
import {phoenix} from './guard'
import {glaze,shell} from './carving'
import {grind,shape,TIP,knot,handle} from './forge'
const metal=0xc5883c,bronze=0x8a572b,ink=0x2e3540,edge=0xffdc86,jade=0x197983,deep=0x114452
export function sword(w,p,high=true,altar=false,rig=null){
 const o=group(p),b=new Batch(),l=new Batch()
 o.name=high?'霁光 · Jiguang':'剑影'
 if(high){
  const steel=grind(w,o,b,l,rig)
  if(rig)rig.steel=steel
 }else{
  for(let side of [-1,1]){
   b.add(surface(4,6,(q,u)=>{
    const h=q*2-1
    return [shape(u)*h,side*(1-abs(h))*.099,-TIP*u,q,u,tint(h<0?0xffe9cd:0xadbaca,h===0?1.51:1)]
   },side<0),WHITE)
  }
  l.box(0x7affff,0,.105,-2.576,.049,.031,5.11)
 }
 if(high){
   phoenix(b,l)
   if(!altar){
     // A fitted ferrule sits flush against the throat of the scabbard.
     shell(b,[[-.196,.281,.103,-.103,.74],[-.35,.316,.108,-.108,.67],
       [-.428,.324,.104,-.104,.67],[-.488,.335,.107,-.107,.68],
       [-.512,.34,.113,-.113,.67],[-.525,.307,.087,-.087,.63]],
       (q,u)=>tint(u>.73?edge:u>.601?bronze:metal,.93+.27*abs(q)),28,16)
     for(const side of [-1,1]){
       b.egg(deep,0,.111*side,-.398,.124,.014,.078,0,12)
       b.box(edge,0,.126*side,-.398,.061,.012,.061,0,0,PI/4)
     }
   }
 }
 if(high)handle(b,l)
 else{
   b.rod(ink,[0,0,.142],[0,0,1.552],.11,.091,0,10)
   for(let i=0;i<5;i++)b.ring(i%3?metal:edge,0,0,.22+i*.31,.101,.016,0,0,0,7)
   b.egg(metal,0,0,.021,.261,.155,.294,0,7)
   b.egg(jade,0,0,1.561,.169,.132,.165,0,8)
   b.ring(metal,0,0,1.727,.132,.036,half,0,0,12)
 }
 if(high){
  for(let a of [-1,1]){
   b.ring(edge,0,.156*a,.02,.199,.031,half,0,0,32)
   b.egg(jade,0,.155*a,.02,.172,.075,.172,0,22)
   for(let j=0;j<8;j++){
     const v=j*PI/4
     b.egg(j%2?0xf7d47b:0xd69f48,.145*sin(v),.205*a,.02+.145*cos(v),.016,.018,.034,0,8,0,v)
   }
   b.ring(metal,0,.223*a,.02,.092,.012,half,0,0,32)
   l.egg(0x57fff5,0,.211*a,.02,.068,.028,.068)
  }

 }
 const finish=glaze(w,4)
 b.draw(o,finish)
 const aura=rig?w.pal.light.clone():w.pal.light
 if(rig){aura.onBeforeCompile=w.pal.light.onBeforeCompile;rig.aura=aura}
 l.draw(o,aura)
 if(rig?.inlay){
    const [body,studs,frame]=rig.inlay
    rig.oldTrim=[body.draw(o,finish),studs.draw(o,aura)]
    rig.frame=frame.draw(o,finish);rig.frame.visible=false
    for(let part of rig.inlay)part.release()
    delete rig.inlay
 }
 if(high&&!altar){
   const top=new Batch(),silk=new Batch()
   knot(top,silk)
   const cord=top.draw(o,finish),fringe=silk.draw(o,finish)
   cord.position.z=1.842;fringe.position.z=2.355
   if(rig)Object.assign(rig,{cord,fringe})
 }
 if(high){
   const sp=glow(o,w.maps.glow,0x83fff8,0,.136,-4.178,.91,.39)
   const gem=glow(o,w.maps.glow,0x71ecff,0,.26,.065,.83,.56)
   const flare=glow(o,w.maps.glow,0xfff4ca,0,.051,-5.52,.75,.79)
   if(rig){rig.lights=[sp,flare];rig.center=gem}
   w.actors.push(({t})=>{
    sp.position.z=-1.778-(t*1.316)%3.63
    sp.material.opacity=.073+.141*sin(t*1.14)**2;flare.material.opacity=.316+.187*cos(t*2.36)
    gem.material.opacity=.266+.157*sin(t*3.43)
   })
 }
 return o
}
export function heroBlade(w){
 const carrier=group(w.scene),rig={}
 const o=sword(w,carrier,true,false,rig),loop=ride(w,carrier,o)
 const sheath=scabbard(w,carrier,o,rig),guard=freeReach(w,carrier,o,sheath.root,rig,(j,time,probe)=>loop.ahead(j,time,probe,sheath.move))
 let offering=false
 function sync({t,flight=1,arm=1,velocity=0,eye=w.eye,pos=eye.position,yaw=0,pitch=0,vr=false,turn=0}){
   let k=smooth(flight),h=sin(t*1.79),s=smooth(arm)
   const j=w.journey,phase=j.dock
   offering=!!w.verse?.prepare({t,arm,vr})
   carrier.visible=(arm>0||offering)&&!w.portrait
   fitBrand(rig,w.realm?.alloy??-1,w.realm?.sigil)
   if(w.tintBlade)w.tintBlade(rig.aura,w.realm?.temper||0)
   if(!carrier.visible){loop.hide();sheath.hide();w.swordWake?.(t,0,0);return}
   let pitchFollow=vr?0:pitch
   if(phase>=0&&j.mode==='play'&&!vr){
     const keep=smooth(phase,.636,.986)*(1-smooth(phase,1.21,1.762))*(j.motion?1-smooth(j.stow,0,.33):1)
     pitchFollow=lerp(pitch,clamp(pitch,-.047,.092),keep)
   }
   const rest=stance(j,flight,arm)
   pitchFollow*=1-.59*rest
   carrier.position.copy(pos);carrier.rotation.set(pitchFollow,-yaw,0,'YXZ')
   if(offering){
      if(!vr){carrier.position.copy(eye.position);carrier.rotation.set(clamp(pitch,-.569,.338),-yaw,0,'YXZ')}
      w.verse.pose(vr,t,loop,sheath)
      guard(vr,true)
      w.swordWake?.(t,0,0)
      return
   }
   const docked=loop.move(t,phase,j.bladeHand,turn,vr)
   if(j.motion)sheath.move(j.stow,vr)
   else sheath.hide()
   if(w.leap?.busy)w.leap.pose(carrier,o,sheath.root,rig)
   const fit=()=>{
      cruise(o,j,pitch,t,turn,vr,rest)
      w.verse?.blend(t)
      guard(vr)
      w.swordWake?.(t,rest,velocity)
   }
   if(docked)return fit()
   const scale=lerp(.234,1,k)*(.3+.7*s)
   o.scale.setScalar(scale)
   o.position.set(lerp(.39,0,k)+turn*.082+(1-s)*.25,lerp(-.278,-1.175,k)+h*(vr?.008:.023)-sin(k*PI)*.19,lerp(-.721,.251,k)-sin(k*PI)*.46-(1-s)*1.73)
   o.rotation.set(lerp(.422,.111,k)+sin(t*1.71)*.003,lerp(.197,0,k)+turn*.048-.31*(1-s),lerp(1.107,0,k)-turn*.21+sin(t*1.335)*.012+2.86*(1-s),'YXZ')
   fit()
 }
 return {o,carrier,sheath:sheath.root,sync,rig,get offering(){return offering}}
}

