'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const {load,scan}=require('./incense34.cjs'),{pairs,precompute}=require('./movingclearance30.cjs')
const {T,Batch,moonGrove,moonPlate,mountainRelief,strainer}=load({base:'T,Batch',cassiamoon:'moonGrove,moonPlate,mountainRelief',teasieve:'strainer'})
const eye=new T.Matrix4()
function survey(small){
 const g=mountainRelief(small),p=g.attributes.position,a=g.index.array,n=p.count/19-1
 const body=scan(moonPlate(small)),hills=scan(g)
 const q={small,body,hills,hits:0,tests:0,minSine:1,projection:1,inverted:0,edge:0,heights:0,radius:0,clear:1,separation:1}
 for(let i=0;i<a.length;i+=3){
   const [u,v,w]=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(p,a[i+j]))
   const t=v.sub(u).cross(w.sub(u))
   q.projection=Math.min(q.projection,t.z)
   q.minSine=Math.min(q.minSine,t.normalize().z)
   if(t.z<=0)q.inverted++
 }
 for(let i=0;i<p.count;i++){
    const rim=i<=n||i>=18*(n+1)||i%(n+1)===0||i%(n+1)===n
    if(rim)q.edge=Math.max(q.edge,Math.abs(p.getZ(i)-.024))
    else q.clear=Math.min(q.clear,p.getZ(i)-.024)
    q.heights=Math.max(q.heights,p.getZ(i)-.024)
    q.radius=Math.max(q.radius,Math.hypot(p.getX(i),p.getY(i)))
 }
 function carve(fn){const b=new Batch();b.compact=small;fn(b);return precompute(b.geo())}
 const whole=carve(b=>moonGrove(b,1.796,-.117))
 const ornament=carve(b=>b.ring(0xe3ba72,0,1.796,-.083,.769,.034,0,0,0,41,6))
 const screens=[-1,1].map(k=>carve(b=>strainer(b,k*.493,2.012,.165,.23+.049*k,.203*k)))
 const shapes=[whole,ornament,...screens]
 for(let i=1;i<shapes.length;i++)for(let j=0;j<i;j++){
    const r=pairs(shapes[i],eye,shapes[j],eye,null,2)
    q.tests+=r.tested;q.hits+=r.hits
    if(r.hits)console.warn([i,j,r.hits,r.where])
 }
 q.separation=.735*Math.cos(Math.PI/41)-.719
 return q
}
const records=[false,true].map(survey)
const label=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'moonfit35'
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify(records,null,1))
for(let r of records){
 console.log(r.small,r.body.faces,r.hills.faces,r.hits,r.tests,r.minSine,r.edge,r.clear,r.heights,r.radius,r.separation)
 if(process.argv.includes('--check')){
    assert.deepEqual([r.body.chi,r.body.flat,r.body.components,r.body.unpaired,r.body.badWinding],[2,0,1,0,0])
    assert.deepEqual([r.hills.chi,r.hills.flat,r.hills.components,r.hills.badWinding],[1,0,1,0])
    assert(!r.hits&&!r.inverted)
    assert(r.edge<1e-6&&r.clear>=-1e-7&&r.radius<.621&&r.separation>.009)
 }
}
