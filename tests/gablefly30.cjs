// Same continuous trip from the regular Explore spawn, no pose() or
// position assignment. Thrust, look, draw, sheath and walk are normal
// Journey inputs. Physical collision and control damping remain enabled.
const fs=require('node:fs'),assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile'),check=process.argv.includes('--check'),film=process.argv.includes('--frames')
const tag=process.env.PASSAGE||process.argv.find(a=>a.startsWith('--tag='))?.slice(6)||'gable',dir='work/review/'+tag+(mobile?'-touch':'')
if(film)fs.mkdirSync(dir,{recursive:true})
const route=[
  [0,10.9,26.5,0,6,33],
  [6.2,10.81,29.4,9.57,10.47,33],
  [10.84,10.69,31.45,9.57,10.47,33],
  [11.26,11.42,33.49,9.57,10.47,33],
  [9.86,12.44,35.86,8.5,10.42,34.23],
  [8.531,12.757,37.121,7.16,10.6,35.95],
  [7.544,13.519,38.371,7.14,10.65,35.86],
  [5.731,14.137,39.484,3.4,12.81,40.24],
  [4.762,14.414,40.928,3.218,12.93,40.284],
  [3.134,14.147,42.05,3.194,12.766,40.264],
  [.318,13.987,40.2,3.14,12.81,40.265],
  [1.83,13.271,37.541,3.191,12.819,40.28],
  [3.215,13.118,36.853,3.261,12.731,40.312],
  [1.248,11.972,33.021,0,7.774,34],
  [.011,10.718,29.278,0,4.04,34],
  [.009,4.417,26.513,0,3.88,34]
]
require('./browser.cjs')(async p=>{
 await p.evaluate(()=>{
   const {w,j,T,draw,blocked}=dev
   const v=(...a)=>new T.Vector3(...a),pos=j.pos,up=v(0,1,0),old=v()
   j.start('explore')
   draw()
   const report={start:pos.toArray(),path:[],frames:0,blocked:0,flight:0,step:0,fail:[],moved:0,nearest:8,live:[],sheath:[]}
   const step=(input={},aim=null)=>{
      if(aim){
         const d=aim.clone().sub(pos),yaw=Math.atan2(d.x,-d.z),pitch=Math.atan2(d.y,Math.hypot(d.x,d.z))
         const dy=Math.atan2(Math.sin(yaw-j.goalYaw),Math.cos(yaw-j.goalYaw))
         j.aim(T.MathUtils.clamp(dy,-.031,.031),T.MathUtils.clamp(pitch-j.goalPitch,-.019,.019))
      }
      old.copy(pos)
      j.advance(1/60,input)
      report.frames++
      if(j.fly)report.flight++
      const delta=pos.distanceTo(old)
      report.moved+=delta
      report.step=Math.max(report.step,delta)
      if(blocked(w,pos.x,pos.y,pos.z,!j.fly))report.blocked++
      if(j.fly)for(let f of w.ridgeFigures)if(f.p.name==='浮生院')report.nearest=Math.min(report.nearest,f.bounds.distanceToPoint(pos))
      if(report.frames%39===0)draw()
   }
   window.flyTo=(i,a)=>{
      if(i===0){
         j.takeoff()
         for(let k=0;k<179;k++)step()
      }
      const target=v(...a.slice(0,3)),aim=v(...a.slice(3)),thrust=v()
      let count=0,distance=0
      for(;count<258;count++){
         thrust.subVectors(target,pos)
         distance=thrust.length()
         const speed=i===0||i>13?7.1:4.461
         if(distance<.049&&j.vel.length()<.541)break
         thrust.multiplyScalar(2.187).addScaledVector(j.vel,-.278).clampLength(0,speed).multiplyScalar(1/13.871)
         step({thrust},aim)
      }
      if(distance>.096||!j.fly)report.fail.push([i,+distance.toFixed(4),j.fly,pos.toArray()])
      for(let k=0;k<37;k++)step({},aim)
      draw()
      const detail=w.crownStock.map(a=>a.groups.map(o=>o.count))
      report.live.push(detail)
      report.path.push([i,count,...pos.toArray().map(x=>+x.toFixed(3))])
      return {distance,count,loc:pos.toArray(),on:j.fly}
   }
   window.finishJourney=()=>{
      report.landing=j.land(true)
      for(let i=0;i<375;i++){
         step()
         if(i%20===0)report.sheath.push([i,j.dock,j.motion,j.arm,+j.flight.toFixed(4),+j.stow.toFixed(4)])
      }
      const start=pos.clone()
      for(let i=0;i<59;i++)step({f:.471})
      report.walk=start.distanceTo(pos)
      report.end={arm:j.arm,flight:j.flight,stow:j.stow,fly:j.fly,place:pos.toArray()}
      draw()
      return report
   }
 })
 const capture=async k=>{
   if(!film)return
   const data=await p.evaluate(()=>dev.w.renderer.domElement.toDataURL('image/jpeg',.957).split(',')[1])
   fs.writeFileSync(dir+'/pass'+k+'.jpg',Buffer.from(data,'base64'))
 }
 await capture(-1)
 for(let [i,a] of route.entries()){
    const phase=await p.evaluate(x=>window.flyTo(...x),[i,a])
    if(phase.distance>.11)console.warn(i,phase)
    await capture(i)
 }
 const report=await p.evaluate(()=>window.finishJourney())
 await capture(route.length)
 if(film)fs.writeFileSync(dir+'/path.json',JSON.stringify(report,null,2))
 console.log(JSON.stringify({...report,sheath:undefined,live:undefined}))
 if(check){
   assert.equal(report.fail.length,0)
   assert.ok(report.flight>540&&report.blocked===0&&report.step<.193)
   assert.equal(report.end.fly,false)
   assert.equal(report.end.arm,0)
   assert.ok(report.landing&&report.walk>1.117)
 }
},{mobile,width:mobile?412:1440,height:mobile?862:810})
