// Compare the moving, fully articulated crane meshes to the exact pavilion,
// mountain, cup rim and pot. Broad-phase boxes discard wholly clear pairs.
const es=require('esbuild'),T=require('three'),assert=require('node:assert/strict')
const {triangles,split,test}=require('./meshquality.cjs')
const check=process.argv.includes('--check'),long=process.argv.includes('--long'),samples=long?899:141
const js=`
import {T,Batch} from './src/base'
import {crane} from './src/flock'
import {teaShows,mountainMist,cupCycle} from './src/teaspirit'
import {springPot} from './src/springpot'
import {teaBoard,kettleAt} from './src/springtray'
import {pouring,full,bottom} from './src/springpour'
globalThis.teaBirds=(compact,variant)=>{
  const root=new T.Group(),w={pal:{arch:new T.MeshBasicMaterial()},dark:{value:0},maps:{lace:{value:null}},compact}
  w.paintedCrane=crane(w)
  const {p,step,ridge}=mountainMist(w,root,variant?'tea-home':'tea-cloud'),b=new Batch()
  b.compact=compact;springPot(b)
  const pot=b.draw(root,w.pal.arch)
  const tray=new Batch()
  tray.compact=compact
  teaBoard(tray)
  const base=tray.draw(root,w.pal.arch)
  return {root,p,step,ridge,pot,base,teaShows,cupCycle,pouring,bottom,full,birds:p.children.filter(o=>o.isGroup)}
}`
Function(es.buildSync({stdin:{contents:js,resolveDir:process.cwd()},bundle:true,platform:'node',loader:{'.skin':'binary','.png':'dataurl'},write:false,define:{__DEBUG__:'true'}}).outputFiles[0].text)()
const inverse=new T.Matrix4(),m=new T.Matrix4(),box=new T.Box3(),tri=new T.Triangle()
tri.box=new T.Box3();tri.planar=new T.Plane()
const faces=g=>split(triangles(g))
function scan(o,matrix,tree,q){
 const g=o.geometry
 if(!g.boundingBox)g.computeBoundingBox()
 box.copy(g.boundingBox).applyMatrix4(matrix)
 function touches(node){
    if(!box.intersectsBox(node.bounds))return false
    if(!node.tris)return touches(node.left)||touches(node.right)
    return node.tris.some(r=>r.box.intersectsBox(box))
 }
 if(!touches(tree))return false
 const v=g.attributes.position,I=g.index.array
 function meets(node){
    if(!node.bounds.intersectsBox(tri.box))return false
    if(!node.tris)return meets(node.left)||meets(node.right)
    for(let r of node.tris){
       if(!tri.box.intersectsBox(r.box))continue
       q.tested++
       if(test(r,tri)||test(tri,r))return true
    }
    return false
 }
 for(let i=0;i<I.length;i+=3){
    tri.a.fromBufferAttribute(v,I[i]).applyMatrix4(matrix)
    tri.b.fromBufferAttribute(v,I[i+1]).applyMatrix4(matrix)
    tri.c.fromBufferAttribute(v,I[i+2]).applyMatrix4(matrix)
    tri.box.makeEmpty().expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c)
    if(!tri.box.intersectsBox(tree.bounds))continue
    tri.getPlane(tri.planar)
    if(meets(tree))return true
 }
 return false
}
for(let c of [false,true])for(let variant of [true,false]){
 const {root,p,step,ridge,pot,base,birds,teaShows,cupCycle,pouring,bottom,full}=teaBirds(c,variant)
 const hill=faces(ridge.geometry),ceramic=faces(pot.geometry),cup=faces(base.geometry)
 const q={compact:c,variant,samples,refills:0,birds:birds.length,wingframes:0,terrain:0,porcelain:0,spill:0,crossing:0,tested:0,top:0,where:[]}
 const save=(what,t)=>{q[what]++;if(q.where.length<5)q.where.push([what,+t.toFixed(3),...tri.a.toArray().map(x=>+x.toFixed(4))])}
 const transform=new T.Matrix4(),bounds=[new T.Box3(),new T.Box3()]
 function* timeline(){
    for(let i=0;i<samples;i++)yield [2.981+i*13.912/(samples-1),-1]
    const ticks=long?80:20
    for(let start of [3.862,4.146,4.721,4.913,6.022,8.16,10.71,11.9,13.68,14.994,15.43,16.383,16.91,1e4]){
      for(let i=0;i<=ticks;i++)yield [i/ticks,start]
    }
 }
 for(let [t,previous] of timeline()){
    const action=pouring(t)
    const {stamp,fill,amount:u}=cupCycle(t,previous,action.h)
    if(previous>=0){
       q.refills++
       if(check){
         if(t===0)assert.equal(fill,full)
         if(t===1)assert.equal(fill,bottom)
         if(u>.001)assert.equal(fill,full)
         if(t<.012)assert.ok(Math.abs(u-teaShows(previous))<.02)
       }
    }
    pot.position.set(action.x,action.y,action.z);pot.rotation.z=action.a
    step(stamp,u,fill)
    if(!p.visible)continue
    if(check)assert.ok(Math.abs((p.position.y+.00036)-fill)<1e-6)
    root.updateMatrixWorld(true)
    const potInv=inverse.copy(pot.matrixWorld).invert()
    const transform=m.copy(potInv).multiply(p.matrixWorld)
    if(scan(ridge,transform,ceramic,q))save('porcelain',t)
    // The base is intentionally rooted in the fluid. Only the porcelain
    // wall belongs to the cup geometry here.
    if(scan(ridge,p.matrixWorld,cup,q))save('spill',t)
    const local=new T.Matrix4().copy(p.matrixWorld).invert()
    for(let i=0;i<2;i++){
       const bird=birds[i]
       bounds[i].makeEmpty()
       if(!bird.visible)continue
       q.wingframes++
       bird.traverse(o=>{
          if(!o.isMesh)return
          if(scan(o,m.multiplyMatrices(local,o.matrixWorld),hill,q))save('terrain',t)
          if(scan(o,m.multiplyMatrices(potInv,o.matrixWorld),ceramic,q))save('porcelain',t)
          bounds[i].union(box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld))
       })
       q.top=Math.max(q.top,bounds[i].max.y)
    }
    if(bounds[0].intersectsBox(bounds[1]))save('crossing',t)
 }
 console.log(JSON.stringify(q))
 if(check){
   assert.equal(q.birds,2)
   assert.equal(q.terrain+q.porcelain+q.spill+q.crossing,0)
 }
}
