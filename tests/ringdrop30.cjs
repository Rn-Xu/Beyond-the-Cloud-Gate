'use strict'
const assert=require('node:assert/strict'),es=require('esbuild')
const {cross}=require('./meshclearance30.cjs')
const src=`import {T,vec,Batch} from './src/base'
import {door} from './src/joinery'
globalThis.pair=(compact,side,W)=>{
  const w={compact,pal:{arch:new T.MeshPhongMaterial()},blocks:[],actors:[]}
  const frame={w,p:new T.Group(),data:{id:0,z:6},b:new Batch,solid(x,y,z,rx,h,rz){w.blocks.push({x,y,z,rx,rz,top:y+h})}}
  door(frame,0,0,0,W,3.971,3.27,side)
  return {T,w}
}`
const output=es.buildSync({stdin:{contents:src,resolveDir:process.cwd()},platform:'node',write:false,bundle:true,loader:{'.skin':'binary','.png':'dataurl'},define:{__DEBUG__:'true'}}).outputFiles[0].text
Function(output)()
let tests=0,hits=0,errors=[],gapMin=5,gapMax=-1,travel=0,counts=[]
const large=process.argv.includes('--long'),N=large?60:8
for(let compact of [false,true])for(let side of [-1,1]){
   const {T,w}=pair(compact,side,side>0?3.004:1.528)
   for(const part of w.movingParts){
      const {o,pendant}=part,g=o.geometry,P=g.attributes.position,I=g.index.array
      const levels=w.ranges.filter(i=>i.o===o)
      const {x,y,begin,end,snout,link,root}=pendant.range
      const bands=[g,...levels.map(l=>l.far)].map(surface=>{
         const F=surface.index.array
         const first=v=>{for(let j=0;j<F.length;j+=3)if(F[j]>=v)return j;return F.length}
         return {surface,low:first(begin),high:first(end),a:first(root)}
      })
      const msg=[g.index.count/3,...levels.map(e=>e.far.index.count/3)]
      if(!counts.some(c=>String(c)===String(msg)))counts.push(msg)
      const q=new T.Vector3()
      for(let i=-N;i<=N;i++){
         const angle=i*.118/N
         pendant.set(angle)
         for(const [k,{surface,low,high,a}] of bands.entries()){
            const z=cross(surface,surface,1,[low,high],[a,low])
            tests++;hits+=z.hits
            if(z.hits&&errors.length<12)errors.push([compact,side,i,k,z.hits,z.where[0]])
         }
         // Distance to the analytic cross-section of the keeper ring.
         let gap=1
         for(let j=begin;j<end;j++){
           q.fromBufferAttribute(P,j)
           const t=Math.hypot(q.y-(1.304-.065),q.z-side*.174)
           gap=Math.min(gap,Math.hypot(t-.033,q.x-x)-.0092)
         }
         gapMin=Math.min(gapMin,gap);gapMax=Math.max(gapMax,gap)
      }
      const here=new T.Vector3(0,1.4,.681),there=new T.Vector3(0,1.42,-8.731)
      for(let fps of [24,36,72,90,120]){
          part.update(there,0,true)
          let peak=0
          for(let i=0;i<6*fps;i++){
             part.update(i<fps*2?here:there,1/fps)
             peak=Math.max(peak,Math.abs(pendant.angle))
             assert(Math.abs(o.position.x-part.wall.x)<.000001)
             assert.equal(o.position.z,part.wall.z)
             assert(Number.isFinite(peak))
             travel++
          }
          assert(peak>=.033&&peak<=.118&&Math.abs(pendant.angle)<.0003)
          assert.equal(part.amount,0)
      }
   }
}
console.log({tests,hits,gapMin,gapMax,counts,errors:JSON.stringify(errors),travel})
if(process.argv.includes('--check')){
 assert.equal(hits,0)
 assert(gapMin>-.000025&&gapMax<.0005)
 assert(counts.every(a=>a[0]>a[1]&&a[1]>a[2]&&a[2]>a[3]))
}
