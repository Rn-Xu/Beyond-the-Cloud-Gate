// Contacts between different moving meshes, in world coordinates.
// Only test useful non-degenerate faces. Use an inclusive broad phase.
const T=require('three')
const {triangles,test,split}=require('./meshquality.cjs')
const p=new T.Vector3(),A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),cache=new WeakMap()
function update(o){
 const g=o.geometry
 let q=cache.get(o)
 if(!q){
    q=new T.BufferGeometry().setIndex(g.index)
    q.setAttribute('position',g.attributes.position.clone())
    cache.set(o,q)
 }
 const h=q.attributes.position
 for(let i=0;i<h.count;i++){
    o.getVertexPosition(i,p).applyMatrix4(o.matrixWorld)
    h.setXYZ(i,p.x,p.y,p.z)
 }
 return q
}
function span(g,range){
 const ix=g.index.array,x=g.attributes.position
 let box=new T.Box3()
 for(let i=range?.[0]||0;i<(range?.[1]||ix.length);i++)box.expandByPoint(p.fromBufferAttribute(x,ix[i]))
 return box
}
function clipped(g,box,range){
 const ix=g.index.array,x=g.attributes.position
 const result=[],V=box.min,W=box.max
 for(let j=range?.[0]||0;j<(range?.[1]||ix.length);j+=3){
    A.fromBufferAttribute(x,ix[j]);B.fromBufferAttribute(x,ix[j+1]);C.fromBufferAttribute(x,ix[j+2])
    if(Math.max(A.x,B.x,C.x)<V.x||Math.min(A.x,B.x,C.x)>W.x||
       Math.max(A.y,B.y,C.y)<V.y||Math.min(A.y,B.y,C.y)>W.y||
       Math.max(A.z,B.z,C.z)<V.z||Math.min(A.z,B.z,C.z)>W.z)continue
    const q=triangles(g,[j,j+3])
    if(q.length)result.push(q[0])
 }
 return result
}
function cross(a,b,first=2,rangeA,rangeB){
 const box=span(a,rangeA).intersect(span(b,rangeB)),where=[]
 if(box.isEmpty())return {hits:0,pairs:0,where}
 const rows=clipped(a,box,rangeA),qs=clipped(b,box,rangeB)
 let pairs=0,hits=0
 const tree=split(rows)
 function touches(q,node){
    if(!q.box.intersectsBox(node.bounds))return
    if(!node.tris){touches(q,node.left);touches(q,node.right);return}
    for(let r of node.tris){
       if(!q.box.intersectsBox(r.box))continue
       pairs++
       if(test(q,r)||test(r,q)){
          hits++
          if(where.length<first)where.push([r.idx,q.idx,...q.getMidpoint(p).toArray().map(x=>+x.toFixed(4))])
       }
    }
 }
 for(let q of qs)touches(q,tree)
 return {hits,pairs,where}
}
module.exports={update,span,cross}
