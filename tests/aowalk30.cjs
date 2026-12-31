'use strict'
// Full locomotion on the two rows around the market. Start and return
// focus on the steps across seams. No free flight or replay shortcut.
const mobile=process.argv.includes('--mobile'),long=process.argv.includes('--long')
require('./browser.cjs')(async p=>{
 const q=await p.evaluate(({long})=>{
   const {w,j,T,platform,blocked}=dev
   const S=(a,r)=>{
      const [x,y,z]=w.ao.cap(a,r)
      return [-84+x,97+z]
   }
   j.start('play')
   let n=0,steps=0,worst=0
   const fail=[],skipped=[]
   const save=(a,d,why,q,r)=>{
      const x=j.pos.x,z=j.pos.z
      const hit=platform(w,x,z,j.pos.y-.901)
      const k=blocked(w,x,j.pos.y,z,true)
      const next=[]
      for(let r of [.066,.13,.264,.4]){
         let xx=x+Math.sin(j.yaw)*r,zz=z-Math.cos(j.yaw)*r
         const f=platform(w,xx,zz,j.pos.y-1.175),g=platform(w,xx,zz,28)
         next.push([r,(f?.y||0)-26,(g?.y||0)-26,!!blocked(w,xx,(f?.y||0)+1.65,zz,true)])
      }
      fail.push({a,d,why,q,r,next,x:x+84,z:z-97,y:j.pos.y-26,fly:j.fly,floor:hit?.y-26,kind:k?.kind})
   }
   const N=long?72:25
   for(let i=0;i<N;i++){
      const a=Math.PI*2*(i+.412)/N
      for(let d of [1,-1]){
         const [x,z]=S(a,d===1?.674:.947),[tx,tz]=S(a,d===1?.947:.674)
         const start=platform(w,x,z,27.264)
         if(!start||blocked(w,x,start.y+1.65,z,true)){skipped.push([a,d,'start',x+84,z-97,start?.y,platform(w,x,z,30)?.y]);continue}
         j.warp(0)
         j.pos.set(x,start.y+1.65,z);j.fly=false
         j.floor=start
         j.vel.set(0,0,0);j.arm=0;j.turn=0
         let prev=Infinity,idle=0
         const rate=[30,48,60,72][(i+(d>0?1:0))%4]
         n++
         for(let k=0;k<rate*4;k++){
            const dx=tx-j.pos.x,dz=tz-j.pos.z,r=Math.hypot(dx,dz)
            if(r<.118)break
            if(Math.abs(prev-r)<.00001)idle++;else idle=0
            prev=r
            if(k===rate*4-1||idle>rate*.37){save(a,d,'stalled',k,r);break}
            j.goalYaw=j.yaw=Math.atan2(dx,-dz)
            const y=j.pos.y
            j.advance(1/rate,{f:1})
            worst=Math.max(worst,Math.abs(y-j.pos.y));steps++
            if(j.fly||blocked(w,j.pos.x,j.pos.y,j.pos.z,true)){
               save(a,d,'collision or drop',k,r);break
            }
         }
      }
   }
   return {n,steps,worst,fail,skipped}
 },{long})
 console.log(JSON.stringify({mobile,...q,fail:q.fail.length,skipped:q.skipped.length,first:q.fail.slice(0,5),skip:q.skipped.slice(0,3)}))
 require('fs').writeFileSync('work/probe/road-shell'+(mobile?'-m':'')+'.json',JSON.stringify(q))
 if(process.argv.includes('--check')&&(q.fail.length||q.skipped.length))process.exitCode=1
},{mobile,width:mobile?393:1280,height:mobile?852:720})
