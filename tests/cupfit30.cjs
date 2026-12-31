// Model-space checks on the light cups and their physical landing pads.
// The stamen and its orbit are separate from the clamped foot.
const fs=require('node:fs'),es=require('esbuild'),assert=require('node:assert/strict'),T=require('three')
const {precompute,pairs}=require('./movingclearance30.cjs')
const yes=k=>process.argv.includes('--'+k),long=yes('long'),check=yes('check')
const label=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'cupfit'
const source="export {lampModel} from './src/sevencups';export {petalMirror,padRadius} from './src/lotusmirror'"
const f=es.buildSync({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'cjs',external:['three'],define:{__DEBUG__:'true'}}).outputFiles[0].text
const lib={};Function('module','require',f)(lib,require)
const {lampModel,petalMirror,padRadius}=lib.exports
const I=new T.Matrix4()
const part=(g,start,end,p=g.attributes.position)=>{
  const B=new T.BufferGeometry().setAttribute('position',p)
  B.setIndex(new T.BufferAttribute(g.index.array.subarray(start,end),1))
  return precompute(B)
}
const all=[]
for(const level of [0,1,2]){
 const {lamp:g,foot}=lampModel(level),pad=petalMirror(level)
 const {mount,pearl}=foot.userData
 const heart=part(foot,mount,pearl),cap=part(foot,0,mount),padTop=part(pad,pad.userData.parts.at(-1).end,pad.index.count)
 const p=g.attributes.position.clone(),closed=g.attributes.position.array,opened=g.morphAttributes.position[0].array
 const stats={level,pad:pad.index.count/3,lamp:(g.index.count+foot.index.count)/3,poses:0,tests:0,hits:0,fixings:0,
    flower:0,mirror:0,heart:0,cap:0,padTop:0,shoe:0,first:{},min:300,max:-300,firstExcluded:{}}
 function pair(type,A,B,age,i,j,ignore){
    if(!A.node.bounds.intersectsBox(B.node.bounds))return
    const r=pairs(A,I,B,I,ignore,2)
    stats.tests+=r.tested
    if(r.hits){
       stats.hits+=r.hits;stats[type]+=r.hits
       stats.first[type]??=[age,i,j,r.where]
    }
    stats.fixings+=r.excluded
 }
 const n=long?48:4
 function petals(geo,pos,type,phase){
    const list=geo.userData.parts.map(q=>part(geo,q.start,q.end,pos))
    for(const [i,A] of list.entries()){
       for(let j=i+1;j<list.length;j++)pair(type,A,list[j],phase,i,j)
       if(type==='flower'){
          pair('heart',A,heart,phase,i,-1)
          // The copper ferrule closes around the feet of both sets of petals.
          pair('cap',A,cap,phase,i,-1,(q,a)=>[q,a].some(t=>Math.max(...[t.a,t.b,t.c].map(v=>v.y))<-.172))
       }else{
          pair('padTop',A,padTop,phase,i,-1,(q,a)=>[q.a,q.b,q.c].every(v=>Math.hypot(v.x,v.z)<2.064))
          if(A.node.bounds.max.y>=-.032)stats.shoe++
       }
    }
    stats.poses++
 }
 for(let k=0;k<=n;k++){
    const f=k/n
    for(let i=0;i<p.array.length;i++)p.array[i]=closed[i]*(1-f)+opened[i]*f
    petals(g,p,'flower',f)
 }
 petals(pad,pad.attributes.position,'mirror',1)
 const P=pad.attributes.position
 // Each triangle must fit one complete convex volume used by kunvisitfit.
 // Checking the three vertices of a single face suffices for that volume.
 stats.uncovered=0
 const bands=[[1.698,-3.587,-1.62],[2.348,-2.727,-1.492],[3.078,-2.608,-1.754],[3.545,-2.4,-2.096]]
 for(let i=0;i<pad.index.count;i+=3){
    let r=0,lo=10,hi=-10
    for(let j=0;j<3;j++){
       const v=pad.index.getX(i+j),y=P.getY(v)-1.65
       r=Math.max(r,Math.hypot(P.getX(v),P.getZ(v)))
       hi=Math.max(hi,y);lo=Math.min(lo,y)
    }
    if(!bands.some(([radius,m,M])=>r<=radius&&m<=lo&&hi<=M))stats.uncovered++
 }
 for(let i=0;i<P.count;i++){
    const z=P.getY(i)
    stats.min=Math.min(stats.min,z)
    stats.max=Math.max(stats.max,z)
 }
 stats.bearing=padRadius-.022
 console.log(JSON.stringify(stats))
 all.push(stats)
}
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify(all,null,2))
if(check)for(const s of all)assert(!s.uncovered&&s.hits===0&&s.shoe===0&&s.max<.027&&s.tests>0)
