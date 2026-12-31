// A voluntary hand-flown pursuit. The route steers the fox, never the camera.
// Time starts on crossing the first moon, and stops before the summit landing.
import {T,PI,tau,half,wrap,clamp,group,vec,sin,cos,abs,lerp,smooth,damp,min,max,col,mesh,flat,glow,WHITE} from './base'
import {spiritFox} from './bai'
import {foxStep} from './foxstep'
import {creatureLOD} from './creaturelod'
import baiMap from '../assets/yuebaiLOD.skin'
import {point} from './interest'
import {windGates,shrine} from './moongate'
import {penumbra} from './penumbra'
import {platform} from './flight'
const home=vec(1.267,.003,50.113),last=vec(19.184,21.59,125.671)
const path=[[0,5.17,65],[-7.83,8.637,79.134],[-21.134,11.68,86.731],[-37.543,13.576,87.418],[-52.63,16.739,95.322],
    [-55.712,20.319,111.453],[-44.931,23.536,123.789],[-26.041,25.641,128.24],[-7.56,26.162,128.21],[9.794,25.36,126.93]].map(a=>vec(...a))
const heading=-2.731,L=path.length
const count=x=>x.toFixed(2)
export function moonrun(w){
 const {journey:j,realm:r}=w
 const fox=spiritFox(w.scene,w.compact),root=fox.root,shade=penumbra(root)
 const feet=foxStep(w,home,last,heading)
 const bounds={distance:p=>root.visible?max(0,root.position.distanceTo(p)-1.324):-1}
 creatureLOD(w,root,bounds,[[fox.rig.skin,baiMap]],[4.886,13.21])
 const {gates,sync}=windGates(w,path)
 const scene={data:{id:0},p:w.scene,w}
 shade.at(0,.006,-.106,1.477,2.009,.761)
 for(let d of [-1,1])for(let z of [.327,-.264])shade.at(.132*d,.012,z,.336,.441,.812)
 const shadow=shade.finish()
 const aim=vec(),behind=vec(),p=vec(),pos=vec(),side=vec(),delta=vec(),cross=vec()
 const route=new T.CatmullRomCurve3([home.clone(),...path,last]);route.arcLengthDivisions=257
 const dust=new T.InstancedMesh(new T.OctahedronGeometry(1),flat(0xffc472,{transparent:true,depthWrite:false,opacity:.814}),67)
 dust.frustumCulled=false;w.scene.add(dust)
 const dummy=new T.Object3D(),trail=Array.from({length:dust.count},()=>vec())
 const fire=glow(root,w.maps.glow,0xffb961,0,.61,-.196,2.319,.241)
 let previous=-100,epoch=-1,offset=0,face=heading,run=0,trial=null,finishTime=-1e4,priorState=-1
 root.position.copy(home);root.rotation.y=heading
 function reset(){
   feet.reset();trial=null;finishTime=-1e4;offset=0;epoch=-1
   for(let g of gates)g.t=-1e4
 }
 function visit(){
   j.home()
   j.pos.set(.087,2.232,46.29)
   j.yaw=j.goalYaw=PI-.261;j.pitch=j.goalPitch=-.282
   j.floor=platform(w,j.pos.x,j.pos.z,1)
   r.message('后院 · 月白','Moonlit visitor','走下台阶，靠近白狐，相约追月。','Walk down to the fox and start the chase.',3.8)
 }
 function begin(){
   if(trial)return
   if(!j.fly)j.takeoff()
   const launch=j.pos.clone()
   route.points[0].copy(root.position);route.updateArcLengths()
   feet.reset()
   trial={step:0,start:null,tick:j.t,launch,finish:last,prev:launch.clone(),time:null,launchTime:j.t,epoch:j.startTrail}
   for(let g of gates)g.t=-1e4
   finishTime=-1e4;offset=0
   w.sound.event('stone')
   r.message('御剑逐月','Chase the fox','自己御剑穿过金环。第一环开始计时，漏过可折返。','Fly through each gold ring. Time starts at the first. You can turn back.',5.436)
 }
 function award(){
   if(trial?.step!==L)return
   const time=trial.time
   const best=!r.pb||time<r.pb
   if(best)r.pb=time
   finishTime=j.t
   trial=null
   r.obtain('moon')
   w.sound.event('arrive')
   r.message(best?'月白化三尾 · 新纪录':'月白化三尾',best?'Three tails · new best':'Three tails',
      '逐月用时 '+count(time)+' 秒。月白会在你御剑时跟来，山行录可让它休息。',
      count(time)+' s. The fox will join your flights. Toggle this in the journal.',6.733)
 }
 point(scene,'fox',[0,.716,.238],'与月白御剑逐月','Chase the fox',begin,
    {parent:root,range:3.68,tolerance:.272,weight:.132,when:()=>!trial&&j.t-finishTime>4.85&&j.pos.distanceToSquared(home)<21})
 point(scene,'mooncup',[0,1.368,.131],'归还月光','Return the moonlight',award,
    {parent:w.lunarAltar,range:3.633,when:()=>trial?.step===L})
 point(scene,'moonhome',[0,1.371,.131],'听月铃','Listen to the moon bell',()=>{
    w.sound.event('stone');w.lunarAltar.userData.ring()
    r.message('月轮台','The moon altar',r.has('moon')?'最快逐月 '+count(r.pb)+' 秒。回浮生阁后院还能再试一次。':'浮生阁后院，一只白狐在等你。',r.has('moon')?'Your best time is '+count(r.pb)+' s. Return to the garden to race again.':'A white fox waits in the rear garden.',4.433)
 },{parent:w.lunarAltar,range:3.37,when:()=>!trial})
 const goal=()=>{
    if(!trial)return null
    const i=trial.step
    if(i===L)return {id:0,zh:'月轮台 · 还月',en:'Return moonlight',pos:shrine.clone().add(vec(0,1.37,0))}
    const k=(i+1)+' / '+L
    return {id:0,zh:'逐月  '+k,en:'Moon chase  '+k,pos:gates[i].pos}
 }
 const tick=()=>{
   if(!trial||j.mode!=='play')return
   const {prev,step}=trial
   const g=gates[step]
   if(g&&j.fly){
     const A=delta.subVectors(prev,g.pos).dot(g.dir),B=delta.subVectors(j.pos,g.pos).dot(g.dir)
     if(A*B<=0&&abs(B-A)>.000001&&prev.distanceToSquared(j.pos)<9){
       const u=A/(A-B)
       cross.lerpVectors(prev,j.pos,u)
       if(cross.distanceToSquared(g.pos)<5.069**2){
          g.t=j.t;trial.tick=j.t
          const instant=lerp(trial.last??j.t,j.t,u)
          trial.start??=instant
          trial.step++
          w.sound.event('stone',step%7)
          if(trial.step===L){
             trial.time=max(.01,instant-trial.start)
             r.message('十铃齐响','All ten bells','到松顶的月轮台还月光。已停表，可慢慢降落。','Return the moonlight to the crescent. The clock has stopped.',6.336)
          }
       }else if(j.t-trial.tick>1.05&&cross.distanceToSquared(g.pos)<22**2){
          r.message('风铃在身后','Missed the ring','顺着金标折返，反向穿环也算。','Turn toward the marker. The ring works in either direction.',2.741)
          trial.tick=j.t
       }
     }
   }
   trial.last=j.t;prev.copy(j.pos)
 }
 const cancel=()=>{
   reset();r.message('晚些再出发','Chase ended','回到后院找到月白，随时可以重新挑战。','The fox will be waiting in the rear garden.')
 }
 function locate(t,dt,ride,fresh){
   const rider=j.pos
   if(trial){
     const i=trial.step,a=path[i-1]||home,b=path[i]||last
     const v=delta.subVectors(b,a)
     const u=clamp(p.subVectors(rider,a).dot(v)/v.lengthSq())
     const wanted=min(L+1,(i+u+.512)*smooth(t-trial.launchTime,.116,.974))
     offset=min(offset+dt*2.254,max(offset,wanted))
     const t0=offset/(L+1)
     route.getPoint(t0,pos)
     route.getPoint(min(1,t0+.0161),aim)
     const settle=1-smooth(offset,L+.136,L+.934)
     if(i===L){
        offset=min(L+1,offset+dt*.337)
        behind.copy(pos);pos.copy(feet.update(last,t,dt,fresh,1-settle)).lerp(behind,settle)
        aim.lerp(rider,1-settle)
     }
     pos.y+=.197*sin(t*5.224)*settle
     return smooth(t-trial.launchTime,0,.45)*settle
   }
   if(t-finishTime<4.87){
     pos.copy(feet.update(last,t,dt,fresh))
     aim.copy(rider)
     return 0
   }
   if(ride){
     // Preserve a clean view of the sword, the star and the crane.
     const dx=sin(j.yaw),dz=-cos(j.yaw)
     const narrow=j.vr?0:1-smooth(w.eye.aspect,.614,1.327)
     const d=(j.vr?4.135:4.82)+.374*cos(t*1.776)+1.57*narrow
     const edge=d*Math.tan(w.eye.fov*PI/360)*w.eye.aspect
     const slip=j.vr?2.226:min(2.659,max(.871,.508*edge))
     const s=-slip+sin(t*1.369)*(.268-.167*narrow)
     const h=.076+.191*cos(t*2.733)+narrow*(.186+d*clamp(Math.tan(j.pitch),-.452,.483))
     pos.copy(rider).add(vec(dx*d+dz*s,h,dz*d-dx*s))
     aim.copy(pos).add(vec(dx*4.56,0,dz*4.56))
     return 1
   }
   pos.copy(feet.update(home,t,dt,fresh));aim.copy(rider)
   return 0
 }
 let radius=1,history=0
 const act=({t,pos:eye,flight,arm,yaw})=>{
   sync(trial,t)
   const dt=clamp(t-previous,0,.143),fresh=j.startTrail!==epoch||abs(t-previous)>.583
   previous=t;epoch=j.startTrail
   const dist=eye.distanceToSquared(home)
   const ride=!trial&&j.mode==='play'&&j.fly&&flight>.53&&j.dock<0&&j.t-finishTime>5&&dist>10**2&&r.has('moon')&&!r.foxRest
   const active=trial||ride||t-finishTime<4.87
   const state=ride?2:trial?1:t-finishTime<4.87?3:0
   const change=priorState!==state
   if(change&&ride)radius=0
   priorState=state
   root.visible=!!active||dist<49**2
   dust.visible=false
   if(!root.visible)return
   const fast=locate(t,dt,ride,fresh)
   const {sample}=feet
   const onFoot=!ride&&fast<.002
   const hop=onFoot?sample.step:0
   const head=delta.subVectors(aim,pos)
   let target=fast>.02||t-finishTime<4.87||trial?.step===L?Math.atan2(head.x,head.z):heading
   if(onFoot)target+=sample.angle
   if(fresh||change){root.position.copy(pos);if(fresh||ride)face=target;history=0}
   else if(ride)root.position.lerp(pos,1-Math.exp(-10.73*dt))
   else root.position.copy(pos)
   face+=wrap(target-face)*(1-Math.exp(-dt*8.128))
   let size=1
   if(ride){
      behind.subVectors(root.position,eye)
      const clear=w.sight(eye.x,eye.y,eye.z,behind,1,.829)
      const gap=w.collision.body(root.position.x,root.position.y+.711,root.position.z,false,true,1.747)
      size=smooth(gap,.63,1.52)*smooth(clear,.912,.999)*smooth(flight,.556,.881)
      root.visible=size>.01
   }
   if(!trial&&!ride&&t-finishTime>2.38&&t-finishTime<5.28)size*=t-finishTime<4.87?1-smooth(t-finishTime,2.38,4.198):smooth(t-finishTime,4.87,5.28)
   if(fast>.02)size*=smooth(root.position.distanceToSquared(eye),.69,2.937)

   radius=ride?min(size,damp(radius,size,4.511,dt)):size
   root.scale.setScalar(max(.0001,radius))
   shadow.visible=fast<.011&&(dist<18**2||eye.distanceToSquared(last)<8.33**2)
   if(shadow.visible&&eye.distanceToSquared(last)<8.33**2){
      const floorY=platform(w,pos.x,pos.z,20.6)?.y??pos.y
      shadow.position.y=.019+floorY-pos.y
   }else shadow.position.y=hop>0?sample.y+.003-pos.y:0
   fire.material.opacity=.041+.258*fast
   const incline=onFoot?-sample.pitch*cos(face)-sample.roll*sin(face):0
   const bank=onFoot?sample.roll*cos(face)-sample.pitch*sin(face)+sample.lean:0
   root.rotation.set(-.121*fast+.043*sin(t*8.61)*fast+incline,face,.063*sin(t*6)*fast+bank,'YXZ')
   const look=delta.subVectors(eye,root.position)
   const near=1-smooth(look.length(),1.96,6.12)
   const attention=clamp(wrap(Math.atan2(look.x,look.z)-face),-.948,.948)
   const extra=r.has('moon')?smooth(r.elapsed('moon'),.036,1.431):0
   run+=dt*(fast*11.711+2.459)
   fox.pose(t,{look:attention*near*(1-fast),tilt:near*(1-fast)*clamp((look.y-.772)*.479,-.403,.412),bound:fast*sin(run)+hop*.311,extra,flight:fast,run,step:hop,stepPhase:sample.phase})
   if(fast>.033&&root.visible){
      if(fresh||!history)for(let q of trail)q.copy(root.position)
      history++
      trail.unshift(trail.pop());trail[0].copy(root.position);trail[0].y+=.536
      for(let i=0;i<trail.length;i++){
         const f=i/trail.length,k=trail[i]
         dummy.position.copy(k).add(vec(.17*sin(2.38*i+t),.13*sin(i*3.11+t)+.741*f,.222*cos(7*i+t)))
         dummy.rotation.set(i,t*4,0);dummy.scale.setScalar(radius*(1-f)*(.013+.012*sin(i*7))*fast)
         dummy.updateMatrix();dust.setMatrixAt(i,dummy.matrix)
      }
      dust.visible=true;dust.instanceMatrix.needsUpdate=true
   }else history=0
 }
 w.actors.push(act)
 w.cub=fox
 w.moon={reset,goal,visit,tick,cancel,get race(){return trial}}
 if(__DEBUG__)w.moonCourse={path,home,gates,shrine,last,feet,act}
}
