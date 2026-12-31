// One local frame takes the three rice hares from the bamboo steamer
// to the palm and, after release, to the altar. Angles live on the
// frame rather than on three independent arcs which could cross.
import {T,vec,PI,sin,cos,min,max,clamp,smooth,hypot,lerp,damp} from './base'
import {S,H,B,axis} from './kilnware'
import {places} from './mooncakes'
import {foldedLeaf} from './lotusfold'
import {cupJoints} from './begift'
const Y=vec(0,1,0),X=vec(1,0,0),one=new T.Quaternion()
const rest=.348,landing=[-.344,.344,0]
function stance(){
    return {p:vec(),q:new T.Quaternion(),size:0}
}
function copy(out,f){
    out.p.copy(f.p);out.q.copy(f.q);out.size=f.size
}
export function moonTray(w,dish,cakes,cup){
 const origin=vec(),start=new T.Quaternion()
 const leaf=foldedLeaf(w.scene,w.compact)
 const hand=stance(),frame=stance(),release=stance()
 const q=new T.Quaternion(),wrist=new T.Quaternion(),angles=new T.Euler(0,0,0,'YXZ')
 const head=vec(),ray=vec(),point=vec(),palm=vec(),local=vec()
 const held=cakes.map((o,i)=>vec(places[i][0],0,places[i][1]))
 const warm=cakes[0].material.userData.lamp
 const world=dish.clone();world.y+=.002
 if(w.kitchen){
   const p=w.kitchen.p
   p.localToWorld(origin.set(S,H+rest,B))
   p.getWorldQuaternion(start)
 }
 let shown=false,tracked=false,heldTime=-1,weight=0
 let previous=-1,first=true,side=0
 const normal=vec(0,0,1).applyAxisAngle(Y,axis).applyQuaternion(start)
 const along=vec(1,0,0).applyAxisAngle(Y,axis).applyQuaternion(start)
 const angleAt=i=>places[i][0]*1.29
 function guard(j){
    if(!w.sight)return 1
    ray.subVectors(hand.p,head)
    const d=ray.length()
    if(d<.213||d>1.543)return 0
    // The lotus is nearly a disc. Sweep its enclosing ball so that
    // fingertips and cakes retract with it at a stall or wall.
    const clearance=hand.size*.418+.013
    const end=w.sight(head.x,head.y,head.z,ray,1,clearance)
    if(j.vr)return end<.97?0:1
    const g=max(0,min(1,(end*d-.028)/d))
    hand.p.copy(head).addScaledVector(ray,g)
    hand.size*=g
    return smooth(g,.528,.874)
 }
 function pose(t,gift,take,dt,instant=false){
    const j=w.journey,floor=j.floor
    const cam=w.eye,vr=j.vr
    head.copy(vr&&w.vr?.active?w.vr.viewpoint:cam?.position||j.pos)
    const aspect=clamp(cam?.aspect??1.7,.38,1.776)
    const narrow=smooth(aspect,.46,1.622)
    const yaw=j.yaw,pitch=clamp(j.pitch??0,-1.12,.923)
    const speed=min((j.speed||0)/3.34,1),step=j.step||0
    // A small anticipatory raise of the palm; only the forward reach
    // follows pitch. Gravity and the cakes stay close to level.
    const up=smooth(gift,0,.263)*(1-smooth(gift,.272,.627))
    const gait=sin(step)*speed
    const lift=sin(1.749*t)
    tracked=false
    if(vr){
       tracked=!!w.vr?.servingPoint?.(hand.p)
       if(!tracked)hand.p.set(-.207,-.543,-.203).applyAxisAngle(Y,-yaw).add(head)
       hand.size=.249
       const bearing=Math.atan2(head.x-hand.p.x,head.z-hand.p.z)
       hand.q.setFromEuler(angles.set(.042,bearing,.013*sin(2.534*t)))
    }else{
       const reach=.449+.018*speed
       // Leave room for the outer ear, even with a square window
       // or a steep downward gaze. Apply the shift to the whole hand.
       const size=lerp(.142,.261,narrow)
       const edge=aspect*(.356-.104*smooth(aspect,.694,1))-.423*size-.027
       const horizontal=min(lerp(.097,.271,narrow),edge)
       hand.p.set(-horizontal+.0064*speed*cos(.5*step)+.013*lift+.014*up,
          lerp(-.146,-.178,narrow)+.0058*gait+.0057*lift-.017*up,-reach-.037*up)
          .applyAxisAngle(X,pitch).applyAxisAngle(Y,-yaw).add(head)
       hand.q.setFromEuler(angles.set(.114+.031*lift+.018*gait+.302*max(0,pitch),-yaw+lerp(.219,.482,narrow)+.048*cos(1.328*t),.023*sin(step/2)*speed+.016*sin(t*1.972)))
       hand.size=size
    }
    const d2=head.distanceToSquared(world)
    const can=j.mode==='play'&&!j.fly&&!j.arm&&!j.riding&&!j.boarding&&!j.dive?.on&&
          !w.ink?.active&&!w.ink?.armed&&!w.borrow?.on&&!w.leap?.active&&!w.ship?.piloting&&
          (!vr||tracked)&&(!floor||floor.site===-4)
    const blend=can?(1-smooth(d2,17.11**2,21.41**2))*(1-smooth(j.zoom||0,.076,.654))*guard(j):0
    if(instant||first||dt>.38)weight=blend
    else weight=blend<weight?max(blend,weight-8.73*dt):damp(weight,blend,10.6,dt)
    weight=clamp(weight)
    // Holster the food with the sleeve before using another tool. XR
    // never fabricates joints or a second left hand if tracking is lost.
    // The wrist recedes with its leaf before the low offering crosses
    // the heel of the hand. Retain the tracked palm pose in stereo.
    const returning=1-(vr?smooth(gift,.167,.686):smooth(gift,.111,.524))
    const reach=smooth(take,.047,.921)*returning
    const amount=vr?min(blend,weight):weight
    if(!vr)hand.p.y-=.302*(1-reach)+.372*(1-amount)
    hand.size*=amount
    const arm=w.keeper?.hand.arm
    if(arm&&!vr&&amount*reach>.003){
       // Centre the wrist behind the plate, not behind the camera.
       // The highest point on the posed palm lies 24.0 mm above its
       // origin. Account for the rolled edge underneath the leaf too.
       palm.set(0,-.0249-hand.size*.008,-.002).applyQuaternion(hand.q).add(hand.p)
       wrist.copy(hand.q).multiply(q.setFromAxisAngle(Y,lerp(-.422,-.734,narrow)))
       cupJoints(arm,palm,wrist,head,yaw,0,true)
    }
    return amount
 }
 function pickup(take){
    const travel=smooth(take,.328,1.107),loft=smooth(take,0,.478)
    const size=smooth(take,.218,1.081)
    frame.p.lerpVectors(origin,hand.p,travel)
    const aim=point.subVectors(hand.p,origin)
    const depth=-aim.dot(normal),tangent=aim.dot(along)
    if(!side)side=tangent<0?-1:1
    if(depth>.087){
       // For side-on collection pass the near end of the open lid.
       // Choose the side once, so turning cannot flip the arc.
       const reach=depth*travel
       const approach=smooth(reach,.023,.324)*(1-smooth(reach,.654,1.079))
       const arc=max(0,.797-tangent*travel*side)*approach*(1-smooth(travel,.713,1))
       frame.p.addScaledVector(along,side*arc)
    }
    frame.p.y+=.389*loft*(1-smooth(take,.552,1.281))+.078*sin(PI*travel)
    frame.q.copy(start).slerp(hand.q,travel)
    frame.size=lerp(1,hand.size,size)
    return travel
 }
 function present(){
    // Snapshot exactly what was rendered. Once released the player's
    // turn or movement cannot steer the objects through the handles.
    const t=w.journey.t
    if(shown&&t>=heldTime&&t-heldTime<.397){
       copy(release,frame)
    }else{
       pose(t,0,4,0,true)
       copy(release,hand)
       if(release.size<.004){
          release.p.copy(head).addScaledVector(ray.set(-.174,-.231,-.263).applyAxisAngle(Y,-w.journey.yaw),1)
          release.size=0
       }
    }
 }
 function flyToDish(gift){
    const move=smooth(gift,.112,.777)
    const seat=smooth(gift,.531,1.047)
    const lift=smooth(gift,0,.295)
    const top=max(release.p.y,world.y+.386)
    frame.p.lerpVectors(release.p,world,move)
    if(w.journey.vr){
       // Leave room over a real controller even if the user raises it.
       frame.p.y=lerp(lerp(release.p.y,top,lift),world.y,seat)+.132*sin(PI*move)+.178*sin(PI*clamp(gift/.739))
    }else{
       // In screen space, let the cakes clear the leaf before levelling
       // above the handles. The cast rim is 0.178 m over the well. Carry
       // that clearance into the descent even when the visitor looks down.
       const distance=hypot(release.p.x-world.x,release.p.z-world.z)
       const far=smooth(distance,.632,2.617)
       const level=world.y+.239+.092*far
       const rise=lerp(release.p.y,max(release.p.y,level),lift)
       const arc=lerp(rise,level,smooth(gift,.197,.578))
       frame.p.y=lerp(arc,world.y,seat)+(.047+.071*far)*sin(PI*move)+.061*sin(PI*clamp(gift/.463))
    }
    frame.q.copy(release.q).slerp(one,smooth(gift,.088,.713))
    frame.size=lerp(release.size,1,w.journey.vr?smooth(gift,.121,.741):smooth(gift,.175,.874))
    return smooth(gift,.212,.839)
 }
 function draw({t}){
    const r=w.realm,j=w.journey,{tray,root}=w.marketRite
    const has=r.has('offering'),take=r.elapsed('buns'),gift=has?r.elapsed('offering'):0
    const age=r.elapsed('awaken')
    const dt=clamp(t-previous,0,1)
    previous=t
    shown=false;leaf.visible=false
    tray.visible=false
    if(!root.visible||!has&&(!r.has('buns')||!take)){
       first=true;side=0;return
    }
    if(gift<.728){
       pose(t,gift,take,dt)
       const draw=smooth(take,.154,.513)*(1-smooth(gift,.182,.517))
       leaf.visible=hand.size*draw>.0004
       if(leaf.visible){
          leaf.position.copy(hand.p)
          leaf.quaternion.copy(hand.q)
          leaf.scale.setScalar(draw*hand.size)
       }
    }
    first=false
    const arrival=has?flyToDish(gift):0
    const travel=has?1:pickup(take)
    heldTime=t
    shown=tray.visible=frame.size>.001
    if(!shown)return
    const landingWave=r.has('awaken')?age:1e6
    const collect=has?1:smooth(take,.291,1.168)
    warm.value=collect
    for(let i=0;i<3;i++){
       const o=cakes[i],wake=sin(PI*smooth(landingWave-.09*i,.121,1))
       const hop=has?sin(PI*smooth(gift-.037*i,.129,.974)):.051*sin(PI*travel)
       const delay=has?(.119-.019*i)*hop*(j.vr?1:.482):hop
       const arc=sin(PI*arrival)
       local.lerpVectors(held[i],cup.finish[i],arrival).multiplyScalar(1+.099*arc)
       local.y+=(places[i][2]-rest)*(1-collect)+delay+.064*wake
       local.multiplyScalar(frame.size).applyQuaternion(frame.q)
       o.position.copy(frame.p).sub(world).add(local)
       o.scale.setScalar(frame.size*(1-.092*wake))
       q.setFromAxisAngle(Y,lerp(angleAt(i),landing[i],arrival)+.158*arc)
       o.quaternion.copy(frame.q).multiply(q)
       o.morphTargetInfluences[0]=has?0:1-smooth(take,.085,.27)
       o.visible=true
    }
    cup.shadow(cakes)
 }
 const api={draw,present}
 if(__DEBUG__)Object.defineProperties(Object.assign(api,{origin,hand,frame,release,leaf}),{
    tracked:{get:()=>tracked},weight:{get:()=>weight}
 })
 return api
}
