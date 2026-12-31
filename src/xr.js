import {palmContact} from './receive'
import {pearLetter,placeLetter} from './pearletter'
import {T,PI,rad,tau,half,sin,cos,hypot,abs,clamp,wrap,mod,lerp,smooth,vec,col,min,max,group,mesh,flat,lit,glow,Batch,WHITE,canvasMap} from './base'
import {cloudChart} from './xrchart'
import {headClearance} from './clearance'
import {spiritHand,sealPointer} from './hands'
import {platform} from './flight'
import {goalFor} from './journal'
import {sites,GATE} from './locations'

// Keep the runtime's two view and projection matrices intact. Only the reference-space
// parent is moved by locomotion. There is no forced pitch, roll, bob or tracked-pose smoothing.
export function virtualReality(w){
 const {journey:j,renderer,eye,scene,ui,sound}=w,xr=renderer.xr
 xr.enabled=true;xr.setReferenceSpaceType('local-floor');xr.setFramebufferScaleFactor(.86)
 const dolly=group(scene),tracked=group(dolly),hint=mesh(tracked,new T.PlaneGeometry(1.31,.197),flat(WHITE,{transparent:true,depthWrite:false,fog:false}))
 const chart=cloudChart(w,tracked)
 if(w.display.immersive)hint.material.map=new T.Texture()
 hint.renderOrder=6;tracked.visible=false
 // An eye-space veil covers both views when the user moves through a
 // surface in room scale. Leave the headset matrices entirely untouched.
 const visibility=headClearance(w),viewpoint=vec()
 const veil=mesh(tracked,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   transparent:true,depthTest:false,depthWrite:false,
   uniforms:{alpha:{value:0}},
   vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(p,0.,1.);}',
   fragmentShader:`varying vec2 p;
    uniform float alpha;
    void main(){
       float d=clamp(dot(p,p)*.6,0.,1.);
       float a=smoothstep(.0,.99,alpha+.392*alpha*(1.-alpha)*d);
       gl_FragColor=vec4(mix(vec3(.012,.044,.065),vec3(.003,.01,.019),d),a);
       #include <colorspace_fragment>
    }`
 }))
 veil.frustumCulled=false;veil.renderOrder=1024;veil.visible=false
 const warning=mesh(tracked,new T.PlaneGeometry(1.02,.168),flat(WHITE,{transparent:true,depthTest:false,depthWrite:false,fog:false}))
 warning.renderOrder=1025;warning.visible=false
 let dim=0
 let possible=false,pending=false,session=null,aligned=false,turn=0,trackYaw=0,trackPitch=0
 let snap=false,rightDown=false,leftDown=false,hold=0,skip=false,appeared=0,lastHint='',hintUntil=0,unheld=0
 let select=new Set(),pinched=new Set()
 let drawing=false,armedAgain=true,walking=false,returning=false,waiting=0
 const base=vec(),handVector=vec(),heading=vec(0,0,-1)
 const thumbPad=group(tracked),slip=new Batch()
 for(let r of [.054,.158])slip.ring(0x65eae8,0,0,0,r,.002,half,0,0,37,4)
 slip.draw(thumbPad,flat(WHITE,{transparent:true,opacity:.463,depthWrite:false,vertexColors:true}))
 const bead=mesh(thumbPad,new T.SphereGeometry(.011,10,6),flat(0xffcc63))
 thumbPad.visible=false
 let handled=0,seen=0,focus=null,status='',warpAt=-100
 let topHint=false,studyHint=false,hintChanged=-100,arriveAt=null,cue=null,lastTakeoff=-100
 const origin=vec(),head=vec(),orientation=new T.Quaternion(),axis=vec(0,1,0),fwd=vec(0,0,-1),offset=vec(),v=vec()
 const cursors={},palm=vec(.24,-.321,-.425)
 const arrow=new Batch()
 arrow.ring(0xffedb6,0,0,0,.039,.003,0,0,0,24,4)
 arrow.box(0xffeb91,0,0,0,.021,.021,.005,0,0,.785)
 const point=arrow.draw(scene,flat(WHITE,{depthTest:false,depthWrite:false,vertexColors:true}))
 point.renderOrder=7;point.visible=false
 for(let name of ['right','left']){
  const main=name==='right',p=group(tracked)
  const hand=spiritHand(tracked,main),sphere=sealPointer(p,main)
  cursors[name]={p,hand,sphere,ray:vec(0,0,-1),pos:vec(),grip:new T.Quaternion(),input:null,down:false,valid:false,pinch:false}
 }
 if(__DEBUG__)w.cursors=cursors
 // The lower reading area is occupied by the blade and its hand-off.
 // Select a quiet fixed place above the horizon during those gestures.
 const handoff=()=>j.landing||!!j.motion||j.dock>=0&&(j.dock!==1||j.fly||j.stowOnCatch)
 let lowerUntil=-1,letter=false,clearing=false,branchVerb='',replyUntil=-1
 function treeLabel(title,words,duration,verb=''){
    label(title,words,duration,null,true)
    branchVerb=verb
    replyUntil=verb?-1:j.t+min(1.67,duration)
 }
 function dismissLabel(){
    cue=null;arriveAt=null;lowerUntil=-1
    hintUntil=-1
    hint.visible=false
 }
 function label(a,b,seconds=4.5,until=null,slip=false){
  // Keep the same resting place for the full cue. In the clearing,
  // leave the whole arc of the nodding antlers above the silk.
  const trunk=slip&&w.stag?.s?.bore
  const outside=!!trunk&&hypot(j.pos.x-trunk.x,j.pos.z-trunk.z)>3.89
  if(letter!==slip||outside!==clearing)hintChanged=j.t
  clearing=outside
  letter=slip;branchVerb='';replyUntil=-1
  cue=null;arriveAt=until
  hintUntil=j.t+seconds
  // Choose a fixed slot for the entire cue. Chasing the hand with a
  // floating label makes text swim, particularly in stereo.
  const reading=!j.fly&&j.pos.y>42.47&&j.pos.y<45.297&&(focus==='chronicle'||w.realm.elapsed('annals')<.073)
  // When Youheng bows, its eyes and smile occupy the lower caption
  // slot. Keep the response, boarding and departure labels above the
  // horizon until they expire. This is chosen once per cue, in both eyes.
  const visit=w.ferry?.trip(),berth=w.ferry?.moored()??-1
  const voyage=visit?.type==='call'&&!!visit.answered||visit?.type==='ride'&&visit.t<=visit.lead||
     berth>=0&&w.ferry.atPier()===berth
  if(voyage)cue='pier'
  lowerUntil=-1
  const over=reading||voyage||handoff()||w.realm.has('buns')&&!w.realm.has('offering')&&
     abs(j.pos.x+84)<17&&abs(j.pos.z-97)<20
  if(over!==topHint||reading!==studyHint){topHint=over;studyHint=reading;hintChanged=j.t}
  let text=(letter?'tree|':'')+a+'|'+b
  if(text===lastHint)return
  if(voyage)hintChanged=j.t+(visit?.answered?.052:0)
  lastHint=text
  const old=hint.material.map
  hint.material.map=letter?pearLetter(a,b):canvasMap(1536,230,(c,w,h)=>{
   c.fillStyle='rgba(9,30,39,.83)';c.beginPath();c.roundRect(13,11,w-26,h-22,45);c.fill()
   c.lineWidth=2.6;c.strokeStyle='#ffda92';c.stroke()
   c.textAlign='center';c.textBaseline='middle'
   c.fillStyle='#ffebaf';c.font='bold 62px STKaiti, KaiTi, Georgia, sans-serif';c.fillText(a,w/2,83,w-133)
   c.fillStyle='#ffffea';c.font='45px Microsoft Yahei, sans-serif';c.fillText(b,w/2,161,w-112)
  })
  old?.dispose();hint.material.needsUpdate=true
 }
 function loseHand(c,input){
   // A missing joint is not a tap. When the last sample was closed, wait
   // for the same hand to open before interpreting a new pinch.
   if(pinched.has(input))c.rearm=true
   pinched.delete(input)
   c.p.visible=c.hand.root.visible=c.valid=c.down=c.pinch=false
   c.input=null
 }
 function updateCursor(c,input,frame,space){
   const hit=frame.getPose(input.targetRaySpace,space)
   if(!hit){if(input.hand)loseHand(c,input);return}
   c.input=input;c.valid=true;seen++
   c.p.visible=true
   c.p.position.copy(hit.transform.position);c.p.quaternion.copy(hit.transform.orientation)
   c.ray.copy(fwd).applyQuaternion(c.p.quaternion).applyAxisAngle(axis,-turn).normalize()
   let grip=input.gripSpace&&frame.getPose(input.gripSpace,space)
   c.pos.copy(grip?.transform.position||c.p.position);c.grip.copy(grip?.transform.orientation||c.p.quaternion)
   let closed=select.has(input)||(input.gamepad?.buttons[0]?.value||0)>.64
   c.pinch=false
   if(input.hand&&frame.getJointPose){
    const {a,b}=c.hand.sample(input.hand,frame,space,head,trackYaw)||{}
    if(!a||!b||!c.hand.root.visible){loseHand(c,input);return}
    c.pos.lerpVectors(a,b,.5);c.p.position.copy(c.pos)
    const gap=a.distanceTo(b)
    if(gap>=.036)c.rearm=false
    const grip=!c.rearm&&gap<(pinched.has(input)?.036:.022)
    if(grip)pinched.add(input);else pinched.delete(input)
    closed=grip;c.pinch=grip
   }
   c.sphere.position.z=input.hand?-.066:0
   c.down=closed;c.sphere.scale.setScalar(closed?1.32:.736)
 }
 function clear(){
   chart.close()
   walking=returning=thumbPad.visible=false;waiting=0
   drawing=false;armedAgain=true;w.ink.reset();select.clear();pinched.clear();leftDown=rightDown=skip=snap=false;hold=0
   for(const c of Object.values(cursors)){c.rearm=c.valid=c.down=c.pinch=c.p.visible=c.hand.root.visible=false}
 }
 function pulse(c,level=.318,len=42){c?.input?.gamepad?.hapticActuators?.[0]?.pulse?.(level,len)?.catch?.(()=>{})}
 function align(yaw){
   turn=yaw-trackYaw;origin.copy(head);aligned=true
 }
 function travel(residence=false){
   if(w.moon?.race){w.moon.cancel();return}
   const id=residence?null:j.target?.id,r=w.realm
   const diving=id===2&&r.has('shoal'),summit=id===3&&r.has('steps')
   if(id===0)j.approach()
   else if(id==null)j.home()
   else{
    j.warp(id)
    if(id===4)j.pos.set(27,10.147,-170.421)
    if(id===2){
      // Look across the grotto from a low ledge rather than straight down.
      if(diving){j.pos.set(-87.632,7,-59.86);j.yaw=j.goalYaw=.837}
      else j.pos.set(-86,8.638,-49.879)
    }
    if(id===3){
      if(summit){j.pos.copy(w.bridgeEnd);j.pos.x-=2.773;j.yaw=j.goalYaw=half}
      else j.pos.set(89,23.811,-25.131)
    }
    if(id===1)j.pos.set(31.367,36.464,-88.682)
    const support=platform(w,j.pos.x,j.pos.z,j.pos.y)
    if(support){j.floor=support;j.pos.y=support.y+j.eyeH}
   }
   align(j.yaw);warpAt=j.t;focus=-1
   if(id===0)label(ui.txt('天门在前','The gate awaits'),ui.txt('右手按住扳机或捏合，指向前方','Point and hold the right trigger or pinch.'))
   else if(id==null)label(ui.txt('回到浮生院','Cloud residence'),ui.txt('左手捏住后向前推可行走，短捏互动','Push a left pinch forward to walk. Tap to interact.'))
   else label(ui.txt(sites[id].zh,sites[id].en),ui.txt('面向近处的物件，轻扣左手','Face a nearby object. Tap left.'))
 }
 function arrive(index){
   if(index===17){w.leap.toggle();return}
   if(index===18)w.keeper.visit()
   else if(index===16)w.smithy.visit()
   else if(index===15)w.dream.visit()
   else if(index===14)w.reef.visit()
   else if(index===13)w.memory.visit()
   else if(index>=9)w.memory.studio(['sideW','sideE','highW','highE'][index-9])
   else if(index===8)w.memory.pier()
   else if(index===7)w.memory.market()
   else if(index===6)w.memory.isle()
   else if(index===5)j.home()
   else j.warp(index)
   align(j.yaw);warpAt=j.t;focus=-1
   if(index<6)label(index===5?ui.txt('浮生院','The manor'):ui.txt(sites[index].zh,sites[index].en),ui.txt('推左手往前走，轻捏一次互动','Move left pinch to walk, tap to interact.'))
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
  for(let c of Object.values(cursors)){c.valid=c.down=c.pinch=c.p.visible=c.hand.root.visible=false;c.input=null}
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
  if(chart.active){
     const cancelled=!L.valid||L.rearm||R.down||dim>.813
     const old=chart.ready
     const selection=cancelled?-1:chart.update(head,orientation,dt,j.t)
     if(!old&&selection>=0)pulse(L,.413,47)
     if(cancelled||!L.down){
        chart.close()
        skip=walking=returning=leftDown=rightDown=armedAgain=false;hold=0
        if(selection>=0){handled++;arrive(selection)}
     }
     return {}
  }
  const x=axisVal(R,0)
  if(!snap&&abs(x)>.74){turn+=Math.sign(x)*PI/6;snap=true}
  if(abs(x)<.359)snap=false
  j.yaw=j.goalYaw=trackYaw+turn;j.pitch=j.goalPitch=trackPitch
  heading.copy(fwd).applyQuaternion(orientation).applyAxisAngle(axis,-turn)
  thumbPad.visible=false
  let thrust=null,walkF=0,walkSide=0
  if(w.leap.active){
    if(w.leap.aiming){
       if(!L.valid&&!R.valid||L.down&&!leftDown){w.leap.cancel();pulse(L)}
       else if(R.valid&&R.down&&!rightDown){w.leap.toggle();pulse(R,.364,61)}
    }
    hold=0;skip=true;waiting=0;walking=returning=false;leftDown=L.down;rightDown=R.down
    if(!w.leap.active)armedAgain=false
    return {}
  }
  let stroke=!w.borrow.change&&!j.riding&&R.valid&&(R.input?.gamepad?.buttons?.[1]?.value>.66||R.pinch&&L.pinch)
  if(w.angling?.active){
    if(R.down||stroke){
       w.angling.cancel();pulse(R);handled++;armedAgain=false
    }
    if(L.down&&!leftDown){pulse(L,.144,34);handled++}
    if(!L.down&&leftDown&&L.valid&&hold<.214)j.touch()
    hold=L.down?hold+dt:0
    leftDown=L.down;rightDown=false;waiting=0;walking=returning=false;skip=true
    if(L.down)armedAgain=false
    return {reel:L.down&&L.valid,f:-axisVal(L,1),right:axisVal(L,0)}
  }
  if(stroke&&!armedAgain&&!drawing&&['escape','wind','greet'].includes(w.angling?.phase))return {}
  if(stroke&&w.ship?.piloting){
    if(armedAgain){w.ship.call();pulse(R);handled++}
    armedAgain=false;leftDown=rightDown=false;hold=0;walking=returning=false
    return {}
  }
  if(stroke&&!armedAgain&&!drawing&&w.ship?.returning)return {}
  if(stroke){
   const point=dolly.localToWorld(R.pos.clone()).addScaledVector(R.ray,.319*w.borrow.scale)
   // Gesture thresholds stay in tracked metres, even at mouse scale.
   if(w.borrow.on)point.sub(j.pos).divideScalar(w.borrow.scale).add(j.pos)
   if(!drawing){drawing=true;w.ink.begin(point,R.ray);pulse(R,.223,30);handled++}
   else w.ink.add(point)
   leftDown=rightDown=false;armedAgain=false;skip=false;hold=0;walking=returning=false;waiting=0
   return {}
  }
  if(drawing){
     if(!R.valid||L.rearm||R.rearm)w.ink.reset()
     else w.ink.end()
     drawing=false
  }
  if(!(R.down||L.down))armedAgain=true
  if(!armedAgain)return {}
  // Wait a few hand samples for a possible second pinch before taking
  // off. Controllers have a dedicated grip for drawing, so remain immediate.
  if(!R.down)waiting=0
  else if(R.pinch&&!j.fly)waiting+=dt
  const rightAction=R.down&&(!R.pinch||j.fly||waiting>=.135)
  if(rightAction){
   if(!rightDown){
    if(!j.fly&&!j.dive.on&&!w.ship?.piloting)j.takeoff()
    j.landing=j.stowOnCatch=false;handled++;pulse(R)
   }
   if(j.t-j.actionTime>.37)thrust=R.ray.clone()
  }
  if(L.down){
    if(!leftDown){
       hold=0;skip=walking=returning=false
       base.copy(L.pos).sub(head)
    }
    hold+=dt
    if(!skip&&!walking&&!returning&&!R.down&&!j.riding&&!w.moon?.race&&dim<.63){
       handVector.copy(L.pos).sub(head).sub(base)
       if(handVector.y<-.155&&hypot(handVector.x,handVector.z)<.113){
          w.inkroad?.release();chart.show(head,orientation)
          skip=true;leftDown=true;hold=0;hintUntil=-1
          pulse(L,.251,35)
          return {}
       }
    }
    if(!skip&&L.pinch&&!j.riding){
       // A soft joystick in tracking space. Head translation does not
       // command walking. Rotating the body still has natural steering.
       handVector.copy(L.pos).sub(head).sub(base)
       let d=hypot(handVector.x,handVector.z)
       if(!walking&&handVector.y>.151&&d<.115)returning=true
       if(!j.fly&&!returning&&d>.061)walking=true
       if(walking){
          thumbPad.visible=true
          thumbPad.position.copy(base).add(head);thumbPad.position.y-=.038
          const k=.161/max(.161,d)
          bead.position.set(handVector.x*k,.0,handVector.z*k)
          handVector.y=0;handVector.applyAxisAngle(axis,trackYaw)
          const gain=smooth(d,.044,.173)/max(.001,d)
          walkF=-handVector.z*gain;walkSide=handVector.x*gain
       }
    }
    if(!L.pinch&&L.input?.gamepad?.buttons?.[1]?.value>.67)returning=true
    if(hold>1.03&&!skip&&!walking&&!j.riding){
     skip=true;travel(returning);handled++;pulse(L,.483,81)
    }
  }
  if(!L.down&&leftDown&&L.valid&&!skip&&!walking&&!returning&&!j.riding){
    // A downward glance gives the pilot a predictable way to land
    // near a bell or another object that also accepts a left tap.
    if(j.dive.on&&heading.y<-.682){j.rideAction();pulse(L)}
    else if(j.fly&&heading.y<-.676&&(j.floor?j.pos.y-j.floor.y>j.eyeH-.319:w.realm.has('nectar'))&&!w.inkroad?.piloting){j.rideAction();pulse(L)}
    else if(w.realm.focus()){j.touch();pulse(L,.518,94)}
    else if(j.dive.on||j.fly||j.arm){j.rideAction();pulse(L)}
    else label(ui.txt('山行指引','Travel'),ui.txt('左手按住或捏合一秒，直达下一处','Hold left trigger or pinch for a second to travel.'))
    handled++
  }
  leftDown=L.down;rightDown=rightAction
  if(!leftDown)walking=returning=false
  return {thrust,f:walkF-axisVal(L,1),right:walkSide+axisVal(L,0),up:j.dive.on||j.fly||w.ship?.piloting?-axisVal(R,1):0,boost:!!R.input?.gamepad?.buttons?.[4]?.pressed}
 }
 function pose(){
   const scale=w.borrow.scale
   dolly.scale.setScalar(scale)
   dolly.position.copy(j.pos).sub(offset.copy(origin).multiplyScalar(scale).applyAxisAngle(axis,-turn))
   dolly.rotation.y=-turn;dolly.updateMatrixWorld(true)
   viewpoint.copy(head).applyMatrix4(dolly.matrixWorld)
   const wall=visibility(j.pos,viewpoint)
   dim=max(w.leap.veil,w.dream?.veil||0,w.borrow.veil,1-min(wall,w.dragonGuard.visibility(viewpoint)))
   veil.visible=dim>.002;veil.material.uniforms.alpha.value=dim
   warning.visible=wall<.448
   if(warning.visible){
     if(!warning.material.map){
       warning.material.map=canvasMap(1216,200,(c,W,H)=>{
         c.textAlign='center';c.textBaseline='middle'
         c.fillStyle='#ffdc95';c.font='61px KaiTi, Microsoft YaHei, sans-serif'
         c.fillText('已到边界，请回到原位',W/2,64)
         c.font='41px Georgia, sans-serif';c.fillStyle='#fff9e2'
         c.fillText('Boundary reached. Return to your starting position.',W/2,147)
       })
       warning.material.needsUpdate=true
     }
     warning.material.opacity=smooth(dim,.552,.967)
     warning.position.set(0,-.02,-1.612).applyQuaternion(orientation).add(head)
     warning.quaternion.copy(orientation)
   }
   const target=goalFor(j,w),near=w.realm.focus(),isNear=near?.key??-1
   if(arriveAt?.includes(isNear)){hintUntil=-1;arriveAt=null}
   const basketTour=w.festival?.attending&&near?.key==='hare'&&w.realm.has('buns')&&!w.realm.has('offering')
   if(cue==='bell'&&isNear!=='bell')dismissLabel()
   const forest=near?.key?.startsWith('stag-')
   // The same muzzle target changes its action as the stag approaches.
   // Preserve feedback for a short beat before showing the next verb.
   const nextVerb=forest&&letter&&j.t>=replyUntil&&branchVerb!==near.zh
   if(isNear!==focus||nextVerb){
    focus=isNear
    if(near&&!basketTour){
      const rune={talisman:'call',loom:'weave','small-door':'shrink',strings:'puppet',ward:'cut',fish:'circle','cloud-stair':'wind','call-kun-0':'circle','call-kun-1':'circle','wish-paper':'wish','clay-throw':'clay','pentagram':'constellation','road-draw':'skylane'}[near.key]
      const follow=near.key==='pearl-guide'||near.key==='cloud-guide'
      if(forest){
         if(j.t>=replyUntil){
            const go=near.key==='stag-pick'
            const detail=go?ui.txt('面向果篮，轻捏左手。','Look at the basket and pinch left.')
               :near.key==='stag-offer'&&near.zh==='等九秋靠近'
               ?ui.txt('站稳，等它转过头来。','Stand still. Let him turn to you.')
               :ui.txt('轻捏左手或轻扣左扳机。','Pinch left or tap the left trigger.')
            treeLabel(ui.txt(near.zh,near.en),detail,6.03,near.zh)
         }
      }
      else if(near.key==='stepblade'||near.key==='road-face'&&w.festival?.home||near.key==='kun-wait'||near.key==='pentagram'&&w.verse?.kind==='five'){}
      else if(near.key==='kun-invite')label(ui.txt('星鲲来迎','The Kun approaches'),ui.txt('轻捏左手邀它受星。转身可取消。','Tap left to invite it. Turn away to cancel.'),4.52)
      else if(near.key==='kun-gift')label(ui.txt('赠星给游衡','Give your star'),ui.txt('轻捏左手赠星。也可转身再轻捏返航。','Tap left to gift the star, or turn and tap left to fly home.'),7.4)
      else if(near.key==='flower-1'||near.key==='flower--1'){
         label(ui.txt('月见凝露','Moonwort dew'),ui.txt('双手捏合，右手画圆。松开后伸出左手接露。','Pinch both, circle with the right, release and catch with the left.'),5.3)
      }
      else if(rune==='clay'&&w.realm.vessel)label(ui.txt('山河瓶','Your vessel'),ui.txt('轻扣左手重新画瓶身，画 ∨ 留印或入境','Tap left to reshape the vessel. Draw ∨ to mark or return.'),4)
      else if(rune)w.realm.trace(near.key.startsWith('call-kun-')&&w.ferry?.remembers()?'recall':rune)
      else if(near.key==='ship-reel'||near.key==='ship-loose'){
         label(ui.txt(near.zh,near.en),ui.txt('左手按住收线，变红就松开。右手收竿。','Hold left to reel. Let go on red. Right to recall.'),12)
         pulse(cursors.left,near.key==='ship-loose'?.636:.158,89)
      }
      else if(near.key==='ship-wait'){} 
      else label(ui.txt(near.zh,near.en),follow?ui.txt('左手按住一秒直达，或用左摇杆前行','Hold left to travel or walk with the left stick.'):ui.txt('左手轻扣扳机或捏合一次','Tap the left trigger or pinch once.'),6.03)
      if(near.key==='bell')cue='bell'
    }
   }
   if(status!==j.saved.size){
    status=j.saved.size
    if(j.saved.has(1))label(ui.txt('青龙应钟','The dragon rises'),ui.txt('转身，望向殿外的云海','Turn around to see the dragon outside.'),6.5)
    else if(status)label(ui.txt('灵脉共鸣','The mountain answers'),ui.txt('跟随金色菱标，或左手按住一秒','Follow the diamond or hold the left input.'),3.3)
   }
   // Detect a new mount once even when the first frame takes over 39 ms.
   // Expire the travel tip on hover. Do not erase a subsequent quest cue.
   if(j.actionTime!==lastTakeoff){
      lastTakeoff=j.actionTime
      if(j.fly&&j.actionTime>=0){
         label(ui.txt('御剑','Flight'),ui.txt('右手指向飞行方向，松手悬停','Point with your right hand. Release to hover.'),3.69)
         cue='flight'
      }
   }
   if(cue==='flight'){
     if(!j.fly||j.landing||j.t>=hintUntil)dismissLabel()
     else if(!rightDown&&j.flight>.98)hintUntil=min(hintUntil,max(j.actionTime+2.65,j.t+.28))
   }
   // A cue that predates the landing can already be visible. Let it
   // disappear at its old position before returning above. Never drag
   // a tracked caption across the centre of either eye.
   if(letter&&handoff())dismissLabel()
   if(!topHint&&handoff()&&j.t<hintUntil&&lowerUntil<0)
      lowerUntil=j.t+(hint.visible&&!j.motion?.113:0)
   if(lowerUntil>=0&&j.t>=lowerUntil){
      topHint=true;hintChanged=j.t;lowerUntil=-1
   }
   hint.visible=!chart.active&&!w.ink.visible&&!j.motion&&!w.verse?.open&&(j.t<hintUntil||hintUntil>0&&leftDown&&!walking)
   hint.quaternion.copy(orientation)
   hint.material.opacity=smooth(j.t-hintChanged,0,.153)*(cue==='flight'||cue==='pier'?smooth(hintUntil-j.t,0,.28):1)
   if(lowerUntil>=0)hint.material.opacity*=smooth(lowerUntil-j.t,0,.113)
   // Keep the inscription clear of the desk for both eyes. Preserve the
   // angular size and depth testing of every other prompt in the world.
   if(letter)placeLetter(hint,head,orientation,clearing)
   else{
      hint.scale.setScalar(studyHint?.749:1)
      hint.position.set(0,studyHint?.505:topHint?.511:-.447,studyHint?-1.106:-1.477).applyQuaternion(orientation).add(head)
      hint.rotateX(studyHint?.412:topHint?.276:-.242)
   }
   if(__DEBUG__)w.studyCue=studyHint&&hint.visible?hint:null
   const signal=w.verse?.active&&w.marketRite?.bearing()
   point.visible=!chart.active&&!w.leap.active&&(!!signal||!w.verse?.active&&!!target&&!target.quiet&&target.pos.distanceToSquared(j.pos)>.023&&(!near||basketTour))
   if(point.visible){
    v.copy(signal||target.pos).sub(signal?viewpoint:j.pos).normalize().applyAxisAngle(axis,turn).applyQuaternion(orientation.clone().invert())
    if(v.z>-.18){v.x=v.x>0?1:-1;v.z=-1.514;v.y=clamp(v.y,-.51,.53)}
    let q=signal?1/max(.0001,abs(v.x)/1.13,abs(v.y)/.807):1.98/-v.z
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
      clear();session=null;aligned=false;dim=0;veil.visible=warning.visible=false;tracked.visible=point.visible=false
      dolly.remove(eye);dolly.position.set(0,0,0);dolly.scale.setScalar(1);dolly.rotation.y=0;eye.scale.setScalar(1)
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
    tracked.visible=true;hintUntil=0;focus=-1;lastTakeoff=j.actionTime
    if(w.festival?.attending)label(ui.txt('五曜入剑 · 鳌背集','Five stars · Night market'),ui.txt('左手捏住前推行走，走进牌楼，到左边的红檐下。','Push your left pinch forward. Go under the gate, then turn left.'),8.27)
    else label(ui.txt('叩天门','Beyond the Cloud Gate'),ui.txt('左手捏住前推行走，下拉开山图，上提回家，长捏换峰','Push the left pinch to walk. Pull down for the atlas, raise for home, hold still to travel.'),8.72)
  }catch(e){
    if(session)await session.end().catch(()=>{})
    ui.modal('vr')
  }finally{pending=false}
 }
 w.display.check.then(ok=>{possible=ok;document.body.dataset.xr=ok?'ready':'na'})
 // Source a held item from the current world-space palm. No simulated
 // wrist is substituted when a tracked hand loses a joint.
 const handAxis=vec(),rayAxis=vec()
 function gripPoint(out,who='left',touch=false){
    const h=cursors[who]
    if(!session||!h.valid)return false
    if(h.input.hand){
       const joints=h.hand.joints
       if(!h.hand.root.visible)return false
       if(touch)out.copy(joints[9])
       else{
          out.lerpVectors(joints[11],joints[16],.5)
          rayAxis.subVectors(out,joints[0])
          handAxis.subVectors(joints[6],joints[21])
          rayAxis.cross(handAxis)
          if(rayAxis.lengthSq()<1e-9)return false
          out.lerp(joints[0],.306).addScaledVector(rayAxis.normalize(),who==='left'?.075:-.075)
       }
    }else out.set(0,.041,touch?-.091:-.062).applyQuaternion(h.grip).add(h.pos)
    out.sub(origin).applyAxisAngle(axis,-turn).multiplyScalar(w.borrow.scale).add(j.pos)
    return true
 }
  // The platter is carried level, on the *top* of the actual fingers.
  // The pear grip follows the closed palm normal and is inappropriate
  // here: simply turning that normal over would impale a cake.
  const fingertips=vec()
  function servingPoint(out){
     const h=cursors.left
     if(!session||!h?.valid)return false
     if(!h.input.hand){
        if(!gripPoint(out,'left'))return false
        out.y+=.081
        return true
     }
     if(!h.hand.root.visible)return false
     const a=h.hand.joints
     fingertips.lerpVectors(a[6],a[21],.5).lerp(a[0],.169)
     let top=fingertips.y
     for(let k=0;k<25;k++)top=max(top,a[k].y)
     fingertips.y=top+.024
     out.copy(fingertips).sub(origin).applyAxisAngle(axis,-turn).multiplyScalar(w.borrow.scale).add(j.pos)
     return true
  }
  const source=vec()
 function offerPoint(out,from,who='left'){
    const h=cursors[who]
    if(!session||!h.valid)return false
    if(!h.input.hand)return gripPoint(out,who)
    if(!h.hand.root.visible)return false
    source.copy(from);source.y+=.387
    source.sub(j.pos).applyAxisAngle(axis,turn).multiplyScalar(1/w.borrow.scale).add(origin)
    if(!palmContact(out,source,h.hand))return false
    out.sub(origin).applyAxisAngle(axis,-turn).multiplyScalar(w.borrow.scale).add(j.pos)
    return true
 }
 return {enter,collect,pose,palm,label,treeLabel,dismissLabel,heading,viewpoint,gripPoint,servingPoint,offerPoint,realign:yaw=>{if(session){align(yaw);warpAt=j.t;focus=-1}},get supported(){return possible},get active(){return !!session},get state(){return {aligned,handled,seen,rightDown,leftDown,turn,skip,dim,walking,returning,hint:hint.visible,pointer:point.visible,chart:chart.active,selection:chart.selection,ready:chart.ready}}}
}

