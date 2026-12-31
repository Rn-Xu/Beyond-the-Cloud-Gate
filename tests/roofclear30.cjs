// Leave enough room for the complete awning including the extended
// drip ends. Test every branch, crown, all lodged flower pedicels and
// full-size peach buds. The wind margin is independent of the eye pose.
const compact=process.argv.includes('--mobile'),check=process.argv.includes('--check'),assert=require('node:assert/strict')
require('./browser.cjs')(async p=>{
 const report=await p.evaluate(()=>{
    const {w}=dev
    const A=w.layout.find(t=>t.trees?.some(v=>v.seed===113&&v.z<-9&&v.x>6))
    const lots=w.peachSites.find(i=>i.site===A)
    const out=[],gaps=[9,9],beds=[]
    const r=k=>+k.toFixed(5)
    const post=(q,x=0,y=0,z=0)=>{
       const d=(rx,az,bz,lo,hi)=>Math.max(q.minX-x-rx,-rx-q.maxX-x,q.minZ-z-bz,az-q.maxZ-z,q.minY-y-hi,lo-q.maxY-y)
       const low=d(9.826,-7.091,7.617,4.255,5.556)
       const roof=d(10.015,-7.402,7.932,7.859,13.714)
       gaps[0]=Math.min(gaps[0],low);gaps[1]=Math.min(gaps[1],roof)
       return [r(low),r(roof)]
    }
    for(let t of A.trees){
       const list=A.features.filter(i=>i.seed===t.seed&&['wood','crown','sprig'].includes(i.type))
       const checks=list.map(i=>[i.type,...post(i,i.type==='crown'?.117:0,i.type==='crown'?.036:0)])
       out.push([t.seed,...checks])
    }
    for(let a of lots.buds){
       const {x,y,z}=a.at,reach=a.k*1.224
       post({minX:x,minY:y,minZ:z,maxX:x,maxY:y,maxZ:z},reach,reach,reach)
    }
    if(w.kilnRoof)for(let item of w.kilnRoof.lots){
       if(item.bed.parent.name==='浮生院'){
          const box=item.box
          beds.push([item.side,box.min.toArray().map(r),box.max.toArray().map(r)])
       }
    }
    return {out,minimum:gaps.map(r),buds:lots.buds.length,beds}
 })
 console.log(JSON.stringify(report))
 if(check){
   assert(report.out.length===6&&report.out.every(x=>x.length>=4)&&report.buds>100)
   assert(report.minimum.every(q=>q>.073))
 }
},{mobile:compact})
