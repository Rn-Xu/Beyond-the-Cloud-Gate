// Reference positions in exhibit metres, computed separately from GLB
// decoding. Sampling currentAt includes deformation normally done on GPU.
import * as T from 'three'
import {currentAt} from '../src/kuncurrent'
export function witness(key,rig,src,map,duration){
 const out=[]
 const frames=key==='Kun'?Array.from({length:65},(_,i)=>i/64):
     Array.from({length:15},(_,i)=>Math.floor(i*duration*24*.862/14)/(duration*24))
 function capture(u){
    if(!frames.includes(u))return
    const t=u*duration
    if(key==='Kun')src.userData.pose(1+t)
    src.updateWorldMatrix(true,true)
    const relative=new T.Matrix4().copy(src.matrixWorld).invert()
    if(rig?.scale)relative.premultiply(new T.Matrix4().makeScale(rig.scale,rig.scale,rig.scale))
    const parts=[]
    for(const [raw,m] of map){
       if(!raw.isMesh||!m.isMesh)continue
       const count=raw.geometry.attributes.position.count
       let visible=true
       for(let n=raw;n&&n!==src;n=n.parent)if(n.visible===false)visible=false
       if(!visible&&!rig?.showAll)continue
       raw.updateMatrixWorld(true)
       const selected=[],p=new T.Vector3()
       const step=Math.max(1,Math.floor(count/(raw.isSkinnedMesh?71:39)))
       for(let i=0;i<count;i+=step){
          raw.getVertexPosition(i,p)
          if(key==='Kun'){
             const k=raw.material.userData.stream
             const q=p.clone()
             currentAt(q,1+t,k,p)
             if(u>.75){
                const a=(u-.75)*4
                p.lerp(currentAt(q,1+t-duration,k),a*a*(3-2*a))
             }
          }
          p.applyMatrix4(raw.matrixWorld).applyMatrix4(relative)
          selected.push([i,p.x,p.y,p.z])
       }
       parts.push({id:m.name,label:raw.name,selected})
    }
    out.push({u,t,parts})
 }
 if(key==='Kun')for(const u of frames)capture(u)
 return {capture,out}
}
