// A/B parts of the accepted model without editing the original project.
const cp=require('node:child_process'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
process.chdir(path.resolve(__dirname,'..'))
const folder='work/remaster',dest=folder+'/isolate'
const poses=['hero','front','profile','rear']
const accepted=process.env.ACCEPTED_LAB||folder+'/accepted.html'
if(!process.argv.includes('--verify-only'))cp.execFileSync(process.execPath,['tests/study.cjs',...poses,'--probe'],{
 stdio:'inherit',env:{...process.env,REVIEW_BUILD:accepted,REVIEW:dest,W:'2560',H:'1440'}})
const refs=JSON.parse(fs.readFileSync(folder+'/view20/study.json')),shots=JSON.parse(fs.readFileSync(dest+'/study.json'))
const comparisons={}
for(const key of poses){
 const a=refs[key]
 for(const suffix of ['','-noFine','-noWake','-solid']){
    const name=key+suffix,b=shots[name]
    assert.deepEqual(b.filtered,[144,42])
    const distance=Math.hypot(...a.position.map((v,i)=>v-b.position[i]))
    assert(distance<.0001&&Math.hypot(a.yaw-b.yaw,a.pitch-b.pitch)<1e-5&&a.t===b.t&&a.fov===b.fov,name)
    assert(fs.statSync(dest+'/'+name+'.jpg').size>1e5)
    comparisons[name]={name,distance,t:b.t,yaw:b.yaw,pitch:b.pitch,position:b.position,fov:b.fov,filtered:b.filtered,trails:b.trails}
 }
}
fs.writeFileSync(folder+'/ablation.json',JSON.stringify(comparisons,null,2))
console.log('Matched inputs for',poses.length,'angles with fine accents and wake trails independently disabled.')
