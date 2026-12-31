// The origin is the centre of the offering plate at deck level.
// Never move an XR camera to follow a lamp. Five paths start on the
// five floor settings and end on the actual jewels over Fuchun's brow.
import {tau,PI,sin,cos,smooth,abs,lerp} from './base'
// A half-second held shape with a continuous change of depth. Position
// and angle are shared by the lanterns, the stroke and its rolling tip.
export function constellationPose(t,frame){
   const f=t-2.589
   frame.size=1.048+.547*f
   frame.height=3.184+.651*f
   frame.z=-3.394-4.614*f
   frame.rotation=.177*(t-2.86)
   return frame
}
export const bank=-.203
const lean=sin(bank),face=cos(bank),temp={}
export const lampRadius=t=>(.345+.655*smooth(t,.317,.669))*smooth(t,0,.085)*(1-smooth(t,.883,.993))
export function lampTip(seed){
   return [sin(seed),cos(seed)]
}
// Until all five lights have entered the same plane, keep lateral
// displacement under .34. Once the transforms coincide, tracePlan's
// signed pairwise clearance holds for the entire interpolation.
export function spreadAt(t,reach=1){
   return reach+(1-reach)*smooth(t,2.506,2.597)*(1-smooth(t,2.923,3.015))
}
export function flightPoint(a,u,p){
 const {goal}=a
 const q=smooth(u,.009,.21),rise=smooth(u,.143,.382),g=smooth(u,.352,1)
 const angle=a.seed+tau*(q*.083-rise*.096+g*.812)
 const dive=1-smooth(g,.596,.948),loft=sin(g*PI)
 const gather=smooth(u,.278,.379),arc=smooth(u,.337,.523)
 // Rise outside the lip, then cross the well over the ears of the cakes.
 // The first orbit tips onto its side as it moves past the far rim.
 const orbit=(2.184-1.141*q-.687*gather+(.985+abs(a.x)*.23)*loft)*dive
 const over=g+.079*loft*smooth(g,.291,.745)
 p.x=sin(angle)*orbit+goal.x*smooth(g,.416,1)
 p.z=-cos(angle)*orbit*(1-.71*arc)+goal.z*over-.251*arc*(1-g)
 // Keep the upward turn beyond the plate so its apex is under the
 // moon. Turn down vertically over the last span to clear the horns.
 const clear=smooth(g,.289,.792)*(1-smooth(g,.893,1))
 const crest=1.478*loft+2.082*clear
 p.y=lerp(.579,1.988,rise)+(goal.y-1.988)*g+crest+
     arc*(.827*(1-smooth(g,.237,.628))+.645*cos(angle)*orbit)
 if(u>.367){
    const id=Math.round(a.seed*2.5/tau),t=.41+.12*id+u*3.69
    const pull=smooth(t,1.776+.12*id,2.468+.009*id)
    const yieldToHead=smooth(t,3.016+.035*id,3.846+.121*id)
    const mix=pull*(1-yieldToHead)
    if(mix>0){
       const q=constellationPose(t,temp)
       const edge=a.tip||lampTip(a.seed),reach=spreadAt(t,a.splay)
       const x=lerp(sin(a.seed),edge[0],reach),y=lerp(cos(a.seed),edge[1],reach)
       const s=sin(q.rotation),c=cos(q.rotation)
       const X=q.size*(x*c-y*s),Y=q.size*(y*c+x*s)
       p.x=lerp(p.x,X,mix)
       p.y=lerp(p.y,q.height+face*Y,mix)
       p.z=lerp(p.z,q.z+lean*Y,mix)
    }
 }
 return p
}
