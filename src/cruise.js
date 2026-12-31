// In desktop flight the controls set a direction of travel. Split that
// pitch between the board and its support. In XR only the physical viewer
// looks around, independent from the board underneath their feet.
import {lerp,sin,smooth} from './base'
export function stance(j,flight,arm){
 if(j.mode==='title'||j.motion)return 0
 const phase=j.dock
 if(phase>=0)return 1-smooth(phase,0,.238)+smooth(phase,1.428,2)
 return smooth(flight,.48,.994)*smooth(arm,.25,.958)
}
export function cruise(o,j,pitch,t,turn,vr,weight){
 if(!weight)return
 const speed=smooth(j.speed,1.593,13.818)
 // Keep enough blade visible to read the turn without pointing the
 // sword at the middle of the view. Lift and arrival approach this
 // same pose for both free flight and a handover from the lesson.
 const wide=vr?0:smooth(j.w.eye.fov,63,78)
 const crest=(.054+.069*wide)*smooth(pitch,.677,1.47)
 const dive=(.094+.035*wide)*smooth(-pitch,.31,1.45)
 const inclination=.034+(vr?0:pitch*.547-.026*wide-crest-dive)
 const size=vr?.653:.614+.082*speed-.055*wide
 const drop=vr?1.433:1.352+.041*wide
 const fore=vr?.446:.351+.041*wide
 const drift=turn*.062
 const lift=sin(t*1.79)*(vr?.006:.012)
 const base=o.position
 base.set(lerp(base.x,drift,weight),lerp(base.y,-drop+lift,weight),lerp(base.z,fore,weight))
 o.scale.setScalar(lerp(o.scale.x,size,weight))
 o.rotation.x=lerp(o.rotation.x,inclination+sin(t*1.71)*.003,weight)
}
