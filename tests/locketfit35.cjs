'use strict'
// Geometry-only audit of the opened and tiny sword guard. Exact shared
// girdle courses are allowed. Wave a mesh check over the rest at native
// Float32 precision. A single side-on photo would miss the inner cups.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {scan,load}=require('./incense34.cjs')
const {pairs,precompute}=require('./movingclearance30.cjs')
const {T,starParts,cabochon,seatY,seatZ,sealAngle}=load({base:'T',starcase:'starParts,cabochon,seatY,seatZ,sealAngle'})
const v=()=>new T.Vector3(),I=new T.Matrix4()
const A=v(),B=v(),C=v(),D=v(),E=v()
// The broad checker counts rays ending at a shared vertex as hits.
// Recheck each reported pair against all triangle separating planes,
// including edge-edge axes and the in-plane axes on parallel faces.
// A contact (no shared interior within 1e-8) has no penetration.
const axes=[v(),v(),v(),v(),v(),v()],axis=v()
function apart(a,b){
   function splits(n){
      const x=n.dot(a.a),y=n.dot(a.b),z=n.dot(a.c),p=n.dot(b.a),q=n.dot(b.b),r=n.dot(b.c)
      return Math.max(Math.min(x,y,z)-Math.max(p,q,r),Math.min(p,q,r)-Math.max(x,y,z))>=-1e-8
   }
   if(splits(a.planar.normal)||splits(b.planar.normal))return true
   for(let [i,t] of [[0,a],[3,b]]){
      axes[i].subVectors(t.a,t.b);axes[i+1].subVectors(t.b,t.c);axes[i+2].subVectors(t.c,t.a)
   }
   for(let i=0;i<3;i++)for(let j=3;j<6;j++){
       axis.crossVectors(axes[i],axes[j])
       if(axis.lengthSq()>1e-20&&splits(axis.normalize()))return true
   }
   return false
}
const result=[]
for(let low of [false,true]){
 const {disc,metal,cases,leaves,drops}=starParts(low)
 const jewels=cases.map((_,i)=>cabochon(low).translate(0,seatY,seatZ).rotateZ(-sealAngle(i)))
 const stats={low,faces:0,topology:[],negative:[],contacts:0,gap:0,tested:0,self:[],pairs:[],minRadius:100,maxRadius:0,floating:0}
 const items=[]
 function add(label,g,ring=false){
    const topo=scan(g)
    const tree=precompute(g)
    const p=g.attributes.position,ix=g.index.array
    let volume=0,minArea=10
    for(let i=0;i<ix.length;i+=3){
       A.fromBufferAttribute(p,ix[i]);B.fromBufferAttribute(p,ix[i+1]);C.fromBufferAttribute(p,ix[i+2])
       volume+=A.dot(D.crossVectors(B,C))/6
       minArea=Math.min(minArea,D.crossVectors(B.sub(A),C.sub(A)).length()*.5)
    }
    assert.deepEqual([topo.chi,topo.unpaired,topo.flat,topo.badWinding,topo.components],[ring?0:2,0,0,0,1])
    assert(minArea>1e-13)
    if(volume<=0)stats.negative.push(label)
    if(/^(cup|leaf|drop)/.test(label)){
       stats.floating=Math.max(stats.floating,Math.abs(topo.lo[2]-.018))
       for(let j=0;j<p.count;j++)if(p.getZ(j)<.04){
          const r=Math.hypot(p.getX(j),p.getY(j))
          stats.minRadius=Math.min(stats.minRadius,r)
          stats.maxRadius=Math.max(stats.maxRadius,r)
       }
    }
    const test=pairs(tree,I,tree,I,(a,b)=>{
       for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(ix[a.idx+i]===ix[b.idx+j])return true
       return apart(a,b)
    },1)
    stats.tested+=test.tested
    if(test.hits)stats.self.push([label,test.hits,test.where])
    stats.topology.push({label,volume,minArea,...topo})
    stats.faces+=topo.faces
    items.push({g,tree,label})
 }
 add('metal',metal,true);add('jade',disc)
 cases.forEach((g,i)=>add('cup'+i,g,true))
 jewels.forEach((g,i)=>add('stone'+i,g))
 leaves.forEach((g,i)=>add('leaf'+i,g))
 drops.forEach((g,i)=>add('drop'+i,g))
 function checkRows(a,b,rows,n){
   for(let [x,y] of rows)for(let i=0;i<n;i++){
      A.fromBufferAttribute(a.attributes.position,a.userData.courses.at(x)+i)
      B.fromBufferAttribute(b.attributes.position,b.userData.courses.at(y)+i)
      stats.contacts++
      stats.gap=Math.max(stats.gap,A.distanceTo(B))
   }
 }
 checkRows(disc,metal,[[-7,0],[-6,-2]],low?40:150)
 for(let i=0;i<5;i++)checkRows(jewels[i],cases[i],[[7,0],[8,-2]],low?12:36)
 for(let [k,o] of items.entries())for(let v of items.slice(k+1)){
    const t=pairs(o.tree,I,v.tree,I,apart,1)
    stats.tested+=t.tested;stats.boundary=(stats.boundary||0)+t.excluded
    if(t.hits)stats.pairs.push([o.label,v.label,t.hits,t.where])
 }
 const {topology,negative,pairs:bad,self,...compact}=stats
 console.log(JSON.stringify({...compact,negative:negative.length,faces:stats.faces,surfaces:topology.length,bad:bad.length,self:self.length}))
 if(negative.length||self.length||bad.length)console.log('review',JSON.stringify([negative.slice(0,4),self.slice(0,3),bad.slice(0,9)]))
 result.push(stats)
}
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/locketfit35.json',JSON.stringify(result))
if(process.argv.includes('--check'))for(let t of result){
 assert.equal(t.negative.length+t.self.length+t.pairs.length,0)
 assert(t.floating<2e-8&&t.minRadius>.657&&t.maxRadius<.944)
 assert(t.gap<2e-7)
}
