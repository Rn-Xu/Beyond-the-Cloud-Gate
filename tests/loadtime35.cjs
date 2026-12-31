'use strict'
// Unmodified public HTML, a fresh browser profile for each execution.
// Observe actual state changes to the loading progress and the title.
// Memory readings are process-local V8 counters, not machine or VRAM totals.
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile'),xr=process.argv.includes('--xr')
const label=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'start35'
const file=process.env.PROD_FILE||'production/index.html'
const width=xr?2016:mobile?393:1920,height=xr?1104:mobile?852:1080
const observer=()=>{
 const records=window.startTrace=[]
 let prev=-1
 const mo=new MutationObserver(()=>{
    const root=document.querySelector('#load ol')
    if(!root)return
    const key=+root.getAttribute('aria-valuenow')
    if(prev===key)return
    prev=key
    records.push({key,at:performance.now()})
    if(key===8)mo.disconnect()
 })
 mo.observe(document,{subtree:true,attributes:true,attributeFilter:['aria-valuenow']})
}
const init=(xr?require('./rig.cjs')+'\n;':'')+'('+observer.toString()+')();'
require('./browser.cjs')(async p=>{
 const stats=await p.evaluate(()=>({
    stages:window.startTrace,release:typeof window.dev==='undefined',ready:document.body.classList.contains('ready'),
    online:document.querySelector('#festival')?.getClientRects().length>0,
    title:document.querySelector('#region')?.textContent,time:performance.now(),
    gpu:(()=>{let gl=document.querySelector('#scene').getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null})()
 }))
 assert(stats.ready&&stats.online&&stats.release)
 assert(stats.stages.length>2&&stats.stages.at(-1).key===8)
 const session=await p.context().newCDPSession(p)
 stats.usage=await session.send('Runtime.getHeapUsage')
 await session.detach()
 const sha=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
 stats.start=stats.stages.at(-1).at
 const elapsed=stats.stages.map((v,i,a)=>Math.round(v.at-(a[i-1]?.at||0)))
 const report={label,sha,mobile,xr,width,height,elapsed,...stats}
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify(report,null,1))
 console.log(label,sha,'ready',stats.start,'ms',elapsed.join(' / '),'backing',stats.usage.backingStorageSize)
},{file,q:'',mobile,width,height,secure:xr,init}).catch(e=>{console.error(e);process.exitCode=1})
