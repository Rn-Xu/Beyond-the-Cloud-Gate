'use strict'
// Compile the same Batch builders as the game. No screen-space tests. Transform
// each tile by its actual 4th corner and include the hip figurines and drops.
const es=require('esbuild'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {triangles,test,split}=require('./meshquality.cjs')
const code="export {T,Batch} from './base'; export {rimExtent} from './roofcut'; export {moonBeam,moonLeaf} from './moonbeam'; export {roof} from './eaves'; export {roofModel} from './rooffire'; export {warpedPosition} from './tilekiln';"
const out=es.buildSync({stdin:{contents:code,resolveDir:path.resolve('src')},format:'cjs',platform:'node',bundle:true,write:false,loader:{".skin":"binary"},define:{__DEBUG__:'true'}})
const lib={}
new Function('module','require',out.outputFiles[0].text)(lib,require)
const {T,Batch,moonBeam,moonLeaf,roof,roofModel,warpedPosition}=lib.exports
const W=18.931,D=9.72,H=5.36,cz=-3.742,R=D*.269,y=1.814+H+.06,h=y+R*.679+.263
const w=W*.901,d=D*.901,outer=W+H*.72,depth=D+H*.72,cut=lib.exports.rimExtent(depth,d,2.897,.879)
const v=()=>new T.Vector3(),rnd=x=>+x.toFixed(6),xyz=a=>a.toArray().map(rnd)
const from=v(),to=v(),a=v(),b=v(),c=v(),e=v(),probe=v(),t1=v(),t2=v(),tmp=v()
const full=(x,s)=>s?x.c:x.a,limit=x=>Math.min(1,Math.max(0,x))
let q2,co
function hit(p,q){
 const l=p.distanceToSquared(q)
 if(l<q2){q2=l;from.copy(p);to.copy(q)}
}
function lines(A,B,C,D){
 a.subVectors(B,A);b.subVectors(D,C);c.subVectors(A,C)
 const j=a.dot(a),k=b.dot(b),l=a.dot(b),u=a.dot(c),r=b.dot(c),det=j*k-l*l
 let s=det>1e-26?limit((l*r-k*u)/det):0
 let t=(l*s+r)/k
 if(t<0){t=0;s=limit(-u/j)}
 else if(t>1){t=1;s=limit((l-u)/j)}
 hit(t1.copy(A).addScaledVector(a,s),t2.copy(C).addScaledVector(b,t))
}
function distance(A,B){
 q2=Infinity
 if(test(A,B)||test(B,A)){from.copy(A.a);to.copy(B.a);return 0}
 const P=[A.a,A.b,A.c],Q=[B.a,B.b,B.c]
 for(let i=0;i<3;i++){
    hit(P[i],B.closestPointToPoint(P[i],probe))
    hit(A.closestPointToPoint(Q[i],probe),Q[i])
    for(let j=0;j<3;j++)lines(P[i],P[(i+1)%3],Q[j],Q[(j+1)%3])
 }
 return Math.sqrt(q2)
}
function scan(parts,model){
 const boxes=parts.map(({g})=>{g.computeBoundingBox();return g.boundingBox})
 const region=new T.Box3()
 for(const box of boxes)region.union(box)
 const tol=.36
 region.expandByScalar(tol)
 const items=[]
 for(let i=0;i<parts.length;i++){
   const {g}=parts[i]
   for(let t of triangles(g)){
     t.detail=i;t.part=0
     if(g.partStarts){const vertex=g.index.getX(t.idx);let lo=0,hi=g.partStarts.length
       while(hi-lo>1){const mid=(hi+lo)>>1;if(g.partStarts[mid]<=vertex)lo=mid;else hi=mid}
       t.part=lo
     }
     items.push(t)
   }
 }
 const tree=split(items),box=new T.Box3()
 const results={},groups={}
 function gather(batch,tag){
   if(!batch.length)return
   const result=results[tag]??={tris:0,pairs:0,hits:0,gap:tol,sides:{},segments:{}}
   result.tris+=batch.length
   for(const tri of batch){
     const m=tri.getMidpoint(tmp),side=(m.x<0?'L':'R')+(m.z<cz?'B':'F')
     const q=result.sides[side]??={gap:tol,hits:0}
     box.copy(tri.box).expandByScalar(Math.max(q.gap,1e-7))
     function visit(node){
       if(!box.intersectsBox(node.bounds))return
       if(!node.tris){visit(node.left);visit(node.right);return}
       for(const site of node.tris){
          if(!box.intersectsBox(site.box))continue
          ++result.pairs
          const gap=distance(site,tri)
          const id=site.detail+':'+site.part
          if(gap<1e-7){
             result.hits++;q.hits++
             const seg=result.segments[id]??={hits:0,bounds:new T.Box3()}
             seg.hits++;seg.bounds.union(site.box)
          }
          if(gap<q.gap){
            q.gap=gap;q.part=id;q.at=xyz(from);q.onto=xyz(to)
            box.copy(tri.box).expandByScalar(Math.max(gap,1e-7))
          }
          if(gap<result.gap)result.gap=gap
       }
     }
     visit(tree)
   }
 }
 for(const {tag,g} of model.fixed)gather(triangles(g).filter(t=>region.intersectsBox(t.box)),tag)
 let tileTotal=0
 for(const collection of model.lots){
   for(const o of [collection.bed,...collection.ends]){
     const tag=o===collection.bed?'ceramic':'ends'
     o.computeBoundingBox()
     if(!region.intersectsBox(o.boundingBox))continue
     const g=o.geometry,a=g.attributes.position,row=g.clone(),mat=new T.Matrix4(),p=row.attributes.position
     for(let id=0;id<o.count;id++){
        if(o===collection.bed)tileTotal++
        box.makeEmpty();o.getMatrixAt(id,mat)
        for(let i=0;i<a.count;i++){
           if(tag==='ceramic')warpedPosition(o,id,g,i,tmp,mat)
           else tmp.fromBufferAttribute(a,i).applyMatrix4(mat)
           p.setXYZ(i,tmp.x,tmp.y,tmp.z);box.expandByPoint(tmp)
        }
        if(region.intersectsBox(box))gather(triangles(row),tag)
     }
   }
 }
 for(const [k,o]of Object.entries(results)){
    for(const val of Object.values(o.segments)){
       const B=val.bounds;val.bounds=[xyz(B.min),xyz(B.max)]
    }
 }
 return {faces:items.length,tileTotal,results}
}
function measure(compact){
 const make=()=>{const b=new Batch();b.detail=new Batch();b.site=b.detail.site=1;b.compact=b.detail.compact=compact;return b}
 const beam=make(),lower=make(),state={actors:[],pal:{arch:new T.MeshPhongMaterial()},compact}
 lower.clay={w:state,p:new T.Group()}
 roof(lower,0,y,cz,outer,depth,R,true,cut)
 const fixed=[{tag:'hip',g:lower.geo()}]
 if(lower.detail.n)fixed.push({tag:'fine',g:lower.detail.geo()})
 const sets={}
 for(const f of state.ridgeFigures){
   const g=(sets[f.kind]??=roofModel(f.kind,false))[0].clone().applyMatrix4(f.local)
   fixed.push({tag:'figure',g})
 }
 moonBeam({b:beam},0,h,cz,w,d)
 const parts=[{g:beam.geo()},{g:beam.detail.geo()}],lots=state.kilnRoof.lots
 const results=scan(parts,{fixed,lots})
 return {compact,elevation:h,halfWidth:w*.5+.253,halfDepth:d*.5+.371,figures:state.ridgeFigures.length,beds:lots.length,...results}
}
if(require.main===module){
 const records=[measure(false),measure(true)]
 console.log(JSON.stringify(records))
 if(process.argv.includes('--check'))for(const r of records){
    assert.equal(r.figures,12)
    assert.equal(r.beds,4)
    assert(r.tileTotal>200&&r.faces>1000)
    for(const t of Object.values(r.results))assert(t.gap>.006&&t.hits===0)
 }
}
module.exports={measure,distance}
