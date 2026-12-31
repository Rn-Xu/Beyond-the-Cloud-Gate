const assert=require('node:assert/strict')
require('./game30.cjs')('reefWalk',async({p,walk,look,state,tick,snap,at,mobile,capture})=>{
 at(89,22,-30)
 await p.evaluate(()=>{const {j}=dev;j.start('explore');j.warp(3);dev.advance(.37)})
 for(let d of [1,-1]){
   const a=3.466*d
   await walk([.101*d,8.243],[a,8.243])
   await look(a,-1.713,4.4);if(d>0)await snap('shoulder',true)
   await walk([a,5.532])
   await look(a,-4.17,1.23);if(d>0)await snap('below')
   await walk([a,2.301])
   await look(.193,-5.774,-2.86);if(d>0)await snap('stair')
   await walk([a,-.927])
   await look(.093,-5.944,-3.735);if(d>0)await snap('seabed')
   const world=await state()
   console.log('Bottom',a,world.position,world.key)
   assert(world.position[1]<15.56&&!world.fly&&!world.blocked)
   await walk([a,1.028])
   await look(a,.61,6.303)
   if(d<0)await snap('upwards')
   await walk([a,8.219],[.114*d,8.23],[.084*d,9.71])
 }
 console.log('Two full stair loops, no sword or body hits.')
})
