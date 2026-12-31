import {T,PI,tau,sin,cos,smooth,clamp,max,min,lerp,vec,group,Batch} from './base'
import {clothKit} from './anvilcraft'
import {forgePortrait} from './ironface'
import {forgeLegs} from './smithshoes'
import {smithArm} from './smithgrip'
import {hammerRest,hammerLength,plierLength,plierDepth,steelLevel} from './irontools'
import {smithRobe} from './smithrobe'

// The sole is the origin. All rig coordinates are millimetres. The chest
// bends independently around the fixed belt line as the hammer rises.
export function bladesmith(kit=clothKit()){
 const root=group(),body=group(root,0,936,0),face=forgePortrait(kit)
 root.name='剑庐 · 晏铁'
 body.name='执炉'
 body.add(face.root)
 forgeLegs(root,kit)
 smithRobe(body,kit)
 const left=smithArm(root,-1,kit),right=smithArm(root,1,kit)
 function pose(t,lookX=0,lookY=0,talk=0,work=.86,reach=-1,where=0){
    if(reach<0)reach=(.5-.5*cos(t*4.31))*work
    const angle=.126,restX=-48+where,restZ=711
    const h=reach,f=sin(h*PI)
    const theta=-.3214
    // The hammer and both jaws are positioned from the two contacts
    // on the steel. The elbows then solve for the grip socket.
    const x=restX-hammerLength*sin(angle)-183*h-75*f
    const y=hammerRest+596*h+71*f
    const z=restZ-hammerLength*cos(angle)+51*h+177*f
    const q=.5-.5*cos(t*2.13)
    const bend=.056+.153*work-.137*reach
    body.rotation.set(bend+.0067*sin(t*1.776),.031*cos(t*1.23),.0083*sin(t*1.416))
    face.root.position.set(0,773+q*3.981,93+27*work)
    face.root.rotation.set(.05+.243*work-.176*lookY+.011*cos(2.37*t)+talk*.044*sin(7*t),
       -.044*work+.534*lookX+.056*sin(1.16*t),.028*sin(t*.931),'YXZ')
    left.pose(body,x,y,z,-1.227*h-.179*f,angle-.131*h,-.14*h)
    right.pose(body,140-plierLength*sin(theta),steelLevel+plierDepth,711-plierLength*cos(theta),0,theta,0)
    face.pose(t,lookX,lookY-.669*work,talk,-1,work*(1-reach)*.29)
 }
 pose(0)
 return {root,body,face,pose,left,right}
}
