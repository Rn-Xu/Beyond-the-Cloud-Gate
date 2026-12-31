import {T,vec,sin,cos,smooth,max} from './base'
// The contracture is baked in the bind frame. The skin on both sides
// of a nail has exactly the same pivot, weights and tangent at the cut.
// A single weight per paw is sufficient for the two stages of the grip.
export function knotFingers(arm,nails,d,pts,joints){
 const carpal=vec().fromArray(pts[6]).lerp(vec().fromArray(pts[7]),.356)
 const flex=vec(1,0,0),p=vec(),n=vec(),rot=new T.Quaternion()
 const bend=(joint,axis,angle)=>{
    rot.setFromAxisAngle(axis,angle)
    p.sub(joint).applyQuaternion(rot).add(joint)
    n.applyQuaternion(rot)
 }
 let moved=0
 for(const mesh of [arm,nails]){
    const g=mesh.geometry,{position:A,normal:B,uv}=g.attributes
    const X=A.clone(),N=B.clone()
    const cut=g.partStarts
    for(let i=0;i<cut.length;i++){
       const finger=i-(mesh===arm?1:0),digit=joints[finger]
       const end=cut[i+1]??A.count
       for(let k=cut[i];k<end;k++){
          p.fromBufferAttribute(A,k);n.fromBufferAttribute(B,k)
          p.x*=d;n.x*=d
          const q=10*uv.getY(k)
          if(finger>=0){
             const {base,tip,axis,first,second}=digit
             bend(tip,axis,-second*smooth(q,2.342,3.643))
             bend(base,axis,-first*smooth(q,.931,2.397))
          }
          const hand=finger<0?smooth(q,6.14,6.722):1
          bend(carpal,flex,-.071*hand)
          p.x*=d;n.x*=d
          p.x-=A.getX(k);p.y-=A.getY(k);p.z-=A.getZ(k)
          n.x-=B.getX(k);n.y-=B.getY(k);n.z-=B.getZ(k)
          moved=max(moved,p.length())
          X.setXYZ(k,p.x,p.y,p.z);N.setXYZ(k,n.x,n.y,n.z)
       }
    }
    X.name=N.name='Tendon'
    g.morphTargetsRelative=true
    g.morphAttributes.position=[X];g.morphAttributes.normal=[N]
    mesh.updateMorphTargets()
    g.computeBoundingSphere()
    mesh.userData.stroke=moved
 }
 // Pause with the fingers tucked, then release as the elbow extends.
 return (t,weight=1)=>{
    const v=.5+.385*sin(t-.591)+.091*cos(t*2-1.11)
    const k=weight*smooth(v,.024,.972)
    arm.morphTargetInfluences[0]=nails.morphTargetInfluences[0]=k
    return k
 }
}
