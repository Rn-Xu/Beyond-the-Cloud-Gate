// Local comparison on a single GPU. Serial browser launches, identical
// view order, warmup and resolution. Alternate revisions to reduce thermal
// and cache drift. These timings are NOT hardware HMD refresh rates.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const here=process.env.PAIR_NAME||'paired'
const files={A:process.env.ACCEPTED_LAB||'work/remaster/accepted.html',B:process.env.CURRENT_LAB||'work/lab.html'}
const names=(process.env.PAIR_VIEWS||'hero profile front rear gate tree lotus bell range night cloudPort nearEmerald').split(' ')
const mode=process.env.PAIR_MODES||'desk xr compact'
const order=process.env.PAIR_ORDER||'ABBABAAB'
const quick=process.argv.includes('--quick'),part=process.argv.includes('--resume')
const raw='work/remaster/'
const digest=f=>require('node:crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex')
fs.mkdirSync('work/remaster',{recursive:true})
const report={order,files,views:names,raw:[],modes:{},revision:{A:digest(files.A),B:digest(files.B)}}
const avg=a=>a.reduce((s,x)=>s+x,0)/a.length
const pct=(a,q)=>[...a].sort((x,y)=>x-y)[Math.floor((a.length-1)*q)]
const metrics=list=>({mean:avg(list),median:pct(list,.5),p90:pct(list,.9),n:list.length})
for(const key of mode.split(' ')){
 const vr=key==='xr',mobile=key==='compact',parts={A:[],B:[]}
 const warm=quick?6:12,steps=quick?(vr?19:14):(vr?36:18),repeats=quick?1:3
 for(let n=0;n<order.length;n++){
   const type=order[n],tag=here+'-'+key+n+type
   const src=files[type],out=raw+tag+(vr?'/stereo.json':'.json')
   if(!part||!fs.existsSync(out)){
      const env={...process.env,W:'1600',H:'900',REVIEW_BUILD:src,REVIEW:raw+tag,BENCH:tag,COMPACT:mobile?'1':'0',
        STEPS:String(steps),REPEATS:String(repeats),PREHEAT:String(warm),LIGHT:'0',COUNTS:'0'}
      console.log('start',tag,new Date().toISOString())
      const cmd=vr?['tests/stereo-gallery.cjs',...names,'--check']:['tests/bench.cjs']
      cp.execFileSync(process.execPath,cmd,{stdio:'inherit',env})
   }
   const data=JSON.parse(fs.readFileSync(out))
   const frames=vr?Object.entries(data.views).map(([name,s])=>({...s,name,tris:s.triangles})):data.frames.map(v=>({...v,name:String(v.t)}))
   assert.equal(frames.length,vr?names.length:11)
   assert(frames.every(s=>s.samples.length===(vr?steps:repeats)&&s.samples.every(t=>t>0)))
   const dim=vr?frames[0]:data
   assert(dim.width===(vr?1600:mobile?411:1280))
   assert(dim.height===(vr?900:mobile?814:720))
   assert.equal(data.gpu,report.gpu||data.gpu)
   report.gpu=data.gpu
   report.raw.push({tag,type,src,ms:avg(frames.map(q=>avg(q.samples))),heap:data.heap,file:out})
   parts[type].push(frames)
 }
 function summary(type){
   const series=parts[type]
   const views=series[0].map((q,i)=>{
      const samples=series.flatMap(a=>a[i].samples)
      const runs=series.map(a=>avg(a[i].samples))
      return {name:q.name,...metrics(samples),runs,draws:q.draws,tris:q.tris}
   })
   const stats=metrics(series.flatMap(set=>set.flatMap(q=>q.samples)))
   return {...stats,views,draws:avg(views.map(q=>q.draws)),triangles:avg(views.map(q=>q.tris)),meanOfMedians:avg(views.map(q=>q.median))}
 }
 if(!parts.A.length||!parts.B.length)continue
 const A=summary('A'),B=summary('B')
 report.modes[key]={warm,steps,repeats:vr?1:repeats,A,B}
 console.log(key,'mean',A.mean.toFixed(2),B.mean.toFixed(2),'median',A.median.toFixed(2),B.median.toFixed(2),'p90',A.p90.toFixed(2),B.p90.toFixed(2))
 for(let i=0;i<A.views.length;i++){
    const a=A.views[i],b=B.views[i]
    console.log(a.name,a.mean.toFixed(1),b.mean.toFixed(1),a.tris,b.tris)
 }
 fs.writeFileSync(raw+here+'.json',JSON.stringify(report,null,2))
}
console.log('completed',new Date().toISOString())
