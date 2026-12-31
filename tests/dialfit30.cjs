'use strict'
const es=require('esbuild'),assert=require('node:assert/strict')
const {pairs,precompute}=require('./movingclearance30.cjs')
const long=process.argv.includes('--long'),check=process.argv.includes('--check')
const source=`import {T,vec} from './src/base'
import {dialMotion} from './src/polaraxis'
export function create(){
 const scene=new T.Group(),pos=vec(0,1.745,2.72)
 const w={scene,actors:[],masonry:[],time:{value:0},maps:{glow:null},dark:{value:0},journey:{pos,t:0,saved:new Set(),fly:false}}
 w.realm={elapsed:k=>w.journey.t-4.567}
 const s={w,p:scene,b:{contact(){}},solid(){}}
 const active=dialMotion(w,s,0,0,0)
 function tick(t){
   w.time.value=w.journey.t=t
   if(t>4.567)w.journey.saved.add(3)
   active.update(pos,.04,false)
   scene.updateMatrixWorld(true)
 }
 return {w,T,scene,pos,...active,tick}
}`
const src=es.buildSync({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'cjs',loader:{'.png':'dataurl','.skin':'binary'},define:{__DEBUG__:'true'}}).outputFiles[0].text
const box={};Function('module',src)(box)
for(let low of [false,true]){
 const {w,T,pos,tick,sets,test,center}=box.exports.create()
 const nodes=sets.map(s=>s.node),which=low?'lod':'detail'
 const geo=sets.map(s=>s[which]),bvh=geo.map(precompute)
 const q=new T.Vector3()
 const data={low,count:geo.map(g=>g.index.count/3),states:0,broad:0,tests:0,contacts:0,hits:{},first:{},probe:0,miss:0}
 for(let n=0;n<=(long?336:57);n++){
    const t=n*(long?.047:.191)
    tick(t);data.states++
    for(let a=0;a<3;a++)for(let b=a+1;b<4;b++){
       const label=nodes[a].name+' / '+nodes[b].name
       const ignore=(u,v,aw)=>{
          u.getMidpoint(q).applyMatrix4(aw).sub(center)
          // Count only the designed 3 pivot bearings as joins.
          if(a===0&&b===1)return Math.hypot(q.x,q.y)<.124&&Math.abs(q.z)>.745
          if(a===1&&b===2)return Math.hypot(q.x,q.y,q.z)>.697&&Math.abs(q.z)<.089
          if(a===2&&b===3)return Math.hypot(q.x,q.y,q.z)>.54&&Math.abs(q.z)<.098
          return false
       }
       const u=pairs(bvh[a],nodes[a].matrixWorld,bvh[b],nodes[b].matrixWorld,ignore,2)
       data.tests+=u.tested;data.broad++;data.contacts+=u.excluded
       if(u.hits){data.hits[label]=(data.hits[label]||0)+u.hits;data.first[label]??=[n,t,u.where]}
    }
    for(let k=1;k<4;k++){
       const a=geo[k].attributes.position
       for(let i=0;i<a.count;i+=long?89:349){
          q.fromBufferAttribute(a,i).applyMatrix4(nodes[k].matrixWorld)
          data.probe++
          if(!test(q.x,q.y,q.z,true))data.miss++
       }
    }
 }
 console.log(JSON.stringify(data))
 if(check)assert(!Object.keys(data.hits).length&&!data.miss)
}
