import {T,vec,PI,sin,cos,lerp,smooth} from './base'

// Stay above the right shoulder on the way round to the mane. The swim
// curves back around the left side. Keep a little of the head motion in
// the camera frame but preserve a stable world horizon.
export const circuitDuration=42
export const viewpoints=[-.012,1.343,2.458]
const forward=-.716,rear=2.458
const arc=angle=>Math.acos(1-2*(angle-forward)/(rear-forward))/(2*PI)
export function cuePhase(k,phase){
 const f=arc(viewpoints[k])
 return phase>.5?1-f:f
}
export function dragonView(head,phase,aspect,fov){
 const k=.5-.5*cos(2*PI*phase),angle=lerp(forward,rear,k)
 const back=smooth(k,.66,.99),profile=smooth(k,.317,.658),face=1-smooth(k,.248,.52)
 const pitch=.099+.325*back+.032*cos(angle*2.61)
 const unit=vec(sin(angle)*cos(pitch),sin(pitch),-cos(angle)*cos(pitch))
 const follow=new T.Quaternion().slerp(head.quaternion,.67)
 unit.applyQuaternion(follow)
 const focus=head.localToWorld(vec(.41*back,.883+.118*profile,-1.306*face+.731*profile))
 const frame=15.52+1.018*profile+1.32*back
 // Protect the long outer tines on a narrow phone as the head rolls.
 const width=18.58+3.84*profile-.824*back
 const dist=Math.max(frame,width/aspect)/(2*Math.tan(fov*PI/360))
 return {focus,unit,dist,min:5.54}
}

// When switching from an arbitrary free orbit, interpolating two opposing
// unit vectors can flip the camera. Sweep the shorter azimuth and gently
// lift the lens above the horns as the angle increases.
export function viewArc(a,b,t){
 const phi0=Math.atan2(a.x,a.z),phi1=Math.atan2(b.x,b.z)
 const gap=Math.atan2(sin(phi1-phi0),cos(phi1-phi0))
 const pa=Math.atan2(a.y,Math.hypot(a.x,a.z)),pb=Math.atan2(b.y,Math.hypot(b.x,b.z))
 const lift=.353*smooth(Math.abs(gap),1.05,2.98)*sin(PI*t)
 const pitch=Math.min(1.551,lerp(pa,pb,t)+lift)
 const az=phi0+t*gap
 return vec(sin(az)*cos(pitch),sin(pitch),cos(az)*cos(pitch))
}
