const assert=require('node:assert/strict')
require('./browser.cjs')(async page=>{
 const report=await page.evaluate(()=>{
    const {T,w}=dev,head=w.dragonProps.head
    const face=head.getObjectByName('Facial plates and snout'),jaw=head.getObjectByName('Lower jaw')
    const meshes=['Jade jaw','Jaw inlay'].map(name=>head.getObjectByName(name))
    const ranges=face.userData.fangs
    const rays=[],v=()=>new T.Vector3(),M=new T.Matrix4()
    const A=v(),B=v(),C=v(),P=v(),Q=v(),tri=new T.Triangle(A,B,C)
    const raysByX=new Map(),points=new Map()
    const verts=face.geometry.attributes.position,idx=face.geometry.index.array
    for(const [s,e] of ranges)for(let i=s;i<e;i++){
       const id=idx[i],id2=idx[i%3===2?i-2:i+1]
       if(id<=id2)continue
       const a=v().fromBufferAttribute(verts,id),b=v().fromBufferAttribute(verts,id2)
       const box=new T.Box3().setFromPoints([a,b]).expandByScalar(.012)
       rays.push({box,a,b,dir:b.clone().sub(a).normalize(),len:a.distanceToSquared(b)})
       points.set(id,a);points.set(id2,b)
    }
    const key=(x,z)=>Math.floor(12*x)*256+Math.floor(12*z)
    for(const r of rays)for(let i=Math.floor(12*r.box.min.x);i<=r.box.max.x*12;i++)for(let j=Math.floor(12*r.box.min.z);j<=r.box.max.z*12;j++){
       if(!raysByX.has(i*256+j))raysByX.set(i*256+j,[])
       raysByX.get(i*256+j).push(r)
    }
    const ray=new T.Ray(),bounds=new T.Box3()
    let count=0,pairs=0,hits=[],gap=1
    for(let step=0;step<=16;step++){
       jaw.rotation.x=-.017-.152*step/16
       jaw.updateMatrix()
       const joint=jaw.children[0]
       joint.updateMatrix()
       M.multiplyMatrices(jaw.matrix,joint.matrix)
       for(const mesh of meshes){
         const idx=mesh.geometry.index.array,pos=mesh.geometry.attributes.position
         for(let i=0;i<idx.length;i+=3){
            A.fromBufferAttribute(pos,idx[i]).applyMatrix4(M)
            B.fromBufferAttribute(pos,idx[i+1]).applyMatrix4(M)
            C.fromBufferAttribute(pos,idx[i+2]).applyMatrix4(M)
            if(Math.min(A.z,B.z,C.z)>-1.75||Math.max(A.y,B.y,C.y)<-1.042)continue
            bounds.makeEmpty().expandByPoint(A).expandByPoint(B).expandByPoint(C)
            for(let u=Math.floor(bounds.min.x*12);u<=bounds.max.x*12;u++)for(let k=Math.floor(bounds.min.z*12);k<=bounds.max.z*12;k++){
               const list=raysByX.get(u*256+k)
               if(!list)continue
               for(let r of list){
                 if(!r.box.intersectsBox(bounds))continue
                 ray.set(r.a,r.dir)
                 pairs++
                 if(ray.intersectTriangle(A,B,C,false,Q)&&r.a.distanceToSquared(Q)<=r.len){
                   if(hits.length<5)hits.push([step,mesh.name,...Q.toArray().map(n=>+n.toFixed(4))])
                   count++
                 }
               }
            }
         }
       }
    }
    return {pairs,count,hits,edges:rays.length}
 })
 console.log(report)
 if(process.argv.includes('--check'))assert(report.edges>3500&&report.count===0)
},{width:1024,height:576})
