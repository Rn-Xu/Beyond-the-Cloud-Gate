// Lower triangle counts away from the viewer. The near index is always
// the sculptor's original and is also the one used by the glTF exporter.
import {outlines} from './outlines'
import {mapped} from './reduction'
import {registerRange} from './distance'
export function creatureLOD(w,root,bounds,bodies=[],limits=[7.47,16.429,29.31]){
 const variants=new Map(bodies)
 root.traverse(o=>{
    if(!o.isMesh)return
    const g=o.geometry,n=g.attributes.position.count,blob=variants.get(o)
    if(!blob&&(!g.parametric?.length||o.morphTargetInfluences))return
    const levels=blob?new DataView(blob.buffer,blob.byteOffset,8).getUint32(4,true):2
    for(let level=0;level<levels;level++){
       const index=Uint32Array.from({length:n},(_,i)=>i)
       let smoothed=blob?mapped(blob,level,index):g.hullDistance?g.hullDistance(index,level):outlines(g,index,false,level===0)
       if(smoothed&&g.seamLock)for(let i of g.seamLock)smoothed[i]=i
       const item=registerRange(w,o,smoothed,bounds,limits[level])
       if(item&&__DEBUG__)item.creature={level,root:root.name}
    }
 })
}
