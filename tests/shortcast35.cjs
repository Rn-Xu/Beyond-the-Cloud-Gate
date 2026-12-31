'use strict'
// Compare the exact same rays, in the same world, with the full-depth and
// the bounded query. Test empty near space and real obstructions, including
// walls intentionally closer than one hand span. The poses at floor height
// below are laboratory cases, not accessible viewpoints.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const has=x=>process.argv.includes('--'+x)
const lab=process.env.LAB_FILE||'work/lab.html'
const tag=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'shortcast'
assert(/^[a-z0-9_-]+$/i.test(tag))
require('./browser.cjs')(async(p,errors)=>{
 const data=await p.evaluate(()=>{
   const {T,j,w}=dev
   const vector=new T.Vector3(),origin=new T.Vector3()
   const sites=[
       ['plate',-84.041,28.053,90.731],['brow',-84,28.042,69.41],
       ['rice',-88.512,27.881,97.813],['aisle',-84,26.44,96],
       ['hall',0,1.83,3.31],['edge',-10.857,2.02,.088],['stair',-10.86,6.15,.08]
   ]
   const report={sites:[],total:0,misses:0,near:0,far:0,clear:0,peak:0}
   const cast=(v,cut,pad)=>w.collision.cast(origin.x,origin.y,origin.z,v,cut,pad)
   const phi=Math.PI*(3-Math.sqrt(5)),N=Math.max(96,Math.ceil(innerWidth/8))
   j.start('explore');w.memory.market();dev.draw()
   for(const [zone,x,y,z] of sites){
      const row={zone,total:0,misses:0,near:0,far:0,clear:0,peak:0}
      for(let h of [0,-.112,-1.538,-1.679,.137]){
        origin.set(x,y+h,z)
        for(let k=0;k<N;k++){
           const Y=1-2*(k+.5)/N,R=Math.sqrt(1-Y*Y),a=k*phi
           vector.set(R*Math.sin(a),Y,R*Math.cos(a)).multiplyScalar(3.437*(1+(k%11)*.059))
           for(const margin of [.019,.11]){
              const full=cast(vector,1,margin)
              const limit=.102
              const clipped=cast(vector,limit,margin)
              const delta=Math.abs(clipped-Math.min(limit,full))
              if(!(delta<=1e-9)||!Number.isFinite(full))row.misses++
              row.peak=Math.max(row.peak,delta)
              row[full<limit?'near':full<1?'far':'clear']++
              row.total++
           }
        }
      }
      report.sites.push(row)
      for(const k of ['total','misses','near','far','clear'])report[k]+=row[k]
      report.peak=Math.max(row.peak,report.peak)
   }
   return report
 })
 data.page=crypto.createHash('sha256').update(fs.readFileSync(lab)).digest('hex')
 console.log(JSON.stringify(data))
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/'+tag+'.json',JSON.stringify(data,null,1))
 assert(!errors.length&&data.total>6000&&data.near>100&&data.far>100&&data.clear>100&&!data.misses)
},{width:has('mobile')?393:1920,height:has('mobile')?852:1080,mobile:has('mobile')}).catch(e=>{console.error(e);process.exitCode=1})
