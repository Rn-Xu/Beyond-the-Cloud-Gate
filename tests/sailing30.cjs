const assert=require('node:assert/strict')
require('./game30.cjs')('sailing',async({p,walk,look,state,snap,tick,at,interact,cast,tap,mobile})=>{
  await p.evaluate(()=>{dev.j.start('explore');dev.advance(.26)})
  at()
  await walk([0,34.103],[0,36.05],[0,42.114],[3.896,42.134],[5.304,42.151],[6.996,43.562],[9.952,43.626],[10.737,39.622],[17.102,39.646],[20.992,39.618],[23.812,39.587])
  at(23.812,.164,39.562)
  await walk([-1.552,-.27],[-1.494,-3.448],[0,-4.942])
  await look(0,1.16,-6.272)
  await snap('wheel',true)
  const key=async id=>{const a=await state();assert.equal(a.key,id,JSON.stringify(a))}
  await key('ship-wheel');await interact();await key('ship-stop')
  const probe=async(n,input={},settled=true)=>p.evaluate(([n,input,settled])=>{
     const {w,j,draw,blocked}=dev
     const b=w.ship,p=b.root.position,a=b.space.attach(j.pos),q=j.pos.clone()
     let clips=0,d=0,fall=0,max=0,slip=0
     for(let i=0;i<n;i++){
       const before=p.clone()
       j.advance(1/60,input)
       d+=before.distanceTo(p)
       max=Math.max(max,j.pos.distanceTo(q));q.copy(j.pos)
       if(blocked(w,...j.pos.toArray(),true))clips++
       if(j.fly||!j.floor?.ship)fall++
       if(settled)slip=Math.max(slip,a.distanceTo(b.space.attach(j.pos)))
     }
     draw()
     return {clips,fall,d,max,slip,here:p.toArray(),local:b.space.attach(j.pos).toArray(),on:b.piloting,air:b.clearance,home:b.atPort(),return:b.returning,port:b.chart.altitude(23.812,39.562),bearing:b.heading}
  },[n,input,settled])
  const verify=async(...a)=>{
     const s=await probe(...a)
     console.log(JSON.stringify(s))
     assert(!s.clips&&!s.fall&&s.slip<.002&&s.max<.48)
     return s
  }
  const s=await verify(411)
  assert(s.on&&s.air&&!s.home)
  await snap('aloft',true)
  await verify(203,{f:1})
  await snap('gate')
  let h=await verify(198,{right:1,boost:true})
  assert(h.d>14);await snap('turn')
  await interact()
  const anchored=await verify(51)
  assert(!anchored.on&&anchored.d<.002)
  await key('ship-wheel')
  await interact();await key('ship-stop')
  const m=await verify(83,{up:1})
  assert(m.here[1]>anchored.here[1]+3)
  await cast();await key('ship-hold')
  const b=await verify(43)
  assert(!b.on&&b.return)
  await snap('return',true)
  // Walk the upright deck during a live crossing, in the local frame.
  const result=await p.evaluate(()=>{
    const {w,j,T,draw,blocked}=dev,b=w.ship,S=b.space
    const path=[[-1.482,-3.96],[-1.577,-1.219],[0,.235],[0,2.199],[0,3.83]]
    let clips=0,air=0,steps=0,whileMoving=0
    for(let [x,z] of path){
       for(let i=0;i<300;i++){
          const a=S.attach(j.pos),d=new T.Vector3(x-a.x,0,z-a.z)
          const L=d.length()
          if(L<.074)break
          j.yaw=j.goalYaw=Math.atan2(d.x,-d.z)+b.heading
          j.advance(1/60,{f:Math.min(1,L*2.57)})
          steps++
          if(b.returning)whileMoving++
          if(blocked(w,...j.pos.toArray(),true))clips++
          if(j.fly||!j.floor?.ship)air++
          if(i===299)throw Error('stall at '+S.attach(j.pos).toArray())
       }
    }
    j.vel.set(0,0,0);j.pitch=j.goalPitch=-.072
    j.yaw=j.goalYaw=-Math.PI/2+b.heading
    draw()
    return {clips,air,steps,whileMoving,y:S.attach(j.pos).y}
  })
  console.log('Cabin underway',result)
  assert(!result.clips&&!result.air&&result.whileMoving>128)
  await snap('window')
  const back=await verify(2400)
  assert(back.home&&!back.return)
  await snap('dock')
  await walk([0,.21],[-8.324,.076])
  const inventory=await state()
  assert(inventory.marks.includes('sail')&&inventory.marks.includes('return-ship'))
  console.log('Crossing and disembark verified.')
})
