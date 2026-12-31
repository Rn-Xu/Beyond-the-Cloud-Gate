import {T,min,max} from './base'

// Soft spines and inlay share all vertex attributes and bone weights with
// the diagnostic and export meshes. Only change the visible triangle list.
// A flight past the head need not transform the entire hidden tail twice.
export function crestLod({bones,skinList}){
 const box=new T.Box3(),items=[]
 for(const mesh of skinList.slice(1)){
    const full=mesh.geometry,{skinIndex,position:P,uv}=full.attributes
    const starts=full.partStarts,index=full.index.array,groups=[]
    let cursor=0
    for(let i=0;i<starts.length;i++){
       const first=starts[i],end=starts[i+1]??P.count,size=end-first
       const z=P.getZ(first),band=Math.floor(z/5)
       let g=groups.at(-1)
       if(!g||band!==g.band){
          g={lo:bones.length,hi:0,r2:0,medium:[],band,start:cursor,level:-1}
          groups.push(g)
       }
       for(let k=first;k<end;k++){
          const a=skinIndex.getX(k)
          g.lo=min(g.lo,a);g.hi=max(g.hi,a+1)
          const dz=max(Math.abs(P.getZ(k)-bones[a].position.z),Math.abs(P.getZ(k)-bones[a+1].position.z))
          g.r2=max(g.r2,dz*dz+P.getX(k)**2+P.getY(k)**2)
       }
       const n=Math.round(1/uv.getX(first+1)),m=size/(n+1)-1
       const reduce=Number.isInteger(m)&&m>=8&&n>=5&&n<=20&&uv.getX(first)===0&&uv.getX(first+n)===1
       const cols=max(5,Math.ceil(n*.72)),rows=max(6,Math.ceil(m*.614))
       const remap=k=>{
         if(!reduce)return k
         const j=Math.floor((k-first)/(n+1)),i=k-first-j*(n+1)
         const u=Math.round(Math.round(i*cols/n)*n/cols)
         const v=Math.round(Math.round(j*rows/m)*m/rows)
         return first+u+v*(n+1)
       }
       while(cursor<index.length&&index[cursor]<end){
          const a=remap(index[cursor++]),b=remap(index[cursor++]),c=remap(index[cursor++])
          if(a!==b&&b!==c&&a!==c)g.medium.push(a,b,c)
       }
       g.end=cursor
    }
    for(const g of groups){
       g.segments=[index.subarray(g.start,g.end),new index.constructor(g.medium),new index.constructor(0)]
       g.radius=Math.sqrt(g.r2)+.094
       delete g.medium
    }
    const active=new T.BufferGeometry()
    for(const [key,attr] of Object.entries(full.attributes))active.setAttribute(key,attr)
    active.setIndex(new T.BufferAttribute(new index.constructor(index.length),1).setUsage(T.DynamicDrawUsage))
    items.push({mesh,full,active,groups})
 }
 function choose(eye,view){
    for(const {mesh,full,active,groups} of items){
       let changed=false,needed=false
       for(const g of groups){
          box.makeEmpty()
          for(let k=g.lo;k<=g.hi;k++)box.expandByPoint(bones[k].position)
          box.expandByScalar(g.radius)
          const level=!view.box(box)?2:box.distanceToPoint(eye)>24?1:0
          if(level!==g.level)changed=true
          if(level)needed=true
          g.level=level
       }
       if(!needed)continue
       if(changed){
          let cursor=0
          for(const g of groups){
             const part=g.segments[g.level]
             active.index.array.set(part,cursor);cursor+=part.length
          }
          active.setDrawRange(0,cursor)
          active.index.clearUpdateRanges()
          active.index.addUpdateRange(0,cursor)
          active.index.needsUpdate=true
       }
       mesh.geometry=active
    }
 }
 function reset(){for(const {mesh,full} of items)mesh.geometry=full}
 return {choose,reset}
}
