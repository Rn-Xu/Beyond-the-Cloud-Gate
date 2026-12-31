'use strict'
// Intersect the actual Float32 carrier with every proposed plane. Normalize
// each contour by the ellipse's two axes. Bound the entire segment (including
// interiors, also at the short edge of the nuchal notch), not just samples.
const es=require('esbuild'),fs=require('fs'),T=require('three'),assert=require('node:assert/strict')
const mod={};Function('module','require',es.buildSync({stdin:{contents:
 "export {turtleShell,aoPort} from './src/ao';export {Batch} from './src/base';export {slates,undershell} from './src/fairshade'",resolveDir:process.cwd()},bundle:true,platform:'node',format:'cjs',write:false,external:['three'],define:{__DEBUG__:'true'},loader:{'.png':'dataurl','.skin':'binary'}}).outputFiles[0].text)(mod,require)
const {turtleShell,Batch,aoPort,slates,undershell}=mod.exports
const report=[]
for(let compact of [false,true]){
 const body=new Batch()
 turtleShell({w:{compact}},{body,metal:new Batch(),tiles:new Batch(),fine:new Batch(),marks:new Batch()})
 const g=body.geo(),idx=g.index.array,pos=g.attributes.position,v=[0,1,2].map(()=>new T.Vector3())
 for(let [h,u,w] of slates){
    const y=h-aoPort.y
    let least=Infinity,minMm=Infinity,segments=0,ray=0
    for(let i=0;i<idx.length;i+=3){
       const cuts=[]
       v.forEach((p,j)=>p.fromBufferAttribute(pos,idx[i+j]))
       for(let j=0;j<3;j++){
          const a=v[j],b=v[(j+1)%3]
          if((a.y>y)===(b.y>y))continue
          const t=(y-a.y)/(b.y-a.y)
          cuts.push(new T.Vector2((a.x+(b.x-a.x)*t)/u,(a.z+(b.z-a.z)*t)/w))
       }
       if(!cuts.length)continue
       assert.equal(cuts.length,2);segments++
       const [a,b]=cuts,d=b.clone().sub(a)
       const t=T.MathUtils.clamp(-a.dot(d)/(d.lengthSq()||1),0,1)
       const r=a.clone().addScaledVector(d,t).length()
       if((a.y>0)!==(b.y>0)&&a.x-a.y*d.x/d.y>0)ray++
       least=Math.min(least,r)
       minMm=Math.min(minMm,(r-1)*Math.min(u,w)*1000)
    }
    report.push({compact,h,u,w,ray,least,minMm,segments})
 }
}
console.table(report)
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/plates35.json',JSON.stringify(report,null,2))
assert(report.every(s=>s.ray===1&&s.minMm>50))
