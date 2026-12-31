'use strict'
// Differential check for the query accelerator. Import the same narrow-phase
// code twice. In the reference copy, visit every original face in each cell.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),es=require('esbuild')
process.chdir(path.resolve(__dirname,'..'))
const file='src/clearspace.js',text=fs.readFileSync(file,'utf8')
const refs=text.replace('export function buildClearance','export function reference').replace(/const boxes=spans\.get\((?:ids|arr)\)/g,'const boxes=null')
assert(refs.includes('function reference(')&&refs.split('const boxes=null').length===3)
const contents=refs+`
export {T}
export {buildClearance} from './clearspace'
export {petalMirror} from './lotusmirror'
export {lampModel} from './sevencups'`
const ctx=es.buildSync({stdin:{contents,resolveDir:path.resolve('src')},bundle:true,platform:'node',format:'cjs',write:false,define:{__DEBUG__:'true'}})
const lib={}
Function('module','require',ctx.outputFiles[0].text)(lib,require)
const {T,buildClearance,reference,lampModel,petalMirror}=lib.exports
const sample=process.argv.includes('--long'),tag=process.argv.find(x=>x.startsWith('--label='))?.slice(8)||'spans'
assert(/^[0-9a-z_-]+$/i.test(tag))
let seed=0x755fb232
const unit=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
const span=n=>(2*unit()-1)*n
const report={rounds:[],comparisons:0,errors:[],peak:0,refBody:0,refCast:0,early:0}
for(let k=0;k<(sample?3:1);k++){
 const masonry=[]
 const put=(g,x,y,z,a=0,b=0,c=0)=>{
    const o=new T.Mesh(g)
    o.position.set(x,y,z);o.rotation.set(a,b,c);masonry.push(o)
 }
 const centre=[[-84,27,90],[22.5,-6.75,-24.75],[0,0,0]][k]
 const [x,y,z]=centre
 const cup=lampModel(k===0?1:k)
 put(petalMirror(k),x,y,z,0,k*.437,0)
 put(cup.lamp,x-.239,y+1.405,z+.127,.08,.11,.03)
 put(cup.foot,x-.239,y+1.405,z+.127,.08,.11,.03)
 put(new T.TorusGeometry(.647,.117,16,88),x+.439,y+.817,z+.426,.3,.65,.31)
 for(let v of [-1,1])put(new T.BoxGeometry(.094,2.229,2.288,2,22,19),x+1.621*v,y+1.114,z,0,.427*v,0)
 put(new T.BoxGeometry(3.38,.1,2.39,9,2,12),x,y+2.276,z,-.072,.069,0)
 const world={masonry},base=reference(world),opt=buildClearance(world)
 assert.deepEqual(base.stats,opt.stats)
 const pose={centre,faces:opt.stats.triangles,total:0,casts:0,body:0,nearest:0}
 function eq(a,b,kind,i){
    report.comparisons++;pose.total++
    const fail=()=>{if(report.errors.length<6)report.errors.push({i,kind,a,b})}
    if(typeof a==='number'){
      const e=Math.abs(a-b)
      if(!(e===0))fail()
      report.peak=Math.max(e,report.peak)
    }else if(JSON.stringify(a)!==JSON.stringify(b))fail()
 }
 const v=new T.Vector3(),loops=sample?6400:680
 for(let i=0;i<loops;i++){
   const X=i%11===0?Math.floor(x/2.25)*2.25+((i%3)-1)*1e-6:x+span(2.98)
   const Y=i%9===0?y+.168:y+.368+span(2.56)
   const Z=i%23===0?Math.floor(z/2.25)*2.25:z+span(3.371)
   const p=[X,Y,Z]
   v.set(span(4),span(4),span(4))
   if(i%4===0)v.setComponent(i%3,0)
   if(i%13===0)v.set(0,-4,0)
   if(i%37===0)v.set(-1e-12,0,1e-12)
   const upper=[1,.102,.57,.222,0,1,1][i%7],margin=[.019,.11,.084,0][i%4]
   const a=base.cast(...p,v,upper,margin),b=opt.cast(...p,v,upper,margin)
   eq(a,b,'cast',i);pose.casts++
   if(a<upper){report.refCast++;if(a<.102)report.early++}
   const test=[...p,!!(i%2),!!(i%3),i%5===0?.643:0,i%7===0?.61:1]
   const A=base.body(...test),B=opt.body(...test)
   eq(A,B,'body',i)
   if(test[5])pose.nearest++;else{pose.body++;if(A)report.refBody++}
 }
 report.rounds.push(pose)
}
assert(report.refBody&&report.refCast&&report.early)
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/'+tag+'.json',JSON.stringify(report,null,1))
console.log(JSON.stringify(report))
assert.equal(report.errors.length,0)
