// A drop approaches a moving hand on an arc. The same anatomical centre
// can be on the far side of a knuckle, a folded finger or a wrist. Find
// the near side of the displayed glove at its current articulation.
// All three arguments are in the tracker's own local-floor coordinates.
import {vec,max,smooth} from './base'
const axis=vec()
export function palmContact(out,source,hand){
 const J=hand.joints,A=hand.geo.attributes.position.array
 out.lerpVectors(J[11],J[16],.5).lerp(J[0],.383)
 axis.subVectors(source,out)
 const distance=axis.length()
 if(distance<.132)return false
 axis.multiplyScalar(1/distance)
 const {x,y,z}=axis
 let extent=.012
 // 23 mm full core plus a soft 24 mm skirt. The maximum is continuous
 // even when two separate fingers trade places in front of the palm.
 for(let i=0;i<A.length;i+=3){
    const dx=A[i]-out.x,dy=A[i+1]-out.y,dz=A[i+2]-out.z
    const d=x*dx+y*dy+z*dz
    if(d<=extent)continue
    const s=dx*dx+dy*dy+dz*dz-d*d
    if(s>.047**2)continue
    extent=max(extent,d*(1-smooth(s,.023**2,.047**2)))
 }
 if(extent+.022>=distance)return false
 out.addScaledVector(axis,extent+.009)
 return true
}
