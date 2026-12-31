'use strict'
// Compare public, unmodified single-file builds in separate fresh browser
// processes. The OS can cache files and shaders. This isn't a power-cycle.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),os=require('node:os')
const open=require('./browser.cjs')
const tag=process.argv.find(v=>v.startsWith('--label='))?.slice(8)||'entryPair'
const digest=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const ref=process.env.REFERENCE_PAGE,game=process.env.PROD_FILE||'production/index.html'
assert(ref,'Please point REFERENCE_PAGE to a separate reference HTML file')
assert(/^[0-9a-z_-]+$/i.test(tag))
const out='work/reports/'+tag+'.json'
fs.mkdirSync('work/reports',{recursive:true})
assert(!fs.existsSync(out),'Fresh label required')
const builds={early:digest(ref),current:digest(game)}
const report={builds,samples:[],started:new Date().toISOString(),ok:false}
const save=()=>fs.writeFileSync(out,JSON.stringify(report,null,1))
const free=()=>Math.floor(os.freemem()/1048576)
const observe=()=>{
  const a=window.entryMeasurements={stages:{},ready:0,marks:[],on:0,gate:0,done:0}
  const times=()=>{
     const v=document.querySelector('#load ol')?.getAttribute('aria-valuenow')
     if(v!==null&&v!==undefined&&!Object.hasOwn(a.stages,v))a.stages[v]=performance.now()
     if(document.body?.classList.contains('ready')&&!a.ready){
        a.ready=performance.now()
        requestAnimationFrame(frame)
        watcher.disconnect()
     }
  }
  let n=0
  const frame=t=>{
     a.marks.push(t)
     if(a.on&&document.getElementById('region').textContent==='鳌背集'&&document.getElementById('next').textContent.includes('牌楼')){
        if(!a.gate)a.gate=performance.now()
        if(++n>=4){a.done=performance.now();return}
     }
     requestAnimationFrame(frame)
  }
  const watcher=new MutationObserver(times)
  watcher.observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-valuenow','class']})
  document.addEventListener('click',evt=>{
     if(evt.target.closest('#festival')&&!a.on)a.on=performance.now()
  },true)
}
const init='('+observe.toString()+')()'
function median(values){let a=values.slice().sort((x,y)=>x-y);return a[(a.length-1)>>1]}
async function once(k,mobile){
 const file=k==='early'?ref:game,width=mobile?393:1920,height=mobile?852:1080
 const memory=free()
 await open(async(p,errors)=>{
    assert.deepEqual(await p.evaluate(()=>[typeof window.dev,localStorage.getItem('cloudgate.v3.journal'),document.hidden]),['undefined',null,false])
    await p.waitForFunction(()=>entryMeasurements.ready&&performance.now()-entryMeasurements.ready>=921)
    const click=p.locator('#festival')
    if(mobile)await click.tap();else await click.click()
    await p.waitForFunction(()=>entryMeasurements.done>0)
    const a=await p.evaluate(()=>{
      const c=document.getElementById('scene'),gl=c.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
      return {...entryMeasurements,hidden:document.hidden,width:c.width,height:c.height,gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),error:gl.getError()}
    })
    assert(!a.hidden&&!a.error&&!errors.length&&a.ready>0&&a.on>a.ready&&a.gate>a.on&&a.done>a.gate)
    assert(a.width===width&&a.height===height)
    assert(Object.keys(a.stages).length>=8)
    const gaps=a.marks.slice(1).map((v,i)=>[v,v-a.marks[i]])
    const wait=gaps.filter(([v])=>v>a.on-1).map(v=>v[1])
    const resting=gaps.filter(([v,d])=>v<a.on&&v>a.ready+200).map(v=>v[1])
    const item={build:k,mobile,freeMiB:[memory,free()],...a,
       arrival:a.gate-a.on,settled:a.done-a.on,rest:median(resting),maxGap:Math.max(...wait),
       finalStage:a.ready-a.stages[7],postCollision:a.stages[7]-a.stages[6]}
    for(const v of ['ready','maxGap','rest','finalStage','postCollision','arrival','settled'])assert(Number.isFinite(item[v])&&item[v]>=0)
    report.samples.push(item);save()
    console.log('Reached',k,width,[item.ready,item.postCollision,item.finalStage,item.arrival,item.maxGap,item.rest].map(t=>t.toFixed(1)).join(' '))
 },{width,height,file,init,mobile,q:''})
}
async function run(){
 let idx=0
 // Reverse the device order as well. Both outputs have A, B, B, A.
 for(const layout of [['early',false],['early',true],['current',true],['current',false],
                       ['current',false],['current',true],['early',true],['early',false]]){
    console.log('Run',++idx,layout[0],layout[1]?'Touch':'Desktop')
    await once(...layout)
 }
 assert.equal(digest(ref),builds.early);assert.equal(digest(game),builds.current)
 report.averages=[]
 for(const mobile of [false,true])for(const key of ['early','current']){
    const parts=report.samples.filter(o=>o.mobile===mobile&&o.build===key)
    assert.equal(parts.length,2)
    const pair={mobile,key}
    for(const k of ['ready','postCollision','finalStage','arrival','settled','rest','maxGap']){
       pair[k]=Math.round((parts[0][k]+parts[1][k])*5)/10
    }
    report.averages.push(pair)
 }
 report.end=new Date().toISOString();report.ok=true;save()
 console.table(report.averages)
}
run().catch(e=>{console.error(e);process.exitCode=1})
