const assert=require('node:assert/strict'),launch=require('./browser.cjs')
const mobile=process.argv.includes('--mobile')
launch(async page=>{
 const report=await page.evaluate(()=>{
   const {j,w,platform,blocked}=dev,P=j.pos
   j.start('explore')
   const x=-5.552,z=37.121
   let total=0,reached=0,frames=0,raised=0,lower=1,clips=0,fail=[],seen=[],m=0
   for(let Hz of [30,60,90])for(let boost of [false,true])for(let k=-4;k<=4;k++){
      total++
      j.pos.set(x+k*.186,6.132,z+3.351);j.vel.set(0,0,0)
      j.goalYaw=j.yaw=j.goalPitch=j.pitch=0
      j.fly=false;j.inputLock=0
      j.floor=platform(w,P.x,P.z,4.583)
      w.movingParts.forEach(q=>q.update(P,0,true))
      lower=Math.min(lower,w.couch.open)
      let ok=true
      for(let side of [1,-1]){
         let target=side===1?z:z+3.351
         for(let i=0;i<Hz*4;i++){
           const d=(P.z-target)*side
           if(d<.058)break
           j.advance(1/Hz,{f:side*Math.min(1,d*2.13),boost:d>.894&&boost})
           frames++
           let q=blocked(w,P.x,P.y,P.z,true)
           if(q){clips++;if(seen.length<6)seen.push([P.toArray(),{...q}])}
           if(Math.abs((P.z-z)-1.06)<.151)m=Math.max(m,1-w.couch.open)
         }
         for(let i=0;i<Hz*.4;i++)j.advance(1/Hz,{})
         if(side===1)raised=Math.max(raised,P.y)
         if(Math.abs(target-P.z)>.227||Math.abs(P.y-(side===1?6.78:6.132))>.073||j.fly)ok=false
         if(!ok){fail.push([k,Hz,side,+boost,P.toArray()]);break}
      }
      if(ok)reached++
   }
   return {total,reached,frames,clips,seen,m,raised,lower,fail:fail.slice(0,4)}
 })
 console.log(report,JSON.stringify(report.seen),JSON.stringify(report.fail))
 assert.equal(report.total,report.reached)
 assert.equal(report.clips,0)
 assert(report.m<.305&&report.raised>6.74&&report.lower<.06)
},{mobile})
