'use strict'
const {load,scan}=require('./incense34.cjs')
const {triangles,split,test}=require('./meshquality.cjs')
const assert=require('node:assert/strict')
const {Batch,plumBough}=load({base:'Batch',hanmei:'plumBough'})
function inspect(compact){
 const b=new Batch(),parts=[]
 b.compact=compact;plumBough(b,(k,i,j,pos,at,r)=>parts.push({k,i,j,pos,at,r,label:[k,i,j].join('_')}))
 const g=b.geo(),all=triangles(g),tree=split(all.slice()),summary=scan(g)
 let sub=0,petals=0,sectors=0,other=0,pedestal=0,opened=0
 for(let q of all){
   while(parts[sub+1].pos<=q.idx)sub++
   q.part=parts[sub]
 }
 const hits={},examples=[]
 function join(q,r){
   if(q.idx>=r.idx||q.part===r.part||!q.box.intersectsBox(r.box))return
   const a=q.part,b=r.part
   // Exclude the central receptacle, stem junctions, buds on bark,
   // the intentional seating of each stamen and the leaf base.
   if(a.k==='vase'&&b.k==='stems')pedestal++
   else if(a.k==='petal'&&b.k==='petal'){petals++;if(a.i!==b.i)sectors++}
   else if(a.k==='petal'||b.k==='petal'){
       if(a.i===b.i&&[a.k,b.k].some(n=>['sepal','crown','pedicel'].includes(n)))return
       other++
   }else if(a.k==='stems'&&b.k==='bud'||a.k==='stems'&&b.k==='leaf'||a.k==='stems'&&b.k==='pedicel')return
   else if(a.k==='stems'||b.k==='stems'||a.i!==b.i&&['bud','leaf','crown','sepal'].includes(a.k)&&['bud','leaf','crown','sepal'].includes(b.k))opened++
   else return
   if(!test(q,r)&&!test(r,q))return
   const key=a.label+' + '+b.label
   hits[key]=(hits[key]||0)+1
   if(hits[key]===1&&examples.length<20)examples.push([key,q.a.toArray().map(x=>+x.toFixed(4))])
 }
 function visit(q,node){
    if(!q.box.intersectsBox(node.bounds))return
    if(node.tris)for(const r of node.tris)join(q,r)
    else {visit(q,node.left);visit(q,node.right)}
 }
 for(let t of all)visit(t,tree)
 const result={compact,flowers:parts.filter(d=>d.k==='sepal').length,petals:parts.filter(d=>d.k==='petal').length,
    leaves:parts.filter(d=>d.k==='leaf').length,buds:parts.filter(d=>d.k==='bud').length,box:[summary.lo,summary.hi],
    faces:summary.faces,flat:summary.flat,candidates:{petals,sectors,other,pedestal,opened},hits,examples}
 if(process.argv.includes('--check')){
    assert.deepEqual(hits,{})
    assert(result.flowers===13&&result.petals===65&&result.buds===10)
    assert(result.leaves===10&&result.faces<(compact?22300:37400))
 }
 return result
}
console.log(JSON.stringify([false,true].map(inspect)))
