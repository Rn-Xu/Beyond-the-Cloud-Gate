// A second test independent of the game's sweep grid. Intersect the CPU
// triangles of the opaque blade and sheath against summit timber and rock.
// Runs only in a diagnostic page. Static vertices stay in model space.
// Transparent ribbons, flexible needles, and sub-frame contacts are outside
// its scope. The game never imports this script.
'use strict'
function summitTrace({T,w}){
  const V=()=>new T.Vector3(), A=V(),B=V(),C=V(),box=()=>new T.Box3()
  const area=box().set(V().set(-116,20,32),V().set(-88,42,60))
  const cache=new WeakMap(),fixed=[]
  const out={fixed:[],samples:0,meshes:0,movableFaces:0,checkedNodes:0,overlap:0,pairs:0,hits:0,first:[],gaps:[],closest:null,skipped:[]}
  function split(list){
     const b=box()
     for(const t of list)b.union(t.box)
     if(list.length<=10)return {b,list}
     const size=b.getSize(A),axis=size.x>=size.y&&size.x>=size.z?'x':size.y>=size.z?'y':'z'
     list.sort((a,c)=>a.box.min[axis]+a.box.max[axis]-c.box.min[axis]-c.box.max[axis])
     const k=list.length>>1
     return {b,left:split(list.slice(0,k)),right:split(list.slice(k))}
  }
  function collect(o,terrain){
     const g=o.geometry,p=g.attributes.position,ix=g.index?.array,n=ix?.length||p.count
     const tris=[],range=g.drawRange
     const read=(i,v)=>{
        o.getVertexPosition(ix?ix[i]:i,v)
        if(terrain)v.applyMatrix4(o.matrixWorld)
     }
     const filter=box()
     for(let i=range.start;i+2<Math.min(n,range.start+range.count);i+=3){
        read(i,A);read(i+1,B);read(i+2,C)
        if(terrain&&!filter.setFromPoints([A,B,C]).intersectsBox(area))continue
        const t=new T.Triangle(A.clone(),B.clone(),C.clone())
        if(t.getArea()<1e-12)continue
        t.box=box().setFromPoints([t.a,t.b,t.c]);t.idx=i/3
        tris.push(t)
     }
     if(terrain)out.fixed.push([o.name,tris.length])
     else out.movableFaces+=tris.length
     return tris.length?split(tris):null
  }
  for(const o of w.masonry){
     if(!o.name.includes('松干与盘根')&&!o.name.includes('近岭 · 石壁'))continue
     o.updateWorldMatrix(true,false)
     const root=collect(o,true)
     if(!root)throw Error('Missing summit geometry '+o.name)
     fixed.push({name:o.name,root})
  }
  if(fixed.length!==2)throw Error('Unexpected scenery count')
  const ray=new T.Ray(),edge=V(),hit=V(),toWorld=new T.Triangle(),bbox=box()
  function cut(a,b,t){
     const span=edge.subVectors(b,a).length()
     if(span<1e-11)return false
     ray.origin.copy(a);ray.direction.copy(edge).multiplyScalar(1/span)
     return !!ray.intersectTriangle(t.a,t.b,t.c,false,hit)&&hit.distanceTo(a)<=span+1e-10
  }
  const pierce=(s,t)=>cut(s.a,s.b,t)||cut(s.b,s.c,t)||cut(s.c,s.a,t)
  function cross(s,t){return pierce(s,t)||pierce(t,s)}
  const diagnostic=new T.Triangle(V(),V().set(0,1,0),V().set(1,0,0))
  const sample=new T.Triangle(V().set(.2,.2,-.9),V().set(.2,.2,.8),V().set(.3,.2,.8))
  if(!cross(diagnostic,sample))throw Error('Contact self-check failed')
  sample.a.z=.11
  if(cross(diagnostic,sample))throw Error('Near miss self-check failed')
  function move(a,matrix,step){
     if(a.step!==step){
        a.step=step
        if(!a.world)a.world=box()
        a.world.copy(a.b).applyMatrix4(matrix)
     }
     return a.world
  }
  function compare(a,b,o,name,frame,serial){
     const m=o.matrixWorld,bd=move(a,m,serial)
     out.checkedNodes++
     if(!bd.intersectsBox(b.b))return
     if(!b.list&&(a.list||bd.getSize(A).lengthSq()<b.b.getSize(B).lengthSq())){
        compare(a,b.left,o,name,frame,serial);compare(a,b.right,o,name,frame,serial)
     }else if(!a.list){
        compare(a.left,b,o,name,frame,serial);compare(a.right,b,o,name,frame,serial)
     }else{
        out.overlap++
        for(const q of a.list){
           toWorld.a.copy(q.a).applyMatrix4(m);toWorld.b.copy(q.b).applyMatrix4(m);toWorld.c.copy(q.c).applyMatrix4(m)
           bbox.setFromPoints([toWorld.a,toWorld.b,toWorld.c])
           if(!bbox.intersectsBox(b.b))continue
           for(const t of b.list){
              if(!t.box.intersectsBox(bbox))continue
              out.pairs++
              if(!cross(toWorld,t))continue
              out.hits++
              if(out.first.length<8)out.first.push([frame,o.name,q.idx,name,t.idx,hit.toArray()])
           }
        }
     }
  }
  function nearest(root,p,r){
     if(root.b.distanceToPoint(p)>r)return r
     if(!root.list){
        if(root.left.b.distanceToPoint(p)<root.right.b.distanceToPoint(p))
            return nearest(root.right,p,nearest(root.left,p,r))
        return nearest(root.left,p,nearest(root.right,p,r))
     }
     for(const t of root.list){
        if(t.box.distanceToPoint(p)>r)continue
        t.closestPointToPoint(p,hit)
        r=Math.min(r,p.distanceTo(hit))
     }
     return r
  }
  const tip=V()
  function observe(j,frame){
     if(Math.hypot(j.pos.x+102,j.pos.z-46)>7.9||j.pos.y>35.8||!w.blade.carrier.visible)return
     w.blade.carrier.updateWorldMatrix(true,true)
     out.samples++
     for(const part of [w.blade.o,w.blade.sheath]){
       part.traverseVisible(o=>{
          if(!o.isMesh||!o.geometry||o.material.transparent||o.material.visible===false)return
          if(o.isInstancedMesh||o.isSkinnedMesh||o.morphTargetInfluences?.length){
             if(!out.skipped.includes(o.uuid))out.skipped.push(o.uuid)
             return
          }
          const g=o.geometry,stored=cache.get(g)
          if(!stored||stored.v!==g.attributes.position.version||stored.i!==g.index?.version){
             cache.set(g,{v:g.attributes.position.version,i:g.index?.version,root:collect(o,false)})
          }
          const tree=cache.get(g).root
          if(!tree)return
          out.meshes++
          for(const r of fixed)compare(tree,r.root,o,r.name,frame,out.meshes)
       })
     }
     tip.set(0,0,-5.66).applyMatrix4(w.blade.o.matrixWorld)
     const row=[frame,...fixed.map(r=>+nearest(r.root,tip,Infinity).toFixed(6))]
     out.gaps.push(row)
     if(!out.closest||Math.min(row[1],row[2])<Math.min(out.closest[1],out.closest[2]))out.closest=row
  }
  return {out,observe}
}
