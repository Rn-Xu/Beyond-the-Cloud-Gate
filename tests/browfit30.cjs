// No perspective assumption: intersect every snout triangle with the
// candidate occluder's plane. Verify that the entire convex polygon stays
// strictly inside a closed cross-section of each of the two live skulls.
const es=require('esbuild'),assert=require('node:assert/strict')
const src=`import {shellFace} from './src/aoskull'
import {section,centre,beyond} from './src/aoocclusion'
import {aoPort} from './src/aoprofile'
export function cut(compact){
 let g
 shellFace({compact},{add(o){g=o}})
 const pts=g.attributes.position,idx=g.index.array,segments=[]
 let front=999
 const local=t=>[t.x-aoPort.x,t.y-aoPort.y]
 const z=centre.z-aoPort.z
 for(let i=0;i<idx.length;i+=3){
    const edge=[]
    for(let j=0;j<3;j++){
       const a=idx[i+j],b=idx[i+(j+1)%3]
       const h=pts.getZ(a)-z,k=pts.getZ(b)-z
       front=Math.min(front,h+z)
       if(h*k>=0)continue
       const f=h/(h-k),s=1-f
       edge.push([s*pts.getX(a)+f*pts.getX(b),s*pts.getY(a)+f*pts.getY(b)])
    }
    if(edge.length)segments.push(edge)
 }
 return {segments,front,depthReserve:front-(beyond-aoPort.z),z,P:section.map(local),O:local(centre)}
}`
const m={}
Function('module',es.buildSync({stdin:{contents:src,resolveDir:process.cwd()},platform:'node',format:'cjs',bundle:true,write:false,loader:{'.skin':'binary','.png':'dataurl'},define:{__DEBUG__:'true'}}).outputFiles[0].text)(m)
const turn=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])
const gap=(a,b,c)=>{
 const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy
 const u=Math.max(0,Math.min(1,((c[0]-a[0])*dx+(c[1]-a[1])*dy)/Math.max(1e-21,l)))
 return Math.hypot(a[0]+u*dx-c[0],a[1]+u*dy-c[1])
}
for(const compact of [false,true]){
 const {P,O,segments,z,front,depthReserve}=m.exports.cut(compact)
 const ends=new Map()
 let min=999,hits=0,outside=0
 for(const e of segments){
    assert.equal(e.length,2)
    for(const p of e){
       const key=p.map(v=>Math.round(v*1e5)).join(',')
       ends.set(key,(ends.get(key)||0)+1)
    }
 }
 for(let i=0;i<P.length;i++){
    const a=P[i],b=P[(i+1)%P.length]
    assert(turn(a,b,O)<0)
    let odd=0
    for(const [p,q] of segments){
       if((p[1]>a[1])!==(q[1]>a[1])&&a[0]<p[0]+(a[1]-p[1])*(q[0]-p[0])/(q[1]-p[1]))odd^=1
       if(turn(a,b,p)*turn(a,b,q)<=0&&turn(p,q,a)*turn(p,q,b)<=0)hits++
       min=Math.min(min,gap(a,b,p),gap(a,b,q),gap(p,q,a),gap(p,q,b))
    }
    if(!odd)outside++
 }
 const breaks=[...ends.values()].filter(v=>v%2!==0).length
 console.log({compact,edges:segments.length,z,front,depthReserve,hits,outside,breaks,min})
 if(process.argv.includes('--check'))assert(min>.06&&!hits&&!breaks&&!outside&&depthReserve>.06)
}
