// Four independent local Chrome sessions, current/earlier/earlier/current.
// Use the exact same benchmark harness, poses and sample sizes. Recompute
// the desktop summary offline from the archived rows.
'use strict'
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const assert=require('node:assert/strict'),crypto=require('node:crypto')
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const order=['H35','H34','H34','H35']
const name=(tag,i)=>tag+(i+1)
function stats(a){
   const f=a.slice().sort((x,y)=>x-y),q=p=>f[Math.floor((f.length-1)*p)]
   assert(f.length>0&&f.every(t=>t>0&&Number.isFinite(t)))
   return {n:f.length,p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),over:f.filter(t=>t>1000/72).length}
}
function summary(tag,hashes,load){
   assert(/^[a-zA-Z0-9_-]+$/.test(tag))
   assert(hashes.H34!==hashes.H35&&order.every(k=>/^[a-f0-9]{64}$/.test(hashes[k])))
   let cameras,gpu
   const groups={H34:[],H35:[]},metrics={},poses={}
   const runs=order.map((version,i)=>{
      const label=name(tag,i)
      const machine=load(label+'-heap.jsonl').trim().split(/\r?\n/).map(line=>JSON.parse(line))
      const data=JSON.parse(load(label+'.json'))
      const points=Object.keys(data)
      assert.equal(points.length,21)
      assert.deepEqual(machine.map(o=>o.key),['title',...points,'finished'])
      gpu=gpu||machine[0].gpu
      assert(gpu&&machine.every(t=>t.name===label&&t.gpu===gpu))
      for(const t of machine.slice(2))assert.deepEqual(t.canvas,[1920,1080])
      const coords=points.map(k=>[k,data[k].cam])
      cameras=cameras||coords
      assert.deepEqual(coords,cameras)
      const detail=points.map(key=>{
         const d=data[key]
         assert.equal(d.eyes,0)
         assert(!d.error&&d.run.length===31)
         const objects=Object.values(d.table)
         const faces=objects.reduce((x,o)=>x+o.n,0),calls=objects.reduce((x,o)=>x+o.calls,0)
         assert(calls>40&&faces>100000)
         const entry=(poses[key]??={H34:[],H35:[]})
         entry[version].push(...d.run)
         return [faces,calls]
      })
      if(!metrics[version])metrics[version]=detail
      assert.deepEqual(detail,metrics[version])
      const frames=points.flatMap(k=>data[k].run)
      groups[version].push(...frames)
      return {label,version,...stats(frames)}
   })
   const pooled={},views={}
   for(const [k,g] of Object.entries(groups)){
      const avg=p=>Math.round(metrics[k].reduce((v,t)=>v+t[p],0)/21)
      pooled[k]={...stats(g),faces:avg(0),calls:avg(1)}
   }
   for(const [key,v]of Object.entries(poses))views[key]={H34:stats(v.H34),H35:stats(v.H35)}
   const change=+(pooled.H35.p50-pooled.H34.p50).toFixed(2)
   const differences=[[1,0],[2,3]].map(([a,b])=>+(runs[b].p50-runs[a].p50).toFixed(2))
   return {tag,hashes,gpu,cameras,runs,pooled,views,change,differences}
}
module.exports=summary
if(require.main===module){
   process.chdir(path.resolve(__dirname,'..'))
   const tag=process.argv.find(q=>q.startsWith('--label='))?.slice(8)||'twiceReview'
   assert(/^[A-Za-z0-9_-]{1,28}$/.test(tag))
   const home='work/reports/',target=home+tag+'.json'
   const files={H34:process.env.OLD_LAB,H35:process.env.LAB_FILE||'work/lab.html'}
   assert(files.H34&&fs.existsSync(files.H34),'Set OLD_LAB to the earlier local H34 lab.html')
   const hashes={H34:sha(files.H34),H35:sha(files.H35)}
   assert.notEqual(hashes.H34,hashes.H35)
   fs.mkdirSync(home,{recursive:true})
   assert(!fs.existsSync(target),'Please choose a fresh label')
   const review=process.argv.includes('--report-only')
   if(!review)for(let i=0;i<order.length;i++){
      const stem=name(tag,i)
      assert(!['.json','-heap.jsonl'].some(ext=>fs.existsSync(home+stem+ext)),'Use a fresh label')
   }
   if(!review)for(const [i,version]of order.entries()){
      const file=files[version]
      assert.equal(sha(file),hashes[version])
      const label=tag+(i+1)
      console.log('Test',i+1,version,hashes[version],label)
      cp.execFileSync(process.execPath,[...(process.env.COURT_GPU?['-r',process.env.COURT_GPU]:[]),process.argv.includes('--study')?'tests/roomcost34.cjs':'tests/festivalcost30.cjs','--sweep','--bench','--memory','--label='+label],
        {env:{...process.env,LAB_FILE:file,REVIEW_BUILD:file},stdio:'inherit',windowsHide:true})
      assert.equal(sha(file),hashes[version])
   }
   const result=summary(tag,hashes,f=>fs.readFileSync(home+f,'utf8'))
   fs.writeFileSync(target,JSON.stringify(result,null,1),{flag:'wx'})
   console.log('Paired timings',JSON.stringify(result.pooled),result.differences)
}
