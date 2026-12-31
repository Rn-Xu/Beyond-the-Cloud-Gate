// Independent reference: minimise point-to-triangle distance along the leg
// by a convex 1D search. Includes axis-parallel, rail-like and random faces.
const es=require('esbuild'),T=require('three'),assert=require('node:assert/strict')
const js="import {axisDist2} from './src/capsule';globalThis.axisDist2=axisDist2"
Function(es.buildSync({stdin:{contents:js,resolveDir:process.cwd()},bundle:true,platform:'node',loader:{'.skin':'binary','.png':'dataurl'},write:false,define:{__DEBUG__:'true'}}).outputFiles[0].text)()
let seed=41821
const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2**32}
const s=()=>random()*2-1
const v=()=>new T.Vector3(s(),s(),s())
const q=v(),near=v(),p=v(),c=v()
const total=process.argv.includes('--long')?320000:14897
let error=0,cp=0,miss=0,under=0,more=0,top=0,skipped=0
for(let i=0;i<total;i++){
 const tri=new T.Triangle(v(),v(),v())
 if(i%8===1)tri.b.y=tri.c.y=tri.a.y
 if(i%8===2){tri.c.z=tri.a.z;tri.c.x=tri.a.x}
 if(i%8===3){tri.b.x=tri.c.x=tri.a.x}
 if(i%8===4){tri.c.z=tri.a.z+1e-7;tri.c.x=tri.a.x-1e-6}
 if(i%8===5){tri.a.x=.03;tri.b.x=.031;tri.c.x=.029}
 if(i%8===6)tri.b.lerp(tri.a,.999)
 if(tri.getArea()<1e-12){skipped++;continue}
 const h=(i%2?1.122:1.066),r=i%2?.219:.194
 const x=s()*.68,z=s()*.48,y=s()*.89+.55
 const a=Math.min(tri.a.y,tri.b.y,tri.c.y),b=Math.max(tri.a.y,tri.b.y,tri.c.y)
 const test=axisDist2(tri,x,y,z,h,a,b,100,q,p,near)
 const actual=axisDist2(tri,x,y,z,h,a,b,r*r,q,p,near)
 const ref=u=>{p.set(x,y-u,z);return tri.closestPointToPoint(p,c).distanceToSquared(p)}
 let l=0,hi=h
 for(let j=0;j<62;j++){
    const m=(hi-l)/3
    if(ref(l+m)<ref(hi-m))hi-=m
    else l+=m
 }
 const truth=Math.min(ref(0),ref(h),ref((hi+l)*.5))
 const diff=Math.abs(Math.sqrt(test)-Math.sqrt(truth))
 error=Math.max(diff,error)
 if(diff>1e-6){
   if(miss++<2)console.log({tri,x,y,z,h,truth,test,diff})
 }
 if(truth<r*r&&!(actual<r*r))under++
 if(truth>=r*r&&actual<r*r)more++
 if(actual<r*r){
    const orig=Math.min(y,Math.max(y-h,q.y))
    p.set(x,orig,z)
    cp=Math.max(cp,Math.abs(q.distanceToSquared(p)-actual))
    top++
 }
}
console.log({total,skipped,top,error,miss,under,more,cp})
assert.ok(miss===0&&under===0&&more===0&&error<1e-6&&cp<1e-8)
