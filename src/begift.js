// Transfer one physical pear from the wicker tray to a cupped left hand.
// In XR, read the tracked joints. The articulated sleeve and hand below
// are for keyboard, touch and other non-tracked controls only.
import {T,vec,group,PI,tau,half,max,min,sin,cos,abs,hypot,smooth,clamp,damp,lerp} from './base'
import {cheek} from './doeface'
import {spiritHand} from './hands'
const Y=vec(0,1,0),X=vec(1,0,0)
// Palm-centred coordinates, in millimetres. The wrist and fingers are
// posed around the volume of the pear, including its asymmetric rump.
const handshape=[
 [0,-84,96],
 [-32,-73,68],[-52,-52,44],[-61,-31,23],[-63,-11,2],
 [-21,-78,58],[-34,-70,6],[-40,-53,-39],[-44,-31,-62],[-45,-5,-64],
 [-9,-78,53],[-11,-72,1],[-13,-55,-44],[-13,-29,-69],[-11,-4,-72],
 [9,-77,59],[13,-71,4],[17,-55,-41],[19,-29,-66],[22,-7,-68],
 [19,-75,64],[33,-68,13],[39,-55,-26],[44,-39,-48],[49,-21,-54]
]
export function cupJoints(hand,origin,orient,head,yaw,opening=0,flat=false){
 const joints=hand.joints
 for(let i=0;i<25;i++){
    const [x,y,z]=handshape[i]
    const k=i&&i<=4?i/4:clamp((1-(z+65)/77))
    const q=joints[i]
    if(flat){
       q.set(x*.937,(y+73)*.066+.095*x,lerp(z,-103+(i<5?97:12),k*.641))
    }else{
       q.set(x*(1+.26*k*opening),lerp(y,-64,opening*k),z-k*opening*(i>4?23:6))
    }
    q.multiplyScalar(.001).applyQuaternion(orient).add(origin)
 }
 hand.articulate(head,yaw)
}
const castTime=.413
export function orchardHand(stag){
 const {s,life,driver,counter}=stag,{w}=s
 const {home,picked}=counter
 const {guard}=driver,head=vec(),source=vec(),orientation=new T.Quaternion(),flat=new T.Quaternion()
 const v=vec(),delivery=vec(),nose=vec(),release=vec(),fingers=vec(),offset=vec(),target=vec()
 const arm=spiritHand(w.scene,false)
 const axis=vec(),back=vec(),hover=vec(),grip=vec(),flash=vec()
 const xform=new T.Euler(0,0,0,'YXZ')
 const origin=vec(),reach=vec(),thumb=vec()
 const reachQ=new T.Quaternion(),flip=new T.Quaternion().setFromAxisAngle(vec(0,0,1),PI)
 const across=vec(),up=vec(),toward=vec(),cols=new T.Matrix4(),toSkull=new T.Matrix4()
 let tracked=false,hasRelease=false,strokeSide=0,strokeT=-1
 function eye(){
    const j=w.journey
    head.copy(j.pos)
    if(j.vr&&w.vr?.active)head.copy(w.vr.viewpoint)
    else if(!j.fly)head.y+=sin(j.step)*.031*min(j.speed/2.9,1)
 }
 // Guard the hand against the same walls as the player. The ray is
 // shortened if the player deliberately walks right up to a wall.
 function clip(out){
    v.subVectors(out,head)
    const len=v.length()
    if(len<.151||len>1.529)return false
    let limit=w.sight(head.x,head.y,head.z,v,1,.103)
    for(let j=0;j<5;j++){
       target.copy(head).addScaledVector(v,limit)
       if(w.collision.body(target.x,target.y,target.z,false,true,.101)>.098)break
       limit-=.054/len
    }
    if(limit<.46)return false
    if(tracked&&limit<.936)return false
    out.copy(head).addScaledVector(v,limit)
    return true
 }
 function take(t,wind=0){
    const j=w.journey
    const spread=clamp(w.eye?.aspect??1,.628,1.08)
    const down=clamp(j.pitch,-.98,.584)
    const swing=1.817*t+.36
    const f=smooth(wind,.087,castTime),g=sin(PI*clamp(wind/castTime))
    orientation.setFromEuler(xform.set(-.113+f*.252+.032*sin(1.427*t),-j.yaw-.202+.114*f,.036*cos(t*1.839)))
    tracked=false
    if(j.vr){
       tracked=!!w.vr?.gripPoint(thumb)
       if(tracked)origin.copy(thumb)
       else origin.set(-.193,-.511,-.098).applyAxisAngle(Y,-j.yaw).add(head)
    }else{
       origin.set(-.19*spread+.009*sin(swing)+.124*f,-.158-.017*spread+.008*sin(1.584*swing)-.083*g+.108*f,-.439-.142*f+.066*g)
         .applyAxisAngle(X,down).applyAxisAngle(Y,-j.yaw).add(head)
    }
    return clip(origin)
 }
 function breakAway(){
    hasRelease=false;strokeT=-1;strokeSide=0
 }
 function catchPoint(){
    // Approach the lips from below the nose, in the moving skull frame.
    return nose.set(0,-76,382).applyMatrix4(stag.model.mask.head.matrixWorld)
 }
 function touch(k){
    const j=w.journey
    if(j.vr)return
    const f=smooth(k,0,.602)*(1-smooth(k,1.798,2.371))
    if(f<.001)return
    origin.set(-.155,-.427,-.284).applyAxisAngle(Y,-j.yaw).add(head)
    const x=sin((k-.616)*4.172)
    const skull=stag.model.mask.head.matrixWorld
    // Approach on screen left, ending with the pads of the index and
    // middle fingers on the brow. Keep the forearm outside the sight line.
    back.set(-.839,-.421,.352).normalize().applyAxisAngle(Y,-j.yaw)
    if(!strokeSide||k<strokeT){
       const facing=axis.set(1,0,0).transformDirection(skull)
       // Keep the same cheek for the full stroke even when the animal
       // inclines its head or the visitor turns to follow it.
       const bias=facing.dot(offset.subVectors(origin,guard.cheek))
       strokeSide=(abs(bias)<.244?facing.dot(back):bias)>0?1:-1
    }
    strokeT=k
    const side=strokeSide
    // Start with a lateral approach, turn the palm to match the face
    // when standing off-axis. Avoid folding the wrist across the nose.
    toward.set(side,0,0).transformDirection(skull)
    const cross=back.dot(toward)
    if(cross<.714)back.addScaledVector(toward,.78-cross).normalize()
    const h=13+8*x,z=205+29*x
    fingers.set(side*cheek(h,z),h,z).applyMatrix4(skull)
    up.set(-.337,-.801,-.526).normalize().applyAxisAngle(Y,-j.yaw)
    across.crossVectors(up,back).normalize()
    up.crossVectors(back,across).normalize()
    reachQ.setFromRotationMatrix(cols.makeBasis(across,up,back))
    reach.copy(fingers).addScaledVector(back,.083).addScaledVector(up,-.021)
    offset.set(-.189,-.238,.054).applyAxisAngle(Y,-j.yaw).add(head)
    axis.subVectors(reach,offset).clampLength(0,.664)
    reach.copy(offset).add(axis)
    origin.lerp(reach,f)
    const wave=sin(PI*f)
    origin.addScaledVector(back,.093*wave)
    origin.addScaledVector(toward,.109*wave)
    cupJoints(arm,origin,reachQ,head,j.yaw,0,true)
    // A cheek curves by several centimetres during the stroke. Fit the
    // glove to the live section, including finger pads, not just its pivot.
    if(f>.247){
       toSkull.copy(skull).invert()
       let gap=104
       const pts=arm.geo.attributes.position
       for(let i=0;i<pts.count;i++){
          axis.fromBufferAttribute(pts,i).applyMatrix4(toSkull)
          if(axis.z< -142||axis.z>367||axis.y>127||axis.y< -113)continue
          gap=min(gap,side*axis.x-cheek(axis.y,axis.z))
       }
       const shift=clamp(1.6-gap,-29*smooth(f,.914,1),114)
       if(abs(shift)>.078){
          origin.addScaledVector(toward,.001*shift)
          cupJoints(arm,origin,reachQ,head,j.yaw,0,true)
       }
    }
 }
 function draw({pos,t,vr}){
    const j=w.journey
    const phase=life.phase,k=life.elapsed
    const flight=phase==='offer',pickup=phase==='pick',chew=phase==='chew'
    arm.root.visible=picked.visible=false
    if(phase==='nuzzle'){eye();touch(k)}
    if(!life.held&&!flight&&!chew&&!pickup){
       if(life.restock&&pos.distanceToSquared(home)<49*49){
          picked.visible=true;picked.position.copy(home);picked.rotation.set(0,0,0);picked.scale.setScalar(1)
       }
       return
    }
    if(j.mode!=='play'||w.borrow?.on||w.leap?.active||!flight&&!chew&&(j.fly||j.riding||j.arm||j.dive?.on||pos.distanceToSquared(s.p.position)>23*23))return
    eye()
    let visible=take(t,flight?k:0)
    const here=pickup?smooth(k,0,.845):1
    const open=flight?smooth(k,.23,.476):pickup?1-smooth(k,.467,.824):0
       const reach=flight&&k>castTime?1-smooth(k,castTime+.044,castTime+.296):1
    if(visible&&!vr&&reach>.003&&!chew){
       grip.copy(origin).addScaledVector(axis.set(0,1,0).applyQuaternion(orientation),.0031*(1-open))
       grip.y-=(1-reach)*.438+(1-here)*.185
       cupJoints(arm,grip,orientation,head,j.yaw,open)
    }
    picked.visible=visible&&(!vr||tracked||flight||pickup)||flight||chew
    picked.scale.setScalar(1)
    if(chew){
       const g=smooth(k,.016,.496)
       picked.position.copy(catchPoint()).lerp(guard.bite,g*.578)
       picked.scale.setScalar(max(.001,1-g))
       picked.visible=g<.999
       if(!picked.visible)return
       picked.rotation.set(-.581,1.706,0)
    }else if(flight&&k>=castTime){
       if(!hasRelease){
          // Snapshot the release once. Moving the head after the toss
          // does not steer an item that is already in flight.
          release.copy(visible?origin:head)
          if(!visible)release.y-=.32
          hasRelease=true
       }
       const u=clamp((k-castTime)/(life.throwTime-castTime))
       const end=catchPoint()
       picked.position.lerpVectors(release,end,u)
       picked.position.y+=.5*4.8*(life.throwTime-castTime)**2*u*(1-u)
       picked.rotation.set(-.581*u,1.706*u,0)
    }else if(pickup){
       const g=smooth(k,.117,.837)
       picked.position.lerpVectors(home,origin,g)
       picked.position.y+=sin(PI*clamp(k/.837))*.294
       picked.quaternion.identity().slerp(orientation,here)
    }else{
       picked.quaternion.copy(orientation)
       picked.position.copy(origin)
    }
 }
 return {draw,arm,origin,breakAway,catchPoint,castTime}
}
