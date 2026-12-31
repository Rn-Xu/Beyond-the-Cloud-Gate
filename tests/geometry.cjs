// Browser-side nearest distance between real indexed triangle soups.
// Reuse a static BVH and a single triangle record across all swept poses.
module.exports=function addSpatialTools(){
 const {T}=dev,a=()=>new T.Vector3()
 window.measureTriangles=(fixed,moving)=>{
   const point=a(),e=a(),f=a(),r=a(),h=a(),ray=new T.Ray(),Z=a()
   const toTri=()=>{const pts=[a(),a(),a()];return {pts,tri:new T.Triangle(...pts),bb:new T.Box3(),center:a()}}
   const set=(rec,g,i,m)=>{
      for(let j=0;j<3;j++){
        const p=rec.pts[j].fromBufferAttribute(g.attributes.position,g.index.array[i+j])
        if(m)p.applyMatrix4(m)
      }
      rec.bb.setFromPoints(rec.pts).getCenter(rec.center)
      return rec.tri.getArea()>1e-13
   }
   function split(recs){
     const bb=new T.Box3()
     for(const rec of recs)bb.union(rec.bb)
     if(recs.length<=8)return {bb,recs}
     const span=bb.getSize(Z),k=span.x>span.y&&span.x>span.z?'x':span.y>span.z?'y':'z'
     recs.sort((a,b)=>a.center[k]-b.center[k])
     const i=recs.length>>1
     return {bb,left:split(recs.slice(0,i)),right:split(recs.slice(i))}
   }

   function separated(a,b){
      const x=Math.max(0,a.min.x-b.max.x,b.min.x-a.max.x),y=Math.max(0,a.min.y-b.max.y,b.min.y-a.max.y),z=Math.max(0,a.min.z-b.max.z,b.min.z-a.max.z)
      return x*x+y*y+z*z>=best
   }
   function edge2(p1,q1,p2,q2){
      e.subVectors(q1,p1);f.subVectors(q2,p2);r.subVectors(p1,p2)
      const A=e.dot(e),B=e.dot(f),C=f.dot(f),D=e.dot(r),E=f.dot(r),den=A*C-B*B
      if(A<1e-19||C<1e-19)return Infinity
      const sat=x=>x<0?0:x>1?1:x
      let s=den>1e-21?sat((B*E-C*D)/den):0,t=(s*B+E)/C
      if(t<0){t=0;s=sat(-D/A)}
      else if(t>1){t=1;s=sat((B-D)/A)}
      return r.addScaledVector(e,s).addScaledVector(f,-t).lengthSq()
   }
   function crossDist(a,b){
      let gap=Infinity
      for(let i=0;i<3;i++){
        let p=a.pts[i],q=a.pts[(i+1)%3]
        e.subVectors(q,p)
        const length=e.lengthSq()
        ray.set(p,e.normalize())
        if(ray.intersectTriangle(...b.pts,false,h)&&h.distanceToSquared(p)<=length)return 0
        b.tri.closestPointToPoint(p,point)
        gap=Math.min(gap,p.distanceToSquared(point))
      }
      return gap
   }
   let best,met,part,pairs=0,hits=0
   function nearest(node,t,mesh){
      if(separated(t.bb,node.bb))return
      if(!node.recs){nearest(node.left,t,mesh);nearest(node.right,t,mesh);return}
      for(const upper of node.recs){
        if(separated(t.bb,upper.bb))continue
        pairs++
        let d=Math.min(crossDist(upper,t),crossDist(t,upper))
        for(let i=0;i<3;i++)for(let j=0;j<3;j++)d=Math.min(d,edge2(upper.pts[i],upper.pts[(i+1)%3],t.pts[j],t.pts[(j+1)%3]))
        if(d<1e-15)hits++
        if(d<best){best=d;part=mesh.name;met=[upper.center.toArray(),t.center.toArray()]}
      }
   }

   const leaves=[],pose=toTri(),M=new T.Matrix4()
   const data=(item,t,g,i)=>set(t,g,i,item.transform)&&(!item.allow||item.allow(t,i))
   for(const item of fixed){
      const g=item.mesh.geometry
      for(let i=item.first||0;i<(item.end||g.index.count);i+=3){
         const t=toTri()
         if(data(item,t,g,i))leaves.push(t)
      }
   }
   const root=split(leaves)
   let radius=0,triangles=0
   const jobs=moving.map(item=>{
     const g=item.mesh.geometry,indices=[]
     for(let i=item.first||0;i<(item.end||g.index.count);i+=3){
       if(!data(item,pose,g,i))continue
       for(const p of pose.pts)radius=Math.max(radius,Math.hypot(p.x,p.y))
       indices.push(i);triangles++
     }
     return {item,g,indices}
   })
   if(!leaves.length||!triangles)throw Error('empty geometry for sweep')
   function at(transform,limit){
      const start=pairs
      best=limit*limit;met=null;part=null;hits=0
      for(const {item,g,indices} of jobs){
         const matrix=item.transform?M.multiplyMatrices(transform,item.transform):transform
         for(const i of indices){
            set(pose,g,i,matrix)
            nearest(root,pose,item.mesh)
         }
      }
      return {distance:Math.sqrt(best),part,met,hits,pairs:pairs-start}
   }
   const stats=()=>({fixed:leaves.length,moving:triangles,radius,pairs})
   return {at,stats,radius}
 }
}
