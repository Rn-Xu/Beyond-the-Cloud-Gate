'use strict'
const {cross,update}=require('./meshclearance30.cjs')
function sets(g){
 const starts=g.partStarts,ix=g.index.array
 let n=0
 return Array.from(starts,(k,i)=>{
    const start=n,e=starts[i+1]||Infinity
    while(n<ix.length&&ix[n]<e)n+=3
    return [start,n]
 })
}
for(let small of [false,true]){
 const {w}=require('./aorig.cjs')(small)
 const bad={},samples={}
 let count=0
 const poses=process.argv.includes('--long')?13:1
 for(const fin of w.fins){
    const [base,plate,claw]=fin.walk,groups=fin.walk.map(o=>sets(o.geometry))
    for(let i=0;i<poses;i++){
       let t=1.08+i*.778
       fin.pose(.187*Math.sin(t)-.052,t)
       fin.group.updateWorldMatrix(true,true)
       const [body,scutes,nails]=fin.walk.map(update)
       const check=(name,m,target,group,a,b,from)=>{
          for(let k=from;k<group.length;k++){
             count++
             const h=cross(m,target,0,group[k],b)
             if(h.hits)continue
             const n=base.name+' '+name+' '+k
             bad[n]=(bad[n]||0)+1
          }
       }
       check('ray',body,body,groups[0],0,groups[0][0],1)
       check('scale',scutes,body,groups[1],0,groups[0][0],0)
       check('claw',nails,body,groups[2],0,null,0)
    }
 }
 console.log(JSON.stringify({small,poses,count,bad}))
 if(process.argv.includes('--check')&&Object.keys(bad).length)process.exitCode=1
}
