const builder=require('esbuild')
const compact=process.argv.includes('--mobile'),long=process.argv.includes('--long')
const body=`
import * as T from 'three'
import {visage} from './src/longface'
const w={scene:new T.Scene,compact:${compact},dark:{value:0},maps:{glow:null}}
const a=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
const model=visage(w,{scute:a,metal:a,shine:a,hair:a,satin:a})
const root=model.p,get=k=>root.getObjectByName(k)
const face=get('Facial plates and snout')
root.updateMatrixWorld(true)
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
const shell=(name,id)=>{
 const m=get(name),g=m.geometry,A=g.attributes.position,i=g.index.array,start=g.partStarts[id],end=g.partStarts[id+1]||A.count
 const tris=triangles(g).filter(q=>i[q.idx]>=start&&i[q.idx]<end)
 const q=v(),r=v(),ray=new T.Ray(v(),v().set(.99667,.03322,.07492).normalize())
 return p=>{
    ray.origin.copy(p)
    let hits=0,gap=1e4
    for(let tri of tris){
       if(ray.intersectsBox(tri.box)&&ray.intersectTriangle(tri.a,tri.b,tri.c,false,r))hits++
       if(tri.box.distanceToPoint(p)<Math.sqrt(gap))gap=Math.min(gap,tri.closestPointToPoint(p,q).distanceToSquared(p))
    }
    return (hits%2?1:-1)*Math.sqrt(gap)
 }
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
const headShell=shell('Facial plates and snout',0),chinShell=shell('Jade jaw',1)
let anchors=0,least={},gaps=0
for(let name of ['Cloud mane','Beard','Whiskers']){
 const o=get(name),g=o.geometry,A=g.attributes.position
 const shellFn=name==='Beard'?chinShell:headShell
 const points=[]
 for(let [i,start] of g.partStarts.entries()){
    const p=v().fromBufferAttribute(A,start)
    if(name==='Whiskers'){
       const pts=[]
       for(let k=start;k<A.count&&g.attributes.uv.getY(k)===0;k++)pts.push(v().fromBufferAttribute(A,k))
       p.set(0,0,0)
       for(let a of pts)p.addScaledVector(a,1/pts.length)
    }
    points.push(p)
 }
 // Re-evaluate the animated root if there is any sway at its origin.
 let min=99
 for(let [i,p] of points.entries()){
    const fit=shellFn(p)
    anchors++
    if(fit<.01)gaps++
    min=Math.min(min,fit)
 }
 least[name]=+min.toFixed(5)
}
const ears=face.userData.ears
const g=face.geometry
const surfaces=ears.flatMap(e=>{
   const stage=triangles(g,[e.lo,e.hi])
   for(let t of stage)t.progress=g.attributes.uv.getY(g.index.array[t.idx])
   return stage
})
let maxRim=0,rimVertices=0
const lens=get('Amber eyes and forehead stone').geometry.attributes.position
for(const [a,b,n] of face.userData.limbus){
   for(let i=0;i<n;i++){
      const p0=v().fromBufferAttribute(g.attributes.position,a+i),p1=v().fromBufferAttribute(lens,b+i)
      maxRim=Math.max(maxRim,p0.distanceTo(p1))
      rimVertices++
   }
}
const report={anchors,gaps,least,rimVertices,maxRim}
const poses=${long?60:9}
const wing=['Cloud mane','Carved antlers and gold inlay','Whiskers']
for(let key of wing){
 const o=get(key),geo=o.geometry,idx=geo.index.array
 const starts=geo.partStarts,list=triangles(geo)
 const target=surfaces.filter(q=>q.progress>.27),node=split(target)
 let hits=0,contacts=0,types={},cases=0,peak=0,first={}
 const near=node.bounds.clone().expandByScalar(.527),local=list.filter(q=>q.box.intersectsBox(near))
 const A=geo.attributes.position
 for(let j=0;j<(key.startsWith('Carved')?1:poses);j++){
    model.update(j*2*Math.PI/(1.776*1.221*poses),.31)
    let current=0
    for(let q of local){
       q.a.fromBufferAttribute(A,idx[q.idx])
       q.b.fromBufferAttribute(A,idx[q.idx+1])
       q.c.fromBufferAttribute(A,idx[q.idx+2])
       q.box.makeEmpty().expandByPoint(q.a).expandByPoint(q.b).expandByPoint(q.c)
       q.getPlane(q.planar)
       cases++
       if(!touches(q,node))continue
       const id=starts.findLastIndex(n=>n<=idx[q.idx])
       types[id]=(types[id]||0)+1
       first[id]??=q.a.toArray().map(a=>+a.toFixed(2))
       hits++;current++
    }
    if(current)contacts++
    peak=Math.max(current,peak)
 }
 report[key]={hits,peak,cases,contacts,types,first}
}
console.log(JSON.stringify({poses,pairs,...report}))
if(process.argv.includes('--check')&&(maxRim>1e-6||rimVertices<194||gaps!==0||wing.some(key=>report[key].hits)||least.Beard<=0))process.exitCode=1
`
Function(builder.buildSync({stdin:{contents:body,resolveDir:process.cwd()},bundle:true,write:false,platform:'node',define:{__DEBUG__:'true'},loader:{'.skin':'binary'}}).outputFiles[0].text)()
