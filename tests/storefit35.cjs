'use strict'
// Actual meshes in shelf coordinates, before GPU packing. Include both
// nearest quality levels, even when a jar is difficult to see from the door.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {load,scan}=require('./incense34.cjs'),{pairs,precompute}=require('./movingclearance30.cjs')
const {T,Batch,storage,pantryJars,smallBowl,stackRise,fastening}=load({base:'T,Batch',storeware:'storage,pantryJars,smallBowl,stackRise,fastening'})
const eye=new T.Matrix4()
const check=process.argv.includes('--check')
// Use the same reduction and registerRange implementation as a draw
// cell. Only add the missing material channel for the individual parts.
const api={}
new Function('module','require',require('esbuild').buildSync({
  entryPoints:['src/distance.js'],platform:'node',bundle:true,write:false,format:'cjs',
  loader:{'.skin':'binary','.png':'dataurl'},define:{__DEBUG__:'true'}
}).outputFiles[0].text)(api,require)
function reduce(g,level,n,m,type){
 if(!level)return g
 if(type)g.parametric=[[0,n,m,'ware',type]]
 const count=g.attributes.position.count
 if(!g.attributes.atlas)g.setAttribute('atlas',new T.BufferAttribute(new Uint8Array(count).fill(14),1))
 if(!g.partStarts)g.partStarts=new Uint32Array([0])
 const {turnedIndex,farIndex,registerRange}=api.exports
 const refs=turnedIndex(g,farIndex(g,level===1?.011:.024),level===1)
 const row=registerRange({},{geometry:g},refs,null,0,1)
 assert(row)
 return row.far
}
function test(small,level=0){
 const cut={small,level,tests:0,bowls:0,jars:0,body:0,cloth:0,paper:0,hover:0,labels:0,wallMin:1,wallMax:0,unseated:0,
     active:0,stacks:0,rimLow:10,rimHigh:0,clash:[],paperBehind:[],support:1,headroom:1}
 const centre=v=>new T.Vector3().fromBufferAttribute(v,0)
 const closeness=[]
 for(let jar of pantryJars()){
    const {x,y,z,yaw,s,k}=jar
    let {pottery,weave,tag,n,r,h}=storage(k,small)
    pottery=reduce(pottery,level,n,37,'bottle')
    weave=reduce(weave,level,small?32:48,14,'kerchief')
    const top=scan(pottery)
    assert.deepEqual([top.chi,top.flat,top.components,top.unpaired,top.badWinding],[2,0,1,0,0])
    const p=precompute(pottery),q=precompute(weave),b=precompute(tag)
    const narrow=new Batch()
    narrow.compact=small
    fastening(narrow,h,k)
    const tie=precompute(reduce(narrow.geo(),level))
    const mask=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(s,s,s)).setPosition(x,y,z)
    if(k<10){
       const high=new T.Box3().copy(q.node.bounds).applyMatrix4(mask)
       cut.headroom=Math.min(cut.headroom,2.109-high.max.y)
       cut.unseated+=Math.abs(y+top.lo[1]*s-(1.53-.039+.038))
       for(let [shape,transform,name] of closeness){
           for(let t of [p,q]){
              const v=pairs(t,mask,shape,transform,null,1)
              cut.tests+=v.tested
              if(v.hits)cut.clash.push([k,name,v.hits,v.where])
           }
       }
       closeness.push([p,mask,k],[q,mask,k])
    }
    for(let [A,B,name]of [[p,q,'cloth'],[p,b,'label'],[b,q,'head'],[p,tie,'glaze/cord'],[b,tie,'paper/cord'],[q,tie,'cap/cord']]){
       const v=pairs(A,eye,B,eye,null,1)
       cut.tests+=v.tested
       if(v.hits)cut.clash.push([k,name,v.hits,v.where])
    }
    cut.jarSamples=(cut.jarSamples||0)+1
    cut.body+=top.faces;cut.cloth+=q.triangles;cut.paper+=b.triangles
    // Exact faceted barrel, evaluating actual paper triangles. Report
    // minimum and maximum radial offset in the 17 cm high label course.
    const coords=tag.attributes.position,id=tag.index.array
    for(let i=0;i<id.length;i+=3){
        const v=[id[i],id[i+1],id[i+2]].map(k=>new T.Vector3().fromBufferAttribute(coords,k))
        for(let j=0;j<=16;j++)for(let l=0;l+j<=16;l++){
           const P=v[0].clone().multiplyScalar(j/16).addScaledVector(v[1],l/16).addScaledVector(v[2],1-(l+j)/16)
           let a=Math.atan2(P.x,P.z),u=(.5+Math.floor(a*n/(Math.PI*2)))*Math.PI*2/n
           let gap=Math.hypot(P.x,P.z)-r*Math.cos(Math.PI/n)/Math.cos(a-u)
           if(P.y<.116*h-1e-6||P.y>.289*h+1e-6)cut.paperBehind.push([k,P.y])
           cut.labels++
           cut.wallMin=Math.min(cut.wallMin,gap)
           cut.wallMax=Math.max(cut.wallMax,gap)
        }
    }
    cut.jars++
 }
 const bowl=(c,i)=>reduce(smallBowl(small,c,i,i>0),level,small?16:24,24,'bowl')
 const top=bowl(0xab8551,1),bottom=bowl(0xbedacc,0)
 const tp=scan(top),bp=scan(bottom)
 for(let a of [tp,bp])assert.deepEqual([a.chi,a.flat,a.components,a.unpaired,a.badWinding],[2,0,1,0,0])
 const Q=top.attributes.position,P=bottom.attributes.position
 cut.bowls=2
 const points=[]
 for(let j=0;j<P.count;j++)if(Math.abs(P.getY(j)-stackRise)<1e-7)points.push(Math.hypot(P.getX(j),P.getZ(j)))
 const inner=Math.max(...points),outer=Math.min(...points)
 for(let i=0;i<Q.count;i++)if(Q.getY(i)===0){
    const d=Math.hypot(Q.getX(i),Q.getZ(i))
    cut.active++
    cut.support=Math.min(cut.support,d-outer,inner-d)
 }
 const a=precompute(bottom),b=precompute(top)
 for(let i=1;i<=5;i++){
    const matrix=new T.Matrix4().makeTranslation(0,i*stackRise+.000001,0)
    const h=pairs(a,eye,b,matrix,null,2)
    cut.tests+=h.tested;cut.stacks++
    if(h.hits)cut.clash.push(['stack',i,h.hits,h.where])
 }
 return cut
}
const data=[0,1,2].flatMap(d=>[test(false,d),test(true,d)])
for(let r of data){
 console.log(r.small,r.level,r.body,r.cloth,'jars',r.jars,'bowls',r.bowls,'labels',r.labels,r.wallMin,r.wallMax,'support',r.support,r.active,'contact',r.unseated,'clear',r.headroom,r.tests)
 console.log('clash',r.clash.length,JSON.stringify(r.clash.slice(0,6)))
}
fs.mkdirSync('work/reports',{recursive:true})
const name=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'storefit35'
fs.writeFileSync('work/reports/'+name+'.json',JSON.stringify(data,null,1))
if(check)for(let q of data){
   assert(q.support>.002&&q.active>=32&&q.unseated<1e-6&&q.headroom>.033)
   assert(q.wallMin>-.000002&&q.wallMax<.0009&&!q.paperBehind.length)
   assert.equal(q.clash.length,0)
}
