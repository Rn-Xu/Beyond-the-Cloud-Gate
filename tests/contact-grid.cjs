// Independent triangle tester used only in model-fit regressions. Local
// bounding trees are reusable over a sequence of world-space poses.
function inspector(three){
 const {Vector3:V,Box3:Box,Ray,Triangle:Face}=three
 const cache=new WeakMap(),ray=new Ray(),I=new V(),J=new V(),P=new V()
 let id=0,pairs=0
 function part(mesh){
   if(cache.has(mesh))return cache.get(mesh)
   const g=mesh.geometry,indices=g.index?.array,pos=g.attributes.position
   const work=Array.from({length:pos.count},(_,i)=>new V().fromBufferAttribute(pos,i))
   const at=i=>work[indices?indices[i]:i]
   const list=[]
   for(let i=0;i<(indices?.length||work.length);i+=3){
      let tri=new Face(at(i),at(i+1),at(i+2))
      if(tri.getArea()<1e-14)continue
      const bbox=new Box().setFromPoints([tri.a,tri.b,tri.c])
      list.push({index:i/3,tri,bbox,mid:bbox.getCenter(new V()),world:new Face(),normal:new V(),epoch:-1})
   }
   function split(array){
      let box=new Box()
      for(const q of array)box.union(q.bbox)
      let node={mesh,box,global:new Box(),epoch:-1,n:array.length}
      if(array.length>5){
         let size=box.getSize(new V())
         const axis=size.x>size.y&&size.x>size.z?'x':size.y>size.z?'y':'z'
         const h=array.length>>1
         array.sort((a,b)=>a.mid[axis]-b.mid[axis])
         node.children=[split(array.slice(0,h)),split(array.slice(h))]
      }else node.leaf=array
      return node
   }
   const root=split(list)
   cache.set(mesh,root);return root
 }
 function bounds(node){
   if(node.epoch!==id){
      node.epoch=id
      node.global.copy(node.box).applyMatrix4(node.mesh.matrixWorld)
   }
   return node.global
 }
 function prep(p,m){
   if(p.epoch!==id){
      p.epoch=id
      p.world.copy(p.tri)
      p.world.a.applyMatrix4(m);p.world.b.applyMatrix4(m);p.world.c.applyMatrix4(m)
      p.world.getNormal(p.normal)
   }
   return p
 }
 function test(a,b,t){
    ray.origin.copy(a);ray.direction.subVectors(b,a)
    return !!ray.intersectTriangle(t.a,t.b,t.c,false,P)&&I.subVectors(P,a).lengthSq()<=ray.direction.lengthSq()+1e-13
 }
 function crosses(u,q){
   const n=q.normal,x=q.world.a
   const da=J.subVectors(u.a,x).dot(n),db=J.subVectors(u.b,x).dot(n),dc=J.subVectors(u.c,x).dot(n)
   return Math.min(da,db,dc)<-1e-8&&Math.max(da,db,dc)>1e-8
 }
 function pair(p,q){
    pairs++
    let a=p.world,b=q.world
    if(!crosses(a,q)||!crosses(b,p))return false
    return test(a.a,a.b,b)||test(a.b,a.c,b)||test(a.c,a.a,b)||test(b.a,b.b,a)||test(b.b,b.c,a)||test(b.c,b.a,a)
 }
 function find(a,b){
    if(!bounds(a).intersectsBox(bounds(b)))return null
    if(!a.leaf&&(b.leaf||a.n>b.n)){
       return find(a.children[0],b)||find(a.children[1],b)
    }
    if(!b.leaf)return find(a,b.children[0])||find(a,b.children[1])
    for(let x of a.leaf){
       const p=prep(x,a.mesh.matrixWorld)
       for(let y of b.leaf)if(pair(p,prep(y,b.mesh.matrixWorld))){
          return {a:a.mesh.name,b:b.mesh.name,tri:[x.index,y.index],pos:P.clone()}
       }
    }
    return null
 }
 function intersect(A,B){
   id++
   for(let x of A){
      if(!x.visible||!x.isMesh)continue
      for(let y of B){
         if(!y.visible||!y.isMesh||x===y)continue
         const hit=find(part(x),part(y))
         if(hit)return hit
      }
   }
   return null
 }
 const meshes=o=>{const out=[];o.traverseVisible(p=>{if(p.isMesh)out.push(p)});return out}
 return {meshes,intersect,get pairs(){return pairs}}
}
module.exports='window.inspectContacts='+inspector.toString()
