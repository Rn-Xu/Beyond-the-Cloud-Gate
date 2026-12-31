// Intentional boundary stress, separate from the undimmed still gallery.
// Choose an inspection-only point at a foreleg and scan six directions out
// of the safety volume in 8 cm increments up to 10 m. Independent poses,
// not a claim that the free-flight controls can enter a shielded region.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
process.chdir(path.resolve(__dirname,'..'))
const compact=process.argv.includes('--compact')
const folder='work/remaster/'+(compact?'guardLight':'guardEyes')
fs.mkdirSync(folder,{recursive:true})
const rig=JSON.parse(fs.readFileSync('tests/viewpoints.json'))
const source=rig.wristGold,angles=['xp','xm','yp','ym','zp','zm']
const length=125,list=['wristGold']
for(const [index,key]of angles.entries()){
  for(let i=1;i<=length;i++){
    const name=key+i
    const p=source.position.slice()
    p[index>>1]+=(index%2===0?1:-1)*.08*i
    rig[name]={...source,position:p}
    list.push(name)
  }
}
list.push('catchGold','nearEmerald','salute','bellReach','arch','pinch','rangeRoll-35')
fs.writeFileSync(folder+'/poses.json',JSON.stringify(rig))
if(!process.argv.includes('--reuse'))cp.execFileSync(process.execPath,['tests/stereo-gallery.cjs',...list,...(compact?['--compact']:[])],{
 stdio:'inherit',env:{...process.env,REVIEW:folder,W:'1152',H:'648',STEPS:'1',PREHEAT:'1',CAMERA_RIG:folder+'/poses.json'}
})
const data=JSON.parse(fs.readFileSync(folder+'/stereo.json'))
const first=data.views.wristGold.dim
const runs=Object.fromEntries(angles.map(key=>{
 const points=[first,...Array.from({length},(_,i)=>data.views[key+(i+1)].dim)]
 const clear=points.findIndex(v=>v<.001),edge=points.findIndex(v=>v<.998)
 const steep=Math.max(...points.slice(1).map((v,i)=>Math.abs(v-points[i])))
 const recovery=points.findLastIndex(v=>v>=.001)+1
 const reentry=clear>=0&&points.slice(clear).some(v=>v>=.001)
 return [key,{start:first,reentry,recovery:recovery>=points.length?null:recovery*.08,edge:edge<0?null:edge*.08,clear:clear<0?null:clear*.08,steep,points}]
}))
const safe=list.slice(-7).map(key=>({key,dim:data.views[key].dim}))
const report={compact,count:list.length,start:first,distance:length*.08,source,runs,safe,step:.08,ipd:data.views.wristGold.ipd}
fs.writeFileSync(folder+'/report.json',JSON.stringify(report,null,2))
console.log('Boundary',first,'clear offsets',Object.values(runs).map(r=>r.clear),'largest step',Math.max(...Object.values(runs).map(r=>r.steep)),'safe',safe)
assert(first>.99)
assert(Object.values(data.views).every(v=>v.presenting&&v.hands===2&&v.gl===0&&v.dim>=0&&v.dim<=1))
assert(Object.values(runs).some(q=>q.clear!==null&&q.points.some(k=>k>.02&&k<.98)))
assert(safe.every(q=>q.dim<.001))
