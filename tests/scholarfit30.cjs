// Independent selection of scholar tools, collision tests in desk metres.
// Contact at the seal seat and in the ink dish is checked separately from
// the artwork. A 0.05 mm film of press ink and bearing precision is allowed.
const es=require('esbuild'),T=require('three'),assert=require('node:assert/strict')
const {cross,span}=require('./meshclearance30.cjs')
const check=process.argv.includes('--check'),long=process.argv.includes('--long')
const js=`
import {Batch} from './src/base'
import {scholarTools} from './src/stationery'
import {hareSeal,sealPath,sealPrint,sealRest} from './src/signature'
import {silkCentre,letterPage} from './src/scrollpainting'
globalThis.writerTest=(compact=false)=>{
 const b=new Batch(),a=new Batch(),ranges={}
 b.compact=compact;a.compact=compact
 scholarTools(b,ranges)
 hareSeal(a)
 return {kit:b.geo(),ranges,seal:a.geo(),sealPath,sealPrint,sealRest,page:letterPage().translate(silkCentre.x,0,silkCentre.z)}
}`
Function(es.buildSync({stdin:{contents:js,resolveDir:process.cwd()},bundle:true,platform:'node',loader:{'.skin':'binary','.png':'dataurl'},write:false,define:{__DEBUG__:'true'}}).outputFiles[0].text)()
const v=new T.Vector3(),m=new T.Matrix4(),mat=new T.Euler()
for(let compact of [false,true]){
 const {kit,ranges,seal,sealPath,sealPrint,sealRest,page}=writerTest(compact)
 for(let g of [kit,seal,page]){
    assert.ok(g.index.count&&g.attributes.position.array.every(Number.isFinite)&&g.attributes.normal.array.every(Number.isFinite))
 }
 const names=Object.keys(ranges),boxes=Object.fromEntries(names.map(k=>[k,span(kit,ranges[k])]))
 const q={compact,faces:(kit.index.count+seal.index.count+page.index.count)/3,rest:0,bad:0,miss:0,steps:long?649:94,printError:0,ground:0,peak:0,peakOmega:0,pairs:0,stamp:0,hits:[]}
 const record=(name,a,t)=>{q.pairs+=a.pairs;q.bad+=a.hits;if(a.hits&&q.hits.length<7)q.hits.push([name,t,a.hits,a.where])}
 for(let [i,n] of names.entries()){
    const b=boxes[n],lo=b.min.y
    if(n!=='卧笔'&&lo>.0002)q.miss++
    q.ground=Math.min(q.ground,lo)
    if(!compact)console.log(n,[...b.min.toArray(),...b.max.toArray()].map(x=>Math.round(x*10000)/10).join('/'))
    record(n+'-paper',cross(kit,page,2,ranges[n]))
    for(let k=i+1;k<names.length;k++){
       const z=names[k]
       if(!boxes[z].intersectsBox(b))continue
       const r=cross(kit,kit,2,ranges[n],ranges[z])
       record(n+'-'+z,r)
    }
 }
 const move=seal.clone(),P=seal.attributes.position,V=move.attributes.position,scale=sealRest/(q.steps-1)
 const samples=Array.from({length:q.steps},(_,i)=>scale*i)
 let last=null
 for(let t of samples){
    const x=sealPath(t)
    if(last){
       q.peak=Math.max(q.peak,Math.hypot(last.x-x.x,last.y-x.y,last.z-x.z)/scale)
       q.peakOmega=Math.max(q.peakOmega,Math.hypot(last.a-x.a,last.r-x.r)/scale)
    }
    last=x
    m.makeRotationFromEuler(mat.set(0,x.a,x.r)).setPosition(x.x,x.y,x.z)
    for(let i=0;i<P.count;i++){
       v.fromBufferAttribute(P,i).applyMatrix4(m)
       V.setXYZ(i,v.x,v.y+.00005,v.z)
    }
    const b=span(move)
    q.ground=Math.min(q.ground,b.min.y)
    for(let n of names)if(boxes[n].intersectsBox(b))record(n,cross(move,kit,2,null,ranges[n]),+t.toFixed(4))
    record('page',cross(move,page),t)
    if(t>=sealPrint&&t<=1.829){
       q.stamp++
       q.printError=Math.max(q.printError,Math.abs(x.y-.00399))
    }
 }
 console.log(JSON.stringify(q))
 if(check){
   assert.ok(q.stamp>4&&q.peak<2.85&&q.printError<.00005&&q.ground>=-.00005)
   assert.equal(q.bad,0)
 }
}
