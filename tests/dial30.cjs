const assert=require('node:assert/strict')
const W=t=>{
 const i=Math.min(3,Math.floor(t*4)),a=[-.156,.157,-.107,.163,-.17]
 return [.559*(t-.5),a[i]+(a[i+1]-a[i])*(t*4-i)]
}
require('./game30.cjs')('wind-dial',async api=>{
 const {p,mobile,tick,snap,stroke,interact,cast,tap}=api
 const {begin,target,walk,arrive,saved}=require('./rooms.cjs')(api)
 await begin()
 await arrive('sideE')
 console.log('Walk',await walk('sideE',0,1.71))
 await target('talisman')
 await snap('orrery')
 for(let rate of [1,1,2]){
    let prev=(await saved()).air
    await target('pinwheel-'+rate)
    await interact();await tick(.247)
    assert.equal((await saved()).air,prev===rate?0:rate)
    await snap('tune'+rate)
 }
 await target('talisman')
 await interact()
 assert.equal(await p.locator('#gesture').getAttribute('data-stencil'),'call')
 await stroke('',t=>[W(t)[0],-W(t)[1]])
 assert(!(await saved()).marks.includes('windcall'))
 await tick(.447);await cast()
 assert(await p.locator('#stencil [data-spell=call]').isVisible())
 await snap('hint',true)
 await stroke('writing',W,60)
 await tick(.38)
 const form=await saved()
 assert(form.marks.includes('windcall'),JSON.stringify(form))
 await snap('learned')
 await p.evaluate(()=>{
   const {j,advance}=dev
   j.start('explore')
   j.warp(1)
   advance(.433)
 })
 await tap('#ride','KeyE')
 await tick(2.33)
 await p.evaluate(()=>{
    const {j,w,advance}=dev
    j.yaw=j.goalYaw=Math.PI;j.pitch=j.goalPitch=0
    advance(3.2,{up:1});advance(.51)
 })
 await cast()
 assert(await p.locator('#gesture.windcall [data-spell=call]').first().isVisible())
 assert(!(await p.locator('#callguide').isVisible()))
 await snap('cast',true)
 await stroke('',t=>W(1-t))
 const go=await p.evaluate(()=>{
    const {j,w}=dev,b=w.ship
    return {flight:j.fly,remote:b.passage?.dest?.remote,v:b.passage?.bound?.toArray(),time:b.passage?.time,pos:j.pos.toArray(),rate:w.realm.air,offered:b.offered}
 })
 console.log(go)
 assert(go.remote&&go.flight&&go.offered&&go.rate===2)
 await tick(go.time*.712)
 await snap('mid',true)
 await tick(go.time*.288+.33)
 const settle=await p.evaluate(()=>{
    const {j,w,T,advance}=dev,b=w.ship
    const pos=b.space.world(new T.Vector3(1.19,4.007,-.433),new T.Vector3())
    const d=pos.clone().sub(j.pos)
    j.yaw=j.goalYaw=Math.atan2(d.x,-d.z)
    j.pitch=j.goalPitch=Math.atan2(d.y,Math.hypot(d.x,d.z));advance(.193)
    return {at:b.root.position.toArray(),ready:!b.returning,offered:b.offered}
 })
 console.log('settled',settle)
 assert(settle.ready&&settle.offered)
 assert.deepEqual(go.v,settle.at)
 await snap('approach')
 const dock=await p.evaluate(()=>{
     const {j,w,T,advance,blocked}=dev,b=w.ship
     const pos=b.space.world(new T.Vector3(1.27,3.592,-.413),new T.Vector3())
     let clips=0
     for(let i=0;i<550;i++){
       const d=pos.clone().sub(j.pos)
       if(d.length()<.135)break
       j.goalPitch=j.pitch=Math.atan2(d.y,Math.hypot(d.x,d.z))
       j.goalYaw=j.yaw=Math.atan2(d.x,-d.z)
       j.advance(1/60,{f:Math.min(.74,Math.max(.095,d.length()*.169))})
       if(blocked(w,...j.pos.toArray()))clips++
     }
     advance(.384)
     j.goalPitch=-1.29;advance(.377)
     return {d:pos.distanceTo(j.pos),clips,under:j.floor?.ship,at:b.space.attach(j.pos).toArray()}
 })
 console.log('Landing',dock)
 assert(dock.under&&!dock.clips&&dock.d<.76)
 await tap('#ride','KeyE')
 await tick(4.7)
 await snap('arrived')
 assert(await p.evaluate(()=>dev.w.ship.aboard()&&!dev.w.ship.offered&&!dev.j.arm))
})
