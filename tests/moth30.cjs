const assert=require('node:assert/strict')
require('./game30.cjs')('tapestry',async({p,at,walk,tick,interact,look,state,snap})=>{
 at(0,4.482,40)
 await p.evaluate(()=>{dev.j.start('explore');dev.w.dream.visit('bed')})
 await tick(.195);console.log(await state())
 await snap('repose')
 await walk([-5.358,-.931])
 await look(-5.231,.762,-2.879)
 await snap('cover')
 assert.equal((await state()).key,'silkwake')
 await interact()
 for(let [dt,key] of [[.293,'wake'],[.382,'rise'],[.656,'flight'],[.678,'inside']]){
   await tick(dt);await snap(key)
 }
 for(let [dt,key] of [[.74,'arches'],[.384,'exit'],[.677,'curtain'],[.882,'pass'],[.533,'land']]){
   await tick(dt)
   await p.evaluate(()=>{
      const {w,j,draw}=dev,P=j.pos,Q=w.dream.thread.moth.root.getWorldPosition(new dev.T.Vector3()).sub(P)
      j.yaw=j.goalYaw=Math.atan2(Q.x,-Q.z);j.pitch=j.goalPitch=Math.atan2(Q.y,Math.hypot(Q.x,Q.z));draw()
   })
   await snap(key)
 }
 await walk([-5.326,.161],[-2.526,-.114])
 await look(-2.474,1.04,-1.772)
 await tick(2.01)
 await snap('easel')
 assert.equal((await state()).key,'landscape')
 await interact()
 assert.equal((await state()).stencil,'mountains')
 await snap('guide',true)
})
