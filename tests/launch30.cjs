// Live cadence independent of deterministic movement regression. No
// replacement RAF clock, dev calls, forced readbacks or pose overrides.
const fs=require('node:fs'),os=require('node:os'),assert=require('node:assert/strict')
const flag=k=>process.argv.includes('--'+k)
const mobile=flag('mobile'),pub=flag('release'),check=flag('check')
const report=(process.argv.find(v=>v.startsWith('--label='))?.slice(8)||'market-live')+(mobile?'-mobile':'')
const path=pub?process.env.PROD_FILE||'production/index.html':process.env.LAB_FILE||'work/lab.html'
const width=mobile?393:1440,height=mobile?852:810,start=Date.now(),free0=os.freemem()
require('./browser.cjs')(async p=>{
 const loaded=Date.now()-start
 const client=await p.context().newCDPSession(p)
 await client.send('Performance.enable')
 const measure=async()=>Object.fromEntries((await client.send('Performance.getMetrics')).metrics.filter(i=>/JSHeap|LayoutCount|Nodes|Documents|TaskDuration/.test(i.name)).map(i=>[i.name,i.value]))
 const before=await measure()
 await p.evaluate(()=>{
   const canvas=document.querySelector('#scene'),gl=canvas.getContext('webgl2')
   const gpu=gl.getExtension('WEBGL_debug_renderer_info')
   const rec=window.liveProbe={gpu:gpu?gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL):null,first:0,frames:[],section:'title'}
   const cb=time=>{
      if(rec.first)rec.frames.push({duration:time-rec.first,width:canvas.width,height:canvas.height,part:rec.section})
      rec.first=time
      if(rec.section!=='end')requestAnimationFrame(cb)
   }
   requestAnimationFrame(cb)
 })
 const set=s=>p.evaluate(s=>window.liveProbe.section=s,s)
 await p.waitForTimeout(1521)
 const now=Date.now()
 await p.locator('#festival')[mobile?'tap':'click']()
 await set('entry')
 await p.waitForFunction(()=>document.querySelector('#region')?.textContent.includes('鳌背')&&document.body.dataset.mode==='play')
 const opened=Date.now()-now
 await p.waitForTimeout(2749)
 await set('walk')
 if(mobile){
    const pad=await p.locator('#pad').boundingBox()
    await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pad.x+pad.width*.5,y:pad.y+pad.height*.056}]})
 }else await p.keyboard.down('w')
 await p.waitForTimeout(3341)
 if(mobile)await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 else await p.keyboard.up('w')
 await set('settle');await p.waitForTimeout(1627)
 await set('end')
 const info=await p.evaluate(()=>{
    const c=document.querySelector('#scene'),gl=c.getContext('webgl2')
    return {...window.liveProbe,contextLost:gl.isContextLost(),error:gl.getError(),hint:document.querySelector('#next').textContent,dev:typeof window.dev}
 })
 const summary={}
 for(const key of ['title','entry','walk','settle']){
    const v=info.frames.filter(k=>k.part===key).map(k=>k.duration).sort((a,b)=>a-b)
    const t=p=>+(v[Math.floor(p*(v.length-1))]||0).toFixed(2)
    summary[key]={frames:v.length,p50:t(.5),p95:t(.95),p99:t(.99),peak:t(1),avgFPS:+(1000*v.length/v.reduce((x,y)=>x+y,0)).toFixed(1)}
 }
 const sizes=[...new Set(info.frames.map(q=>q.width+'x'+q.height))],after=await measure()
 const result={report,path,width,height,pub,loaded,opened,summary,sizes,after,before,free0,free1:os.freemem(),total:os.totalmem(),...info}
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/'+report+'.json',JSON.stringify(result,null,1))
 console.log(JSON.stringify({loaded,opened,summary,sizes,heap:after.JSHeapUsedSize,gpu:info.gpu,context:info.contextLost,error:info.error,hint:info.hint}))
 if(check){
    assert.equal(info.error,0);assert(!info.contextLost)
    if(pub)assert.equal(info.dev,'undefined')
    assert(summary.walk.frames>2&&summary.settle.frames>0&&summary.entry.frames>0&&info.hint)
 }
},{file:path,q:'',mobile,width,height})
