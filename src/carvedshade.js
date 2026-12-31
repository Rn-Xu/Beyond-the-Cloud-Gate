// Packed local visibility computed on the original sculpture before
// instancing. Per-vertex lighting is fixed to the surface in both eyes.
import {smooth} from './base'
export function patina(blob,parts,strength=1){
 const view=new DataView(blob.buffer,blob.byteOffset,blob.byteLength)
 if(view.getUint32(0,true)!==parts.length)throw Error('Incorrect relief data')
 let offset=4+4*parts.length
 for(let [i,[batch,start]] of parts.entries()){
    const count=view.getUint32(i*4+4,true)
    if(batch.n-start!==count)throw Error('Bake the edited relief again ('+start+', '+batch.n+', '+count+')')
    const c=batch.rgb,k0=Array.isArray(strength)?strength[i]:strength
    for(let k=0;k<count;k++){
       const sky=blob[offset++]/255
       const v=(start+k)*3
       const light=.139+.911*smooth(Math.sqrt(sky),0,.981)
       const occlusion=(1-light)*k0
       c[v]*=1-1.021*occlusion
       c[v+1]*=1-occlusion
       c[v+2]*=1-.939*occlusion
    }
 }
}
