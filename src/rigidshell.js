import {T} from './base'
// Keep the actual hard surfaces for collision even after decorative
// batches are simplified at distance. Petals, fabric and smoke do not
// create hidden platforms. No bounding cube around the writing desk.
export function retainShell({w,p},batch,label,make){
 const first=batch.n,offset=batch.faces
 let last,end
 const cut=()=>{last=batch.n;end=batch.faces}
 make(cut)
 if(last===undefined)cut()
 const g=new T.BufferGeometry(),N=last-first
 const array=batch.pos.slice(first*3,last*3)
 g.setAttribute('position',new T.BufferAttribute(array,3))
 const indices=N>65535?new Uint32Array(end-offset):new Uint16Array(end-offset)
 for(let j=offset;j<end;j++)indices[j-offset]=batch.indices[j]-first
 g.setIndex(new T.BufferAttribute(indices,1))
 const shell=new T.Mesh(g,w.pal.sculpt)
 p.updateWorldMatrix(true,false)
 shell.matrixAutoUpdate=false;shell.matrix.copy(p.matrixWorld);shell.updateMatrixWorld(true)
 shell.name=label
 w.masonry.push(shell)
}
