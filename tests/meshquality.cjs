const T=require('three')
const v=()=>new T.Vector3(),tri=()=>new T.Triangle(v(),v(),v())
function triangles(g,range){
 const A=g.attributes.position,idx=g.index.array
 const result=[]
 for(let i=range?.[0]||0;i<(range?.[1]||idx.length);i+=3){
    const q=tri()
    q.a.fromBufferAttribute(A,idx[i])
    q.b.fromBufferAttribute(A,idx[i+1])
    q.c.fromBufferAttribute(A,idx[i+2])
    if(q.getArea()<1e-10)continue
    q.box=new T.Box3().setFromPoints([q.a,q.b,q.c])
    q.idx=i;q.planar=q.getPlane(new T.Plane())
    result.push(q)
 }
 return result
}
function split(tris){
 const bounds=new T.Box3()
 for(let q of tris)bounds.union(q.box)
 if(tris.length<9)return {bounds,tris}
 const box=bounds.getSize(v()),axis=box.x>box.y?(box.x>box.z?'x':'z'):(box.y>box.z?'y':'z')
 const h=Math.floor(tris.length/2)
 tris.sort((p,q)=>(p.box.max[axis]+p.box.min[axis])-(q.box.max[axis]+q.box.min[axis]))
 return {bounds,left:split(tris.slice(0,h)),right:split(tris.slice(h))}
}
const edge=v(),r=v(),P=v(),ray=new T.Ray(v(),v())
function crosses(a,b,c){
 if(Math.sign(c.planar.distanceToPoint(a))===Math.sign(c.planar.distanceToPoint(b)))return false
 ray.origin.copy(a);edge.subVectors(b,a)
 ray.direction.copy(edge).normalize()
 return !!ray.intersectTriangle(c.a,c.b,c.c,false,r)&&r.distanceToSquared(a)<=edge.lengthSq()+1e-14
}
const test=(a,b)=>crosses(a.a,a.b,b)||crosses(a.b,a.c,b)||crosses(a.c,a.a,b)

function inspect(name,g){
 const idx=g.index.array
 const tris=triangles(g),tree=split(tris)
 let pairs=0,hits=0,first=[],flips=0,worst=1,invalid=0
 const A=v(),ctr=v(),N=g.attributes.normal
 function touches(q,node){
   if(!q.box.intersectsBox(node.bounds))return
   if(!node.tris){touches(q,node.left);touches(q,node.right);return}
   for(let b of node.tris){
      if(b.idx<=q.idx||!b.box.intersectsBox(q.box))continue
      let adjacent=false
      for(let j=0;j<3;j++)for(let k=0;k<3;k++)if(idx[b.idx+k]===idx[q.idx+j])adjacent=true
      if(adjacent)continue
      pairs++
      if(test(q,b)||test(b,q)){
         hits++
         if(first.length<6)first.push([q.idx,b.idx,...q.getMidpoint(ctr).toArray().map(x=>+x.toFixed(4))])
      }
   }
 }
 for(const tri of tris){
   touches(tri,tree)
   const avg=ctr.set(0,0,0)
   for(let j=0;j<3;j++)avg.add(A.fromBufferAttribute(N,idx[tri.idx+j]))
   const dot=tri.planar.normal.dot(avg.normalize())
   if(dot<0)flips++
   worst=Math.min(worst,dot)
   if(!Number.isFinite(dot))invalid++
 }
 const collapsed=idx.length/3-tris.length
 const s={name,triangles:tris.length,pairs,hits,first,flips,worst,invalid,collapsed}
 console.log(JSON.stringify(s))
 if(process.argv.includes('--check')&&(hits||flips||collapsed||invalid))process.exitCode=1
 return s
}

module.exports={inspect,test,triangles,split}
