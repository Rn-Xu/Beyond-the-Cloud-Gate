// Exact installation audit. All supports are read back from the static
// scene meshes after the normal batching and packing process.
const mobile=process.argv.includes('--mobile'),check=process.argv.includes('--check'),verbose=process.argv.includes('--long')
const {cross}=require('./meshclearance30.cjs')
const {triangles,test,split}=require('./meshquality.cjs')
// Build the support search tree once per ridge. The yes/no query stops
// at a single real surface intersection. Independent sculptures still get
// an exhaustive contact pass below.
function meets(g,tree){
 const pt=g.attributes.position,I=g.index.array
 const q=new T.Triangle()
 q.box=new T.Box3();q.planar=new T.Plane()
 const touch=n=>{
    if(!n.bounds.intersectsBox(q.box))return false
    if(!n.tris)return touch(n.left)||touch(n.right)
    for(let r of n.tris)if(q.box.intersectsBox(r.box)&&(test(q,r)||test(r,q)))return true
    return false
 }
 for(let j=0;j<I.length;j+=3){
    q.a.fromBufferAttribute(pt,I[j]);q.b.fromBufferAttribute(pt,I[j+1]);q.c.fromBufferAttribute(pt,I[j+2])
    q.box.makeEmpty().expandByPoint(q.a).expandByPoint(q.b).expandByPoint(q.c)
    if(!q.box.intersectsBox(tree.bounds)||q.getArea()<1e-10)continue
    q.getPlane(q.planar)
    if(touch(tree))return true
 }
 return false
}
const assert=require('node:assert/strict'),T=require('three'),es=require('esbuild')
const exportCode=`import {roofModel} from './src/rooffire'
globalThis.kiln=Array.from({length:5},(_,kind)=>roofModel(kind))`
Function(es.buildSync({stdin:{contents:exportCode,resolveDir:process.cwd()},bundle:true,platform:'node',write:false,loader:{'.skin':'binary','.png':'dataurl'},define:{__DEBUG__:'true'}}).outputFiles[0].text)()
const boxes=kiln.map(a=>a[0].boundingBox.clone().union(a.at(-1).boundingBox))
require('./browser.cjs')(async p=>{
 const {units,anchors,casts}=await p.evaluate(()=>{
    const {w,T}=dev,anchors=[],indices=new Map(),out=[],casts={samples:0,missed:0,errors:[]}
    const m=new T.Matrix4(),point=new T.Vector3(),ray=new T.Vector3()
    for(let f of w.ridgeFigures){
       const {audit,span,kind}=f
       const key=audit.mesh+'-'+span.join('-')
       let id=indices.get(key)
       if(id===undefined){
          id=anchors.length;indices.set(key,id)
          const shell=w.masonry[audit.mesh],A=shell.geometry
          const idx=A.index.array.slice(...span),first=Math.min(...idx)
          const positions=Array.from(A.attributes.position.array.subarray(first*3,Math.max(...idx)*3+3))
          const indices0=Array.from(idx,m=>m-first)
          anchors.push({positions,index:indices0,m:shell.matrixWorld.toArray()})
       }
       const target=[.061,.052,.018,.023,.067][kind],height=[.39,.512,.171,.21,.22][kind]
       for(const x of [-.18,-.061,0,.061,.18]){
          const k=kind<2?.266:.127
          point.set(k*x,1.618,target).applyMatrix4(f.m)
          ray.set(k*x,.08,target).applyMatrix4(f.m).sub(point)
          const gap=w.collision.cast(point.x,point.y,point.z,ray,1,0)
          casts.samples++
          if(gap>.9999){
             if(casts.errors.length<8)casts.errors.push([out.length,f.p.name,kind,x,gap])
             casts.missed++
          }
       }
       out.push({kind,m:f.m.toArray(),site:f.p.name,slot:id})
    }
    return {units:out,anchors,casts}
 })
 let count=0,near=0,seated=0,loose=[],objects=[],hits=0,clips=[],mated=0,sites={},kinds=[0,0,0,0,0]
 const rigid=anchors.map(q=>new T.BufferGeometry().setIndex(q.index).setAttribute('position',new T.Float32BufferAttribute(q.positions,3)).applyMatrix4(new T.Matrix4().fromArray(q.m)))
 const trees=rigid.map(g=>split(triangles(g)))
 function at(g,m){
    const h=new T.BufferGeometry().setIndex(g.index)
    h.setAttribute('position',g.attributes.position.clone())
    return h.applyMatrix4(m)
 }
 for(let f of units){
    const {kind,site,slot}=f
    sites[site]=(sites[site]||0)+1
    kinds[kind]++
    const m=new T.Matrix4().fromArray(f.m),box=boxes[kind].clone().applyMatrix4(m)
    const fine=at(kiln[kind][0],m)
    const base=trees[slot]
    for(let tier of verbose?[0,1,2,3]:[0,3]){
       const hit=meets(tier===0?fine:at(kiln[kind][tier],m),base)
       count++
       if(hit)seated++
       else loose.push([objects.length,site,kind,tier,slot])
    }
    for(let q of objects){
       mated++
       if(!q.box.intersectsBox(box))continue
       near++
       const contact=cross(fine,at(kiln[q.kind][0],q.m),1)
       if(contact.hits){
          hits+=contact.hits
          clips.push([objects.length,objects.indexOf(q),site,kind,q.kind,contact.hits,...contact.where])
       }
    }
    objects.push({box,m,kind})
 }
 const report={figures:units.length,anchors:anchors.length,counts:sites,kinds,tris:kiln.map(models=>models.map(g=>g.index.count/3)),
    seated,count,loose:loose.slice(0,24),pairs:mated,near,hits,clips:clips.slice(0,16),casts}
 console.log(JSON.stringify(report))
 if(check){
    assert.ok(units.length>120&&Object.keys(sites).length>=7&&kinds.every(q=>q>=1))
    assert.equal(seated,count,'ornament missing support')
    assert.equal(hits,0,'figures touch')
    assert.equal(casts.missed,0,'collision ray missed')
 }
},{mobile})
