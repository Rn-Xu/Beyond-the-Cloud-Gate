'use strict'
// The reference exposes identical cell contents but no cached cluster bounds.
// Compare query results in source order, including overlap between cells,
// short final clusters, a small non-unit door pivot, and slender railings.
const fs=require('node:fs'),assert=require('node:assert/strict'),es=require('esbuild')
const label=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'rail'
async function main(){
 const js="export {sweeper} from './src/hulls'; export {T} from './src/base'"
 const out=await es.build({stdin:{contents:js,resolveDir:process.cwd()},bundle:true,platform:'node',format:'cjs',write:false,define:{__DEBUG__:'true'}})
 const obj={exports:{}}
 Function('module','require',out.outputFiles[0].text)(obj,require)
 const {T,sweeper}=obj.exports
 const refPath=process.env.HULL_PRIOR
 let reference=sweeper
 if(refPath){
    const prev=es.buildSync({entryPoints:[refPath],bundle:true,write:false,format:'cjs',platform:'node',define:{__DEBUG__:'true'}})
    const old={exports:{}}; Function('module','require',prev.outputFiles[0].text)(old,require)
    reference=old.exports.sweeper
 }
 const grid=new Map(),range=x=>Math.floor(x/2.25),key=(x,y,z)=>x*65536+y*256+z
 const data=[]
 function line(x,y,z,X,Y,Z,a,b,c){
    const id=data.length
    const x1=Math.min(x,X,a),y1=Math.min(y,Y,b),z1=Math.min(z,Z,c)
    const x2=Math.max(x,X,a),y2=Math.max(y,Y,b),z2=Math.max(z,Z,c)
    data.push(x1,y1,z1,x2,y2,z2,x,y,z,X-x,Y-y,Z-z,a-x,b-y,c-z)
    for(let i=range(x1);i<=range(x2);i++)for(let j=range(y1);j<=range(y2);j++)for(let k=range(z1);k<=range(z2);k++){
       const id0=key(i,j,k)
       if(!grid.has(id0))grid.set(id0,[])
       grid.get(id0).push(id)
    }
 }
 function mesh(g,x,y,z,rx,ry,rz){
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z)
    const p=g.attributes.position.array,q=g.index.array
    for(let i=0;i<q.length;i+=3){
       const a=q[i]*3,b=q[i+1]*3,c=q[i+2]*3
       line(p[a],p[a+1],p[a+2],p[b],p[b+1],p[b+2],p[c],p[c+1],p[c+2])
    }
 }
 for(let i=-5;i<=5;i++){
    mesh(new T.CylinderGeometry(.091,.119,1.46,27,4),i*.642,.731,-.037,0,.21*i,0)
    mesh(new T.SphereGeometry(.141,19,11),i*.642,1.526,-.037,0,.354*i,0)
 }
 for(let y of [.316,1.198])mesh(new T.BoxGeometry(7.5,.107,.133,46,2,4),0,y,-.037,0,0,0)
 mesh(new T.BoxGeometry(.145,3.388,1.083,3,13,6),1.156,1.764,.639,0,.693,0)
 mesh(new T.BoxGeometry(8,.112,5,19,3,18),0,-.056,0,0,0,0)
 mesh(new T.TorusGeometry(.981,.122,17,79),-.667,2.231,-1.096,0,.417,.142)
 for(let i=0;i<29;i++)line(.014+i*.015,.825,2.25,.012,.838,2.25,.012,.951,2.253)
 const bank=Float32Array.from(data),count=bank.length/15
 const original=reference(refPath?grid:{get:k=>grid.get(k),values:()=>[]},key,range,bank,count)
 const fast=sweeper(grid,key,range,bank,count)
 let seed=72494321,roll=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const P=new T.Vector3(),part={obj:new T.Object3D(),center:new T.Vector3(),radius:new T.Vector3()}
 let ticks=0,close=0,inside=0,diff=0,unmoved=0
 // Keep the random approach sample intact. Add explicit sub-mm starts on
 // the outer face of the upper rail, including the transverse seams.
 for(let i=0;i<13184;i++){
    const s=i%11===0?.151:i%127===0?.0001:.06+roll()*1.423
    P.set(i%43?roll()*6-3:0,i%37?.1+roll()*3.11:1.198,i%41?roll()*4.3-2.08:2.25)
    part.obj.position.copy(P).add(new T.Vector3(.842*roll()-.421,.661*roll()-.53,.351*roll()-.036))
    part.obj.scale.setScalar(s)
    part.obj.rotation.set(roll()*3.14-1.57,roll()*Math.PI*2,roll()*Math.PI,'YXZ')
    part.obj.updateMatrixWorld()
    part.center.set(roll()*.116-.058,roll()*.087-.052,-(roll()*4.683+.093))
    part.radius.set(i%3===0?.951:.072,.04+roll()*.105,.26+roll()*.778)
    if(i>=12800){
       P.set(-3.68+7.36*(i-12800)/383,1.198,.0295+1e-5*(i%11))
       part.obj.position.copy(P);part.obj.rotation.set(0,0,0)
       part.obj.scale.setScalar(.832);part.obj.updateMatrixWorld()
       part.center.set(0,0,-.867);part.radius.set(.341,.131,.147)
    }
    const b=i>=12800?1:i%7===0?.036:i%113===0?0:i%2?1:roll()
    const orig=original(P,part,b),out=fast(P,part,b)
    if(!Number.isFinite(out)||!Object.is(out,orig))diff++
    if(out===b)unmoved++
    else if(out===0)inside++
    else close++
    ticks++
 }
 const report={prior:!!refPath,triangles:count,cells:grid.size,largest:Math.max(...[...grid.values()].map(v=>v.length)),ticks,inside,close,unmoved,diff}
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify(report,null,2))
 console.log('Swept railings',report)
 assert(!diff&&inside>120&&close>1800&&unmoved>1800)
}
main().catch(e=>{console.error(e);process.exitCode=1})
