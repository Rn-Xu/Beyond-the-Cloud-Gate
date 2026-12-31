'use strict'
// Work with the shipped Batch geometry. Weld only to check the
// topological surface of the stepped stone and each cut flag.
const fs=require('fs'),es=require('esbuild'),assert=require('node:assert/strict'),T=require('three')
const {precompute,pairs}=require('./movingclearance30.cjs')
const txt="export {T,Batch} from './src/base';export * from './src/marketstone';export {lionIndex} from './src/leodistance';export {lionSeat,pearlX,pearlZ} from './src/leoseat';export {sun,jade} from './src/leogate';export {street} from './src/market'"
const mod={}
Function('module','require',es.buildSync({stdin:{contents:txt,resolveDir:process.cwd()},bundle:true,platform:'node',format:'cjs',write:false,external:['three'],define:{__DEBUG__:'true'},loader:{'.png':'dataurl','.skin':'binary'}}).outputFiles[0].text)(mod,require)
const {Batch,lionSeat,lionIndex,sun,jade,dais,street,flagstone}=mod.exports
const I=new T.Matrix4(),A=new T.Vector3(),B=A.clone(),C=A.clone(),D=A.clone()
const information={test:'seven courses of dressed stone, every flag and both lions in all four display meshes',support:[],feet:0,gap:0}
function audit(g){
 const p=g.attributes.position,ids=[],key=new Map(),edges=new Map()
 const ix=g.index.array;let flat=0
 for(let i=0;i<p.count;i++){
    const label=A.fromBufferAttribute(p,i).toArray().map(k=>Math.round(k*1e7)).join('/')
    if(!key.has(label))key.set(label,key.size)
    ids.push(key.get(label))
 }
 for(let i=0;i<ix.length;i+=3){
    const a=A.fromBufferAttribute(p,ix[i]),b=B.fromBufferAttribute(p,ix[i+1]),c=C.fromBufferAttribute(p,ix[i+2])
    if(D.crossVectors(b.sub(a),c.sub(a)).lengthSq()<1e-22)flat++
    for(let j=0;j<3;j++){
       const a=ids[ix[i+j]],b=ids[ix[i+(j+1)%3]]
       const label=Math.min(a,b)*65536+Math.max(a,b)
       let e=edges.get(label)||[0,0];e[0]++;e[1]+=a>b?1:-1
       edges.set(label,e)
    }
 }
 const failures=Array.from(edges.values()).filter(q=>q[0]!==2||q[1]!==0)
 const tree=precompute(g)
 const test=pairs(tree,I,tree,I,(a,b)=>{
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(ids[ix[a.idx+i]]===ids[ix[b.idx+j]])return true
    return false
 },3)
 const n={vertices:key.size,edges:edges.size,tri:ix.length/3,chi:key.size-edges.size+ix.length/3,broken:failures.length,flat,folds:test.hits/2,tried:test.tested}
 if(n.chi!==2||n.broken||n.flat||n.folds)throw Error(JSON.stringify([n,test.where]))
 return n
}
const b=new Batch(),segments=dais(b),geo=b.geo()
geo.computeBoundingBox()
const porcelain=segments.at(-1)
porcelain.computeBoundingBox()
assert.equal(segments.length,7)
information.plinth={...audit(geo),fullHeight:geo.boundingBox.max.y+.147,floor:geo.boundingBox.min.y+.147,mat:porcelain.boundingBox.max.y+.147,objects:segments.length}
const flags=[],walk=[],lane=new Batch()
lane.add=function(g,color,code,...rest){
 if(code===flagstone){
    const piece=g.clone()
    if(this.matrix)piece.applyMatrix4(this.matrix)
    piece.computeBoundingBox()
    flags.push({box:piece.boundingBox,info:audit(piece)})
 }
 return Batch.prototype.add.call(this,g,color,code,...rest)
}
street({b:lane,pad:(...args)=>walk.push(args)})
let minGap=Infinity,excess=0,maxStep=0
const path=walk.slice(0,43)
for(let i=0;i<flags.length;i++){
   const a=flags[i].box,o=a.getCenter(new T.Vector3())
   const [x,y,z,w,d]=path.reduce((p,q)=>Math.abs(q[2]-o.z)<Math.abs(p[2]-o.z)?q:p)
   maxStep=Math.max(maxStep,Math.abs(y-a.max.y))
   excess=Math.max(excess,x-w-a.min.x,a.max.x-x-w,z-d-a.min.z,a.max.z-z-d)
   for(let j=0;j<i;j++){
      const b=flags[j].box
      minGap=Math.min(minGap,Math.max(a.min.x-b.max.x,b.min.x-a.max.x,a.min.z-b.max.z,b.min.z-a.max.z))
   }
}
information.street={flags:flags.length,rows:path.length,excess,maxStep,minGap,tris:flags.reduce((n,f)=>n+f.info.tri,0),tested:flags.reduce((n,f)=>n+f.info.tried,0)}
console.log(information.plinth,information.street)
assert.ok(flags.length>200&&minGap>.0001&&maxStep<.0021&&excess<.005)
for(let d of [-1,1])for(let tier of [0,1,2,3]){
 const b=new Batch(),m={}
 lionSeat(b,d<0?jade:sun,d,tier<3,m)
 const g=b.geo(),p=g.attributes.position,ix=g.index.array,R=tier>0&&tier<3&&lionIndex(g,true,tier-1)
 let feet={},margin=1,near=0,root=.632,v=information.plinth.mat,high=information.plinth.fullHeight
 for(let i=0;i<ix.length;i+=3){
    const face=[0,1,2].map(j=>R?R[ix[i+j]]:ix[i+j])
    if(new Set(face).size<3)continue
    const low=Math.min(...face.map(j=>p.getY(j)+root))
    if(low>high+.001)continue
    for(let j of face){
       const x=p.getX(j),y=p.getY(j)+root,z=p.getZ(j)
       const zone=i>=m.ball?'ball':z<.163?(x<0?'backL':'backR'):(x*d>0?'fore':'other')
       feet[zone]=Math.min(feet[zone]??1,y-v)
       near++
       margin=Math.min(margin,.568-Math.abs(x),.628-Math.abs(z),(1.128-Math.abs(x)-Math.abs(z))*.7071)
    }
 }
 information.support.push({d,tier,feet,near,margin})
 information.feet+=Object.keys(feet).length
 information.gap=Math.max(information.gap,...Object.values(feet).map(Math.abs))
 assert.deepEqual(Object.keys(feet).sort(),['backL','backR','ball','fore'])
 assert.ok(margin>.043&&information.gap<1e-6,JSON.stringify(information.support.at(-1)))
}
console.log(information.feet,information.gap,Math.min(...information.support.map(q=>q.margin)))
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/paving35.json',JSON.stringify(information,null,2))
