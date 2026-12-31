// Pure Journey integration. Supply only the same normalized thrust and
// actions as the runtime after positioning at the brow. Separately, the
// WebXR test exercises two eyes and tracked hands in the actual browser.
const assert=require('node:assert/strict')
require('./browser.cjs')(async p=>{
 const cases=await p.evaluate(()=>{
    const {w,j,T,platform,blocked}=dev
    j.start('explore')
    const a=w.inkroad,r=w.realm,rows=[]
    const check=(yes,msg)=>{if(!yes)throw new Error(msg+' at '+JSON.stringify([j.t,j.pos,j.floor?.site,j.floor?.petal,j.fly,j.dock,j.motion,r.focus()?.key]))}
    for(const vr of [false,true]){
       j.vr=vr;w.memory.market();r.obtain('awaken')
       j.pos.set(-84,28.056,69.404)
       j.floor=platform(w,-84,69.404,27.3);j.yaw=j.pitch=j.goalYaw=j.goalPitch=0
       const row={vr,stops:[],clips:0,samples:0,unexpected:0,maxSpeed:0}
       const mark=Array.from({length:49},(_,i)=>[Math.round(127.5+113*Math.sin(i/48*2*Math.PI)),Math.round(111+39*Math.sin(i/48*4*Math.PI))])
       check(a.draw(mark),'draw')
       const step=(input={})=>{
          j.advance(1/60,input)
          if(blocked(w,j.pos.x,j.pos.y,j.pos.z,!j.fly))row.clips++
          if(a.piloting)row.unexpected++
          row.samples++;row.maxSpeed=Math.max(row.maxSpeed,j.vel.length())
       }
       const pause=n=>{for(let k=0;k<n;k++)step()}
       const thrust=new T.Vector3()
       for(let i=0;i<7;i++){
          const n=a.art.nodes[i]
          j.takeoff()
          check(j.fly,'summon')
          pause(127)
          const hover=n.pos.clone();hover.y+=1.01
          const from=j.t
          for(let k=0;k<2085;k++){
             thrust.subVectors(hover,j.pos)
             if(thrust.length()<.051&&j.vel.length()<.095)break
             thrust.multiplyScalar(2.43/(vr?5.816:13.871))
             if(thrust.length()>1)thrust.normalize()
             step({thrust})
          }
          check(j.pos.distanceTo(hover)<.109,'hover')
          pause(24)
          check(r.openSky===i+1&&!n.disc.off&&j.floor===n.disc,'open')
          const action=r.focus()?.key
          if(vr){check(action==='road-land','left-tap focus');j.touch()}
          else if(i%2)j.rideAction()
          else check(j.land(false),'land')
          check(j.landing,'landing began')
          pause(355)
          check(!j.fly&&!j.motion&&!j.landing&&j.floor===n.disc,'rest')
          check(Math.abs(j.pos.y-n.pos.y)<.028,'height')
          const catchReady=!vr&&i%2===0
          check(catchReady?j.arm>.98&&j.dock===1:!j.arm,'return / sheathe')
          if(catchReady){
             for(let k=0;k<70;k++)step({right:.143})
             pause(90);check(!j.arm&&j.floor===n.disc,'walk stows sword')
          }
          row.stops.push({i,action,catchReady,dt:+(j.t-from).toFixed(2),x:j.pos.x,y:j.pos.y,z:j.pos.z})
       }
       check(r.has('inkroad')&&r.focus()?.key==='road-back','return available')
       rows.push(row)
    }
    return rows
 })
 for(const {vr,stops,clips,samples,unexpected,maxSpeed} of cases){
    console.log({vr,samples,clips,unexpected,maxSpeed,keys:stops.map(x=>x.action)})
    assert.equal(stops.length,7);assert(!clips&&!unexpected)
 }
})
