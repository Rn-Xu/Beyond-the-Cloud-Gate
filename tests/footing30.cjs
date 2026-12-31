// Probe the band where a step still fits and the flying capsule does not.
// No flight colliders are suppressed at the start of a summon.
const assert=require('node:assert/strict')
const check=process.argv.includes('--check'),mobile=process.argv.includes('--mobile'),long=process.argv.includes('--long')
require('./browser.cjs')(async p=>{
 const report=await p.evaluate(({long})=>{
   const {j,w,T,platform,blocked}=dev
   j.start('explore')
   const cases=[],limit=long?31:12,step=long?.0035:.0066,fr=[13,30,60,90]
   const summary={count:0,series:0,during:0,bad:0,slow:0,unsafe:0,far:0,stuck:0,lift:0,stop:0,cancel:0,errors:[],reached:[],skipped:[]}
   function probe(tag,x,y,z,a,rays,maxD){
      const set=[]
      for(let i=0;i<rays;i++){
         const yaw=a+Math.PI*2*i/rays
         let best=null
         for(let d=.036;d<maxD;d+=.047){
            const X=x+Math.sin(yaw)*d,Z=z-Math.cos(yaw)*d
            if(!blocked(w,X,y,Z,true))continue
            for(let t=Math.max(0,d-.048);t<d;t+=step){
               const u=x+Math.sin(yaw)*t,v=z-Math.cos(yaw)*t
               if(blocked(w,u,y,v,true))break
               const h=platform(w,u,v,y-1.65+.06)
               if(!h||Math.abs(h.y+1.65-y)>.02)continue
               if(blocked(w,u,y,v,false))best=[tag,u,y,v,yaw]
            }
            break
         }
         if(best)set.push(best)
      }
      if(!set.length)summary.skipped.push(tag)
      else summary.reached.push([tag,set.length])
      for(let i=0;i<Math.min(limit,set.length);i++)cases.push(set[Math.floor(i*set.length/Math.min(limit,set.length))])
   }
   const a=long?56:27
   // Test corners and jambs as well as direct contact with the balcony rail.
   probe('balcony',0,6.188,34.39,0,a,3.4)
   probe('bridge',.026,platform(w,0,28.93,1.01).y+1.65,28.93,.136,a,4.23)
   probe('study',-2.918,6.132,40.34,.332,a,2.74)
   probe('sign',2.286,2.232,42.447,.511,a,3.04)
   probe('hall',-.073,2.232,37.21,1.721,a,3.819)
   probe('tea',-2.414,2.232,36.44,.06,a,3.421)
   probe('bed',-3.877,6.132,37.141,1.18,a,3.1)
   summary.count=cases.length
   let index=0
   for(const [tag,x,y,z,a] of cases){
      const fps=fr[index++%4],dt=1/fps
      const P=j.pos
      function init(){
        j.motion='';j.fly=j.landing=j.stowOnCatch=false
        j.dock=-1;j.arm=j.flight=0;j.boarding=null;j.vel.set(0,0,0)
        j.floor=platform(w,x,z,y-.93)
        j.goalPitch=j.pitch=0;j.goalYaw=j.yaw=a;P.set(x,y,z)
      }
      const save=reason=>{if(summary.errors.length<13)summary.errors.push([reason,tag,fps,x,y,z,...P.toArray()])}
      init()
      w.movingParts.forEach(m=>m.update(P,0,true))
      if(blocked(w,x,y,z,true)||!blocked(w,x,y,z))continue
      summary.series++
      j.rideAction()
      if(!j.boarding||j.fly){summary.stuck++;save('departure');continue}
      const from=P.clone(),temp=P.clone()
      j.advance(dt,{})
      if(j.boarding){
         temp.copy(P)
         j.rideAction()
         if(!j.fly&&!j.boarding&&P.distanceTo(temp)<.000001)summary.cancel++
         else {summary.bad++;save('cancel')}
      }
      init()
      j.rideAction()
      for(let i=0;i<Math.ceil(.46*fps);i++){
         temp.copy(P)
         j.advance(dt,{})
         summary.during++
         summary.far=Math.max(summary.far,P.distanceTo(from))
         if(P.distanceTo(temp)/dt>1.523){summary.slow++;save('fast')}
         if(blocked(w,P.x,P.y,P.z,!j.fly)){summary.unsafe++;save('clip');break}
         if(j.fly){summary.lift++;break}
      }
      if(j.boarding||!j.fly){summary.stop++;save('wait')}
   }
   return summary
 },{long})
 console.log(JSON.stringify(report))
 if(check){
    assert.ok(report.series>9&&report.lift===report.series&&report.cancel===report.lift)
    assert.ok(!report.bad&&!report.slow&&!report.unsafe&&!report.stuck&&!report.stop)
    assert.ok(report.far<.264)
 }
},{mobile,width:mobile?960:1316,height:mobile?443:741})
