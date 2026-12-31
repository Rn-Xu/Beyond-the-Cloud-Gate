const fs=require('fs'),cp=require('node:child_process')
fs.mkdirSync('work/logs',{recursive:true})
fs.mkdirSync('work/remaster',{recursive:true})
const steps=process.argv.slice(2)
let bad=[]
for(const step of steps){
  const f='work/logs/legacy-'+step+'.log',fd=fs.openSync(f,'w'),stamp=Date.now()
  const {status}=cp.spawnSync(process.execPath,['tests/'+step+'.cjs','--check'],{stdio:['ignore',fd,fd],timeout:420000})
  fs.closeSync(fd)
  console.log(step,Math.round((Date.now()-stamp)/1000)+'s',status===0?'ok':'FAIL '+status)
  if(status!==0)bad.push(step)
}
if(bad.length){console.error('To investigate',bad);process.exitCode=1}
