// Portable version of the four live GPU currents. The eyelid keys remain
// independent of breathing. The last quarter-cycle only closes the seam.
import * as T from 'three'
import {currentAt} from '../src/kuncurrent'
import {kunBlink} from '../src/kungaze'
import {weightLids} from '../src/lids'
import {skinFields} from './skinbake'
const turn=2*Math.PI/1.483,ease=x=>x*x*(3-2*x)
const start=1,loopAt=.75
const count=20,rate=640
// Approximate each open segment on the entire [-1/4,1] interval at
// Chebyshev extrema, *then* close the loop. Interpolating an already
// crossfaded curve was creating a kink near the fluke at 3.3 seconds.
const sites=Array.from({length:count},(_,i)=>.375-.625*Math.cos(i*Math.PI/(count-1)))
function cardinal(u){
 const k=sites.findIndex(x=>Math.abs(x-u)<1e-10)
 if(k!==-1)return sites.map((x,i)=>Number(i===k))
 let sum=0
 const row=sites.map((x,i)=>{
    const w=(i%2?-1:1)*(i===0||i===count-1?.5:1)/(u-x)
    sum+=w;return w
 })
 return row.map(v=>v/sum)
}
function phase(u){
 const b=u<=loopAt?0:ease((u-loopAt)/(1-loopAt))
 return [start+turn*u,start+turn*(u-1),b]
}
function breathe(t){return Math.sin(.879*t+.187*Math.sin(.531*t))}
function intensity(u){
 const [a,b,s]=phase(u)
 return breathe(a)*(1-s)+breathe(b)*s
}
const at=new T.Vector3(),to=new T.Vector3(),aux=new T.Vector3()
function field(p,step,mode,out){
 const [a,b,f]=step
 currentAt(p,a,mode,out)
 if(f>0)out.lerp(currentAt(p,b,mode,aux),f)
 return out
}
const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0)
const A=new T.Vector3(),B=new T.Vector3(),K=new T.Vector3(),F=new T.Vector3(),G=new T.Vector3(),L=new T.Vector3()
export function motionField(raw,shape){
 const {position:P,normal:N}=shape.attributes,n=P.count
 const mode=raw.material.userData.stream
 if(mode===undefined){skinFields(raw,shape);return}
 const lids=raw.morphTargetInfluences?.length||0
 if(lids){
    skinFields(raw,shape)
    if(!shape.morphTargetsRelative){
       for(let k of ['position','normal']){
          const src=shape.attributes[k].array
          for(let a of shape.morphAttributes[k])for(let i=0;i<a.array.length;i++)a.array[i]-=src[i]
       }
    }
 }
 shape.morphTargetsRelative=true
 shape.computeBoundingBox()
 const {min,max}=shape.boundingBox
 const breath=!mode&&min.z>=-1.34
 const rest=breath&&(max.z<1.376||min.z>4.349)
 if(rest&&!lids)return
 const steps=rest?0:breath?1:count
 if(!lids)shape.morphAttributes={position:[],normal:[]}
 const mag=breath?1/intensity(.125):1
 for(let j=0;j<steps;j++){
    const dx=new Float32Array(n*3),dn=new Float32Array(n*3)
    const step=breath?phase(.125):[start+turn*sites[j],0,0]
    let active=false
    for(let i=0;i<n;i++){
       at.fromBufferAttribute(P,i)
       if(mode===0&&at.z>=-1.34&&at.z<1.376)continue
       K.fromBufferAttribute(N,i).normalize()
       A.crossVectors(K,Math.abs(K.x)>.81?Y:X).normalize()
       B.crossVectors(K,A)
       field(at,step,mode,to)
       field(L.copy(at).addScaledVector(A,.007),step,mode,F).sub(to)
       field(L.copy(at).addScaledVector(B,.007),step,mode,G).sub(to)
       const delta=to.sub(at).multiplyScalar(mag)
       if(delta.lengthSq()>1e-15)active=true
       delta.toArray(dx,i*3)
       L.crossVectors(F,G).normalize().sub(K).multiplyScalar(mag).toArray(dn,i*3)
    }
    if(j===0&&!active&&!lids){shape.morphAttributes={};return}
    for(let [key,v] of [['position',dx],['normal',dn]]){
       const a=new T.BufferAttribute(v,3)
       a.name='tide_'+mode+'_'+j
       shape.morphAttributes[key].push(a)
    }
 }
 // A closing lid has a new rest position. Apply the breathing
 // deformation there too, otherwise the old margins peek through.
 if(lids&&breath&&steps===1){
    const a=shape.morphAttributes,step=phase(.125),base=a.position[lids].array
    for(let k=0;k<lids;k++){
       const delta=new Float32Array(n*3),normal=new Float32Array(n*3)
       const target=a.position[k]
       for(let i=0;i<n;i++){
          at.fromBufferAttribute(P,i).add(L.fromBufferAttribute(target,i))
          field(at,step,mode,to).sub(at).multiplyScalar(mag)
          for(let j=0;j<3;j++)delta[i*3+j]=to.getComponent(j)-base[i*3+j]
       }
       a.position.push(new T.BufferAttribute(delta,3))
       a.normal.push(new T.BufferAttribute(normal,3))
    }
 }
 shape.userData.movement={lids,breath,steps}
}
export function currentKeys(o,track,duration){
 const {lids,breath,steps}=o.geometry.userData.movement
 const frames=Array.from({length:rate+1},(_,i)=>{
    const u=i/rate
    const v=Array(lids).fill(0)
    if(lids)weightLids(v,kunBlink(start+turn*u))
    if(!steps)return v
    if(breath){
       const b=intensity(u)
       return v.concat(b,v.map(q=>q*b))
    }
    const a=cardinal(u)
    if(u>loopAt){
       const b=cardinal(u-1),f=phase(u)[2]
       for(let k=0;k<steps;k++)a[k]+=(b[k]-a[k])*f
    }
    return v.concat(a)
 })
 o.morphTargetInfluences.splice(0,frames[0].length,...frames[0])
 track(o,'morphTargetInfluences',frames,duration)
}
export const flowDuration=turn
