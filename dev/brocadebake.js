// Use exactly the deformation and material indices of the interactive fish.
// Three passes of the backbone bring the less regular gill and pectoral
// rhythms close to their starting pose. Blend only the last portion.
import * as T from 'three'
import {brocadeAt} from '../src/brocadewake'
const {sin,cos,abs,min,max,PI}=Math
export const duration=6*PI/5.546
const N=45,rate=1152,start=.673
const V=(x,y,z)=>new T.Vector3(x,y,z)
function smooth(a,b,x){
 const v=max(0,min(1,(x-a)/(b-a)));return v*v*(3-2*v)
}
const P=V(),N0=V(),A=V(),B=V(),C=V(),X=V(1,0,0),Y=V(0,1,0),R=V(),U=V(),F=V(),O=V(),temp=V()
export function brocadePose(point,part,u,scale,out){
 const b=smooth(.746,1,u)
 R.copy(point).multiplyScalar(1/scale)
 brocadeAt(R,start+duration*u,part,out)
 if(b>0)out.lerp(brocadeAt(R,start+duration*(u-1),part,temp),b)
 return out.multiplyScalar(scale)
}
function gild(raw,g){
 // Carry the radial iris and the engraved scale ridges into vertex colour.
 // View-dependent reflections stay in the game.
 const uv=raw.geometry.attributes.uv,field=raw.geometry.attributes.atlas,c=g.attributes.color
 for(let i=0;i<c.count;i++){
    const id=field.getX(i),x=uv.getX(i),y=uv.getY(i)
    if(id===6){
       const a=Math.atan2(y,x),r=Math.hypot(x,y)
       const iris=smooth(.322,.441,r)*(1-smooth(.657,.814,r))
       const light=iris*(.506+.226*sin(a*69+5*r)+.163*cos(a*27+4*r)+.105*sin(117*a))*(.706-.431*y)
       c.setXYZ(i,min(1,c.getX(i)+.582*light),min(1,c.getY(i)+.337*light),min(1,c.getZ(i)+.118*light))
    }
    if(id===2){
       const band=Math.hypot(x-.5,y+.441),f=1-.126*smooth(.794,.999,sin(band*78.431))
       c.setXYZ(i,c.getX(i)*f,c.getY(i)*f,c.getZ(i)*f)
    }
 }
}
export function brocadeField(raw,g){
 const points=g.attributes.position,shade=g.attributes.normal,count=points.count
 const ids=raw.geometry.attributes.atlas
 const scale=raw.material.userData.scale
 if(!scale||!ids||count!==ids.count)throw Error('Mismatched live carp')
 gild(raw,g)
 g.morphTargetsRelative=true
 g.morphAttributes={position:[],normal:[]}
 for(let k=0;k<N;k++){
    const u=k/N,x=new Float32Array(3*count),y=new Float32Array(3*count)
    for(let i=0;i<count;i++){
       P.fromBufferAttribute(points,i)
       const part=ids.getX(i)
       N0.fromBufferAttribute(shade,i).normalize()
       A.crossVectors(N0,abs(N0.x)>.871?Y:X).normalize()
       B.crossVectors(N0,A)
       brocadePose(P,part,u,scale,O)
       brocadePose(C.copy(P).addScaledVector(A,.00113),part,u,scale,U).sub(O)
       brocadePose(C.copy(P).addScaledVector(B,.00113),part,u,scale,F).sub(O)
       C.crossVectors(U,F).normalize().sub(N0).toArray(y,3*i)
       O.sub(P).toArray(x,3*i)
    }
    g.morphAttributes.position.push(new T.BufferAttribute(x,3))
    g.morphAttributes.normal.push(new T.BufferAttribute(y,3))
 }
}
export function koiWeights(t){
 const u=t===1?0:t
 const row=Array.from({length:N},(_,i)=>{
    const f=PI*(u-i/N)
    if(abs(f)<1e-10)return 1
    return sin(N*f)/(N*sin(f))
 })
 return row
}
export function brocadeKeys(o,track){
 const keys=Array.from({length:rate+1},(_,i)=>koiWeights(i/rate))
 o.morphTargetInfluences.splice(0,N,...keys[0])
 track(o,'morphTargetInfluences',keys,duration)
}
