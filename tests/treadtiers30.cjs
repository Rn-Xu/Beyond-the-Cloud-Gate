const fs=require('node:fs'),assert=require('node:assert/strict'),es=require('esbuild')
const {inspect}=require('./meshquality.cjs')
const contents=`export {treadPlan} from './src/basin'
export {Batch} from './src/base'
export {stoneTread} from './src/riverstep'
export {surfaceIndex,farIndex,turnedIndex} from './src/distance'
export {distantGrid} from './src/horizonmesh'
export {outlines} from './src/outlines'
export {simplifyTrim} from './src/silhouette'`
const program=es.buildSync({stdin:{contents,resolveDir:process.cwd()},platform:'node',format:'iife',globalName:'flags',external:['three'],bundle:true,write:false,loader:{'.skin':'binary'},define:{__DEBUG__:'true'},minify:true})
const lib=Function('require','return '+program.outputFiles[0].text.replace(/^var flags=/,''))(require)
const T=require('three')
const {treadPlan,Batch,stoneTread,surfaceIndex,farIndex,turnedIndex,distantGrid,outlines,simplifyTrim}=lib
const results=[],check=process.argv.includes('--check')
for(let compact of [false,true])for(let id of [2,3]){
 const b=new Batch(),d=b.detail=new Batch()
 b.compact=d.compact=compact
 for(const step of treadPlan[id]){
   const {X,y,Z,dx,dz,width,run,i}=step
   stoneTread({b,data:{id}},X,y,Z,dx,dz,width,run,i)
 }
 const g=b.geo(),h=d.geo(),idx=g.index.array,p=g.attributes.position.array
 const middle=turnedIndex(g,surfaceIndex(g,'stone',true),true)
 const mapping=turnedIndex(g,farIndex(g,.058,surfaceIndex(g,'stone')),false)
 const remote=simplifyTrim(g,distantGrid(g,outlines(g,mapping.slice(),true)),.223)
 const last=simplifyTrim(g,distantGrid(g,remote.slice(),true),.364)
 const near=turnedIndex(h,farIndex(h,.011),true,d.micro)
 const distant=turnedIndex(h,farIndex(h,.024),false,d.micro)
 const variants=[null,simplifyTrim(g,middle,.021),simplifyTrim(g,mapping,.081),remote,last]
 for(let tier=0;tier<5;tier++){
   const map=variants[tier]
   const data={id,compact,tier,detail:0,slabs:0,triangles:0,checks:0,edges:0,errors:0,low:1}
   const distinct=new Set()
   if(tier<3){
      let x=h.index.array,u=tier===2?distant:near
      for(let j=0;j<x.length;j+=3)if(!tier||u[x[j]]!==u[x[j+1]]&&u[x[j+1]]!==u[x[j+2]]&&u[x[j+2]]!==u[x[j]])data.detail++
   }
   let k=0
   for(let [from,n,m,_,kind] of g.parametric){
     if(kind!=='flag')continue
     const limit=from+(n+1)*(m+1)
     data.slabs++
     while(k<idx.length&&idx[k]<from)k+=3
     const triangles=[],coords=new Map(),edges=new Map()
     for(;k<idx.length&&idx[k]<limit;k+=3){
        const a=map?map[idx[k]]:idx[k],b=map?map[idx[k+1]]:idx[k+1],c=map?map[idx[k+2]]:idx[k+2]
        if(a===b||b===c||a===c)continue
        if(Math.min(a,b,c)<from||Math.max(a,b,c)>=limit)throw Error('flag linked to another primitive')
        const v=[a,b,c].map(i=>{
           const pos=p[3*i]+' '+p[3*i+1]+' '+p[3*i+2]
           if(!coords.has(pos))coords.set(pos,i)
           return coords.get(pos)
        })
        triangles.push(...v)
        for(let j=0;j<3;j++){
           const left=v[j],right=v[(j+1)%3]
           const key=Math.min(left,right)+'-'+Math.max(left,right)
           const edge=edges.get(key)||[0,0]
           edge[0]++;edge[1]+=Math.sign(left-right);edges.set(key,edge)
        }
     }
     data.triangles+=triangles.length/3
     data.edges+=edges.size
     if(!triangles.length||Array.from(edges.values()).some(([count,winding])=>count!==2||winding!==0))data.errors++
     const key=Math.round(1000*(Math.max(...[...coords.values()].map(k=>p[3*k]))-Math.min(...[...coords.values()].map(k=>p[3*k]))))+'-'+Math.round(p[3*from+2]*.5)
     if(distinct.has(key))continue
     distinct.add(key)
     const q=new T.BufferGeometry()
     q.setAttribute('normal',g.attributes.normal);q.setAttribute('position',g.attributes.position)
     q.setIndex(triangles)
     const log=console.log
     let a
     try{ console.log=()=>{};a=inspect(key,q) }finally{console.log=log}
     if(a.hits||a.collapsed||a.flips||a.invalid){if(!data.first)data.first=a;data.errors++}
     data.low=Math.min(data.low,a.worst);data.checks++
   }
   console.log(JSON.stringify(data));results.push(data)
 }
}
fs.writeFileSync('work/reports/flagtiers.json',JSON.stringify(results,null,1))
if(check)for(let d of results)assert(!d.errors&&d.slabs===3*treadPlan[d.id].length,JSON.stringify(d))
