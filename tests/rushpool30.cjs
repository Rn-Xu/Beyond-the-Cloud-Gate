// Walk towards the dry and wet banks, explicitly test pushing into real
// rocks, retreat from contact and return. No flight or teleport until reset.
const assert=require('node:assert/strict')
const long=process.argv.includes('--long'),mobile=process.argv.includes('--mobile')
require('./browser.cjs')(async p=>{
 const r=await p.evaluate(({long})=>{
    const {w,j,platform,blocked}=dev,{s}=w.stag,P=j.pos
    const q=s.spring.gate,sy=s.p.position.y
    j.start('play')
    const fixed=()=>[P.x-q.x,P.y-sy,P.z-q.z].map(x=>+x.toFixed(4))
    let steps=0,peak=0,wet=0,deep=0,contacts=0,close=0,arrivals=0,glide=0,callbacks=0
    const fails=[],hits=[],sample=[],inside=[]
    const reset=(x,z)=>{
       j.at(0)
       P.x=q.x+x;P.z=q.z+z
       j.floor=platform(w,P.x,P.z,sy+.778)
       P.y=j.floor.y+1.65
       j.yaw=j.goalYaw=j.goalPitch=j.pitch=0
       j.vel.set(0,0,0)
    }
    const active=q.ripple
    q.ripple=(...args)=>{callbacks++;return active(...args)}
    const runs=long?60:16
    for(let e=0;e<runs;e++){
       const speed=[24,30,41,60,72,90][e%6],a=e/runs*2*Math.PI
       reset(.092*Math.sin(a*3),.087*Math.sin(a))
       let pinned=false,dNear=1e6,collided=0,freezes=0,topSpeed=0
       const tick=(x,z,f=1)=>{
          j.yaw=j.goalYaw=Math.atan2(x,-z)
          const x0=P.x,y=P.y,z0=P.z
          j.advance(1/speed,{f})
          steps++
          if(j.fly)glide++
          if(j.bathing?.id===-8&&j.depth>.08)wet++
          if(j.depth>.926)deep++
          peak=Math.max(peak,j.depth)
          dNear=Math.min(dNear,Math.hypot(P.x-q.x+.094,P.z-q.z+2.68))
          if(Math.hypot(P.x-x0,P.z-z0)<.004)freezes++;else freezes=0
          topSpeed=Math.max(topSpeed,Math.abs(y-P.y)*speed)
          const b=blocked(w,P.x,P.y,P.z,true)
          if(b){
             collided++;contacts++
             if(collided<2&&hits.length<16)hits.push({e,step:steps,at:fixed(),kind:b.kind,speed})
          }
       }
       for(let i=0;i<speed*2;i++){
          tick(Math.sin(a),Math.cos(a))
          if(freezes>.24*speed){pinned=true;break}
          if(j.fly)break
       }
       if(dNear<.417)close++
       if(e===runs/2||pinned&&sample.length<4)sample.push({e,at:fixed(),dNear,speed,pinned})
       if(j.fly){fails.push({e,reason:'glide',at:fixed()});continue}
       let remaining=1e6,m=0
       for(;m<speed*4.053;m++){
          const dx=q.x-P.x,dz=q.z-P.z,d=Math.hypot(dx,dz)
          remaining=d
          if(d<.173)break
          tick(dx,dz,Math.min(1,d*3.7))
       }
       if(remaining<.173)arrivals++
       else if(fails.length<12)fails.push({e,reason:'stalled',at:fixed(),remaining,pinned})
    }
    return {runs,steps,contacts,arrivals,glide,wet,deep,peak,close,callbacks,hits,fails,sample}
 },{long})
 console.log(JSON.stringify(r))
 assert(r.close&&r.callbacks&&r.deep>90&&r.peak>1.013)
 assert.equal(r.contacts,0)
 assert.equal(r.runs,r.arrivals)
},{width:1096,height:617,mobile})
