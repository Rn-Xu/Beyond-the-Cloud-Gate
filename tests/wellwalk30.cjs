const assert=require('node:assert/strict')
require('./browser.cjs')(async p=>{
 const n=await p.evaluate(()=>{
   const {j,w,platform,blocked}=dev
   j.start('play')
   const dt=1/60
   const failures=[]
   let passes=0,clips=0,frames=0,dive=0,maxDrop=0,closest=100
   for(const side of [-1,1])for(let x of [3.13,3.461,3.812,4.261])for(let z of [-1.127,-1.388,-1.63])for(let goal of [-.505,.133,.861,1.067])for(let order=0;order<2;order++){
     let a=[side*x,z],b=[side*.07,goal]
     if(order)[a,b]=[b,a]
     const X=a[0]+89,Z=a[1]-30
     j.warp(3)
     const h=platform(w,X,Z,14.457)
     j.pos.set(X,h.y+1.65,Z);j.floor=h
     j.goalPitch=j.pitch=0;w.movingParts.forEach(m=>m.update(j.pos,0,true))
     let stall=0,prev=100,reach,clipInTrip=false,max=0,shot=null
     for(let i=0;i<391;i++){
       let p=j.pos,dx=89+b[0]-p.x,dz=b[1]-30-p.z,d=Math.hypot(dx,dz)
       if(d<.083){reach=true;break}
       if(prev-d<.0005){if(++stall>19)break}else stall=0
       prev=d
       j.goalYaw=j.yaw=Math.atan2(dx,-dz)
       const prevY=p.y
       j.advance(dt,{f:Math.min(1,d*2.42)})
       if(j.dive.on||j.fly){dive++;break}
       max=Math.max(Math.abs(prevY-p.y),max)
       frames++
       let hit=blocked(w,p.x,p.y,p.z,true)
       if(hit){clipInTrip=true;clips++;shot??=[p.x-89,p.y-22,p.z+30,hit.kind]}
     }
     maxDrop=Math.max(maxDrop,max)
     if(!reach||clipInTrip)failures.push({a,b,reach,shot,end:j.pos.toArray().map((v,i)=>+(v-[89,22,-30][i]).toFixed(3))})
     else passes++
   }
   return {passes,clips,frames,dive,maxDrop,first:failures.slice(0,8),last:failures.slice(-3)}
 })
 console.log(JSON.stringify(n))
 assert(n.passes===192&&!n.clips&&!n.dive)
},{mobile:process.argv.includes('--mobile')})
