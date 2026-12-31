'use strict'
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
process.env.PROD_FILE=process.env.PROD_FILE||'production/index.html'
process.env.LAB_FILE=process.env.LAB_FILE||'work/lab.html'
process.env.REVIEW_BUILD=process.env.LAB_FILE
assert.equal(sha(process.env.PROD_FILE),'3132c527131b795465f140a63dd8ae114bb3fd188312f3738cd7919136a6c94a')
assert.equal(sha(process.env.LAB_FILE||'work/lab.html'),'e1d44889c410a3161894b715dddd0b3abaedca76eeb147e6882b691f393984f0')
const runs={gate:[
'realtime30 --label=nvPulse35','realtime30 --label=nvPulse35 --xr','realtime30 --label=nvPulse35 --mobile','firstlook30 --label=nvTurn35 --images',
'marketxr30 --label=nvPath35 --gift --parcel --loom --blossom --rest --capture --hand-arc --profile'],
range:['festivalcost30 --label=nvFar35 --sweep --bench --memory','festivalcost30 --label=nvFar35 --sweep --bench --memory --xr','festivalcost30 --label=nvFar35 --sweep --bench --memory --mobile']}
let key=process.argv[2],src=runs[key],log='work/reports/nvTemperature35-'+key+'.jsonl'
assert(src);assert(!fs.existsSync(log))
let running,step,fail
function sample(){
  const t=cp.execFileSync('nvidia-smi.exe',['--query-gpu=temperature.gpu,memory.used,utilization.gpu,power.draw,pstate','--format=csv,noheader,nounits'],{windowsHide:true,encoding:'utf8'}).trim().split(/,\s*/)
  const info={at:Date.now(),step,temperature:+t[0],memory:+t[1],load:+t[2],power:+t[3],state:t[4]}
  fs.appendFileSync(log,JSON.stringify(info)+'\n')
  if(+t[0]>=82){fail=true;console.error('Stopping test due to temperature',t[0]);if(running)running.kill()}
}
async function one(cmd){
 step=cmd
 sample();if(fail)throw Error('Warm GPU')
 console.log('BEGIN',new Date().toISOString(),step)
 const [file,...args]=cmd.split(' ')
 const code=await new Promise((resolve,reject)=>{
   running=cp.spawn(process.execPath,['-r','./tests/g15rtx33.cjs','tests/'+file+'.cjs',...args],{windowsHide:true,stdio:'inherit'})
   let timer=setInterval(sample,5100)
   running.once('error',reject)
   running.once('close',v=>{clearInterval(timer);running=null;resolve(v)})
 })
 if(code!==0)throw Error('Code '+code+' at '+step)
 sample();console.log('PASS',new Date().toISOString(),step)
}
;(async()=>{for(const cmd of src)await one(cmd)})().catch(e=>{console.error(e);process.exitCode=1})
