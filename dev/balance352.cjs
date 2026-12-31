'use strict'
// Load the first and reversed live series. Keep all runs and account for
// the fact that the first argument of turnpace35 is H35.2 in series two.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const turn=require('../tests/turnpace35.cjs')
const hash=p=>require('node:crypto').createHash('sha256').update(fs.readFileSync(p)).digest('hex')
function stats(a){
 const sorted=a.slice().sort((v,w)=>v-w)
 const q=p=>+sorted[Math.floor(p*(a.length-1))].toFixed(2)
 const ms=+a.reduce((v,w)=>v+w,0).toFixed(3)
 assert(a.length&&sorted[0]>0)
 return {n:a.length,ms,hz:+(1000*a.length/ms).toFixed(2),
    p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),late:a.filter(v=>v>50).length,
    longerThan72:a.filter(v=>v>1000/72).length}
}
function examine(root){
 const folder=path.resolve(root,'Records/Trail/Clock/work/reports')
 const disk=id=>path.resolve(folder,id+'.json')
 const json=k=>JSON.parse(fs.readFileSync(disk(k)))
 const page=hash(path.join(root,'叩天门.html'))
 const prior='2b4937db9a9337b47672c2794827aa6a8dbed0ccc48fddc6e8ccdff56b94cb9e'
 const before=[],after=[],groups=[],agents=new Set(),adapters=new Set()
 const code=f=>hash(path.resolve(__dirname,'../tests',f+'.cjs'))
 for(const [index,tag] of ['pairX352','reverseX352'].entries()){
   const record=json(tag),meters=json(tag+'-device')
   turn.verify(record)
   const first=index?page:prior,last=index?prior:page
   assert.equal(record.old,first);assert.equal(record.current,last)
   assert.equal(record.rig,code('rig'))
   assert.equal(record.script,code('turnpace35'))
   assert.equal(meters.driver,record.script)
   assert.equal(meters.logger,code('thermals351'))
   assert.equal(meters.before,first);assert.equal(meters.now,last)
   assert.equal(meters.exit,0)
   assert.equal(meters.tag,tag)
   assert.equal(meters.report,hash(disk(tag)))
   const collect=i=>meters.rows.map(w=>w[i])
   const summary={n:meters.rows.length,leastAvailableMiB:Math.min(...collect(1)),mostUsedMiB:Math.max(...collect(2)),highC:Math.max(...collect(3))}
   assert.deepEqual(summary,meters.sampled)
   assert(summary.n>12&&summary.mostUsedMiB<=meters.gpuMiB)
   const series={tag,source:hash(disk(tag)),monitor:hash(disk(tag+'-device')),summary,missing:meters.missed,sequence:[]}
   for(const r of record.runs){
      agents.add(r.agent);adapters.add(r.adapter)
      assert(r.page===page||r.page===prior)
      const current=r.page===page
      const rows={all:[],moving:[],still:[]}
      for(let i=1;i<r.rows.length;i++){
         const a=r.rows[i-1][0],b=r.rows[i][0],gap=+(b-a).toFixed(5)
         rows.all.push(gap)
         const part=Math.floor(a/r.section)
         if(part<4&&part===Math.floor(b/r.section))(part===0||part===3?rows.still:rows.moving).push(gap)
      }
      for(const k of Object.keys(rows))assert.equal(rows[k].length,r.summary[k].n)
      const dest=current?after:before
      dest.push(rows)
      series.sequence.push({build:current?'H35.2':'H35.1',turn:stats(rows.moving),rest:stats(rows.still)})
   }
   groups.push(series)
 }
 assert.equal(agents.size,1);assert.equal(adapters.size,1)
 const order=groups.flatMap(v=>v.sequence.map(s=>s.build))
 assert.deepEqual(order,['H35.1','H35.2','H35.2','H35.1','H35.2','H35.1','H35.1','H35.2'])
 const pooled=arr=>Object.fromEntries(['still','moving','all'].map(k=>[k,stats(arr.flatMap(m=>m[k]))]))
 const early=pooled(before),current=pooled(after)
 const deltaPercent=+(100*(current.moving.hz/early.moving.hz-1)).toFixed(2)
 const h=json('layout352')
 assert.equal(h.sha,page);assert.equal(h.driver,code('vrhud351'));assert.equal(h.rig,code('rig'))
 assert.equal(h.width,2016);assert.equal(h.height,1104)
 assert.equal(h.outputs.length,360);assert(h.outputs.every(v=>v[2]>0&&v[3]>0))
 const c=h.counters
 assert(!h.error&&!h.hidden&&!h.logs.length&&c.flat.controlBounds>0&&c.back.controlBounds>0)
 assert(!c.stereo.controlBounds&&!c.stereo.queries)
 const layout={sha:hash(disk('layout352')),samples:h.outputs.length,controls:c.flat.controlBounds,
       inSession:c.stereo.controlBounds,after:c.back.controlBounds,draws:h.calls,faces:h.triangles}
 const label={label:['双眼 · 转头','Stereo turns'],screen:'2016 × 1104',...current.moving}
 const legend=['入市至返航分别合并两趟。双眼转头合并了四趟 H35.2，先后与 H35.1 交错并颠倒顺序。频率按总间隔计算。双眼尺寸为左右眼合计，实体头显待测。','Two runs per journey. Four H35.2 stereo turns, interleaved with H35.1 across two opposite test orders. Rates use total elapsed sample time. Stereo resolution covers both eyes. A physical headset remains untested.']
 return {page,prior,driver:hash(__filename),early,current,deltaPercent,order,groups,legend,label,layout,
    method:'Paired IWER sessions on the public builds. Rows span the two complete 7.5 s turn windows. Crossing intervals are retained in the overall data. The DOM measurement is a separate instrumented run. No live rate is calculated from that run.'}
}
module.exports=examine
if(require.main===module){
 const root=process.argv[2]
 assert(root)
 const target=path.join(root,'Records/Trail/Balance.json')
 const data=examine(root)
 if(process.argv.includes('--check'))assert.deepEqual(data,JSON.parse(fs.readFileSync(target)))
 else fs.writeFileSync(target,JSON.stringify(data,null,1)+'\n',{flag:'wx'})
 console.log('Balanced',data.early.moving,data.current.moving,data.deltaPercent,data.layout)
}