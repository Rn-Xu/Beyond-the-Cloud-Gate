const assert=require('node:assert/strict')
require('./game30.cjs')('paperwing',async api=>{
 const {p,at,walk,tick,snap,interact,tap}=api,{begin,target,arrive,walk:step,saved}=require('./rooms.cjs')(api)
 await begin()
 await arrive('highE')
 console.log(await step('highE',0,1.978))
 await target('kite')
 await snap('bent')
 for(let side of [0,1]){
    await target('tying-'+side)
    await snap('knot'+side,true)
    await interact()
    await tick(1.335)
    assert((await saved()).marks.includes('tying-'+side))
 }
 await target('kite')
 await interact()
 await tick(.324);await snap('opened')
 assert((await saved()).marks.includes('kite'))
 await p.evaluate(()=>{dev.j.start('explore');dev.advance(.382)})
 await tap('#atlas','KeyM');await p.locator('[data-pier]').click();await tick(.491)
 at(23.812,.164,39.562)
 await walk([-3.34,0],[0,0],[0,2.61],[0,5.827],[0,6.572],[-1.219,6.922],[-1.328,7.557])
 await target('kite-out')
 await snap('fold')
 await interact();await tick(1.261)
 await snap('flight')
 await tick(1.89)
 assert((await saved()).marks.includes('release-kite'))
 await snap('sky',true)
 const look=async()=>{
   const result=await p.evaluate(()=>{
      const {j,w,advance}=dev,k=w.kite
      const pos=k.root.localToWorld(k.spot.clone())
      const d=pos.sub(j.pos)
      j.goalYaw=Math.atan2(d.x,-d.z)
      j.goalPitch=Math.atan2(d.y,Math.hypot(d.x,d.z))
      advance(.231)
      return {index:k.index,following:k.following,star:k.spot.toArray(),bird:k.location.toArray()}
   })
   return result
 }
 for(let i=1;i<=3;i++){
    await tick(.844)
    console.log('Chase',i,await look())
    await snap('cross'+i)
    for(let n=0;n<10;n++){
       const a=await look()
       if(a.index===i)break
    }
    const v=await p.evaluate(()=>dev.w.kite.index)
    assert.equal(v,i)
    await snap('caught'+i)
 }
 await tick(1.31);await snap('tail')
 assert((await saved()).marks.includes('kiteflight'))
 await target('kite-in');await interact();await tick(2.98)
 assert(await p.evaluate(()=>!dev.w.kite.away&&dev.w.kite.progress===0))
 await target('kite-out')
 await interact();await tick(1.03)
 await walk([-1.2,6.747],[0,6.721],[0,3.93],[0,1.084],[-1.734,-1.108],[-1.61,-3.327],[0,-4.794])
 await target('ship-wheel');await interact()
 await tick(5.77)
 const ship=await p.evaluate(()=>{
    const {j,w,advance,blocked}=dev,b=w.ship,k=w.kite
    advance(6.296,{f:1,boost:true});advance(.42)
    const d=k.root.localToWorld(k.position.clone()).sub(j.pos)
    j.goalPitch=Math.atan2(d.y,Math.hypot(d.x,d.z));j.goalYaw=Math.atan2(d.x,-d.z)
    advance(.39)
    return {away:k.away,land:!j.fly,helm:b.piloting,clear:!blocked(w,...j.pos.toArray(),true),at:b.root.position.toArray(),following:k.following}
 })
 console.log(ship)
 assert(ship.helm&&ship.away&&ship.clear&&ship.land&&!ship.following)
 await snap('helm')
 await interact();await tick(.613)
 await p.evaluate(()=>{dev.w.realm.restart();dev.advance(.8)})
 assert(await p.evaluate(()=>!dev.w.kite.frame.visible&&!dev.w.kite.away))
})
