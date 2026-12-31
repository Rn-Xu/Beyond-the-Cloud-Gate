// Contact on the five raised stones and on the real undulating collar.
// Use the same triangle queries as walking. Cases at the edge of the
// impervious crest are reported separately from the route to the brow.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const full=process.argv.includes('--long'),check=process.argv.includes('--check')
const label=process.argv.find(a=>a.startsWith('--label='))?.slice(8)||'nape'
const all=[]
for(const compact of [false,true]){
  const {w,buildClearance}=require('./aorig.cjs')(compact)
  const {terrain,body}=buildClearance(w),faces={}
  const horn=w.ao.parent.getObjectByName('玄鳌 · 角冠')
  // Rebuild both partitions. A raised edge beside the real horn still
  // counts if any non-horn surface can reproduce it on its own.
  const sector=buildClearance({...w,masonry:w.masonry.filter(o=>o!==horn)})
  const shell=buildClearance({...w,masonry:[horn]})
  for(const o of w.ao.parent.children)if(o.geometry)faces[o.name]=o.geometry.index.count/3
  const n=full?288:96,m=full?528:176
  const q={compact,faces,tested:0,hole:0,blocked:0,horns:0,hornSteps:0,step:0,max:0,walkMax:0,signed:0,largest:[],first:[],center:[],shafts:[]}
  const last=new Float32Array(m+1),plain=new Float32Array(m+1)
  const record=(x,z,h,why)=>{if(q.first.length<6)q.first.push([x,z,h,why])}
  for(let i=0;i<=n;i++){
     const x=(i/n*2-1)*2.82
     let prev,prevPlain
     for(let j=0;j<=m;j++){
       const z=-19-j/m*8.62,h=terrain(x,z,2.532),y=h?.y
       q.tested++
       if(h?.site!==-4||!Number.isFinite(y)){
         q.hole++;record(x,z,y,'hole');continue
       }
       if(body(x,y+1.65,z,true)){
         if(shell.body(x,y+1.65,z,true)&&!sector.body(x,y+1.65,z,true))q.horns++
         else{q.blocked++;record(x,z,y,'blocked')}
       }
       const d=Math.max(i>0?Math.abs(y-last[j]):0,j>0?Math.abs(y-prev):0)
       if(d>q.max){q.max=d;q.largest=[x,z,y,prev,last[j]]}
       const ground=sector.terrain(x,z,2.532)?.y
       const flat=Math.max(i>0?Math.abs(ground-plain[j]):0,j>0?Math.abs(ground-prevPlain):0)
       if(d>.37){
          if(flat<.37&&Math.abs(x)>2.5)q.hornSteps++
          else{q.step++;record(x,z,y,'step')}
       }
       if(!Number.isFinite(flat))throw Error('missing non-horn support')
       if(flat>(q.uncovered||0)){
          q.uncovered=flat
          q.openEdge=[x,z,y,ground,prevPlain,plain[j]]
       }
       q.walkMax=Math.max(q.walkMax,Math.min(d,flat))
       plain[j]=prevPlain=ground
       if(i===n/2){
         q.center.push(y)
         if(j>0)q.signed=Math.max(q.signed,d)
       }
       last[j]=prev=y
     }
  }
  for(const x of [0,-1.287,1.287,-2.277,2.277]){
     const z=Math.abs(x)<1?-21.91:Math.abs(x)<2?-22.759:-23.818
     const h=terrain(x,z,2.53)
     q.shafts.push([x,z,h?.y])
  }
  console.log(JSON.stringify({...q,faces:Object.values(faces).reduce((a,b)=>a+b,0),center:undefined}))
  all.push(q)
}
fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify(all))
if(check)for(const q of all){
  assert(!q.blocked&&!q.hole&&!q.step&&q.horns>0&&q.walkMax<.37)
  assert(q.signed<.206)
}
