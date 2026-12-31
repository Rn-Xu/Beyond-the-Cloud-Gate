'use strict'
// A vertical prism is more conservative than a single head position.
// Include all four actual tile LODs, the bilinear corner warp, hip,
// detail batch and ridge figures. Triangle/AABB overlap is a lower bound
// on clearance; positive gap is a certificate for the entire 3-D face.
const es=require('esbuild'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),T=require('three')
const code="export {Batch} from './base'; export {rimExtent} from './roofcut';export {roof} from './eaves';export {roofModel} from './rooffire';export {warpedPosition} from './tilekiln';"
const out=es.buildSync({stdin:{contents:code,resolveDir:path.resolve('src')},format:'cjs',platform:'node',bundle:true,write:false,loader:{'.skin':'binary'},external:['three'],define:{__DEBUG__:'true'}})
const lib={}
Function('module','require',out.outputFiles[0].text)(lib,require)
const {Batch,rimExtent,roof,roofModel,warpedPosition}=lib.exports
const matrix=new T.Matrix4(),point=new T.Vector3()
const scenes=[
    ['hall',18.931,9.72,5.36,1,1,6.48,2.897],
    ['high',7.46,5.53,3.043,0,1,0,.665],
    ['side',4.112,4.691,3.814,0,1,0,.665],
    ['stars',3.933,3.78,3.239,1,3,0,.398]
]
const stats={sampled:0,tiles:0,before:[],after:[]}
const seen={}
function piece(result,key,g,X,Z,bed=null){
 const p=g.attributes.position,ix=g.index?.array,layer=result.parts[key]={faces:0,box:0,inside:0,gap:999}
 const count=bed?bed.count:1,n=ix?ix.length:p.count
 const x=new Float64Array(p.count),z=new Float64Array(p.count)
 for(let i=0;i<count;i++){
    if(bed)stats.tiles++
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
    for(let j=0;j<p.count;j++){
       let v=bed?warpedPosition(bed,i,g,j,point,matrix):point.fromBufferAttribute(p,j)
       x[j]=v.x-X;z[j]=v.z-Z
       l=Math.min(l,x[j]);r=Math.max(r,x[j]);t=Math.min(t,z[j]);b=Math.max(b,z[j])
    }
    const dis=Math.max(l-.879,-r-.879,t-.879,-b-.879)
    layer.faces+=n/3;stats.sampled+=n/3
    if(dis>=layer.gap)continue
    for(let f=0;f<n;f+=3){
       const a=ix?ix[f]:f,b=ix?ix[f+1]:f+1,c=ix?ix[f+2]:f+2
       const dl=Math.max(Math.min(x[a],x[b],x[c]),-Math.max(x[a],x[b],x[c]),Math.min(z[a],z[b],z[c]),-Math.max(z[a],z[b],z[c]))-.879
       if(dl<layer.gap)layer.gap=dl
       if(dl<0){
          layer.box++
          if([a,b,c].some(j=>Math.abs(x[j])<.879&&Math.abs(z[j])<.879))layer.inside++
       }
    }
 }
 result.gap=Math.min(result.gap,layer.gap)
 result.box+=layer.box;result.inside+=layer.inside
}
for(let [label,W,D,H,quality,site,X,Z] of scenes){
 for(let k of (site===3?[0,1]:[0])){
   const u=1-.099*k,rw=(W+.72*H)*u,rd=(D+.72*H)*u
   const roomDepth=D*(u-.099),old=Math.min(.699,1-(roomDepth+.083)/rd+.097)
   const revised=rimExtent(rd,roomDepth,Z,.879)
   for(let compact of [false,true]){
      for(let previous of old===revised?[false]:[true,false]){
         const cut=previous?old:revised,detail=!!quality&&k===0
         const rec={label,k,compact,detail,cut,unchanged:old===revised,parts:{},gap:999,box:0,inside:0}
         const b=new Batch();b.detail=new Batch()
         b.site=b.detail.site=site
         b.compact=b.detail.compact=compact
         const state={actors:[],pal:{arch:new T.MeshPhongMaterial()},compact}
         b.clay={w:state,p:new T.Group()}
         roof(b,0,0,0,rw,rd,Math.min(D*.269,H*.704)*u,detail,cut)
         piece(rec,'eaves',b.geo(),X,Z)
         if(b.detail.n)piece(rec,'detail',b.detail.geo(),X,Z)
         for(let [i,f] of (state.ridgeFigures||[]).entries()){
            const g=(seen[f.kind]??=roofModel(f.kind,false))[0].clone().applyMatrix4(f.local)
            piece(rec,'fig'+i,g,X,Z)
         }
         for(let lot of state.kilnRoof?.lots||[])for(let [j,g] of lot.meshes.entries())piece(rec,'side'+lot.side+'lod'+j,g,X,Z,lot.bed)
         stats[previous?'before':'after'].push(rec)
         console.log(previous?'old':'new',label,k,compact?'S':'L',Math.round(cut*1e5),+rec.gap.toFixed(6),rec.box,rec.inside)
      }
   }
 }
}
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/wellrim35.json',JSON.stringify(stats,null,2))
console.log('tested',stats.sampled,'faces',stats.tiles,'tile poses')
if(process.argv.includes('--check')){
 assert(stats.before.some(q=>q.inside&&q.label==='hall'))
 assert.equal(stats.after.length,10)
 for(let r of stats.after)assert.ok(r.gap>.036&&r.box===0,r.label+' '+r.k+' '+r.gap)
}
