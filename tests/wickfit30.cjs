const T=require('three'),es=require('esbuild'),assert=require('node:assert/strict')
const {precompute,pairs}=require('./movingclearance30.cjs')
const js=`
import {framework,shade,bambooHull,lathe,splints} from './src/lampbones'
import {Batch} from './src/base'
import {stoneLamp,lampPost,pendant} from './src/cloudwick'
import {swing} from './src/wickstand'
globalThis.lamps={swing,framework,shade,bambooHull,
  stand:bridge=>{let b=new Batch()
  if(bridge)b.frame(0,-1.59,0,0,()=>lampPost(b,1.59,.638))
  else stoneLamp(b,-1.5066)
  return b.geo()},
  ribs:n=>{const b=new Batch();splints(b,n);return b.geo()},
  wire:()=>{const b=new Batch();pendant(b,.916);return b.geo()}
}`
Function(es.buildSync({stdin:{contents:js,resolveDir:process.cwd()},bundle:true,platform:'node',loader:{'.skin':'binary','.png':'dataurl'},write:false,define:{__DEBUG__:'true'}}).outputFiles[0].text)()
const {framework,shade,bambooHull,stand,ribs,swing,wire}=lamps
const I=new T.Matrix4(),J=new T.Matrix4().makeScale(.638,.638,.638)
const holders=[stand(false),stand(true),wire()].map(precompute)
const check=process.argv.includes('--check'),long=process.argv.includes('--long')
let fail=[]
for(let level=0;level<4;level++){
 const silk=shade(level),paper=precompute(silk),rim=precompute(ribs(level))
 const r=pairs(paper,I,rim,I,null,3)
 const q={level,ribTriangles:rim.triangles,shade:paper.triangles,r}
 for(let h of [true,false]){
    const body=framework(level,h)
    body.computeBoundingBox()
    const frame=precompute(body)
    const tag=h?'hang':'post'
    const fit=pairs(paper,I,frame,I)
    const plates=h?[2]:[0,1]
    let tests=0,parts=0,intersects=0,contacts=0,where=null,leak=null
    for(let j of plates){
       const holder=holders[j]
       const steps=h?long?321:32:1
       const f={m:j===1?J:I,hanging:h,phase:2.513,inside:false}
       for(let k=0;k<steps;k++){
          const mat=swing(f,k*.044)
          const q=pairs(holder,I,paper,mat)
          if(q.hits&&!leak)leak=q.where
          tests+=q.tested;intersects+=q.hits
          const x=pairs(holder,I,frame,mat)
          if(x.hits&&!where)where=x.where
          contacts+=x.hits
          parts++
       }
    }
    q[tag]={faces:frame.triangles,bottom:body.boundingBox.min.y,top:body.boundingBox.max.y,fit,parts,tests,intersects,leak,contacts,where}
    if(r.hits>0||fit.hits>0||intersects||contacts)fail.push([level,h])
 }
 console.log(JSON.stringify(q))
}
console.log('paper outliers',fail)
if(check)assert.deepEqual(fail,[])
