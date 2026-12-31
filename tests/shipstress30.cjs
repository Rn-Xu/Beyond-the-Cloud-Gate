// No render timing enters the route. Exercise very small and long RAFs,
// hard reversals, near-boundary full throttle and release at arbitrary yaw.
const assert=require('node:assert/strict')
require('./browser.cjs')(async p=>{
 const log=await p.evaluate(()=>{
    const {w,j,T,blocked,platform}=dev
    j.start('explore')
    const boat=w.ship,S=boat.space,P=boat.root.position,fixed=S.fixed
    const stats={steps:0,drift:0,clip:0,loss:0,clearance:99,alt:0,maxRate:0,trip:0,positions:0,turns:0,drop:0}
    const err=[]
    for(let X=-149;X<=151;X+=3.709)for(let Z=-213;Z<=138;Z+=3.847){
       stats.positions++
       const H=boat.chart.altitude(X,Z),m=H-fixed.skyline(X,Z,12.716)
       if(m<stats.clearance)stats.clearance=m
       stats.alt=Math.max(stats.alt,H)
       if(m<3.82&&err.length<4)err.push([X,Z,H,m])
    }
    let seed=1275
    const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
    j.pos.set(P.x,P.y+1.65,P.z-4.849)
    j.yaw=j.goalYaw=0;j.pitch=j.goalPitch=-.361
    j.floor=platform(w,j.pos.x,j.pos.z,1)
    if(!boat.take())throw Error('wheel not manned')
    const initial=S.attach(j.pos),a=new T.Vector3()
    function step(dt,input){
       const start=P.clone(),before=j.pos.clone()
       j.advance(dt,input)
       const now=S.attach(j.pos)
       const drift=initial.distanceTo(now),moved=P.distanceTo(start)
       if(!j.floor?.ship||j.fly)stats.loss++
       if(blocked(w,...j.pos.toArray(),true)){
          stats.clip++
          if(err.length<9)err.push([stats.steps,P.toArray(),now.toArray()])
       }
       stats.drift=Math.max(stats.drift,drift)
       stats.steps++;stats.maxRate=Math.max(stats.maxRate,before.distanceTo(j.pos)/dt)
       stats.trip+=moved
       if(boat.clearance&&P.y<boat.chart.altitude(P.x,P.z)-.002)stats.drop++
    }
    for(let k=0;k<286;k++)step(1/45,{})
    const list=[[24,-101],[137,-161],[148,134],[89,91],[-91,88],[-86,-12],[-87,-53],[-148,-211],[147,-211],[23,40]]
    for(let [x,z] of list){
       for(let i=0;i<3252;i++){
          if(Math.hypot(P.x-x,P.z-z)<2)break
          const Y=Math.atan2(x-P.x,P.z-z)
          j.goalYaw=j.yaw=Y
          step([1/30,1/60,1/12,1/90][i%4],{f:1,boost:true,up:-.784})
       }
       stats.turns++
       if(Math.hypot(P.x-x,P.z-z)>2.01)err.push(['miss',x,z,P.toArray()])
       boat.anchor(true)
       for(let i=0;i<53;i++)step(1/60,{})
       if(!boat.take())throw Error('lost helm')
    }
    for(let i=0;i<4900;i++){
       if(i%137===0){j.goalYaw=rand()*6.2831;j.goalPitch=rand()*1.8-.9}
       step(.006+rand()*.074,{f:Math.sign(Math.sin(i*.054)),right:.46*Math.cos(.037*i),up:Math.round(rand()*2-1),boost:!!(i%3)})
    }
    boat.call()
    for(let i=0;i<3000&&boat.returning;i++)step(1/60,{})
    return {stats,err,home:boat.atPort()}
 })
 console.log(JSON.stringify(log))
 const {stats:s}=log
 assert(s.drift<.005&&!s.clip&&!s.loss&&log.home&&!s.drop&&s.clearance>3.82&&s.alt<88.6)
 assert.deepEqual(log.err,[])
})
