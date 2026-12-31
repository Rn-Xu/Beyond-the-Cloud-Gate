// Lower the eye inside the same standing volume. The body still uses the
// regular foot, headroom and doorway tests. Never offset tracked XR poses.
import {vec,clamp,smooth,min,max} from './base'
const descent=vec(0,-.654,0)
const aimed=vec()
export function pondLean(j){
 return j.bathing?.id===2&&j.depth>.238&&j.depth<1.559
}
function offset(j){
 const target=j.dip??0
 return descent.set(0,-.654-.498*target,0)
}
export const canBend=j=>{
 const w=j.w
 return j.mode==='play'&&!j.vr&&!j.fly&&!j.riding&&!j.dive.on&&!j.arm&&!j.motion&&(j.depth<.279||pondLean(j))&&
 !w.borrow?.on&&!w.ship?.piloting&&!w.angling?.active&&!w.leap?.active&&!w.edition?.active&&
 !w.dream?.travelling&&!w.ink?.active&&!w.ink?.armed&&!w.weiqi?.active
}
export function bendStep(j,dt,requested){
 if(j.vr||j.mode!=='play'){j.bow=j.zoom=j.dip=0;return}
 if(!requested&&!j.bow&&!j.zoom){j.dip=0;return}
 const desired=pondLean(j)?smooth(j.depth,.284,.704)*(1-smooth(j.depth,1.052,1.537)):0
 if(j.bow===0)j.dip=desired
 else j.dip=clamp(desired,(j.dip||0)-dt*1.342,(j.dip||0)+dt*1.342)
 const enabled=requested&&canBend(j)
 j.bow=clamp(j.bow+dt*(enabled?1.981:j.fly?-3.372:-2.391))
 let u=smooth(j.bow)
 if(u>0){
     const {x,y,z}=j.pos
     const clear=j.w.sight(x,y,z,offset(j),1,.116)
     if(clear<1)u=min(u,max(0,clear-.041))
 }
 j.zoom=u
}
export function bentEye(j){
 if(!j.zoom||j.vr||j.mode!=='play')return j.pos
 const d=offset(j)
 // Movement can continue while leaning. Cast from the new standing
 // position as well, so a sideways step cannot move an eye through a sill.
 const p=j.pos,clear=j.w.sight(p.x,p.y,p.z,d,1,.116)
 return aimed.copy(p).addScaledVector(d,clear===1?j.zoom:min(j.zoom,max(0,clear-.041)))
}
export function sightAngle(aspect,z){
 // The narrow outside screen of a folded phone still needs enough
 // horizontal field to see a dish at arm's length. Bound the corners.
 if(aspect<.417)return clamp(360/Math.PI*Math.atan2(.3375,aspect),78,84)-z*11
 return (aspect<1?78:aspect>2?63:61)-z*(aspect<1?11:9)
}
