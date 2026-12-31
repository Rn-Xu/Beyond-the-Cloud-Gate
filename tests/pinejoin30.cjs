// Check actual cut tree geometry, not offsets to the nominal landmark.
// Root to parent, root to ground and twig to bough are deliberate joins.
// A spray only needs one of its three planes to meet the woody tip. This
// is a geometry check, not an alpha or wind simulation.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {scenery}=require('../dev/ridgeparts30.cjs')
const {cross}=require('./meshclearance30.cjs')
process.chdir(path.resolve(__dirname,'..'))
const label=process.argv.find(i=>i.startsWith('--label='))?.slice(8)||'forest'
assert(/^[A-Za-z0-9_-]+$/.test(label))
function groups(g){
 const raw=g.index.array
 const suffix=new Int32Array(raw.length+1)
 suffix[raw.length]=2147483647
 for(let i=raw.length-1;i>=0;i--)suffix[i]=Math.min(suffix[i+1],raw[i])
 const spans=[]
 for(let i=0,start=0,max=-1;i<raw.length;i+=3){
   max=Math.max(max,raw[i],raw[i+1],raw[i+2])
   if(max<suffix[i+3]){spans.push([start,i+3]);start=i+3}
 }
 return spans
}
const data=[]
for(let small of [false,true]){
   const sample=scenery('.',small)
   for(let seed=73;seed<=86;seed++){
      if(seed===82||seed===84)continue
      const study=sample(seed),[rock,roots,limbs,foliage,...herbs]=study.out.map(p=>p.g)
      const twigs=groups(limbs),feet=groups(roots),sets=groups(foliage)
      const step=small?3:4
      assert(twigs.length===1+step*6&&sets.length===twigs.length*3)
      const branch=twigs.slice(1).map((row,i)=>cross(limbs,limbs,0,row,twigs[i%step===0?0:i-i%step+1]).hits)
      const stone=feet.map(row=>cross(roots,rock,0,row).hits)
      const contact=feet.map(([a,b],i)=>!small&&(b-a)===180?cross(roots,roots,0,[a,b],feet[i-1]).hits:cross(roots,limbs,0,[a,b],twigs[0]).hits)
      const grass=herbs.map(h=>cross(h,rock,0).hits)
      const tips=twigs.map((p,i)=>{const k=3*(i?i-1:twigs.length-1);return cross(limbs,foliage,0,p,[sets[k][0],sets[k+2][1]]).hits})
      const checks={branch,stone,contact,grass,tips},missing=[]
      for(const [type,counts] of Object.entries(checks))counts.forEach((n,i)=>{if(!n)missing.push(type+' '+i)})
      const result={small,seed,checks,missing}
      data.push(result)
      if(missing.length)console.log(small,seed,missing)
   }
}
const total=data.reduce((q,d)=>{for(let [k,v]of Object.entries(d.checks))q[k]=(q[k]||0)+v.length;return q},{})
const missing=data.flatMap(d=>d.missing)
console.log('Tree joins',data.length,total,'missing',missing.length)
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify({data,total,missing:missing.length},null,1))
assert.equal(data.length,24)
if(process.argv.includes('--check'))assert.equal(missing.length,0)
