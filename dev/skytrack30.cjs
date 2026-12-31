// A repeatable walk, not a rail camera. Only Journey aim and movement
// inputs are driven here. Collision, animation, steering, and the journal
// run in the application. Keys and the brush are driven by the caller.
module.exports=function skyTrack([frame,output,seeking]){
 const {w,j,draw,blocked}=dev,r=w.realm,road=w.inkroad,v=w.ferry.visit,pos=j.pos
 const {sin,cos,PI,abs,hypot,min,max,atan2}=Math,dt=1/60
 const clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,u)=>a+(b-a)*u
 function ease(x,a,b){const s=clamp((x-a)/(b-a));return s*s*(3-2*s)}
 function ramp(t,a,b,u=.38){
   const h=b-a
   t=clamp(t-a,0,h)
   return (t<u?t*t/(2*u):t>h-u?(h-u)-(h-t)**2/(2*u):t-u*.5)/(h-u)
 }
 const entry=t=>ramp(t,.845,6.152,.744)
 function trace(t){
    const take=ramp(t,11.806,13.361,.54),around=ramp(t,34.862,36.323,.497)
    return [-4.478*ramp(t,5.307,7.673,.632)-.243*take+4.657*ramp(t,15.498,18.502,.832)+1.512*around-1.445*ramp(t,37.894,39.754,.651),
      15.375-14.536*entry(t)-1.676*take-5.413*ramp(t,16.654,19.591,.874)-21.131*ramp(t,35.955,43.541,.751)]
 }
 const s=window.walked??={ticks:0,clips:0,travel:0,peak:0,worst:0,spin:0,peakPitch:0,peakAt:null,received:-1,home:-1,first:0,ready:-1,wrong:[],turn:-1,touch:-1}
 const P=pos.clone()
 for(let k=0;k<2;k++){
    const t=(2*frame+k)/60
    window.mixAt=t
    const fly=t>=49.865,here=trace(t),next=trace(t+dt)
    let input=w.controls.sample(),yaw=0,pitch=0
    if(!fly){
       const x=pos.x+84,z=pos.z-97
       const vx=(next[0]-here[0])*60+(here[0]-x)*4.02
       const vz=(next[1]-here[1])*60+(here[1]-z)*4.02
       input.f=(sin(j.yaw)*vx-cos(j.yaw)*vz)/3.341
       input.right=(cos(j.yaw)*vx+sin(j.yaw)*vz)/3.341
       s.worst=max(s.worst,hypot(here[0]-x,here[1]-z))
       const turn=ease(t,4.017,7.669),rice=ease(t,8.3,10.807),lid=ease(t,11.673,13.681)
       const moon=ease(t,14.681,17.66),dish=ease(t,17.713,19.944)
       const level=ease(t,25.579,27.855),walk=ease(t,33.778,35.733)
       const altar=atan2(-x,z+8.218)
       const corner=ease(t,35.522,37.248),raise=ease(t,39.516,43.913)
       yaw=mix(-.087*sin(t*.681),-1.548-.034*rice+.064*lid,turn)
       yaw=mix(yaw,altar,moon)*(1-level)
       yaw+=.559*walk-.673*corner+.114*raise
       pitch=.134-.132*ease(t,.66,4.156)
       pitch=mix(pitch,-.169-.063*rice+.006*lid,turn)
       pitch=mix(pitch,-.048,moon)
       pitch=mix(pitch,-.213,dish)
       pitch=mix(pitch,.058,level)-.209*walk+.067*corner+.352*raise
    }else if(s.received>0){
       const age=t-s.received
       const spin=ramp(age,10.632,14.594,.851)
       const leap=ease(age,6.589,9.528)
       yaw=.091-.067*ease(age,.109,1.578)+.211*leap
       pitch=.061-.127*ease(age,.114,1.61)+.222*leap
       yaw=mix(yaw,PI,spin)
       pitch=mix(pitch,-.291,spin)
       if(road.reverse){
          if(s.turn<0)s.turn=t
          const n=clamp(road.cursor-24,0,192),p=road.points[n],u=ease(t-s.turn,1.034,2.377)
          yaw+=u*clamp(atan2(pos.x-p.x,p.z-pos.z),-.68,.68)*.447*ease(n,0,29)
          pitch+=u*clamp(atan2(p.y-pos.y,hypot(p.x-pos.x,p.z-pos.z))+.291,-.436,.476)*.51*ease(n,0,24)
       }else if(s.turn>0){
          if(s.touch<0)s.touch=t
          const h=t-s.touch
          pitch-=.154*ease(h,0,.823)-.529*ease(h,1.328,4.223)
       }
    }else{
       yaw=0;pitch=.268
       if(road.piloting){
          const a=road.cursor,b=road.points[min(192,max(0,a+29))],u=ease(t,50.11,51.98)*(1-ease(a,156,192))
          yaw=u*clamp(atan2(b.x-pos.x,pos.z-b.z),-.782,.782)*.726
          pitch=mix(pitch,clamp(atan2(b.y-pos.y,hypot(b.x-pos.x,b.z-pos.z))-.084,-.218,.667),.719*u)
       }
       // Watch the last wick arrive, glance down at the opening flower
       // and let the rising Kun draw the eye back to the horizon.
       if(window.lookToLotus&&t>62){
          const sea=window.holdHorizon
          const h=ease(t,62.326,64.562)*(1-ease(t,sea?64.689:64.818,sea?66.924:66.574))
          yaw=mix(yaw,sea?.868:.939,h)
          pitch=mix(pitch,-.23,ease(t,62.68,64.568))
          if(sea){
            // Keep a reference on the skyline until the foot arrives.
            // Follow the blade after touchdown instead of staring into the pad.
            pitch=mix(pitch,-.59,ease(t,64.112,65.498))
            pitch=mix(pitch,-1.05,ease(t,65.578,66.559))
          }else pitch=mix(pitch,-1.142,ease(t,64.324,65.877))
       }
       if(v.active&&v.age>=0){
          const a=v.age
          if(window.lookToLotus){
             pitch=mix(pitch,-.183,ease(a,.844,2.753))
             pitch=mix(pitch,.059,ease(a,2.454,4.58))
             yaw=mix(yaw,-.177,ease(a,.682,2.48))
             yaw=mix(yaw,.091,ease(a,2.781,5.914))
             // Preserve space for the crown when the sword returns.
             const lift=ease(a,2.268,3.689)*(1-ease(a,4.139,5.973))
             pitch+=.128*lift
             yaw+=.094*lift
          }else{
             pitch=mix(pitch,.059,ease(a,.029,4.319))-.276*ease(a,.286,1.947)*(1-ease(a,1.947,4.621))
             yaw=mix(yaw,.091,ease(a,2.931,6.351))
          }
       }
    }
    if(s.received<0&&v.exchange>=0&&v.active)s.received=t
    const a=clamp(1-Math.exp(-(fly?4.916:9.118)*dt))
    j.aim((yaw-j.goalYaw)*a,(pitch-j.goalPitch)*a)
    P.copy(pos)
    const last=j.yaw,up=j.pitch
    j.advance(dt,input)
    s.ticks++
    s.spin=max(s.spin,abs(j.yaw-last)/dt);s.peakPitch=max(s.peakPitch,abs(j.pitch-up)/dt)
    const speed=P.distanceTo(pos)/dt
    s.travel+=P.distanceTo(pos)
    if(speed>s.peak){
       s.peak=speed
       s.peakAt={frame,k,from:P.toArray(),to:pos.toArray(),speed,y:j.vel.y,petal:j.floor?.petal,ix:road.cursor}
    }
    if(blocked(w,...pos.toArray(),!j.fly)){
       if(!s.clips)s.wrong.push([frame,...pos.toArray()])
       s.clips++
    }
    if(s.home<0&&w.festival.home)s.home=t
 }
 const late=(frame%30===0||seeking)
 const print=output||late
 if(output||seeking||frame%4===0||w.ink.armed||w.ink.active)draw()
 const focus=r.focus()?.key
 const give=focus==='kun-gift'&&v.age>8.571
 const back=focus==='road-back'&&s.received>0&&frame/30-s.received>15.18
 const end=s.home>=0&&frame/30-s.home>=4.452
 const issue=frame>1532&&s.received<0&&!j.fly&&j.floor?.site!==-5
 const save=frame%30===0||seeking||give||back||end||issue
 const data={give,back,end,issue,focus,sky:r.openSky,home:s.home,exchange:v.exchange}
 if(save){
    data.stats={frame,p:pos.toArray().map(x=>+x.toFixed(3)),yaw:+j.yaw.toFixed(3),pitch:+j.pitch.toFixed(3),
        fly:j.fly,mark:[...r.marks.keys()].slice(-3),age:v.active?+v.age.toFixed(3):-1,action:focus||'',route:road.cursor,clock:j.t,...s}
    data.audio=w.sound.status.ready
    if(end)data.arrived=!j.fly&&!j.arm&&!j.motion&&r.has('starfriend')&&r.openSky===7&&JSON.stringify(r.fiveMark)===JSON.stringify(r.kunMark)
 }
 if(print||save){
    const canvas=w.renderer.domElement
    if(canvas.width!==1920||canvas.height!==1080)throw Error('Wrong frame size '+canvas.width+' '+canvas.height)
    if(!print)draw()
    data.jpeg=canvas.toDataURL('image/jpeg',.973).split(',')[1]
 }
 return data
}
