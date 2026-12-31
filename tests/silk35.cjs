'use strict'
const fs=require('fs'),assert=require('node:assert/strict')
const {load}=require('./incense34.cjs')
const {T,Batch,silkLeaf,silkPose}=load({base:'T,Batch',driftleaf:'silkLeaf,silkPose'})
const rich=process.argv.includes('--long'),N=rich?422:72
const world=new T.Object3D(),point=new T.Vector3(),eye=point.clone(),delta=point.clone()
const report={N,leaves:[],sweeps:0,active:0,maxEdge:0,minGap:1,minEye:99,dt:0,jumps:0}
let radius=0
for(let key of ['hallW','starsE','starsW'])for(let compact of [false,true]){
   const w={compact},a=silkLeaf(w,key),{g}=a
   const p=g.attributes.position,ix=g.index.array
   let max=0,flat=0
   for(let i=0;i<p.count;i++)max=Math.max(max,point.fromBufferAttribute(p,i).length())
   radius=Math.max(radius,max)
   for(let i=0;i<ix.length;i+=3){
      point.fromBufferAttribute(p,ix[i]);eye.fromBufferAttribute(p,ix[i+1]);delta.fromBufferAttribute(p,ix[i+2])
      if(delta.sub(point).cross(eye.sub(point)).lengthSq()<1e-24)flat++
   }
   assert.strictEqual(a,silkLeaf(w,key))
   report.leaves.push({key,compact,radius:max,triangles:ix.length/3,flat})
   assert.equal(flat,0)
}
for(let toward of [false,true])for(let d of [1.927,3.744,7.38/1.82,7.38/1.097]){
   for(let [x,y,z]of [[0,1.65,0],[0,.8,0],[-.56,1.21,.55],[.55,1.39,-.22],[-.031,1.41,-.562],[.442,.72,.55],[.235,2.112,.316]]){
      eye.set(x,y,z)
      for(let i=0;i<19;i++){
         let last=null
         for(let k=0;k<=N;k++){
            silkPose(world,d*k/N,d,toward,i,eye)
            report.sweeps++
            const r=world.scale.x*radius
            if(r<1e-9){last=null;continue}
            report.active++
            if(!k||k===N)report.jumps++
            const pos=world.position
            report.maxEdge=Math.max(report.maxEdge,Math.max(Math.abs(pos.x),Math.abs(pos.z))+r)
            report.minGap=Math.min(report.minGap,pos.y-r-.00694)
            report.minEye=Math.min(report.minEye,eye.distanceTo(pos)-r)
            if(last)report.dt=Math.max(report.dt,last.distanceTo(pos))
            last=point.copy(pos)
         }
      }
   }
}
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/silk35.json',JSON.stringify(report,null,2))
console.log(report)
if(process.argv.includes('--check')){
   assert(report.active>50000&&report.jumps===0&&report.minGap>.011&&report.maxEdge<.823&&report.minEye>.345)
   if(rich)assert(report.dt<.061)
}
