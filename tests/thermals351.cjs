'use strict'
// Optional G15 measurement companion. The memory counters cover the entire
// machine, including the OS, browser and other programs. Polls bound the
// observed range only. Short spikes between polls can be missed.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {spawn,execFile}=require('node:child_process'),assert=require('node:assert/strict')
const sha=f=>require('node:crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const arg=k=>process.argv.find(s=>s.startsWith('--'+k+'='))?.slice(k.length+3)
const tag=arg('label'),mode=arg('mode')
const gpuInfo=()=>new Promise((resolve,reject)=>{
 const request='index,name,memory.used,memory.total,temperature.gpu,utilization.gpu'
 execFile('nvidia-smi',['--query-gpu='+request,'--format=csv,noheader,nounits'],
   {windowsHide:true,timeout:7000},(e,stdout)=>{
      if(e)return reject(e)
      const rows=stdout.trim().split(/\r?\n/).map(s=>s.split(',').map(v=>v.trim()))
      const row=rows.find(r=>r[1].includes('RTX 3060'))||rows[0]
      if(!row||row.length!==6||!row.slice(2).every(n=>Number.isFinite(+n)))return reject(Error('No compatible NVIDIA counters'))
      resolve({name:row[1],totalMiB:+row[3],used:+row[2],temp:+row[4],busy:+row[5]})
   })
})
async function run(){
 process.chdir(path.resolve(__dirname,'..'))
 const start=await gpuInfo()
 if(process.argv.includes('--probe')){console.log('Counters',start);return}
 assert(['pair','stereo'].includes(mode)&&/^[a-zA-Z0-9_-]+$/.test(tag||''))
 const baseline=arg('old'),file=process.env.PROD_FILE||'production/index.html'
 assert(baseline&&fs.statSync(baseline).isFile())
 const pair=mode==='pair',driver='tests/'+(pair?'pairedride35':'turnpace35')+'.cjs'
 const record='work/reports/'+tag+'-device.json',report='work/reports/'+tag+'.json'
 fs.mkdirSync('work/reports',{recursive:true})
 assert(!fs.existsSync(record)&&!fs.existsSync(report),'Choose a fresh --label')
 const test={mode,tag,driver:sha(driver),logger:sha(__filename),before:sha(baseline),now:sha(file),
    device:start.name,gpuMiB:start.totalMiB,ramMiB:Math.round(os.totalmem()/1048576),started:Date.now(),
    scope:'Whole-device samples, MiB. Not process allocations or guaranteed peaks. OS and other tasks included.',
    columns:['ms','availableRAM','usedVRAM','temperatureC','busyPct'],rows:[],missed:0}
 const observe=x=>{
   const elapsed=Date.now()-test.started
   assert.equal(x.name,start.name)
   test.rows.push([elapsed,Math.floor(os.freemem()/1048576),x.used,x.temp,x.busy])
 }
 observe(start)
 const gpu='./tests/g15rtx33.cjs'
 const args=pair?[driver,'--label='+tag]:['-r',gpu,driver,'--label='+tag,'--old='+baseline]
 const env={...process.env,REFERENCE_PAGE:baseline,PROD_FILE:file,COURT_GPU:gpu}
 delete env.NODE_OPTIONS
 const child=spawn(process.execPath,args,{windowsHide:true,stdio:'inherit',env})
 let active=null
 const timer=setInterval(()=>{
    if(active)return
    active=gpuInfo().then(observe).catch(()=>test.missed++).finally(()=>active=null)
 },3000)
 try{
   test.exit=await new Promise((resolve,reject)=>{child.on('error',reject);child.on('close',resolve)})
 }finally{
   clearInterval(timer)
   if(active)await active
   test.elapsed=Date.now()-test.started
   await gpuInfo().then(observe).catch(()=>test.missed++)
   if(fs.existsSync(report))test.report=sha(report)
   const col=k=>test.rows.map(q=>q[k])
   test.sampled={n:test.rows.length,leastAvailableMiB:Math.min(...col(1)),mostUsedMiB:Math.max(...col(2)),highC:Math.max(...col(3))}
   fs.writeFileSync(record,JSON.stringify(test),{flag:'wx'})
   console.log('Whole-system observed range',test.sampled)
 }
 assert.equal(test.exit,0)
 assert(test.report&&test.sampled.n>12&&test.missed<test.rows.length*.1)
 assert.equal(test.before,sha(baseline));assert.equal(test.now,sha(file))
}
run().catch(e=>{console.error(e);process.exitCode=1})
