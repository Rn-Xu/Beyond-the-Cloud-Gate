// Inspect the manufactured pieces independently of draw range and frustum.
// Only the sockets and captured hinge pins are allowed to touch.
const T=require('three'),es=require('esbuild'),assert=require('node:assert/strict')
const {precompute,pairs}=require('./movingclearance30.cjs')
const js=`
import {castBell} from './src/chimeshell'
import {strikingJade,silkTail,pivotY,tailY} from './src/chimependant'
import {ringInWind} from './src/chimecord'
globalThis.chimeParts={castBell,strikingJade,silkTail,pivotY,tailY,ringInWind}`
Function(es.buildSync({stdin:{contents:js,resolveDir:process.cwd()},bundle:true,platform:'node',write:false,define:{__DEBUG__:'true'}}).outputFiles[0].text)()
const {castBell,strikingJade,silkTail,pivotY,tailY,ringInWind}=chimeParts
const I=new T.Matrix4(),J=new T.Matrix4(),K=new T.Matrix4()
const check=process.argv.includes('--check'),long=process.argv.includes('--long')
const contacts=process.argv.includes('--links'),fail=[]
function audit(g,t){
   const p=g.attributes.position,idx=g.index.array,parts=g.partStarts
   if(!parts)return
   let group=Array.from(parts,(_,i)=>i),part=new Uint16Array(p.count)
   for(let i=0;i<parts.length;i++)part.fill(i,parts[i],parts[i+1]||p.count)
   const root=i=>group[i]===i?i:(group[i]=root(group[i]))
   pairs(t,I,t,I,(a,b)=>{
      const k=root(part[idx[a.idx]]),l=root(part[idx[b.idx]])
      if(k!==l)group[Math.max(k,l)]=Math.min(k,l)
      return true
   })
   const sizes=new Map()
   for(let i=0;i<p.count;i++){
      const k=root(part[i])
      if(!sizes.has(k))sizes.set(k,{n:0,box:new T.Box3(),k,parts:[]})
      const s=sizes.get(k)
      s.n++;s.box.expandByPoint(new T.Vector3().fromBufferAttribute(p,i))
      if(s.parts.at(-1)!==part[i])s.parts.push(part[i])
   }
   const a=[...sizes.values()].sort((p,q)=>q.n-p.n)
   if(check)assert.equal(a.length,1,'detached pieces in a rigid chime assembly')
   console.log('contacts',parts.length,a.length,JSON.stringify(a.slice(0,32).map(x=>[x.n,x.parts.slice(0,4),...[...x.box.min.toArray(),...x.box.max.toArray()].map(z=>Math.round(1000*z))])))
}
for(let level=0;level<4;level++){
   const body=castBell(level),tongue=strikingJade(level),tail=silkTail(level)
   const B=precompute(body),D=precompute(tongue),S=precompute(tail)
   if(contacts){audit(body,B);audit(tongue,D);audit(tail,S)}
   const tally={level,faces:[B.triangles,D.triangles,S.triangles],poses:0,tests:0,allowed:0,contacts:0,miss:0,wakes:0,peak:0}
   const seeds=long?[-41,-1,1,1.24,2.7,3.42,42,44]:[1,44]
   const seen=new Set()
   for(let seed of seeds){
      const w={actors:[],journey:{mode:'play'},sound:{event:()=>{tally.wakes++}},chimeWare:Array.from({length:4},()=>[body,tongue,tail])}
      const o=new T.Group(),joint=new T.Group(),silk=new T.Group(),at=new T.Vector3(),pos=new T.Vector3()
      const item={o,at,joint,tail:silk,level:0,s:.626,nodes:[{},{},{}]}
      joint.position.y=pivotY;silk.position.y=tailY
      ringInWind(w,item,seed)
      for(let i=0;i<(long?641:75);i++){
         const t=i*(long?1/60:.101)
         const phase=t%3.313
         const yaw=seed*.197+Math.floor(t/3.313)*1.873
         const d=(phase-.921)*13.42*(phase>2.4?1+(phase-2.4)*.493:1)
         pos.set(Math.sin(yaw)*d,-.692,-Math.cos(yaw)*d)
         w.actors[0]({t,pos,velocity:13.42,flight:1,yaw})
         seen.add(item.level)
         joint.updateMatrix();silk.updateMatrix()
         J.copy(joint.matrix);K.copy(silk.matrix)
         const hit=pairs(B,I,D,J,(a,b)=>a.box.min.y>pivotY-.031&&a.box.max.y<pivotY+.045&&a.box.min.x>-.032&&a.box.max.x<.032&&a.box.min.z>-.032&&a.box.max.z<.032)
         const end=pairs(D,I,S,K,(a,b)=>a.box.min.y>tailY-.015&&a.box.max.y<tailY+.056)
         if(!hit.excluded||!end.excluded)tally.miss++
         if((hit.hits||end.hits)&&fail.length<5)fail.push([level,seed,i,hit,end])
         tally.tests+=hit.tested+end.tested
         tally.allowed+=hit.excluded+end.excluded
         tally.contacts+=hit.hits+end.hits
         tally.poses++
         tally.peak=Math.max(tally.peak,Math.hypot(joint.rotation.x,joint.rotation.z))
      }
   }
   console.log(JSON.stringify({...tally,lod:[...seen]}))
   if(check)assert(tally.wakes&&seen.size===4&&!tally.miss)
}
console.log('clashes',JSON.stringify(fail))
if(check)assert.deepEqual(fail,[])
