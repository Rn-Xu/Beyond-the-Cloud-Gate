import {reduceAttributes,smallIndices} from './geopack'
import {T,vec,mesh,min,max,floor} from './base'
import {surfaceIndex,farIndex,registerRange,turnedIndex} from './distance'
import {outlines} from './outlines'
import {simplifyTrim} from './silhouette'
import {distantGrid,fittedGrids} from './horizonmesh'
import {mountFlowers} from './peachtwig'

// All render cells for a site share one vertex buffer. Keep an unmodified
// CPU index for the physics grid and the tree/roof inspection ranges. A cell
// owns only its indices, bounds and visibility, never a copy of the vertices.
function cut(geo,step){
 const {position}=geo.attributes,x=position.array,src=geo.index.array,tiles=new Map()
 if(!step||src.length<106000){
    geo.computeBoundingBox()
    return [geo]
 }
 const scale=1/(step*3)
 // Keep the whole decorative primitive in a single range class. This
 // prevents a beaded or turned rim opening up at a draw-cell boundary.
 // Keep original triangle order within every cell using a single
 // adjacency array. No growing JS arrays of boxed indices.
 const spans=geo.shaped||[],next=new Uint32Array(src.length/3)
 let p=0
 for(let k=0;k<src.length;k+=3){
   while(p<spans.length&&spans[p][1]<=src[k])p++
   const start=p<spans.length&&src[k]>=spans[p][0]?spans[p][0]:-1
   const a=(start<0?src[k]:start)*3,b=start<0?src[k+1]*3:a,c=start<0?src[k+2]*3:a
   const i=floor((x[a]+x[b]+x[c])*scale+.5),j=floor((x[a+1]+x[b+1]+x[c+1])*scale*.74+.36)
   const l=floor((x[a+2]+x[b+2]+x[c+2])*scale+.5),key=i*65536+j*256+l
   let arr=tiles.get(key)
   if(!arr){
     arr={i,j,l,first:k,last:k,size:0}
     tiles.set(key,arr)
   }
   if(arr.size)next[arr.last/3]=k+1
   arr.last=k;arr.size+=3
 }
 const sorted=Array.from(tiles.values()).sort((a,b)=>b.size-a.size)
 const groups=[]
 for(const row of sorted){
   let best=3.5,target
   if(row.size<10400)for(const tile of groups){
     const gap=(tile.i-row.i)**2+(tile.j-row.j)**2+(tile.l-row.l)**2
     if(gap<best){best=gap;target=tile}
   }
   if(target){
      next[target.last/3]=row.first+1
      target.last=row.last;target.size+=row.size
   }
   else groups.push(row)
 }
 return groups.map(({first,size})=>{
   const idx=new src.constructor(size)
   let used=0
   for(let t=first;t>=0;t=next[t/3]-1){
      idx[used++]=src[t];idx[used++]=src[t+1];idx[used++]=src[t+2]
   }
   if(__DEBUG__&&used!==size)throw Error('Draw cell lost an index span')
   const g=new T.BufferGeometry()
   for(const [k,a] of Object.entries(geo.attributes))g.setAttribute(k,a)
   let lx=Infinity,ly=Infinity,lz=Infinity,hx=-Infinity,hy=-Infinity,hz=-Infinity
   for(let n=0;n<idx.length;n++){
     const k=idx[n]*3,u=x[k],v=x[k+1],z=x[k+2]
     lx=min(lx,u);ly=min(ly,v);lz=min(lz,z)
     hx=max(hx,u);hy=max(hy,v);hz=max(hz,z)
   }
   const low=vec(lx,ly,lz),hi=vec(hx,hy,hz)
   if(__DEBUG__)g.originalParts=geo.partStarts
   g.setIndex(new T.BufferAttribute(idx,1))
   g.boundingBox=new T.Box3(low,hi).expandByScalar(.021)
   g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
   return g
 })
}
function pack(geo){
 // Use normalized normals and integer atlas codes on the GPU.
 const normal=geo.attributes.normal.array,n=new Int16Array(normal.length)
 for(let i=0;i<n.length;i++)n[i]=Math.round(normal[i]*32767)
 geo.setAttribute('normal',new T.BufferAttribute(n,3,true))
 geo.setAttribute('atlas',new T.Uint8BufferAttribute(geo.attributes.atlas.array,1))
}
export function scenery(w,p,batch,material,tag){
 const main=tag==='stone',detail=tag==='detail'
 if(main&&batch.buds)mountFlowers(w,p,batch)
 const geo=batch.geo(true)
 // Exterior joinery keeps all its bevels nearby. At horizon distances
 // the viewing index chooses the corner posts of each original section.
 if(main)geo.distantWood=batch.distantWood
 pack(geo)
 p.updateWorldMatrix(true,false)
 if(main){
    const shell=mesh(null,geo,material)
    shell.matrixAutoUpdate=false;shell.matrix.copy(p.matrixWorld)
    shell.updateMatrixWorld(true)
    if(__DEBUG__)batch.audit.mesh=w.masonry.length
    w.masonry.push(shell)
 }
 const step=detail?8.67:main?13.511:0,parts=[]
 const plants=tag==='plant'
 const middle=turnedIndex(geo,main?surfaceIndex(geo,'stone',true):detail?farIndex(geo,.011):null,true,batch.micro)
 const mapping=turnedIndex(geo,main?farIndex(geo,.058,surfaceIndex(geo,'stone')):plants?surfaceIndex(geo,'plant'):detail?farIndex(geo,.024):null,false,batch.micro)
 let remote=null,skyline=null
 if(main&&mapping)remote=simplifyTrim(geo,distantGrid(geo,outlines(geo,mapping.slice(),true)),.223)
 if(tag==='gold'&&geo.index.count>4200){
    // Keep the emitting body of every lantern, even below one pixel.
    // Sample rings and beads in their own topology, never combine lamps.
    const map=turnedIndex(geo,surfaceIndex(geo,'lantern'),false)
    if(map)remote=outlines(geo,map)
 }
 if(plants&&mapping)remote=surfaceIndex(geo,'canopy')
 if(main&&remote)skyline=simplifyTrim(geo,distantGrid(geo,remote.slice(),true),.364)
 if(main)fittedGrids(geo,middle,mapping)
 if(main||detail){
    simplifyTrim(geo,middle,main?.021:.012)
    simplifyTrim(geo,mapping,main?.081:.029)
 }
 if(__DEBUG__)globalThis.__inspectLods?.(p.name,tag,geo,[middle,mapping,remote,skyline])
 geo.parametric=geo.distantWood=null
 reduceAttributes(geo)
 const cells=[],begin=w.ranges?.length||0
 for(const g of cut(geo,step)){
    const o=mesh(p,g,material)
    cells.push(o)
    if(__DEBUG__&&tag==='plant')(w.groveMeshes??=[]).push({o,site:batch.audit})
    o.castShadow=main;o.receiveShadow=main||detail
    const bounds=g.boundingBox.clone().applyMatrix4(p.matrixWorld)
    // Only static geometry is batched into these cells. Make room for
    // the full vertex displacement of plant wind in the enclosing box.
    if(plants)bounds.expandByScalar(.159)
    ;(w.stageCells??=[]).push({o,bounds,reflect:p.name==='照花汀'&&!detail})
    if(middle)registerRange(w,o,middle,bounds,main?22:p.name==='鳌背集'?7.59:11.71,.964)
    if(mapping)registerRange(w,o,mapping,bounds,detail?(p.name==='鳌背集'?15.74:23):plants?45:49)
    if(remote)registerRange(w,o,remote,bounds,main?106:plants?144:82)
    if(skyline)registerRange(w,o,skyline,bounds,185,.947)
    if(detail){
       o.name='近景细雕'
       parts.push({o,bounds})
    }
 }
 const levels=w.ranges?.slice(begin)||[]
 for(let entry of levels)if(entry.range>=82&&!plants)entry.sceneRange=true
 smallIndices(geo,cells,levels)
 geo.shaped=null
 if(detail)w.actors.push(({pos,vr})=>{
    const far=vr||w.compact?41:57
    w.pal.sculptRange.value=far
    for(const {o,bounds} of parts){
       // Include the room-scale offset in stereo. Frustum culling for each
       // eye and the actual per-fragment fade are left to the renderer.
       o.visible=bounds.distanceToPoint(pos)<far+(vr?6:1)
    }
 })
}
