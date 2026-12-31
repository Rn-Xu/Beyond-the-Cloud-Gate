const fs=require('fs'),path=require('path'),cp=require('child_process')
process.chdir(path.resolve(__dirname,'..'))
const fps=60,height=1080,width=1920,folder='work/rushes-v2'
fs.mkdirSync(folder,{recursive:true})
const n=fps*112
const file=i=>folder+'/'+String(i).padStart(5,'0')+'.jpg'
const resume=process.argv.includes('--resume')
let i=0
if(resume)while(i<n&&fs.existsSync(file(i))&&fs.statSync(file(i)).size>64000)i++
require('../tests/browser.cjs')(async(p,errors)=>{
 let t0=Date.now(),offset=i
 const record=async t=>{
  let a=await p.evaluate(t=>{
    const stat=window.dev.go(t)
    return [document.querySelector('#scene').toDataURL('image/jpeg',.961).split(',')[1],stat.calls,stat.triangles]
  },t)
  return a
 }
 if(i>0)await record((i-1)/fps)
 for(;i<n;i++){
   const t=i/fps
   let [jpeg,calls,tri]=await record(t),data=Buffer.from(jpeg,'base64')
   if(!data.length||errors.length||data.length<30000)throw Error('Empty or invalid frame '+i)
   fs.writeFileSync(file(i),data)
   if(i%120===0||i===n-1){
    let f=(i+1-offset)*1000/(Date.now()-t0)
    const out=[i,n,t.toFixed(3),calls,tri,Math.round(data.length/1024)+'k',f.toFixed(2)+' fps',Math.round((n-i)/f)+'s left']
    fs.writeFileSync('work/progress.json',JSON.stringify(out))
    console.log(...out)
   }
 }
},{width,height})

