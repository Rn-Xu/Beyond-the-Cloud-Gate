const fs=require('fs'),assert=require('node:assert/strict'),browser=require('./browser.cjs')
const audit=!process.argv.includes('--before')
browser(async p=>{
 const result=await p.evaluate(()=>{
   const {w,j,T,platform,blocked}=dev,v=new T.Vector3()
   const turn=-.265,c=Math.cos(turn),s=Math.sin(turn)
   const at=(x,y,z)=>v.set(32+c*x+s*z,13+y,-91+c*z-s*x)
   j.start('play')
   const free=[],solid=[]
   // Query unobstructed points of the hollow vault using the rendered
   // hewn radius, leaving a margin beyond a standing player's radius.
   for(let z=-10;z<=10.01;z+=.2){
      const radius=10.75+1.423*Math.cos(z*Math.PI*.5/11.558)
      for(let d of [-1,1])for(let y of [-1,0,1]){
         const h=at(d*(radius-1.02),y,z)
         if(!w.collision.body(h.x,h.y,h.z))free.push(blocked(w,h.x,h.y,h.z)?.kind||'ok')
         const wall=at(d*(radius-.086),y,z)
         solid.push(blocked(w,wall.x,wall.y,wall.z)?.kind||'-')
      }
   }
   const water=[]
   for(let d of [-1,1]){
      // Walk from the broadest part of the vault towards its rim. Old
      // box stopped the rider a full metre before the first brass rib.
      j.warp(0);j.fly=true;j.arm=j.flight=1;j.dock=-1;j.liftAt=-100;j.motion=null
      j.pos.copy(at(d*8.1,.38,.0))
      j.goalYaw=j.yaw=d*Math.PI/2-turn;j.pitch=j.goalPitch=0
      for(let i=0;i<85;i++)j.advance(1/60,{f:.64})
      water.push({d,x:+((j.pos.x-32)*c-(j.pos.z+91)*s).toFixed(3),solid:!!blocked(w,j.pos.x,j.pos.y,j.pos.z)})
   }
   j.warp(3)
   w.realm.obtain('steps')
   j.t+=15
   j.fly=true;j.arm=j.flight=1;j.dock=-1;j.liftAt=-100;j.motion=null
   j.pos.set(111.812,22.76,-24.812)
   j.goalYaw=j.yaw=0;j.pitch=j.goalPitch=0
   const under={blocked:0,visible:0}
   for(let i=0;i<92;i++){
      j.advance(1/60,{f:.73})
      if(blocked(w,j.pos.x,j.pos.y,j.pos.z))under.blocked++
      if(w.causeway.shards[13].body.off===false)under.visible++
   }
   under.stop=j.pos.toArray().map(k=>+k.toFixed(3))
   const count=a=>a.reduce((t,x)=>({...t,[x]:(t[x]||0)+1}),{})
   return {free:count(free),wall:count(solid),water,under}
 })
 console.log(JSON.stringify(result))
 if(audit){
   assert(result.free.ok>=588);assert(!result.free.gate)
   assert(!result.wall['-'])
   assert(result.water.every(u=>!u.solid&&u.x*u.d>=11.38&&u.x*u.d<12))
   assert(result.under.blocked===0&&result.under.visible===92&&result.under.stop[2]<-37)
 }
},{width:960,height:540})
