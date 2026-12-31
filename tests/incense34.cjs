// Offline checks at actual scale. Merge shared positions to the nearest
// micron in the object frame and check edge multiplicity and orientation.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),es=require('esbuild')
process.chdir(path.resolve(__dirname,'..'))
function load(items){
 const api={},contents=Object.entries(items).map(([src,fns])=>'export {'+fns+'} from "./'+src+'"').join(';')
 new Function('module','require',es.buildSync({stdin:{contents,resolveDir:path.resolve('src')},platform:'node',bundle:true,write:false,format:'cjs',define:{__DEBUG__:'true'}}).outputFiles[0].text)(api,require)
 return api.exports
}
function scan(g,first=0,end=g.index.count,places=1e6){
 const p=g.attributes.position.array,idx=g.index.array
 const map=new Map(),pts=new Map(),edges=new Map(),adj=new Map()
 const lo=[Infinity,Infinity,Infinity],hi=lo.map(()=>-Infinity)
 const key=i=>{
   if(pts.has(i))return pts.get(i)
   const P=[0,1,2].map(d=>{const x=p[3*i+d];lo[d]=Math.min(lo[d],x);hi[d]=Math.max(hi[d],x);return Math.round(places*x)})
   const k=P.join(',')
   if(!map.has(k)){map.set(k,map.size);adj.set(map.size-1,[])}
   pts.set(i,map.get(k))
   return map.get(k)
 }
 for(const a of Object.values(g.attributes))for(let n of a.array)assert(Number.isFinite(n))
 let flat=0
 for(let i=first;i<end;i+=3){
    const [a,b,c]=[0,1,2].map(k=>key(idx[i+k]))
    if(a===b||a===c||b===c)flat++
    for(const [u,v]of [[a,b],[b,c],[c,a]]){
       const id=Math.min(u,v)*1e6+Math.max(u,v),e=edges.get(id)||[0,0]
       e[0]++;e[1]+=u<v?1:-1;edges.set(id,e);adj.get(u).push(v);adj.get(v).push(u)
    }
 }
 let unpaired=0,badWinding=0,components=0
 for(const [n,s]of edges.values()){if(n!==2)unpaired++;else if(s)badWinding++}
 while(adj.size){
    const stack=[adj.keys().next().value];components++
    while(stack.length){
       const p=stack.pop(),to=adj.get(p)
       if(to){adj.delete(p);stack.push(...to)}
    }
 }
 const faces=(end-first)/3,chi=map.size-edges.size+faces
 return {faces,points:map.size,edges:edges.size,components,chi,flat,unpaired,badWinding,lo,hi}
}
function bronze(compact){
 const {Batch,cloudCenser}=load({base:'Batch',openbronze:'cloudCenser'})
 const b=new Batch(),range={}
 b.compact=compact;cloudCenser(b,1,(k,n)=>range[k]=n)
 const g=b.geo(),body=scan(g,range.body,range.moulding),cap=scan(g,range.cap,range.end)
 const current={compact,faces:g.index.count/3,cap,body}
 if(process.argv.includes('--check')){
   for(const a of [body,cap]){
      assert.deepEqual([a.components,a.unpaired,a.badWinding,a.flat],[1,0,0,0])
   }
   // One bore through the finial and ten around the body. For a
   // connected orientable shell, Euler characteristic = 2-2g.
   assert.equal(body.chi,2);assert.equal(cap.chi,-20)
 }
 return current
}
module.exports={load,scan,bronze}
if(require.main===module)console.log(JSON.stringify([false,true].map(bronze)))
