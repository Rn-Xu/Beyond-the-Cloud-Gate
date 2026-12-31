const assert=require('node:assert/strict')
require('./game30.cjs')('arch',async({p,snap})=>{
 const snaps=async()=>{
  for(let [n,x,y,z,a,b,c] of [['north',-.761,1.671,.894,0,2.262,-2.706],['south',.429,1.75,-7.134,0,2.839,-2.095]]){
     await p.evaluate(t=>dev.look(...t),[x,y,z,a,b,c])
     await snap(n)
  }
 }
 await snaps()
 const data=await p.evaluate(()=>{
   const {w,j,T,blocked}=dev
   const records=[]
   for(let fps of [15,23.97,60,90])for(let L of [.12,.463,1.25])for(let x of [-.891,-.484,0,.447,.892])for(let rev of [0,1]){
      if(!records.length)j.start('play')
      else{j.at();j.fly=false;j.flight=j.arm=0;j.mode='play'}
      const z=rev?-.456:-2.032
      j.pos.x=x;j.pos.z=z;j.goalYaw=j.yaw=rev?Math.PI:0
      j.takeoff()
      let steps=0,clips=0
      function move(s,i={}){
        for(let k=0;k<Math.ceil(s*fps);k++){
           steps++
           j.advance(1/fps,i)
           if(blocked(w,...j.pos.toArray()))clips++
        }
      }
      move(1.368);move(L,{up:1})
      const high=j.pos.y
      move(.791,{f:1})
      records.push({x,z,fps,L,steps,high,clips,pos:j.pos.toArray(),ok:!clips&&(rev?j.pos.z>2.19:j.pos.z< -6.136)})
   }
   return {count:records.length,steps:records.reduce((n,a)=>n+a.steps,0),clips:records.reduce((n,a)=>n+a.clips,0),bad:records.filter(k=>!k.ok)}
 })
 console.log(JSON.stringify({...data,bad:data.bad.length,examples:data.bad.slice(-4)}))
 assert(!data.bad.length)
})
