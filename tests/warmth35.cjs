'use strict'
// Local CPU profile of the unminified lab and a steady public entry. The
// browser is the same ephemeral test context as the other game checks.
const run=require('./browser.cjs'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const tag=process.argv.find(s=>s.startsWith('--label='))?.slice(8),xr=process.argv.includes('--xr')
const prod=process.argv.includes('--public'),file=prod?process.env.PROD_FILE||'production/index.html':process.env.LAB_FILE||'work/lab.html'
const out='work/reports/'+tag+'.json'
assert(/^[a-zA-Z0-9_]+$/.test(tag))
fs.mkdirSync('work/reports',{recursive:true})
let proc
const before=async page=>{
  proc=await page.context().newCDPSession(page)
  await proc.send('Profiler.enable')
  await proc.send('Profiler.setSamplingInterval',{interval:2250})
  await proc.send('Profiler.start')
}
const init=`
 window.buildMarks=[]
 function watch(){
   const f=document.querySelector('#load ol')
   if(!f){setTimeout(watch,16);return}
   const accept=()=>buildMarks.push([f.getAttribute('aria-valuenow'),Math.round(performance.now()),Math.round(performance.memory?.usedJSHeapSize/1048576)])
   accept()
   new MutationObserver(accept).observe(f,{attributes:true,attributeFilter:['aria-valuenow']})
 }
 watch()`
const index=[]
if(!prod){
 const lines=fs.readFileSync(file,'utf8').split('\n')
 let name=''
 for(let [k,t] of lines.entries()){
    if(/^\s*\/\/ (src|node_modules)\//.test(t))name=t.trim().slice(3)
    index[k]=name
 }
}
async function profile(){
 const {profile:p}=await proc.send('Profiler.stop')
 const tree=new Map(),stack=new Map(),all=new Map(),leaf=new Map()
 for(let n of p.nodes){
    const f=n.callFrame
    const key=(index[f.lineNumber]||'')+' '+(f.functionName||'(inline)')+' L'+f.lineNumber
    tree.set(n.id,key)
    for(let k of n.children||[])stack.set(k,n.id)
 }
 const nan=0
 for(let i=1;i<p.samples.length;i++){
    const k=p.samples[i],dt=p.timeDeltas[i]*.001
    const name=tree.get(k)
    leaf.set(name,(leaf.get(name)||0)+dt)
    for(let j=k;j;j=stack.get(j)){
       const key=tree.get(j)
       all.set(key,(all.get(key)||0)+dt)
    }
 }
 const pack=m=>Object.fromEntries([...m].sort((a,b)=>b[1]-a[1]).slice(0,125).map(([k,v])=>[k,+v.toFixed(2)]))
 return {ms:(p.endTime-p.startTime)*.001,n:p.samples.length,self:pack(leaf),all:pack(all)}
}
run(async p=>{
 await p.waitForFunction(()=>document.body.classList.contains('ready'))
 const build=await profile()
 const values=await p.evaluate(()=>({stage:buildMarks,done:performance.now(),memory:performance.memory?.usedJSHeapSize}))
 console.log('stages',JSON.stringify(values))
 console.log('boot',Object.entries(build.self).slice(0,10))
 if(xr)await p.evaluate(()=>{
    device.position.set(0,1.62,0);device.primaryInputMode='hand'
    device.hands.left.position.set(-.226,1.313,-.357);device.hands.right.position.set(.226,1.284,-.457)
 })
 await p.locator('#festival').click()
 if(xr){await p.locator('#vrBtn').click();await p.waitForFunction(()=>document.body.classList.contains('vr'))}
 await p.evaluate(()=>new Promise(resolve=>setTimeout(resolve,2700)))
 await proc.send('Profiler.start')
 const run=await p.evaluate(async()=>{
    const gl=document.querySelector('#scene').getContext('webgl2')
    const start=performance.now()
    let n=0
    await new Promise(resolve=>{const frame=()=>{n++;if(performance.now()-start<8500)requestAnimationFrame(frame);else resolve()};requestAnimationFrame(frame)})
    return {n,ms:performance.now()-start,timer:!!gl.getExtension('EXT_disjoint_timer_query_webgl2'),active:document.body.className,region:document.querySelector('#region')?.textContent}
 })
 const active=await profile()
 console.log('loop',run,Object.entries(active.self).slice(0,13))
 await proc.send('Profiler.disable');await proc.detach()
 fs.writeFileSync(out,JSON.stringify({file,prod,xr,build,values,run,active},null,1))
},{file,before,width:xr?2016:1920,height:xr?1104:1080,q:'',secure:xr,init:init+';'+(xr?require('./rig.cjs'):'')}).catch(e=>{console.error(e);process.exitCode=1})
