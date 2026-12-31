// End-to-end geometric handoff. Use the same carrier and actual mesh
// transformations in both directions. No substitute spheres for the food.
'use strict'
const fs=require('node:fs'), assert=require('node:assert/strict')
const rig=require('./parcelrig.cjs')
const {pairs,precompute}=require('./movingclearance30.cjs')
const flag=k=>process.argv.includes('--'+k)
const long=flag('long'),fps=long?72:24
const name=process.argv.find(a=>a.startsWith('--label='))?.slice(8)||'parcel'
const out=[]
const {max,min,abs,hypot,cos,sin,PI}=Math
function inspect(compact){
 const {T,w,j,r,arm,cage,food,basket,altar,grip,tick}=rig(compact)
 const {cakes,cup,carry}=w.marketRite
 const {leaf}=carry
 const bounds=new T.Box3(),p=new T.Vector3(),q=p.clone(),eye=()=>w.eye.position
 const metric={compact,poses:0,pairs:0,tested:0,overlap:0,first:{},hits:{},samples:0,handGap:1,headGap:99,seam:0,bearing:0,release:0,jump:0,worst:{},works:0}
 const cache=new Map()
 function tree(o,change=false){
    let g=o.geometry||o
    if(change)return precompute(g)
    if(!cache.has(g))cache.set(g,precompute(g))
    return cache.get(g)
 }
 const a=new T.Matrix4(),b=new T.Matrix4()
 const last=cakes.map(()=>new T.Vector3())
 let sample
 function check(A,B,key,geom=null,dynamic=false){
    // The intermediate sole lies in the convex envelope of the two
    // end poses. Use exact per-vertex samples for the transition too.
    function mesh(o){
       const amount=o.morphTargetInfluences?.[0]||0
       if(amount===0||!cakes.includes(o))return tree(o)
       if(amount===1)return tree(food.items[cakes.indexOf(o)])
       const key='bun'+cakes.indexOf(o)
       const item=cache.get(key)
       if(item&&item.amount===amount)return item.bvh
       const g=o.geometry.clone(),v=g.attributes.position
       for(let i=0;i<v.count;i++){
          o.getVertexPosition(i,q)
          v.setXYZ(i,q.x,q.y,q.z)
       }
       const bvh=tree(g,true)
       cache.set(key,{amount,bvh})
       return bvh
    }
    const s=mesh(A),t=dynamic?tree(geom,true):mesh(geom||B)
    metric.pairs++
    if(!bounds.copy(t.node.bounds).applyMatrix4(a.copy(A.matrixWorld).invert().multiply(B.matrixWorld)).intersectsBox(s.node.bounds))return
    const contact=pairs(s,A.matrixWorld,t,B.matrixWorld,null,1)
    metric.tested+=contact.tested
    if(contact.hits){
       metric.hits[key]=(metric.hits[key]||0)+contact.hits
       metric.overlap+=contact.hits
       metric.first[key]??=[sample,contact.where[0]]
    }
 }
 function pose(stage,s,i,vr){
    const t=i/fps,first=i===0
    tick((stage==='offer'?10:0)+t);sample=[stage,s,i,vr]
    metric.poses++
    const taking=stage==='pick'
    if(leaf.visible){
       if(taking){
          check(leaf,cage.lid,'lid-leaf')
          check(leaf,cage.basket,'basket-leaf')
       }else{
          for(let k=0;k<3;k++){
             check(leaf,cup.anchor,'vessel-leaf',cup.vessel[k])
             if(k<2)check(leaf,cup.anchor,'liner-leaf',cup.well[k])
          }
       }
       if(arm.root.visible){
          a.copy(leaf.matrixWorld).invert()
          const pos=arm.geo.attributes.position,scale=leaf.scale.x
          let high=-99
          for(let k=0;k<pos.count;k++){
             p.fromBufferAttribute(pos,k).applyMatrix4(a)
             if(p.x*p.x+p.z*p.z<=.407**2)high=max(high,p.y)
          }
          metric.samples+=pos.count
          metric.handGap=min(metric.handGap,(-.00756-high)*scale)
          if(s===0&&i%max(1,Math.round(fps/8))===0)check(leaf,arm.root,'hand-leaf',arm.geo,true)
       }
    }
    for(let [k,c] of cakes.entries()){
       if(taking&&first){
          assert(food.items[k].visible);assert(!w.marketRite.tray.visible)
          c=food.items[k]
       }else{
          assert(!food.items[k].visible&&c.visible&&w.marketRite.tray.visible,'Missing handoff '+JSON.stringify(sample))
          if(leaf.visible){
             check(leaf,c,'leaf-'+k)
          }
          if(taking){
             check(cage.basket,c,'basket-'+k)
             check(cage.lid,c,'lid-'+k)
             check(cage.pin,c,'hinge-'+k)
          }else{
             for(let l=0;l<3;l++){
                check(c,cup.anchor,'vessel-'+k,cup.vessel[l])
                if(l<2&&c.position.y>.0001)check(c,cup.anchor,'liner-'+k,cup.well[l])
             }
          }
          for(let l=0;l<k;l++)check(cakes[l],c,'buns-'+l+'-'+k)
       }
       p.setFromMatrixPosition(c.matrixWorld)
       if(!first){
          const speed=p.distanceTo(last[k])*fps
          if(speed>metric.jump){metric.jump=speed;metric.worst=sample}
          if(taking&&i===1)metric.seam=max(metric.seam,speed/fps)
       }
       const d=p.distanceTo(eye())-.289*c.scale.x
       metric.headGap=min(metric.headGap,d)
       last[k].copy(p)
       if(!taking&&first){
           q.copy(carry.release.p).sub(carry.frame.p)
           metric.release=max(metric.release,q.length())
       }
    }
    if(taking&&i>=1.316*fps){
       p.setFromMatrixPosition(leaf.matrixWorld)
       metric.bearing=max(metric.bearing,carry.frame.p.distanceTo(p))
    }
 }
 for(let vr of [false,true]){
    const picks=long?[[0,1.55],[-.81,1.47],[.52,1.14],[.06,2.72],[-.11,.981],[1.35,1.19],[-1.41,1.73]]:[[0,1.55],[-.81,1.47],[.52,1.14]]
    for(let [s,args] of picks.entries()){
       basket(...args,vr)
       for(let i=0;i<fps*1.39;i++)pose('pick',s,i,vr)
       metric.works++
    }
    const n=long?16:4
    for(let s=0;s<n;s++){
        altar(PI*2*s/n,[2,1.12,1.62,3.39][s%4],vr,[-.391,-.518,-.235,-.686][s%4])
        for(let i=0;i<=fps*1.134;i++){
           if(i>fps*.246){j.yaw+=.87/fps;grip.z+=.35/fps}
           pose('offer',s,i,vr)
        }
        metric.works++
    }
 }
 console.log(JSON.stringify(metric))
 out.push(metric)
}
fs.mkdirSync('work/reports',{recursive:true})
for(const compact of [false,true])inspect(compact)
fs.writeFileSync('work/reports/'+name+'.json',JSON.stringify(out,null,2))
if(flag('check'))for(const a of out){
 assert.equal(a.overlap,0)
 assert(a.bearing<.00001&&a.release<.00001)
 assert(a.headGap>.121&&a.seam<.014&&a.handGap>0)
}
