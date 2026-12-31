const assert=require('node:assert/strict')
require('./game30.cjs')('sprouting',async api=>{
 const {p,at,walk,tick,snap,interact,tap}=api
 const {begin,target,arrive,walk:step,saved}=require('./rooms.cjs')(api)
 await begin()
 await arrive('highW')
 console.log(await step('highW',0,1.677))
 await target('graft')
 await snap('bare')
 for(let i of [0,2,1,0]){
    await step('highW',.716,1.668)
    await target('cutting-'+i)
    await snap('pot'+i)
    await interact()
    await tick(.341)
    assert.equal((await saved()).petal,i)
    if(i!==2)await target('graft')
    else await target('ewer')
    await interact()
    await tick(.751)
    await snap('rain'+i)
    await step('highW',.001,1.568)
    await target('graft')
    await tick(.481)
    await snap('bud'+i)
    await tick(2.96)
    await snap('flower'+i)
    assert((await saved()).marks.includes('graft'))
 }
 await p.evaluate(()=>{dev.j.start('explore');dev.advance(.382)})
 await tap('#atlas','KeyM');await p.locator('[data-pier]').click();await tick(.5)
 at(23.812,.164,39.562)
 await walk([-3.34,0],[0,0],[0,2.61],[0,5.827],[0,6.572],[1.219,6.922],[1.328,7.867])
 await target('nectar')
 await snap('stern')
 await interact();await tick(.537)
 await snap('fruit',true)
 assert((await saved()).marks.includes('nectar'))
 await walk([1.291,6.658],[0,6.602],[0,4],[0,1.05],[0,-.11],[3.22,-.11])
 await p.evaluate(()=>{const {j,advance}=dev;j.yaw=j.goalYaw=Math.PI/2;j.pitch=j.goalPitch=.326;advance(.24)})
 await tap('#ride','KeyE')
 await tick(2.948)
 const airborne=await p.evaluate(()=>{
    const {j,w,advance,blocked}=dev
    advance(3.44,{f:.89});advance(1.19,{up:.41});advance(.78)
    j.goalPitch=-1.417;advance(.36)
    return {pos:j.pos.toArray(),fly:j.fly,clear:!blocked(w,...j.pos.toArray()),void:!j.floor}
 })
 console.log('Over open sky',airborne)
 assert(airborne.fly&&airborne.clear&&airborne.void)
 await snap('ready',true)
 await tap('#ride','KeyE')
 await tick(1.02)
 await snap('bloom')
 await tick(3.413)
 await snap('pod')
 const crossing=await p.evaluate(()=>{
    const {j,w,advance,blocked}=dev
    let bad=0,wall=0
    for(let i=0;i<330;i++){
      j.advance(1/60,{f:1,boost:i>149})
      if(j.fly||j.arm||!j.floor?.lotus)bad++
      if(blocked(w,...j.pos.toArray(),true))wall++
    }
    advance(.163)
    j.goalYaw=j.yaw=-Math.PI/2
    j.goalPitch=j.pitch=-.719
    advance(.041)
    return {pos:j.pos.toArray(),bad,wall,supported:w.petalWay.active,steps:w.petalWay.count,mark:w.realm.has('petals')}
 })
 console.log('On foot',crossing)
 assert(!crossing.bad&&!crossing.wall&&crossing.steps>22&&crossing.supported&&crossing.mark)
 assert(Math.abs(airborne.pos[1]-crossing.pos[1])<.07)
 await snap('trail')
 await tap('#ride','KeyE')
 await tick(2.73)
 assert(await p.evaluate(()=>dev.j.fly&&!dev.w.petalWay.active&&!dev.w.petalWay.root.visible))
 await tap('#ride','KeyE');await tick(4.72)
 assert(await p.evaluate(()=>!dev.j.fly&&dev.w.petalWay.active))
 await tap('#atlas','KeyM');await p.locator('[data-pier]').click();await tick(.633)
 assert(await p.evaluate(()=>!dev.w.petalWay.root.visible&&!dev.w.petalWay.active&&!dev.j.fly))
 const keep=await p.evaluate(()=>{
    const {j,w,advance}=dev;j.start('explore');j.warp(2);advance(.484)
    j.takeoff();advance(3.666);j.rideAction();advance(8.973)
    return {plant:w.realm.has('nectar'),air:j.fly,steps:w.petalWay.active,site:j.floor?.site,arm:j.arm}
 })
 console.log('Reload at lake',keep)
 assert(keep.plant&&!keep.air&&!keep.steps&&keep.site===2&&!keep.arm)
 console.log(await p.evaluate(()=>{
    const {w}=dev,m=w.desks.highW.machine
    return {flowers:m.tree.all.length,tri:m.tree.parts.map(g=>g.index.count/3)}
 }))
})
