// Exact mesh distances within the tested jaw sweep, in local sculpt units.
// Reject a triangle pair only when its enclosing boxes are already farther
// than the closest known pair. Test both directions for face crossings.
const assert=require('node:assert/strict'),fs=require('node:fs')
require('./browser.cjs')(async page=>{
 const report=await page.evaluate(()=>{
   const {w,T}=dev,H=w.dragonProps.head,face=H.getObjectByName('Facial plates and snout')
   const jaw=H.getObjectByName('Lower jaw'),a=()=>new T.Vector3(),M=new T.Matrix4()
   const upper=face.geometry,ranges=face.userData.fangs
   const lower=['Jade jaw','Jaw inlay'].map(n=>H.getObjectByName(n))
   const b=new T.Box3(),point=a(),e=a(),f=a(),r=a(),h=a(),ray=new T.Ray(),Z=a()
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
   const teeth=[]
   for(const [a,b] of ranges)for(let i=a;i<b;i+=3){const t=toTri();if(set(t,upper,i))teeth.push(t)}
   const root=split(teeth)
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
   const sweep=[],t=toTri()
   for(let step=0;step<=16;step++){
      best=.28**2;met=null;part=null
      jaw.rotation.x=-.017-.152*step/16;jaw.updateMatrix()
      const joint=jaw.children[0];joint.updateMatrix();M.multiplyMatrices(jaw.matrix,joint.matrix)
      for(const mesh of lower){
         const g=mesh.geometry
         for(let i=0;i<g.index.count;i+=3){
            if(!set(t,g,i,M))continue
            nearest(root,t,mesh)
         }
      }
      sweep.push({angle:jaw.rotation.x,distance:Math.sqrt(best),part,met})
   }
   return {sweep,min:Math.min(...sweep.map(q=>q.distance)),pairs,hits,upperTriangles:teeth.length}
 })
 console.log('Fang to lower jaw',report.sweep.map(v=>v.distance.toFixed(5)).join(' '),'min',report.min,'pairs',report.pairs,'hits',report.hits)
 if(process.env.JAW_LOG)fs.writeFileSync(process.env.JAW_LOG,JSON.stringify(report,null,2))
 if(process.argv.includes('--check')){
    assert(report.pairs>0&&report.upperTriangles>2500)
    assert(report.min>.002&&report.hits===0)
 }
},{width:1024,height:576,file:process.env.REVIEW_BUILD||'work/lab.html',mobile:process.argv.includes('--compact')})
