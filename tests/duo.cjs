// Capture both revisions with the same set of clock, lens and head poses.
// Rebuild the 2.0 lab from the archived source in a separate working tree.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const frames=require('../dev/frames.cjs')
const root='work/remaster',left=process.env.ACCEPTED_LAB||root+'/accepted.html',right=process.env.CURRENT_LAB||'work/lab.html'
const run=(name,args,env)=>cp.execFileSync(process.execPath,['tests/'+name+'.cjs',...args],{stdio:'inherit',env:{...process.env,STEPS:'0',W:'2560',H:'1440',...env}})
const report=[]
function dimensions(file){
 const data=fs.readFileSync(file)
 assert(data.length>10000,file)
 for(let i=2;i<data.length-8;){
   assert.equal(data[i++],255)
   const k=data[i++]
   if(k===0xc0||k===0xc1||k===0xc2)return [data.readUInt16BE(i+5),data.readUInt16BE(i+3)]
   i+=data.readUInt16BE(i)
 }
 throw Error('Invalid photo '+file)
}
for(const xr of [false,true]){
 const kind=xr?'xr':'view',names=frames.filter(p=>p.xr===xr).map(p=>p.id)
 const dirs=['20','21'].map(v=>root+'/'+kind+v)
 for(let k=0;k<2;k++){
   const options=xr?['--check',...(k?['--pixels','--verify-pixels']:[])]:[]
   if(!process.argv.includes('--verify-only')&&!(k===0&&process.argv.includes('--new-only'))&&!(k===1&&process.argv.includes('--old-only')))
      run(xr?'stereo-gallery':'study',[...names,...options],{REVIEW:dirs[k],REVIEW_BUILD:k?right:left})
 }
 if(process.argv.includes('--old-only'))continue
 const [A,B]=dirs.map(dir=>JSON.parse(fs.readFileSync(dir+'/'+(xr?'stereo':'study')+'.json')))
 for(const name of names){
   const a=xr?A.views[name]:A[name],b=xr?B.views[name]:B[name]
   assert(a&&b,name)
   const [width,height]=dimensions(dirs[0]+'/'+name+'.jpg')
   assert.deepEqual(dimensions(dirs[1]+'/'+name+'.jpg'),[width,height])
   assert.equal(width,2560);assert.equal(height,1440)
   const delta=(v,u)=>Math.hypot(...v.map((x,i)=>x-u[i]))
   const pt=xr?Math.max(...a.eyes.map((e,i)=>delta(e.position,b.eyes[i].position))):delta(a.position,b.position)
   if(!xr)assert.equal(a.fov,b.fov)
   const angle=xr?Math.max(...a.eyes.map((e,i)=>delta(e.direction,b.eyes[i].direction))):Math.hypot(Math.atan2(Math.sin(a.yaw-b.yaw),Math.cos(a.yaw-b.yaw)),a.pitch-b.pitch)
   const seconds=Math.abs(a.t-b.t),dark=Math.abs(a.night-b.night)
   if(xr){
      assert.deepEqual(a.eyes.map(q=>q.viewport),b.eyes.map(q=>q.viewport))
      assert.equal(a.hands,2);assert.equal(b.hands,2)
      assert(a.presenting&&b.presenting&&a.dim<.001&&b.dim<.001)
      assert.equal(b.check.noCull.max,0)
   }
   const f={name,kind,width,height,seconds,pt,angle,dark}
   console.log('pair',JSON.stringify(f))
   assert(pt<.0003&&angle<.0003&&seconds<.0001&&dark<.0001,JSON.stringify(f))
   report.push(f)
 }
}
if(!process.argv.includes('--old-only')){
 assert.equal(report.length,frames.length)
 fs.writeFileSync(root+'/parity.json',JSON.stringify(report,null,2))
 console.log('Matched',report.length,'pairs at 2560 by 1440.')
}
