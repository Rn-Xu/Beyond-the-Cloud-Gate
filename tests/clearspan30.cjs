// Conservative separation over a whole linear Three.js morph interval.
// Nodes enclose the endpoint boxes. For each time between endpoints,
// lerp(min0,min1) <= min(v(t)) and lerp(max0,max1) >= max(v(t)).
// A separating direction on both ends therefore separates that pair of
// hulls at every intermediate time. No sampling of rendered timestamps.
const T=require('three')
const vec=()=>new T.Vector3()
const pad=2e-7
const point=(a,i)=>vec().fromBufferAttribute(a,i)
const axes=['x','y','z']
function vertexTracks(g){
 const p=g.attributes.position,q=g.morphAttributes.position[0]
 return Array.from({length:p.count},(_,i)=>{
    const a=point(p,i),b=point(q,i)
    if(g.morphTargetsRelative)b.add(a)
    return {a,b}
 })
}
function range(points){
 const a=new T.Box3(),b=new T.Box3()
 for(const p of points){a.expandByPoint(p.a);b.expandByPoint(p.b)}
 return {a,b}
}
function boundingTree(tri){
 if(!tri.length)return null
 if(tri.length===1)return tri[0]
 const a=new T.Box3(),b=new T.Box3()
 for(const q of tri){a.union(q.a);b.union(q.b)}
 const size=a.getSize(vec()).add(b.getSize(vec()))
 const k=size.x>size.z?(size.x>size.y?'x':'y'):(size.z>size.y?'z':'y')
 const mid=tri.length>>1
 tri.sort((x,y)=>x.mid[k]-y.mid[k])
 return {a,b,span:size.lengthSq(),left:boundingTree(tri.slice(0,mid)),right:boundingTree(tri.slice(mid))}
}
function geometryRange(g,verts,start=0,end=g.index.count){
 const list=[]
 for(let i=start;i<end;i+=3){
   const pts=[0,1,2].map(k=>verts[g.index.getX(i+k)])
   const mid=vec()
   for(const p of pts)mid.add(p.a).add(p.b)
   list.push({...range(pts),pts,id:i/3,mid:mid.multiplyScalar(1/6),span:0})
 }
 return boundingTree(list)
}
function betweenTrees(A,B,onUnresolved=null,limit=12,maxDepth=18){
 let nodes=0,tris=0,sectors=0,unresolved=0,deep=0,trimmed=0
 const contacts=[],position=Array.from({length:6},vec),edge=Array.from({length:6},vec)
 const tx=Array.from({length:6},vec),ty=Array.from({length:6},vec)
 const axis=vec(),na=vec(),nb=vec()
 function fixedDirection(d){
   const length=d.length()
   if(length<1e-14)return false
   const tol=pad*length
   const minA=Math.min(d.dot(tx[0]),d.dot(tx[1]),d.dot(tx[2]))
   if(minA-Math.max(d.dot(tx[3]),d.dot(tx[4]),d.dot(tx[5]))>tol){
      return Math.min(d.dot(ty[0]),d.dot(ty[1]),d.dot(ty[2]))-
         Math.max(d.dot(ty[3]),d.dot(ty[4]),d.dot(ty[5]))>tol
   }
   if(Math.min(d.dot(tx[3]),d.dot(tx[4]),d.dot(tx[5]))-
      Math.max(d.dot(tx[0]),d.dot(tx[1]),d.dot(tx[2]))>tol){
      return Math.min(d.dot(ty[3]),d.dot(ty[4]),d.dot(ty[5]))-
         Math.max(d.dot(ty[0]),d.dot(ty[1]),d.dot(ty[2]))>tol
   }
   return false
 }
 function clear(a,b,lo,hi,depth){
    sectors++;deep=Math.max(deep,depth)
    for(let i=0;i<6;i++){
       const p=i<3?a.pts[i]:b.pts[i-3]
       tx[i].lerpVectors(p.a,p.b,lo);ty[i].lerpVectors(p.a,p.b,hi)
       position[i].lerpVectors(tx[i],ty[i],.5)
    }
    for(let i=0;i<6;i++)edge[i].subVectors(position[i%3===2?i-2:i+1],position[i])
    na.crossVectors(edge[0],edge[1])
    if(fixedDirection(na))return true
    nb.crossVectors(edge[3],edge[4])
    if(fixedDirection(nb))return true
    for(let i=0;i<3;i++){
       if(fixedDirection(axis.crossVectors(edge[i],na)))return true
       if(fixedDirection(axis.crossVectors(edge[3+i],nb)))return true
       for(let j=3;j<6;j++)if(fixedDirection(axis.crossVectors(edge[i],edge[j])))return true
    }
    if(depth>=maxDepth){
       const info={a:a.id,b:b.id,lo,hi,extent:position.map(p=>[Math.hypot(p.x,p.z),p.y])}
       if(onUnresolved?.(info,position)){trimmed++;return false}
       unresolved++
       if(contacts.length<limit)contacts.push(info)
       return false
    }
    const mid=(lo+hi)*.5
    return clear(a,b,lo,mid,depth+1)&&clear(a,b,mid,hi,depth+1)
 }
 function visit(a,b,lo,hi){
    nodes++
    for(let k of axes){
       // Drop only time spans certified disjoint on a coordinate axis.
       for(let i=0;i<2;i++){
          const p=i?b:a,q=i?a:b
          const l=p.a.min[k]-q.a.max[k]-pad,h=p.b.min[k]-q.b.max[k]-pad
          if(l>0){
             if(h>0)return
             lo=Math.max(lo,l/(l-h))
          }else if(h>0)hi=Math.min(hi,-l/(h-l))
          if(lo>hi)return
       }
    }
    if(a.pts&&b.pts){tris++;clear(a,b,lo,hi,0);return}
    if(!b.pts&&(a.pts||a.span<b.span)){
       visit(a,b.left,lo,hi);visit(a,b.right,lo,hi)
    }else{visit(a.left,b,lo,hi);visit(a.right,b,lo,hi)}
 }
 if(A&&B)visit(A,B,0,1)
 return {nodes,tris,sectors,deep,unresolved,trimmed,contacts}
}
module.exports={vertexTracks,geometryRange,betweenTrees,pad}
