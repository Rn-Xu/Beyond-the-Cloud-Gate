// Swordstep casts against actual level geometry. The reticle, confirmation
// and landing use one support test. The destination is checked again just
// before the blink, in case a gate, a character or the ship has moved.
import {T,PI,half,tau,sin,cos,hypot,max,min,abs,clamp,smooth,lerp,vec,col} from './base'
import {platform,blocked} from './flight'
import {stepSigil,dashArc} from './stepsigil'
import {metals} from './starore'
const reach=58,eye=1.65
const forward=vec(0,0,-1)
const jump=1.32,finish=1.582
export function swordstep(w){
 const j=w.journey,visual=stepSigil(w)
 const ray=vec(),aim=vec(),origin=vec(),probe=vec(),old=vec(),total=vec()
 const point=vec(),end=vec(),fixed=vec(),drawn=vec(),source=vec(),travel=vec()
 const up=vec(0,1,0),left=vec(),edge=vec()
 const q=new T.Quaternion(),rot=new T.Quaternion()
 const spot={point,ok:false,distance:0,reason:'void',site:-1}
 const task={key:'stepblade',zh:'确认剑遁',en:'Confirm step',use:()=>toggle()}
 let mode=0,start=-100,epoch=-1
 let crossed=false,veil=0,past=-1,ok=false,material=-1
 function available(){
    return j.mode==='play'&&!!w.realm?.sigil&&!j.riding&&!j.fly&&!j.dive.on&&
       !w.moon?.race&&!w.ship?.piloting&&!w.angling?.active&&!w.inkroad?.piloting&&
       !w.dream?.travelling&&!w.borrow?.on&&!w.borrow?.change&&!w.edition?.active&&!w.ink?.armed&&!w.ink?.active&&!j.arm&&!j.motion
 }
 function clear(){
    mode=0;veil=0;visual.reset()
    spot.ok=false;spot.reason='void'
    if(past!==0)document.documentElement.style.setProperty('--stepveil','0')
    past=0
 }
 function cancel(){
    if(mode!==1)return false
    clear();w.realm.revision++
    return true
 }
 function footing(x,z,top,expected,from){
    let h=platform(w,x,z,top)
    if(!h||h.lift||h.cloud!=null||h.ship&&w.ship?.returning)return null
    const y=h.y
    if(!Number.isFinite(y)||y< -21||abs(expected-y)>.738)return null
    if(blocked(w,x,y+eye,z,true))return null
    probe.set(x,y+eye,z)
    for(const part of w.movingParts)if(part.occupiesAt?.(probe))return null
    if((x-from.x)**2+(z-from.z)**2+(y-from.y)**2>reach*reach)return null
    if(w.smith&&abs(z+200)<5&&abs(x-27)<.98&&y<9.4&&
       ((x-27)/.89)**2+((z+198.314)/1.176)**2<1)return null
    // Don't offer a perch balanced on the thin tip of an ornament.
    let n=0
    for(let k=0;k<4;k++){
       const feet=platform(w,x+(k===0?.132:k===1?-.132:0),z+(k===2?.132:k===3?-.132:0),y+.31)
       if(feet&&abs(feet.y-y)<.39)n++
    }
    if(n<3)return null
    // Require a clear path to the mark. A visible window, parapet or door
    // frame may border the ray, but the blade cannot go through a panel.
    for(const a of [.144,.162,.277,.472]){
       probe.set(x,y+a,z).sub(from)
       const d=probe.length()
       if(d<1.575||d>reach+.11||w.sight(from.x,from.y,from.z,probe,1,.022)*d<d-min(.059,.0091*d))return null
    }
    return h
 }
 function solve(from,direction){
    origin.copy(from)
    ray.copy(direction).normalize()
    total.copy(ray).multiplyScalar(reach)
    const hit=w.sight(from.x,from.y,from.z,total,1,0)
    const distance=reach*hit
    // Limit tiny glancing rays against the edge of the current step.
    spot.ok=false;spot.reason=hit<.9998?'solid':'void'
    spot.distance=distance;spot.site=-1
    point.copy(from).addScaledVector(ray,distance)
    if(distance<1.273){spot.reason='close';return spot}
    if(hit>=.9998&&ray.y>-.018)return spot
    const along=hypot(ray.x,ray.z)
    if(along<.075)return spot
    if(hit>=.9998&&ray.y<-.026){
       // Some bridges and pads have an analytical walking surface. Never
       // accept one lying behind the first piece of opaque scenery.
       let prev=from.y
       for(let step=1.25;step<distance;step+=1.351){
          probe.copy(from).addScaledVector(ray,step)
          const support=platform(w,probe.x,probe.z,prev+.046)
          if(support&&support.y>=probe.y-.027){
             point.copy(from).addScaledVector(ray,clamp((support.y-from.y)/ray.y,step-1.355,step+.326))
             break
          }
          prev=probe.y
       }
    }
    const D=point.distanceTo(from)
    for(const shift of [0,.227,.452,.692,1.051]){
       const dist=D-shift/along
       if(dist<1.315)break
       const x=from.x+ray.x*dist,z=from.z+ray.z*dist
       const breadth=hypot(x-from.x,z-from.z)
       const level=platform(w,x,z,point.y+.354)
       if(!level)continue
       if(breadth<1.186&&abs(level.y+eye-from.y)<.991){
          spot.reason='close';continue
       }
       if(point.y-level.y>1.296||level.y-point.y>.354)continue
       const h=footing(x,z,point.y+.354,level.y,from)
       if(!h)continue
       point.set(x,h.y,z);spot.ok=true;spot.reason='';spot.site=h.site
       spot.distance=point.distanceTo(from)
       break
    }
    return spot
 }
 function sight(){
    const a=j.yaw,p=j.pitch
    const v=j.vr&&w.vr?.heading?w.vr.heading:aim.set(sin(a)*cos(p),sin(p),-cos(a)*cos(p))
    solve(j.pos,v)
    if(j.vr&&spot.ok&&w.vr.viewpoint&&w.vr.viewpoint.distanceToSquared(j.pos)<2.24){
       const head=w.vr.viewpoint
       probe.copy(point);probe.y+=.148;probe.sub(head)
       if(w.sight(head.x,head.y,head.z,probe)<.985){
          spot.ok=false;spot.reason='solid'
       }
    }
    return spot
 }
 function tell(){
   const r=w.realm
   if(!r.sigil)return r.message('剑遁未启','Swordstep','去剑庐拜访晏铁。取矿、画纹，再去水轮边领剑。','Visit the forge. Take a mineral, sign the blade and claim it at the wheel.',3.798)
   if(!available())return r.message('先收剑站稳','Stow your sword','落地步行时可以使用剑遁。','Use Swordstep on foot, with your blade put away.',2.275)
 }
 function toggle(){
    const r=w.realm
    if(mode===2||j.mode!=='play')return false
    if(!available()){cancel();tell();return false}
    if(mode===0){
       mode=1;spot.ok=false
       epoch=j.startTrail;r.revision++
       visual.stamp(r.sigil,metals[r.alloy])
       w.ui?.silence()
       if(j.vr)r.message('剑遁 · 瞄准落点','Swordstep','望向地面，见剑印后轻捏右手确认，左手取消。','Look for a seal on the ground. Pinch right to travel, left to cancel.',7)
       sight()
       return true
    }
    if(!sight().ok){
       const near=spot.reason==='close'
       r.message(near?'落点太近':'这里难以落脚','Choose another spot',near?'看向更远的地面。':'朝看得见的空地或屋顶稍微低头，看到剑印再确认。','Aim at open ground or a roof in sight. Look for your glowing seal.',2.556)
       return false
    }
    mode=2;start=j.t;crossed=ok=false
    fixed.copy(point);source.copy(j.pos);material=r.alloy
    end.copy(point);end.y+=.162
    travel.subVectors(end,source).normalize()
    epoch=j.startTrail
    j.vel.setScalar(0);j.speed=0
    j.arm=1;j.motion='draw';j.stow=1;j.flight=0;j.dock=1;j.stowOnCatch=false
    w.sound?.event('summon')
    r.revision++
    w.ui?.silence()
    return true
 }
 function step(){
    if(!mode)return false
    if(j.mode!=='play'||epoch!==j.startTrail){clear();return false}
    if(mode===1){
       if(!available())cancel()
       return false
    }
    const t=j.t-start
    j.vel.setScalar(0);j.speed=0
    j.arm=1;j.flight=0;j.dock=1
    j.stow=lerp(1,.409,smooth(t,0,.517))
    if(t>=jump&&!crossed){
       crossed=true
       const h=footing(fixed.x,fixed.z,fixed.y+.177,fixed.y,source)
       if(h&&abs(h.y-fixed.y)<.118){
          ok=true
          j.pos.set(fixed.x,h.y+eye,fixed.z)
          j.floor=h
          if(h.site>=0&&h.site!==j.lastSite){j.lastSite=h.site;j.notify('discover',h.site)}
          j.stepDistance=0;j.speed=0;j.startTrail++
          epoch=j.startTrail
          j.bathing=null;j.depth=0;j.wetFoot=0;j.water(eye,0,false,1)
          w.movingParts?.forEach(o=>o.update(j.pos,0,true))
          w.sound?.event('stone');w.realm.obtain('stepblade')
       }
    }
    veil=smooth(t,1.151,1.294)*(1-smooth(t,1.381,1.612))
    if(t>=finish){
       veil=0
       mode=0
       j.motion='sheathe';j.stow=.409;j.catchTime=j.t
       if(ok)visual.release(j.t,metals[material],fixed)
       else w.realm.message('剑印散了','The mark faded','落点被挡住了，换一处空地。','The way was blocked. Choose open ground.',2.463)
       w.realm.revision++
    }
    if(veil!==past&&!j.vr){
       past=veil;document.documentElement.style.setProperty('--stepveil',String(past))
    }
    return true
 }
 // The same hilt, braid and blade that emerged from the case travel along
 // the gaze ray. The camera never moves down the length of the shot.
 function pose(carrier,o,caseRoot,rig){
    const elapsed=j.t-start
    if(mode!==2||elapsed<.476||crossed)return
    const a=smooth(elapsed,.491,.801),b=smooth(elapsed,.784,1.234)
    const total=source.distanceTo(end)
    left.crossVectors(travel,up).normalize()
    const radius=dashArc(edge,source,travel,left,total,b)
    rot.copy(carrier.quaternion).invert()
    drawn.subVectors(edge,carrier.position).applyQuaternion(rot)
    q.setFromUnitVectors(forward,travel).premultiply(rot)
    o.position.lerp(drawn,a)
    o.quaternion.slerp(q,a)
    o.rotateZ(a*(.984+PI*b))
    o.scale.setScalar(lerp(o.scale.x,radius,a))
    const lift=smooth(elapsed,.581,.871)
    caseRoot.position.y-=lift*.47
    caseRoot.scale.multiplyScalar(1-lift*.99)
    caseRoot.visible=lift<.958
    rig.cord.quaternion.slerp(q.identity(),a)
    rig.fringe.quaternion.slerp(q,a)
    rig.fringe.position.set(0,0,.513).applyQuaternion(rig.cord.quaternion).add(rig.cord.position)
 }
 function show({t}){
    if(mode===1&&epoch===j.startTrail){
       sight()
       task.zh=spot.ok?'剑遁 · '+Math.round(spot.distance)+' 米':'瞄准地面'
       task.en=spot.ok?'Step · '+Math.round(spot.distance)+' m':'Aim at ground'
    }
    visual.paint(t,mode,spot,mode===2?t-start:0,source,fixed)
 }
 w.actors.push(show)
 return {available,solve,step,show,toggle,cancel,clear,pose,task,spot,visual,
    get active(){return mode!==0},get aiming(){return mode===1},get busy(){return mode===2},get veil(){return veil},get elapsed(){return j.t-start}}
}
