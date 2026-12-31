// Extra oblique stereo samples around the inspection photographs. Every pose
// uses the WebXR camera. They are independent samples, not a frame-time test.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const compact=process.argv.includes('--compact')
const root='work/remaster/sweep'+(compact?'Light':'Eyes')
fs.mkdirSync(root,{recursive:true})
const camera=JSON.parse(fs.readFileSync('tests/viewpoints.json'))
const sweeps=[['hero',.44,.18,.10,.20],['profile',.26,.15,.13,.25],['peal',1.75,.21,.18,.3],['arch',1.65,.27,.24,.32],['tree',2.4,.54,.40,.51],['cliffShadow',3.8,.6,.31,1.19]]
const names=[],perScene=31
for(const [id,duration,yaw,move,roll] of sweeps){
 const c=camera[id]
 for(let n=0;n<perScene;n++){
   const k=id+'Sweep'+n,phase=2*n/(perScene-1)-1,a=Math.sin(phase*Math.PI*.5)
   const offset=move*(.72*a+.28*Math.sin(phase*Math.PI))
   const position=[c.position[0]+offset*Math.cos(c.yaw),c.position[1]+.12*Math.sin(phase*Math.PI),c.position[2]+offset*Math.sin(c.yaw)]
   camera[k]={...c,position,yaw:c.yaw+yaw*a,pitch:c.pitch+.108*Math.sin(phase*Math.PI),roll:roll*a,t:id==='peal'?c.events[1]+.001+(phase+1)*.5*duration:c.t+phase*duration}
   names.push(k)
 }
}
fs.writeFileSync(root+'/rig.json',JSON.stringify(camera))
if(!process.argv.includes('--reuse'))cp.execFileSync(process.execPath,['tests/stereo-gallery.cjs',...names,'--pixels',...(compact?['--compact']:[])],
 {stdio:'inherit',env:{...process.env,STEPS:'0',CAMERA_RIG:root+'/rig.json',REVIEW:root,W:'1280',H:'720'}})
const {views}=JSON.parse(fs.readFileSync(root+'/stereo.json'))
const all=names.map(key=>{
 const q=views[key]
 assert(q.presenting&&q.hands===2&&!q.gl&&q.directionError<.0001&&q.positionError<.0001)
 return {key,t:q.t,dim:q.dim,cull:q.check.noCull.max,depth:q.check.depthPass.max,detail:q.check.maxDetail.mean,detailMax:q.check.maxDetail.max,tris:q.triangles,draws:q.draws}
})
const results={compact,perScene,total:all.length,sampleSize:[1280,720],angles:sweeps.map(([id,time,yaw,move,roll])=>{
 const keys=all.filter(q=>q.key.startsWith(id+'Sweep'))
 const peak=k=>Math.max(...keys.map(q=>q[k]))
 return {id,n:keys.length,rollDegrees:roll*180/Math.PI,mid:keys[15].t,first:keys[0].t,last:keys[30].t,dim:peak('dim'),cull:peak('cull'),depth:peak('depth'),detail:peak('detail'),worst:keys.find(q=>q.detail===peak('detail')).key}
}),measurements:all}
fs.writeFileSync(root+'/report.json',JSON.stringify(results,null,2))
for(const q of results.angles)console.log('Sweep',q.id,'angle',q.rollDegrees.toFixed(1),'dim',q.dim,'cull',q.cull,'depth',q.depth,'LOD',q.detail.toFixed(3),q.worst)
assert(all.every(v=>v.dim<.001&&!v.cull&&!v.depth&&v.detail<4))
