import {T,PI,rad,tau,half,sin,cos,hypot,abs,clamp,wrap,mod,lerp,smooth,vec,col,min,max,group,mesh,flat,lit,glow,Batch,WHITE,canvasMap} from './base'
import {platform} from './flight'
import {sites,GATE} from './places'

// Keep the runtime's two view and projection matrices intact. Only the reference-space
// parent is moved by locomotion. There is no forced pitch, roll, bob or tracked-pose smoothing.
export function virtualReality(w){
 const {journey:j,renderer,eye,scene,ui,sound}=w,xr=renderer.xr
 xr.enabled=true;xr.setReferenceSpaceType('local-floor');xr.setFramebufferScaleFactor(.86)
 const dolly=group(scene),tracked=group(dolly),hint=mesh(tracked,new T.PlaneGeometry(1.31,.197),flat(WHITE,{transparent:true,depthWrite:false,fog:false}))
 hint.renderOrder=6;tracked.visible=false
 let possible=false,pending=false,session=null,aligned=false,turn=0,trackYaw=0,trackPitch=0
 let snap=false,rightDown=false,leftDown=false,hold=0,skip=false,appeared=0,lastHint='',hintUntil=0,unheld=0
 let select=new Set(),pinched=new Set()
 let drawing=false,armedAgain=true
 let handled=0,seen=0,focus=null,status='',warpAt=-100
 const origin=vec(),head=vec(),orientation=new T.Quaternion(),axis=vec(0,1,0),fwd=vec(0,0,-1),offset=vec(),v=vec()
 const cursors={},palm=vec(.24,-.321,-.425)
 const arrow=new Batch()
 arrow.ring(0xffedb6,0,0,0,.039,.003,0,0,0,24,4)
 arrow.box(0xffeb91,0,0,0,.021,.021,.005,0,0,.785)
 const point=arrow.draw(scene,flat(WHITE,{depthTest:false,depthWrite:false,vertexColors:true}))
 point.renderOrder=7;point.visible=false
 for(let name of ['right','left']){
  const main=name==='right',p=group(tracked)
  let a=new Batch(),g=main?0x62f3ea:0xffcc77
  a.ring(g,0,0,-.091,.031,.003,0,0,0,23)
  a.rod(g,[0,0,-.036],[0,0,-.306],.0022,.0006)
  a.egg(0xfff2be,0,0,-.311,.007,.007,.007)
  a.draw(p,flat(WHITE,{vertexColors:true,transparent:true,opacity:.88}))
  let hand=new T.InstancedMesh(new T.IcosahedronGeometry(.0081,1),flat(g,{transparent:true,opacity:.861}),26)
  hand.frustumCulled=false;tracked.add(hand)
  const shafts=new T.InstancedMesh(new T.CylinderGeometry(.0064,.0075,1,6),flat(g,{transparent:true,opacity:.559}),26)
  shafts.frustumCulled=false;tracked.add(shafts)
  let sphere=mesh(p,new T.SphereGeometry(.026,9,7),flat(g,{transparent:true,opacity:.36}))
  cursors[name]={p,hand,shafts,sphere,ray:vec(0,0,-1),pos:vec(),grip:new T.Quaternion(),input:null,down:false,valid:false,pinch:false}
 }
 const matrix=new T.Matrix4()
 function label(a,b,seconds=4.5){
  hintUntil=j.t+seconds
  let text=a+'|'+b
  if(text===lastHint)return
  lastHint=text
  const old=hint.material.map
  hint.material.map=canvasMap(1536,230,(c,w,h)=>{
   c.fillStyle='rgba(9,30,39,.83)';c.beginPath();c.roundRect(13,11,w-26,h-22,45);c.fill()
   c.lineWidth=2.6;c.strokeStyle='#ffda92';c.stroke()
   c.textAlign='center';c.textBaseline='middle'
   c.fillStyle='#ffebaf';c.font='bold 62px STKaiti, KaiTi, Georgia, sans-serif';c.fillText(a,w/2,83,w-133)
   c.fillStyle='#ffffea';c.font='45px Microsoft Yahei, sans-serif';c.fillText(b,w/2,161,w-112)
  })
  old?.dispose();hint.material.needsUpdate=true
 }
 function updateCursor(c,input,frame,space){
   const hit=frame.getPose(input.targetRaySpace,space)
   if(!hit)return
   c.input=input;c.valid=true;seen++
   c.p.visible=true
   c.p.position.copy(hit.transform.position);c.p.quaternion.copy(hit.transform.orientation)
   c.ray.copy(fwd).applyQuaternion(c.p.quaternion).applyAxisAngle(axis,-turn).normalize()
   let grip=input.gripSpace&&frame.getPose(input.gripSpace,space)
   c.pos.copy(grip?.transform.position||c.p.position);c.grip.copy(grip?.transform.orientation||c.p.quaternion)
   let closed=select.has(input)||(input.gamepad?.buttons[0]?.value||0)>.64
   c.pinch=false
   if(input.hand&&frame.getJointPose){
    let k=0,a=null,b=null,tip=null,wrist=null,count=0
    for(let joint of input.hand.values()){
      let jp=frame.getJointPose(joint,space);if(!jp)continue
      const point=jp.transform.position
      matrix.makeScale(1,1,1).setPosition(point.x,point.y,point.z)
      c.hand.setMatrixAt(k++,matrix)
      let curr=vec().copy(point)
      if(k===1)wrist=curr
      else{
       if(joint.jointName.endsWith('-metacarpal'))tip=wrist
       const d=curr.clone().sub(tip),len=d.length()
       matrix.compose(curr.clone().lerp(tip,.5),new T.Quaternion().setFromUnitVectors(axis,d.normalize()),vec(1,len,1))
       c.shafts.setMatrixAt(count++,matrix)
      }
      tip=curr
      if(joint.jointName==='index-finger-tip')a=vec().copy(point)
      if(joint.jointName==='thumb-tip')b=vec().copy(point)
    }
    c.shafts.visible=count>0;c.shafts.count=count;c.shafts.instanceMatrix.needsUpdate=true
    c.hand.visible=k>0;c.hand.count=k;c.hand.instanceMatrix.needsUpdate=true
    if(a&&b){
     c.pos.lerpVectors(a,b,.5);c.p.position.copy(c.pos)
     let grip=a.distanceTo(b)<(pinched.has(input)?.036:.022)
     if(grip)pinched.add(input);else pinched.delete(input)
     closed=grip;c.pinch=grip
    }
   }
   c.down=closed;c.sphere.scale.setScalar(closed?1.32:.736)
 }
 function clear(){
   drawing=false;armedAgain=true;w.ink.reset();select.clear();pinched.clear();leftDown=rightDown=skip=snap=false;hold=0
   for(const c of Object.values(cursors)){c.valid=c.down=c.p.visible=c.hand.visible=c.shafts.visible=false}
 }
 function pulse(c,level=.318,len=42){c?.input?.gamepad?.hapticActuators?.[0]?.pulse?.(level,len)?.catch?.(()=>{})}
 function align(yaw){
   turn=yaw-trackYaw;origin.copy(head);aligned=true
 }
 function travel(){
   const id=j.target?.id
   if(id===0){
    j.approach()
    }else{
    j.warp(id??0)
    if(id===4)j.pos.set(27,10.147,-170.421)
    if(id===2)j.pos.set(-86,8.638,-49.879)
    if(id===3)j.pos.set(89,23.811,-25.131)
    // Centre the bell arrival on the stone landing, clear of the stairs.
    if(id===1)j.pos.set(31.367,36.464,-88.682)
    const support=platform(w,j.pos.x,j.pos.z,j.pos.y)
    if(support){j.floor=support;j.pos.y=support.y+j.eyeH}
   }
   align(j.yaw);warpAt=j.t
   label(ui.txt(id===0?'天门在前':sites[id??0].zh,id===0?'The gate awaits':sites[id??0].en),ui.txt('右手按住扳机或捏合，指向前方','Point and hold the right trigger or pinch.'))
 }
 function collect(frame,dt){
  if(!session||!frame)return null
  const space=xr.getReferenceSpace()
  if(!space)return null
  const pose=frame.getViewerPose(space)
  if(!pose){clear();return null}
  head.copy(pose.transform.position);orientation.copy(pose.transform.orientation)
  v.copy(fwd).applyQuaternion(orientation)
  trackYaw=Math.atan2(v.x,-v.z);trackPitch=Math.asin(clamp(v.y,-1,1))
  if(!aligned)align(j.yaw)
  for(let c of Object.values(cursors)){c.valid=c.down=c.p.visible=c.hand.visible=c.shafts.visible=false;c.input=null}
  for(let input of session.inputSources){
    if(input.handedness!=='left'&&input.handedness!=='right')continue
    updateCursor(cursors[input.handedness],input,frame,space)
  }
  const L=cursors.left,R=cursors.right
  // Use the tracked grip during the free portion of the arc. A lost controller
  // must not pull the blade away from the mouth of the scabbard.
  if(R.valid){
    v.copy(R.pos).sub(origin).applyAxisAngle(axis,trackYaw)
    v.set(clamp(v.x,-.18,.59),clamp(v.y,-.72,.15),clamp(v.z,-.8,-.354))
    palm.lerp(v,1-Math.exp(-24*dt))
  }
  let axisVal=(c,i)=>{
    let arr=c.input?.gamepad?.axes||[],a=arr[arr.length>=4?2+i:i]||0
    return abs(a)>.197?a:0
  }
  const x=axisVal(R,0)
  if(!snap&&abs(x)>.74){turn+=Math.sign(x)*PI/6;snap=true}
  if(abs(x)<.359)snap=false
  j.yaw=j.goalYaw=trackYaw+turn;j.pitch=j.goalPitch=trackPitch
  let thrust=null
  let stroke=R.valid&&(R.input?.gamepad?.buttons?.[1]?.value>.66||R.pinch&&L.pinch)
  if(stroke){
   const point=dolly.localToWorld(R.pos.clone()).addScaledVector(R.ray,.319)
   if(!drawing){drawing=true;w.ink.begin(point,R.ray);pulse(R,.223,30);handled++}
   else w.ink.add(point)
   leftDown=rightDown=false;armedAgain=false;skip=false;hold=0
   return {}
  }
  if(drawing){w.ink.end();drawing=false}
  if(!(R.down||L.down))armedAgain=true
  if(!armedAgain)return {}
  if(R.down){
   if(!rightDown){
    if(!j.fly)j.takeoff()
    j.landing=j.stowOnCatch=false;handled++;pulse(R)
   }
   if(j.t-j.actionTime>.37)thrust=R.ray.clone()
  }
  if(L.down){
    if(!leftDown){hold=0;skip=false}
    hold+=dt
    if(hold>1.03&&!skip){
     skip=true;travel();handled++;pulse(L,.483,81)
    }
  }
  if(!L.down&&leftDown&&L.valid&&!skip){
    if(j.nearest()){j.touch();pulse(L,.518,94)}
    else if(j.fly||j.arm){j.rideAction();pulse(L)}
    else label(ui.txt('山行指引','Travel'),ui.txt('左手按住或捏合一秒，直达下一处','Hold left trigger or pinch for a second to travel.'))
    handled++
  }
  leftDown=L.down;rightDown=R.down
  return {thrust,f:-axisVal(L,1),right:axisVal(L,0),up:j.fly?-axisVal(R,1):0,boost:!!R.input?.gamepad?.buttons?.[4]?.pressed}
 }
 function pose(){
   dolly.position.copy(j.pos).sub(offset.copy(origin).applyAxisAngle(axis,-turn))
   dolly.rotation.y=-turn;dolly.updateMatrixWorld(true)
   const target=j.target,near=j.nearest(),isNear=near?.id??-1
   if(isNear!==focus){
    focus=isNear
    if(near)label(ui.txt(['','天阙宫 · 叩钟','照花汀 · 唤花','摘星楼 · 转星','藏剑峰 · 问剑'][near.id],'Awaken '+sites[near.id].en),ui.txt('左手轻扣扳机或捏合一次','Tap the left trigger or pinch once.'),6.03)
   }
   if(status!==j.saved.size){
    status=j.saved.size
    if(j.saved.has(1))label(ui.txt('青龙应钟','The dragon rises'),ui.txt('转身，望向殿外的云海','Turn around to see the dragon outside.'),6.5)
    else if(status)label(ui.txt('灵脉共鸣','The mountain answers'),ui.txt('跟随金色菱标，或左手按住一秒','Follow the diamond or hold the left input.'),3.3)
   }
   if(j.t-j.actionTime<.039)label(ui.txt('御剑','Flight'),ui.txt('右手指向飞行方向，松手悬停','Point with your right hand. Release to hover.'),3.69)
   hint.visible=!w.ink.visible&&!j.motion&&(j.t<hintUntil||leftDown)
   hint.quaternion.copy(orientation)
   hint.position.set(0,-.447,-1.477).applyQuaternion(orientation).add(head)
   hint.rotateX(-.242)
   point.visible=!!target&&!near
   if(point.visible){
    v.copy(target.pos).sub(j.pos).normalize().applyAxisAngle(axis,turn).applyQuaternion(orientation.clone().invert())
    if(v.z>-.18){v.x=v.x>0?1:-1;v.z=-1.514;v.y=clamp(v.y,-.51,.53)}
    let q=1.98/-v.z
    point.position.set(clamp(v.x*q,-1.13,1.13),clamp(v.y*q,-.807,.826),-1.98).applyQuaternion(orientation).add(head)
    dolly.localToWorld(point.position)
    point.quaternion.copy(dolly.quaternion).multiply(orientation)
   }
 }
 async function enter(){
  if(pending||session)return
  sound.enable();pending=true
  try{
    const s=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor'],optionalFeatures:['hand-tracking','bounded-floor']})
    session=s;aligned=false;clear()
    eye.position.set(0,0,0);eye.quaternion.identity();dolly.add(eye)
    s.addEventListener('selectstart',e=>{if(!e.inputSource.hand)select.add(e.inputSource)})
    s.addEventListener('selectend',e=>select.delete(e.inputSource))
    s.addEventListener('visibilitychange',()=>{if(s.visibilityState!=='visible')clear()})
    s.addEventListener('inputsourceschange',e=>{for(let src of e.removed){select.delete(src);pinched.delete(src)}})
    s.addEventListener('end',()=>{
      clear();session=null;aligned=false;tracked.visible=point.visible=false
      dolly.remove(eye);dolly.position.set(0,0,0);dolly.rotation.y=0;eye.scale.setScalar(1)
      document.body.classList.remove('vr')
      j.vr=false;j.goalYaw=j.yaw;j.pitch=j.goalPitch=0
      requestAnimationFrame(w.resize);w.controls.clear()
    },{once:true})
    await xr.setSession(s)
    document.body.classList.add('vr')
    if(ui.panel)ui.restore()
    w.controls.clear();j.vr=true
    if(j.mode==='title')ui.begin('play')
    else if(j.mode==='tour')j.takeOver()
    tracked.visible=true;hintUntil=0;focus=-1
    label(ui.txt('叩天门','Beyond the Cloud Gate'),ui.txt('右手扳机或捏合御剑 · 左手按住一秒换峰','Hold right to fly. Hold left for one second to travel.'),8.72)
  }catch(e){
    if(session)await session.end().catch(()=>{})
    ui.modal('vr')
  }finally{pending=false}
 }
 navigator.xr?.isSessionSupported('immersive-vr').then(ok=>{possible=ok;document.body.dataset.xr=ok?'ready':'na'}).catch(()=>{})
 return {enter,collect,pose,palm,get supported(){return possible},get active(){return !!session},get state(){return {aligned,handled,seen,rightDown,leftDown,turn,skip}}}
}

