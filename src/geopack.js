// Only immutable GPU data is repacked. World coordinates and all
// collision geometry remain full float precision.
import {T} from './base'
function packed(attr,unit=false,accurateUV=false){
   const src=attr.array,n=src.length
   if(unit){
      for(let i=0;i<n;i++)if(src[i]<0||src[i]>1){unit=false;break}
      if(unit){
         const values=new Uint16Array(n)
         for(let i=0;i<n;i++)values[i]=Math.round(src[i]*65535)
         return new T.BufferAttribute(values,attr.itemSize,true)
      }
   }
   // Repeated floor and roof UVs must retain sub-texel accuracy.
   if(accurateUV)return attr
   const dst=new T.Float16BufferAttribute(n,attr.itemSize)
   const floats=globalThis.Float16Array
   if(floats)new floats(dst.array.buffer).set(src)
   else for(let i=0;i<n;i++)dst.array[i]=T.DataUtils.toHalfFloat(src[i])
   return dst
}
export function reduceAttributes(g){
   for(let key of ['color','uv']){
      const attr=g.attributes[key]
      if(!attr||!(attr.array instanceof Float32Array))continue
      g.setAttribute(key,packed(attr,true,key==='uv'))
   }
}

// Batches built for movable furniture and figures keep a single set of
// immutable shading attributes. Share these between full and horizon LODs.
// Positions, skinning, morph targets and animated materials stay untouched.
export function packProps(w){
   const seen=new Set()
   w.scene.traverse(o=>{
      const g=o.geometry
      if(!o.isMesh||!g?.partStarts||!g.attributes.atlas||seen.has(g)||g.morphAttributes.position||g.attributes.skinWeight)return
      const {normal,position,atlas}=g.attributes
      if(!normal||normal.usage!==T.StaticDrawUsage||position.usage!==T.StaticDrawUsage||normal.normalized||position.count<1120)return
      seen.add(g)
      const n=new Int16Array(normal.array.length),src=normal.array
      for(let i=0;i<n.length;i++)n[i]=Math.round(src[i]*32767)
      g.setAttribute('normal',new T.BufferAttribute(n,3,true))
      if(atlas.array instanceof Float32Array&&atlas.array.every(v=>v>=0&&v<256&&(v|0)===v))
          g.setAttribute('atlas',new T.Uint8BufferAttribute(atlas.array,1))
      reduceAttributes(g)
   })
   // Some moving assemblies have separately sampled positions and UVs.
   for(const {full,far,independent} of w.ranges||[])if(!independent&&seen.has(full)){
      for(const [k,a] of Object.entries(full.attributes))far.setAttribute(k,a)
   }
}
// Split draw-cell indices into local 16-bit address spaces, without
// changing draw count, triangle order, LOD transitions, or raycast data.
// The union of the full and reduced indices covers every cap vertex.
// Keep each inner copy loop on a single typed array representation.
// Place shading and position data in the same stable vertex order.
function positions(src,out,ids,n){
    for(let i=0,j=0;i<n;i++){
       const v=3*ids[i]
       out[j++]=src[v];out[j++]=src[v+1];out[j++]=src[v+2]
    }
}
function sixteen(src,out,ids,n){
    for(let i=0,j=0;i<n;i++){
       const v=3*ids[i]
       out[j++]=src[v];out[j++]=src[v+1];out[j++]=src[v+2]
    }
}
function texture(src,out,ids,n){
    for(let i=0,j=0;i<n;i++){
       const v=2*ids[i]
       out[j++]=src[v];out[j++]=src[v+1]
    }
}
function copy(old,ids,n){
   const src=old.array,m=old.itemSize
   const attr=old.isFloat16BufferAttribute?new T.Float16BufferAttribute(n*m,m):new T.BufferAttribute(new src.constructor(n*m),m,old.normalized)
   const out=attr.array
   if(m===3&&src instanceof Float32Array)positions(src,out,ids,n)
   else if(m===3&&src.BYTES_PER_ELEMENT===2)sixteen(new Uint16Array(src.buffer,src.byteOffset,src.length),new Uint16Array(out.buffer),ids,n)
   else if(m===2&&src instanceof Float32Array)texture(src,out,ids,n)
   else if(m===1){for(let i=0;i<n;i++)out[i]=src[ids[i]]}
   else{
      for(let i=0,j=0;i<n;i++)for(let k=0;k<m;k++)out[j++]=src[m*ids[i]+k]
   }
   return attr
}
export function smallIndices(geo,cells,ranges){
   const count=geo.attributes.position.count
   if(count<65535||cells.length<2)return
   const mark=new Uint32Array(count),unique=new Uint32Array(count)
   const flags=__DEBUG__?new Uint32Array((count+31)>>>5):null
   const parts=geo.partStarts
   const pids=__DEBUG__&&parts?new Uint32Array(count):null
   if(pids)for(let i=0;i<parts.length;i++)pids.fill(i,parts[i],parts[i+1]??count)
   for(let {geometry:body} of cells){
      const group=[body]
      for(const r of ranges)if(r.full===body)group.push(r.far)
      let n=0
      for(let g of group){
         const a=g.index.array
         for(let j=0;j<a.length;j++){
            const v=a[j]
            if(!mark[v]){
               if(pids)flags[v>>>5]|=1<<(v&31)
               else unique[n]=v
               mark[v]=++n
            }
         }
      }
      if(!n)continue
      if(pids){
         let last=-1,starts=[],i=0
         for(let j=0;j<flags.length;j++){
            let bits=flags[j]
            if(!bits)continue
            flags[j]=0
            do{
               const v=(j<<5)+(31-Math.clz32(bits&-bits)),id=pids[v]
               bits&=bits-1
               if(last!==id){starts.push(i);last=id}
               unique[i]=v;mark[v]=++i
            }while(bits)
         }
         if(i!==n)throw Error('Incomplete cell vertex set')
         body.originalParts=new Uint32Array(starts)
      }
      for(let [name,old] of Object.entries(geo.attributes)){
         const attr=copy(old,unique,n)
         for(let g of group)g.setAttribute(name,attr)
      }
      const Index=n>65535?Uint32Array:Uint16Array
      for(let g of group){
         const a=g.index.array,b=new Index(a.length)
         for(let i=0;i<a.length;i++)b[i]=mark[a[i]]-1
         g.setIndex(new T.BufferAttribute(b,1))
      }
      for(let i=0;i<n;i++)mark[unique[i]]=0
   }
}
