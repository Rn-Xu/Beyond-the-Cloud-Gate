const assert=require('node:assert/strict')
require('./game30.cjs')('nav',async({p,mobile,snap,tick,tap,interact,cast,look,state,at,walk})=>{
 await p.evaluate(()=>{
    const {w,j,T,advance}=dev
    j.start('play')
    w.ship.space.world(new T.Vector3(0,1.7335,3.891),j.pos)
    j.floor=dev.platform(w,j.pos.x,j.pos.z,j.pos.y+.1)
    j.yaw=j.goalYaw=-Math.PI/2;j.pitch=j.goalPitch=-.37
    advance(.513)
 })
 async function turn(name){
    const result=await p.evaluate(k=>{
       const {w,j,draw,advance,T}=dev
       const dest=w.sightsByName.get(k)
       if(!dest)return 'missing'
       let pos=dest.parent.localToWorld(dest.at.clone()).sub(j.pos)
       j.yaw=j.goalYaw=Math.atan2(pos.x,-pos.z);j.pitch=j.goalPitch=Math.atan2(pos.y,Math.hypot(pos.x,pos.z))
       advance(.226)
       return w.realm.focus()?.key
    },name)
    assert.equal(result,name,JSON.stringify(await state())+' wanted '+name)
 }
 const chart=async (k,open=false)=>{
    if(open){await turn('chart-open');await interact();await tick(.838)}
    await turn('chart-'+k)
    await interact()
 }
 await snap('initial')
 for(let i=0;i<4;i++)await turn('ship-gem-'+i)
 await turn('ship-mirror')
 await turn('chart-dusk');await snap('day')
 await interact();await tick(5.2);assert((await p.evaluate(()=>dev.w.dark.value))>.99)
 await snap('night')
 await turn('chart-open');await interact()
 await tick(.278);await snap('unfurl')
 await tick(.634);await snap('strip',true);await snap('open')
 for(let i of ['market','gate','blade','bell','isle'])await turn('chart-'+i)
 await turn('chart-open');await interact();await tick(.764)
 assert(!await p.evaluate(()=>dev.w.ship.map.open))
 await chart('dusk');await tick(5.3)
 let frames=0
 for(let [k,open] of [['peach'],['stars'],['gate',1],['bell',1],['blade',1],['isle',1],['market',1],['manor']]){
    await chart(k,open)
    const initial=await state()
    assert.equal(initial.key,k==='manor'?'ship-hold':'ship-course',JSON.stringify(initial))
    const run=async (to,n)=>p.evaluate(([to,n])=>{
       const {w,j,blocked,draw}=dev,b=w.ship,o=b.root.position,eye=b.space.attach(j.pos)
       const trip=b.passage
       if(!trip)return null
       const length=trip.length,desired=trip.bound.clone()
       let drift=0,free=1,clips=0,loss=0,frames=0,delta=0,top=-1e5
       const bound=trip.time*to
       while(b.passage&&b.passage.clock<bound&&frames<5000){
          const old=j.pos.clone()
          j.advance((1+[0,1,2,3,1,0,2][frames%7])/86)
          delta=Math.max(delta,old.distanceTo(j.pos));top=Math.max(top,o.y)
          if(j.fly||!b.aboard())loss++
          drift=Math.max(drift,eye.distanceTo(b.space.attach(j.pos)))
          if(blocked(w,...j.pos.toArray(),true))clips++
          frames++
       }
       if(!b.passage)for(let i=0;i<24;i++)j.advance(1/60)
       draw()
       return {n,to,loss,clips,drift,delta,frames,length,top,remain:o.distanceTo(desired),pos:o.toArray(),home:b.atPort(),done:!b.passage,on:b.aboard()}
    },[to,n])
    const h=await run(.472,k)
    assert(!h.loss&&!h.clips&&h.on&&!h.done,JSON.stringify(h))
    if(k==='peach'||k==='bell'){
       await snap('to-'+k,true)
       await turnPassenger()
    }
    const a=await run(1,k)
    assert(!a.clips&&!a.loss&&a.drift<.002&&a.on&&a.done&&a.remain<.00001&&a.home===(k==='manor'),JSON.stringify(a))
    frames+=h.frames+a.frames
    if(k!=='manor')await snap('arrival-'+k)
    if(process.argv.includes('--capture')&&k!=='manor'){
       const eye=await p.evaluate(()=>{
          const {j,w,T,pose}=dev,b=w.ship
          const s=[...j.pos.toArray(),j.yaw,j.pitch,j.t]
          const q=b.space.world(new T.Vector3(1.576,1.656,-.216),new T.Vector3())
          pose(...q.toArray(),b.heading+Math.PI/2,-.257,j.t,0,0)
          return s
       })
       await snap('scene-'+k)
       await p.evaluate(a=>{dev.pose(...a,0,0)},eye)
    }
    console.log(k,Math.round(h.length),'m',h.frames+a.frames,'steps',a.pos)
 }
 console.log('Sailed eight routes',frames,'frames')
 async function turnPassenger(){
    await p.evaluate(()=>{
       const {j,w,T,draw}=dev
       const v=w.ship.space.world(new T.Vector3(0,1.748,-4.183),new T.Vector3()).sub(j.pos)
       j.yaw=j.goalYaw=Math.atan2(v.x,-v.z);j.pitch=j.goalPitch=0
       draw()
    })
    await snap('window')
 }
})
