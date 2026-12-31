// Traversal in object A's local space. Rigid parts can be checked at any
// pair of world transforms without rebuilding or resampling triangulation.
const T=require('three')
const {triangles,split,test}=require('./meshquality.cjs')
const tree=g=>split(triangles(g))
function precompute(g){
 const node=tree(g)
 return {node,triangles:g.index.count/3}
}
let tick=0
function pairs(A,aw,B,bw,ignore=null,limit=4){
 const m=new T.Matrix4().copy(aw).invert().multiply(bw)
 let hits=0,tested=0,excluded=0,where=[]
 const id=++tick,center=new T.Vector3()
 function worldBox(b){
    if(b.evalAt!==id){
       b.view??=new T.Box3()
       b.view.copy(b.bounds).applyMatrix4(m)
       b.evalAt=id
    }
    return b.view
 }
 function moved(src){
    if(src.at===id)return src.move
    const dest=src.move??=new T.Triangle()
    dest.box??=new T.Box3();dest.planar??=new T.Plane()
    dest.a.copy(src.a).applyMatrix4(m);dest.b.copy(src.b).applyMatrix4(m);dest.c.copy(src.c).applyMatrix4(m)
    dest.box.makeEmpty().expandByPoint(dest.a).expandByPoint(dest.b).expandByPoint(dest.c)
    dest.idx=src.idx
    dest.getPlane(dest.planar);src.at=id
    return dest
 }
 function traverse(a,b){
   if(!a.bounds.intersectsBox(worldBox(b)))return
   if(!a.tris){
      if(!b.tris){
          traverse(a.left,b.left);traverse(a.left,b.right)
          traverse(a.right,b.left);traverse(a.right,b.right)
      }else{
          traverse(a.left,b);traverse(a.right,b)
      }
      return
   }
   if(!b.tris){traverse(a,b.left);traverse(a,b.right);return}
   for(let src of b.tris){
      const q=moved(src)
      if(!q.box.intersectsBox(a.bounds))continue
      for(let r of a.tris){
          if(!r.box.intersectsBox(q.box))continue
          tested++
          if(!test(r,q)&&!test(q,r))continue
          if(ignore?.(r,q,aw,bw)){excluded++;continue}
          hits++
          if(where.length<limit)where.push([r.idx,q.idx,...r.getMidpoint(center).applyMatrix4(aw).toArray().map(x=>+x.toFixed(4))])
      }
   }
 }
 traverse(A.node,B.node)
 return {hits,tested,where,excluded}
}
module.exports={precompute,pairs}
