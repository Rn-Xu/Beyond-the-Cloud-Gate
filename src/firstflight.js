// Animation is measured from the base of the actual lacquer box. Until
// the bird reaches the rim we need a rigid local trajectory, not a cast
// from the person's eye, which would stop at the front wall of the box.
import {PI,sin,cos,min,max,smooth,lerp,vec} from './base'
export const raised=2.652,depart=4.41
export function foldPose(age,clock=age,out={}){
 const waking=smooth(age,.783,1.622),opening=smooth(age,1.418,2.393)
 const leap=smooth(age,1.213,2.627),wait=smooth(age,1.649,2.57)
 const bob=sin(6.18*age)*wait
 out.x=-.024+.082*sin(leap*3.369)+.032*wait*cos(3.461*age)
 out.y=.371+.029*waking+.839*leap+.044*bob
 out.z=.011-.139*leap+.026*wait*sin(3.129*age)
 out.size=.204+.093*smooth(age,1.762,2.621)
 out.yaw=PI+.167-.485*smooth(age,1.133,1.953)+.542*smooth(age,2.071,2.791)
 out.pitch=.015+.063*sin(PI*waking)-.133*sin(PI*leap)+.041*bob
 out.roll=-.029*leap+.063*sin(3.617*age)*opening
 const rate=age*8.108+.337*sin(age*3.661)
 out.wing=lerp(.864+.026*waking*sin(age*9.448),.222+.583*sin(rate)+.059*sin(2*rate),opening)
 out.ribbon=.043+.363*sin(PI*leap)+.124*wait*(1+sin(rate*.491))
 return out
}
export function cradle(root,center,q){
 root.position.set(center.x+q.x,center.y+q.y,center.z+q.z)
 root.rotation.set(q.pitch,q.yaw,q.roll,'YXZ')
 root.scale.setScalar(q.size)
}
export function creasing(wings,sachet,q,main=0,wing=0,drop=0){
 for(let part of wings)part.pivot.rotation.z=part.d*lerp(q.wing,wing,main)
 sachet.rotation.x=lerp(q.ribbon,drop,main)
}
