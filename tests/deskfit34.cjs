'use strict'
// Clearances of the separately positioned objects, above the actual
// table plane. Internal joints of any one assembly are outside this test.
const {load}=require('./incense34.cjs')
const assert=require('node:assert/strict')
const {triangles,test,split}=require('./meshquality.cjs')
const {Batch,surface,WHITE,tau,plumBough,lampFrame,scholarTools,hareSeal,cloudCenser}=load({
 base:'Batch,surface,WHITE,tau',stationery:'scholarTools',hushlamp:'lampFrame',signature:'hareSeal',hanmei:'plumBough',openbronze:'cloudCenser'
})
function scene(compact){
 const pieces=[]
 function add(name,x,z,build){
    const b=new Batch()
    b.detail=b;b.compact=compact
    b.frame(x,0,z,0,()=>build(b))
    const geo=b.geo()
    geo.computeBoundingBox()
    const tree=split(triangles(geo))
    const d=tree.bounds.min,top=tree.bounds.max
    const edges=[0,0],p=geo.attributes.position
    let low=Infinity
    for(let i=0;i<p.count;i++){
       if(p.getY(i)>.001)continue
       low=Math.min(low,p.getY(i))
       edges[0]=Math.max(edges[0],Math.abs(p.getX(i)))
       edges[1]=Math.max(edges[1],Math.abs(p.getZ(i)))
    }
    pieces.push({name,tree,geo,bounds:[d.toArray(),top.toArray()],low,edges,faces:geo.index.count/3})
 }
 add('plum',-1.363,-.046,b=>plumBough(b))
 add('bronze',1.437,-.075,b=>cloudCenser(b,.411))
 add('lamp',-.941,-.259,b=>{lampFrame(b);b.frame(0,0,0,Math.PI/6-.093,()=>b.add(surface(6,1,(u,v)=>[.13*Math.sin(u*tau),.153+v*.306,.13*Math.cos(u*tau)]),WHITE))})
 add('tools',.251,-.064,b=>{
    scholarTools(b)
    b.frame(-.552,.0122,.087,-.172,()=>hareSeal(b))
 })
 let pairs=0,trianglesTested=0
 const overlaps=[],clearances=[]
 let bound=Infinity,nodes=0
 function search(t,o,left,right){
   nodes++
   const gap=Math.max(...['x','y','z'].map(k=>Math.max(t.bounds.min[k]-o.bounds.max[k],o.bounds.min[k]-t.bounds.max[k])))
   if(gap>.01){bound=Math.min(bound,gap);return}
   if(!t.tris){search(t.left,o,left,right);search(t.right,o,left,right);return}
   if(!o.tris){search(t,o.left,left,right);search(t,o.right,left,right);return}
   for(let a of t.tris)for(let b of o.tris){
      pairs++
      const d=Math.max(...['x','y','z'].map(k=>Math.max(a.box.min[k]-b.box.max[k],b.box.min[k]-a.box.max[k])))
      bound=Math.min(bound,d)
      if(!a.box.intersectsBox(b.box))continue
      trianglesTested++
      if(test(a,b)||test(b,a))overlaps.push([left,right,a.idx,b.idx])
   }
 }
 for(let i=0;i<pieces.length;i++){
   for(let j=i+1;j<pieces.length;j++){
      bound=Infinity
      search(pieces[i].tree,pieces[j].tree,pieces[i].name,pieces[j].name)
      clearances.push([pieces[i].name,pieces[j].name,+bound.toFixed(6)])
   }
 }
 const result={compact,parts:pieces.map(({tree,geo,...p})=>p),nodes,clearances,pairs,trianglesTested,hits:overlaps.length,first:overlaps.slice(0,4)}
 console.log(JSON.stringify(result))
 if(process.argv.includes('--check')){
   assert.equal(result.hits,0)
   assert(result.clearances.every(p=>p[2]>.004))
   assert(result.parts.every(o=>o.low>-.0001&&o.low<.00071&&o.edges[0]<1.76&&o.edges[1]<.54))
 }
}
for(let compact of [false,true])scene(compact)
