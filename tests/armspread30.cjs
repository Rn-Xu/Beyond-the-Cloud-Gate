// Measure against the in-game path, head turn and changing radius. In
// survey mode, try alternate stations on the same articulated body.
const rank=process.argv.includes('--survey')
const steps=process.argv.includes('--long')?772:(rank?243:109)
const station=+process.argv.find(s=>s.startsWith('--at='))?.slice(5)||0
require('./rigsource.cjs')(`
const start=2.451,end=103.097,count=${steps}
const times=Array.from({length:count},(_,i)=>start+(end-start)*i/(count-1))
times.push(9.193333,8.2536,7.82,9.9018,41.341,97.349)
const rows=${rank?'[10.784,12.846,14.315,15.82,17.611,18.84,19.976,21.354,22.741,24.111,25.21,26.49]':'['+station+']'}
const rank=${rank}
const v=()=>new T.Vector3()
const P=v(),toLocal=new T.Matrix4(),a=new T.Matrix4(),scratch=new T.Matrix4()
const results=rows.map(at=>({at,frames:0,number:0,thumb:0,seen:[],worst:42,when:0,minShoulder:42}))
const dynamic=['Cloud mane','Whiskers','Beard'].map(key=>head.getObjectByName(key))
const behind=(o,m)=>{
 const c=o.geometry.attributes.position
 let gap=1e3
 for(let i=3;i<c.count;i+=83){
   P.fromBufferAttribute(c,i).applyMatrix4(m)
   const k=Math.sqrt((P.x*1.027)**2+(P.y*1.015)**2)
   gap=Math.min(gap,Math.max(k-3.419,P.z-7.612,-.693-P.z))
 }
 return gap
}
${rank?'':`const tri=()=>new T.Triangle(v(),v(),v())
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
const edge=v(),r=v(),ray=new T.Ray(v(),v())
function crosses(a,b,c){
 if(Math.sign(c.planar.distanceToPoint(a))===Math.sign(c.planar.distanceToPoint(b)))return false
 ray.origin.copy(a);edge.subVectors(b,a)
 ray.direction.copy(edge).normalize()
 return !!ray.intersectTriangle(c.a,c.b,c.c,false,r)&&r.distanceToSquared(a)<=edge.lengthSq()+1e-14
}
const test=(a,b)=>crosses(a.a,a.b,b)||crosses(a.b,a.c,b)||crosses(a.c,a.a,b)
let pairs=0
function touches(q,node){
 if(!q.box.intersectsBox(node.bounds))return false
 if(!node.tris)return touches(q,node.left)||touches(q,node.right)
 for(let b of node.tris){
    if(!b.box.intersectsBox(q.box))continue
    pairs++
    if(test(q,b)||test(b,q))return true
 }
 return false
}

if(process.argv.includes('--curl'))for(const {paw}of legs)for(const {geometry:g}of paw.children){
   if(!g.morphAttributes.position)continue
   const p=g.attributes.position.array,d=g.morphAttributes.position[0].array
   for(let i=0;i<p.length;i++)p[i]+=d[i]
}
const sets=legs.slice(0,2).map(({paw})=>paw.children.map(o=>[o,split(triangles(o.geometry))]))
const nP=v(),O=new T.Box3(),A=new T.Box3(),q=tri()
q.box=new T.Box3();q.planar=new T.Plane()
const counts={},first={}
const check=(src,name,tree,m,time)=>{
 const p=src.geometry.attributes.position,idx=src.geometry.index.array
 if(!src.geometry.boundingBox)src.geometry.computeBoundingBox()
 A.copy(src.geometry.boundingBox).expandByScalar(.9).applyMatrix4(m)
 if(!A.intersectsBox(tree.bounds))return
 const co=O.copy(tree.bounds).expandByScalar(.334)
 for(let i=0;i<idx.length;i+=3){
   q.a.fromBufferAttribute(p,idx[i]).applyMatrix4(m)
   if(!co.containsPoint(q.a))continue
   q.b.fromBufferAttribute(p,idx[i+1]).applyMatrix4(m)
   q.c.fromBufferAttribute(p,idx[i+2]).applyMatrix4(m)
   q.box.makeEmpty().expandByPoint(q.a).expandByPoint(q.b).expandByPoint(q.c)
   if(!tree.bounds.intersectsBox(q.box))continue
   q.getPlane(q.planar)
   if(touches(q,tree)){
      const key=src.name+' / '+name
      counts[key]=(counts[key]||0)+1
      first[key]??=[time,...q.getMidpoint(nP).toArray()].map(f=>+f.toFixed(3))
      return 1
   }
 }
}
`}
const xq=new T.Quaternion(),w0=v(),sc=v()
for(let t of times){
 world(t)
 toLocal.copy(head.matrixWorld).invert()
 for(let row of results){
    let fail=0
    for(let n=0;n<2;n++){
       const {paw,anchor}=legs[n]
       const b=bones[Math.round((row.at||legs[n].at)/84*(bones.length-1))]
       a.compose(b.position,b.quaternion,anchor.scale).multiply(paw.matrix)
       scratch.multiplyMatrices(toLocal,a)
       const gap=behind(paw.children[0],scratch)
       row.minShoulder=Math.min(row.minShoulder,b.position.distanceTo(head.position))
       if(gap<row.worst){row.worst=gap;row.when=t}
       if(gap<0)row.number++
       if(behind(paw.children[2],scratch)<.016)row.thumb++
       if(!rank){
          for(const [obj,tree] of sets[n]){
             for(let src of dynamic){
                scratch.copy(a).invert().multiply(src.matrixWorld)
                if(check(src,obj.name,tree,scratch,t))fail++
             }
          }
       }
    }
    if(fail){row.frames++;if(row.seen.length<6)row.seen.push(+t.toFixed(3))}
 }
}
for(let o of results){
 for(let k of ['worst','when','minShoulder'])o[k]=+o[k].toFixed(3)
}
console.log(JSON.stringify(rank?results:{samples:times.length,results,counts,first,pairs}))
if(!rank&&process.argv.includes('--check')&&results.some(q=>q.frames))process.exitCode=1
`)
