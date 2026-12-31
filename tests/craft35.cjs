'use strict'
// Run physical fit, animation, alignment and GLB checks against this source tree.
// Does not launch WebGL. No earlier edition required for the fresh-rig checks.
const fs=require('node:fs'),p=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto')
process.chdir(p.resolve(__dirname,'..'))
const jobs=[
 "orbitfit35",
 "dialfit35 --check",
 "hoop35",
 "starpath35",
 "displays35 --check",
 "pearlfit35 --check",
 "moonfit35 --check",
 "storefit35 --check",
 "sievefit35 --check",
 "sweetfit35 --long --check",
 "paving35",
 "wellrim35 --check",
 "silk35 --long --check",
 "shellscreen35",
 "leather35 --long --check",
 "whorl35 --check",
 "leofit35 --long",
 "locketfit35 --check",
 "engrave35 --sweep --stress --check --label=stress35",
 "engrave35 --sweep --stress --seed=7531 --check --label=stressT35",
 "mouthfit35 --whole --long --check",
 "quayfit35 --long --check",
 "quayfit35 --long --mobile --check",
 "returnwire35 --long --check",
 "portraits35 --long --check",
 "thread35",
 "dev/clockhouse35",
 "clockread35"
]
const dig=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const dir='work/checks/craft'
fs.mkdirSync(dir,{recursive:true})
fs.mkdirSync('work/reports',{recursive:true})
const r={started:new Date().toISOString(),node:process.version,prod:dig('production/index.html'),lab:dig('work/lab.html'),tests:[]}
const save=()=>fs.writeFileSync(dir+'/report.json',JSON.stringify(r,null,1))
for(let i=0;i<jobs.length;i++){
  const [name,...flags]=jobs[i].split(' ')
  const file=(name.includes('/')?'':'tests/')+name+'.cjs'
  const log=String(i+1).padStart(2,'0')+'-'+p.basename(name)+'.log'
  const row={file,args:flags,source:dig(file),log,start:new Date().toISOString()}
  const fd=fs.openSync(dir+'/'+log,'w')
  const t=Date.now()
  const child=cp.spawnSync(process.execPath,[file,...flags],{stdio:['ignore',fd,fd],windowsHide:true})
  fs.closeSync(fd)
  Object.assign(row,{ms:Date.now()-t,exit:child.status,signal:child.signal,error:child.error?.message,sha256:dig(dir+'/'+log)})
  r.tests.push(row)
  console.log(log,row.exit===0?'Pass':'FAIL',row.ms+'ms')
  if(row.exit!==0)console.error(fs.readFileSync(dir+'/'+log,'utf8').slice(-950))
  save()
}
r.end=new Date().toISOString()
r.failed=r.tests.filter(q=>q.exit!==0).map(q=>q.log)
r.ok=r.failed.length===0
save()
if(!r.ok)process.exitCode=1
