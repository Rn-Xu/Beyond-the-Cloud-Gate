'use strict'
// Derive all rates from raw intervals. Combine by elapsed time, including
// interruptions, with the 95th percentile computed on the pooled samples.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const xr=require('../tests/turnpace35.cjs'),journey=require('../tests/pairedride35.cjs')
const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
const old='叩天门-XR-3.0-五曜入剑-H35'
function stats(raw){
 assert(raw.length>10&&raw.every(v=>Number.isFinite(v)&&v>0))
 const sum=raw.reduce((x,v)=>x+v,0)
 const ordered=raw.slice().sort((a,b)=>a-b)
 const q=m=>+ordered[Math.floor((raw.length-1)*m)].toFixed(2)
 return {n:raw.length,ms:+sum.toFixed(3),hz:+(1000*raw.length/sum).toFixed(2),p50:q(.50),p95:q(.95),p99:q(.99),
    max:q(1),late:raw.filter(v=>v>50).length,longerThan72:raw.filter(v=>v>1000/72).length}
}
function measure(folder){
 const root=path.resolve(folder),directory=path.join(root,'Records/Trail/Clock')
 const digest=p=>sha(fs.readFileSync(p)),raw=n=>path.join(directory,'work/reports/'+n+'.json')
 const read=n=>JSON.parse(fs.readFileSync(raw(n)))
 const game=digest(path.join(root,'叩天门.html')),ref=digest(path.join(root,old,'叩天门.html'))
 const duet=read('duetBW35'),head=read('pairXBW35'),prior=read('swivelBW35')
 assert(duet.ok&&duet.hashes.early===ref&&duet.hashes.current===game)
 assert.deepEqual(duet.stats,journey(directory,duet))
 for(const bundle of [head,prior]){
   xr.verify(bundle)
   assert(bundle.width===2016&&bundle.height===1104&&bundle.current===game)
   assert.equal(bundle.script,digest(path.join(__dirname,'../tests/turnpace35.cjs')))
   assert.equal(bundle.rig,digest(path.join(__dirname,'../tests/rig.cjs')))
 }
 assert(head.old===ref&&prior.old!==game&&prior.old!==ref)
 const order={early:ref,current:game}
 const modes={}
 for(let [id,src]of Object.entries(order)){
   const sample={page:src}
   for(let device of ['desktop','portrait']){
      const runs=duet.tests.filter(t=>t.version===id&&t.mobile===(device==='portrait'))
      assert.equal(runs.length,2)
      const segments={entry:['title','gate'],drawing:['dish','light'],walk:['go','route'],ride:['ink','kun'],all:['gate','free']}
      const bins=Object.fromEntries(Object.keys(segments).map(v=>[v,[]]))
      const startup=[]
      for(const t of runs){
        const q=read(t.id),event=Object.fromEntries(q.events.map(([k,n])=>[k,n]))
        assert(q.page===src&&q.events[0][0]==='title')
        startup.push(q.events[0][2])
        for(const [part,[a,b]] of Object.entries(segments)){
           const series=q.gaps.slice(event[a],event[b])
           assert(series.length&&series.length===event[b]-event[a])
           bins[part].push(...series)
        }
      }
      sample[device]={firstTitleEventMs:startup}
      for(const [k,v] of Object.entries(bins))sample[device][k]=stats(v)
   }
   const chosen=head.runs.filter(r=>r.page===src)
   assert.equal(chosen.length,2)
   const still=[],moving=[],all=[]
   for(let q of chosen){
      assert.equal(q.rows.length,q.summary.all.n+1)
      for(let i=1;i<q.rows.length;i++){
         const a=q.rows[i-1][0],b=q.rows[i][0],dt=+(b-a).toFixed(5)
         all.push(dt)
         const k=Math.floor(a/q.section),m=Math.floor(b/q.section)
         if(k===m&&m<4)(m===0||m===3?still:moving).push(dt)
      }
   }
   sample.stereo={still:stats(still),moving:stats(moving),all:stats(all)}
   modes[id]=sample
 }
 const devices={}
 for(const tag of ['duetBW35','pairXBW35']){
   const x=read(tag+'-device')
   assert(x.tag===tag&&x.before===ref&&x.now===game&&x.exit===0&&x.report===digest(raw(tag)))
   assert.equal(x.logger,digest(path.join(__dirname,'../tests/thermals351.cjs')))
   const col=i=>x.rows.map(r=>r[i])
   assert.deepEqual(x.sampled,{n:x.rows.length,leastAvailableMiB:Math.min(...col(1)),mostUsedMiB:Math.max(...col(2)),highC:Math.max(...col(3))})
   assert(x.rows.length>12&&x.sampled.mostUsedMiB<=x.gpuMiB)
   devices[x.mode]={samples:x.sampled,missed:x.missed,capacity:x.gpuMiB,ram:x.ramMiB,device:x.device,started:x.started,elapsed:x.elapsed}
 }
 const metrics=modes.current
 const lines=[{label:['桌面 · 市集至返航','Desktop journey'],screen:'1920 × 1080',...metrics.desktop.all},
   {label:['触控 · 市集至返航','Portrait journey'],screen:'393 × 852',...metrics.portrait.all},
   {label:['双眼 · 转头','Stereo turns'],screen:'2016 × 1104',...metrics.stereo.moving}]
 const legend=['各行合并了两次 H35.1 的真实时钟数据。前两行从入市走到赠星返航，第三行只统计在鳌背集持续转头的区间。频率按总间隔计算。双眼窗口为左右眼合计，未验证实体头显帧率。','Two H35.1 runs per row. The first two cover the market through the return flight. The last uses only the turning intervals in the market. Rates use total elapsed sample time. Stereo resolution is for both eyes together. Headset frame rates remain untested.']
 return {page:game,before:ref,oldTurn:prior.old,modes,devices,lines,legend,method:'The desktop and portrait records use separate fresh profiles. The stereo data are IWER browser callback intervals, not headset presentation times. Whole-machine samples are not process memory.'}
}
module.exports=measure
if(require.main===module){
 const folder=process.argv[2]
 assert(folder)
 const report=measure(folder),target=path.join(folder,'Records/Trail/Native.json')
 if(process.argv.includes('--check'))assert.deepEqual(JSON.parse(fs.readFileSync(target)),report)
 else fs.writeFileSync(target,JSON.stringify(report,null,1)+'\n',{flag:'wx'})
 console.log('Read actual clocks',JSON.stringify(report.lines),JSON.stringify(report.devices))
}
