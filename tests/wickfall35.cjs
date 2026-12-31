'use strict'
// Swept enclosing spheres for the lit cup and the tips of the tassels.
// The centre, radius and petal pose come from the renderer's own function.
// A convex interpolation of the two morph endpoints stays inside each ball.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),es=require('esbuild')
process.chdir(path.resolve(__dirname,'..'))
const src=`export {nestCup,wickReach} from './src/inkstars'
export {lampModel} from './src/sevencups'
export {petalMirror} from './src/lotusmirror'`
const built=es.buildSync({stdin:{contents:src,resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'cjs',define:{__DEBUG__:'true'},loader:{'.skin':'binary','.png':'dataurl'}})
const lib={}
Function('module','require',built.outputFiles[0].text)(lib,require)
const {nestCup,wickReach,lampModel,petalMirror}=lib.exports
const {hypot,sqrt,abs,min,max,cos,sin}=Math
function limits(level){
 const {lamp,foot}=lampModel(level),pad=petalMirror(level)
 const extent=P=>{
    let r=0
    for(let i=0;i<P.count;i++)r=max(r,hypot(P.getX(i),P.getY(i),P.getZ(i)))
    return r
 }
 // GLSL bends the flame only. The radius is at most .166, its tip is
 // <= .913 m high and offsets never exceed .092 m and .038 m respectively.
 const bound=hypot(.166+hypot(.092,.038),.914)
 const cup=max(extent(lamp.attributes.position),extent(lamp.morphAttributes.position[0]),extent(foot.attributes.position),bound)
 pad.computeBoundingBox()
 return {level,cup,roof:pad.boundingBox.max.y,vertices:[lamp,foot,pad].map(q=>q.attributes.position.count)}
}
const models=[0,1,2].map(limits)
const radius=max(...models.map(q=>q.cup)),roof=max(...models.map(q=>q.roof))
const out={models,wickReach,records:0,hidden:0,visible:0,first:null,minRoof:100,minEye:100,seams:0,jump:0}
const q={},r={}
const delta=(a,b)=>max(...['height','strength','size','bend'].map(key=>abs(a[key]-b[key])))
for(let i=0;i<=24;i++)for(let j=0;j<=48;j++)for(let k=0;k<=8;k++){
 const peak=i/24,dy=wickReach*(j/24-1),wave=k/4-1
 nestCup(q,wickReach,dy,false,-1,peak,1,wave)
 nestCup(r,wickReach,dy,true,0,peak,1,wave)
 out.jump=max(out.jump,delta(q,r));out.seams++
}
for(let i=0;i<=58;i++)for(let j=-14;j<=14;j++)for(let s=-4;s<=4;s++)for(let k=-1;k<=49;k++){
 const d=8*i/58,dy=d*j/14,wave=s/4,age=k*.01
 for(let level=0;level<=4;level++){
    const lit=level/4
    nestCup(q,d,dy,k>=0,age,lit,1,wave)
    out.records++
    assert(q.size>=0&&q.strength>=0&&q.bend>=0&&q.bend<=1)
    if(q.strength<=.003){out.hidden++;continue}
    const gap=1.65+q.height-radius*q.size-roof
    const eye=sqrt(max(0,d*d-2*dy*q.height+q.height*q.height))-radius*q.size
    if(!(gap>.018&&eye>.34))out.first??={i,j,k,s,d,dy,gap,eye,lit,...q}
    out.visible++
    out.minEye=min(out.minEye,eye);out.minRoof=min(out.minRoof,gap)
 }
}
// All speeds use the real 3.262 m sensor and real display cut-off.
// Record how many samples the flame takes to descend. No display timing
// is inferred from this deterministic, single-cup experiment.
out.approaches=[]
for(const hz of [15,24,30,60,72,90,120])for(const mps of [3.72,8.916,14.5]){
  let prev=null,peakDelta=0,peakTravel=0,release=null,n=0
  for(let i=-Math.ceil(hz*5/mps);i<=Math.ceil(.5*hz);i++){
    const age=i/hz,x=wickReach-mps*age,d=hypot(x,.031)
    nestCup(q,d,.031,i>=0,age,1,1,sin(2.569*age))
    if(prev){peakDelta=max(peakDelta,abs(prev.size-q.size));peakTravel=max(peakTravel,abs(prev.height-q.height))}
    if(q.strength>.003)n++;else release??=age
    prev={...q}
  }
  assert(release>.367&&release<.536)
  out.approaches.push({hz,mps,n,peakDelta,peakTravel,release})
}
assert(out.seams&&out.jump<1e-11&&!out.first&&out.visible>1e6,JSON.stringify(out.first))
fs.mkdirSync('work/reports',{recursive:true})
const label=process.argv.find(x=>x.startsWith('--label='))?.slice(8)||'wickfall'
assert(/^[0-9a-z_-]+$/i.test(label))
fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify(out,null,1))
console.log(JSON.stringify({...out,approaches:out.approaches.filter(q=>q.hz===30)}))
