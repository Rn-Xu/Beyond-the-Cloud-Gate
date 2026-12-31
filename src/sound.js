import score from '../assets/score.mp3'
import pines from '../assets/pines.mp3'
import falls from '../assets/falls.mp3'
import wind from '../assets/wind.mp3'
import summon from '../assets/summon.mp3'
import steps from '../assets/steps.mp3'
import chimes from '../assets/chimes.mp3'
import bell from '../assets/bell.mp3'
import {vec,hypot,min,max,sin,cos,clamp,smooth} from './base'
import {sites,GATE,localToWorld} from './locations'
const files={score,pines,falls,wind,summon,steps,chimes,bell}
function bytes(data){
 const str=atob(data.slice(data.indexOf(',')+1)),u=new Uint8Array(str.length)
 for(let i=0;i<str.length;i++)u[i]=str.charCodeAt(i)
 return u.buffer
}
export function soundStage(w){
 let ctx,master,wash,room,submerge,bank={},voices={},muted=false,active=false,loading,serial=0,foot=0
 const j=w.journey
 const status={ready:false,failed:false}
 // On Windows the first audio device probe can occupy the thread for
 // most of a second. Reserve only a silent, suspended context while the
 // world is built. No buffers, sources, destination connections or
 // resume calls until the existing user action, also in VR. Other hosts
 // and offline rendering keep their original gesture-driven lifecycle.
 let idle=null
 if(!document.hidden&&/^Win/.test(navigator.platform)&&window.AudioContext?.prototype?.suspend){
    try{
       idle=new window.AudioContext()
       if(idle.state==='running')idle.suspend().catch(()=>{})
    }catch{idle=null}
 }
 function enable(){
  if(!ctx&&!(window.AudioContext||window.webkitAudioContext)){status.failed=true;return}
  if(!ctx){
   try{ctx=idle&&idle.state!=='closed'?idle:new (window.AudioContext||window.webkitAudioContext)()}
   catch{status.failed=true;return}
   idle=null
   const compressor=ctx.createDynamicsCompressor()
   compressor.threshold.value=-9;compressor.ratio.value=4;compressor.knee.value=7
   master=ctx.createGain();master.gain.value=muted?0:.91
   submerge=ctx.createBiquadFilter();submerge.type='lowpass';submerge.frequency.value=20500;submerge.Q.value=.39
   master.connect(submerge);submerge.connect(compressor);compressor.connect(ctx.destination)
   const echo=ctx.createConvolver(),buf=ctx.createBuffer(2,Math.floor(ctx.sampleRate*1.7),ctx.sampleRate)
   for(let n=0;n<2;n++){
     let a=buf.getChannelData(n)
     for(let i=0;i<a.length;i++)a[i]=i<1500?0:(Math.random()*2-1)*(1-i/a.length)**3
   }
   echo.buffer=buf;room=ctx.createGain();room.gain.value=.179;room.connect(echo);echo.connect(master)
   loading=Promise.all(Object.keys(files).map(async k=>{
    const b=await ctx.decodeAudioData(bytes(files[k]));bank[k]=b
   })).then(()=>status.ready=true).catch(()=>{status.failed=true})
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  return loading
 }
 // Make an unpitched impact from a short, decaying noise excitation.
 // A soft rice thud, two timber resonances and grains striking the rim.
 function thump(){
   if(bank.thump)return
   const rate=ctx.sampleRate,a=ctx.createBuffer(1,Math.ceil(rate*.319),rate),p=a.getChannelData(0)
   let low=0,mid=0,high=0,s=79623
   for(let i=0;i<p.length;i++){
      const t=i/rate
      s=(Math.imul(s,1664525)+1013904223)>>>0
      const n=s/2147483648-1
      low+=(n-low)*min(1,887/rate);mid+=(n-mid)*min(1,6019/rate);high+=(n-high)*min(1,18370/rate)
      const floor=sin((856+219*Math.exp(-t*77))*t)*Math.exp(-34*t)
      const rim=sin(3117*t+.087*low)*Math.exp(-57*t)+.41*sin(5161*t)*Math.exp(-77*t)
      const crush=low*.95*Math.exp(-18*t)+(mid-low)*.773*Math.exp(-39*t)+(high-mid)*.286*Math.exp(-76*t)
      const grain=sin(t*209)*sin(t*127+.73)*Math.exp(-15*t)*min(1,t*24)
      p[i]=Math.tanh(1.21*(floor+.361*rim+crush+.35*grain*(n-mid)))*min(1,t*1410)
   }
   bank.thump=a
 }
 function play(k,g=.55,rate=1,pan=0,loop=false,offset=0,length=0){
  if(!ctx||!bank[k]||!active)return
  const source=ctx.createBufferSource(),amp=ctx.createGain(),dir=ctx.createStereoPanner()
  amp.gain.value=g;dir.pan.value=clamp(pan,-1,1)
  source.buffer=bank[k];source.playbackRate.value=rate;source.loop=loop
  source.connect(amp);amp.connect(dir);dir.connect(master)
  if(!loop&&k!=='steps')dir.connect(room)
  if(length)source.start(0,offset,length);else source.start(0,offset)
  return {source,amp,dir}
 }
 function stop(){
  serial++
  for(let v of Object.values(voices))v?.source.stop()
  voices={};active=false
 }
 async function start(){
   stop();active=true;const stamp=serial;await enable()
   if(stamp!==serial||!active||!status.ready)return
   scoreStart=ctx.currentTime
   for(let [k,vol,rate] of [['score',.49,1],['pines',.094,.97],['wind',.068,.89],['falls',.012,1],['chimes',.091,.949]])voices[k]=play(k,vol,rate,0,true)
 }
 function panOf(at){
  const p=j.pos,dx=at.x-p.x,dz=at.z-p.z
  return clamp((dx*cos(j.yaw)+dz*sin(j.yaw))/max(.923,hypot(dx,dz)),-.99,.99)
 }
 function env(k,key,pan,delay=.321){
  const src=voices[k];if(!src||!ctx)return
  src.amp.gain.setTargetAtTime(key,ctx.currentTime,delay)
  src.dir.pan.setTargetAtTime(pan,ctx.currentTime,.121)
 }
 const halls=sites.map((a,i)=>localToWorld(i,[0,2.263,i===0?-10.412:-2]))
 const bells=[...w.chimes.map(b=>b.at),...halls.slice(1)]
 let last=-100,scoreStart=0,prior=-1
 function tick(){
  if(!ctx||!voices.score||j.t-last<.064)return
  last=j.t
  submerge.frequency.setTargetAtTime(20400-19250*smooth(j.depth-j.eyeH*(w.borrow?.scale??1),-.27,.26),ctx.currentTime,.091)
  if(j.mode==='title'){master.gain.setTargetAtTime(0,ctx.currentTime,.31);return}
  const p=j.pos
  let nearest=Infinity,water,tree=Infinity,site,bell=Infinity,clink
  for(let f of w.waters){
   const distance=hypot(f.pos.x-p.x,clamp(p.y-f.pos.y,-f.H*.811,0)-(p.y-f.pos.y),f.pos.z-p.z)
   if(distance<nearest){nearest=distance;water=f.pos}
  }
  for(let h of halls)if(p.distanceTo(h)<tree){tree=p.distanceTo(h);site=h}
  for(let h of bells)if(p.distanceTo(h)<bell){bell=p.distanceTo(h);clink=h}
  const flight=j.flight,fast=smooth(j.speed,.3,20)
  // Carry a soft, panned sweep across the listener as the single blade turns.
  if(prior<.187&&j.dock>=.187&&j.dock<.4){
    const span=j.mode==='tour'?1.986:j.vr?1.797:1.482,now=ctx.currentTime
    const voice=play('summon',0,1.111,j.bladeHand*.47,false,.187,span*1.114)
    if(voice){
      const pan=voice.dir.pan,amp=voice.amp.gain
      pan.setValueAtTime(.47*j.bladeHand,now)
      pan.linearRampToValueAtTime(-.46*j.bladeHand,now+span*.743)
      pan.linearRampToValueAtTime(0,now+span)
      amp.setValueAtTime(0,now)
      amp.linearRampToValueAtTime(.228,now+span*.219)
      amp.linearRampToValueAtTime(.14,now+span*.706)
      amp.linearRampToValueAtTime(0,now+span)
    }
  }
  prior=j.dock
  env('pines',.024+.143/(1+(tree/18)**2),panOf(site)*.63)
  env('chimes',.193/(1+(bell/8)**2),panOf(clink)*.97)
  env('falls',.286/(1+(nearest/13)**2)+.214*smooth(j.depth,.085,1.71),panOf(water)*.97*(1-smooth(j.depth,0,1)))
  env('wind',.012+flight*(.071+.221*fast),j.turn*.196,.167)
  let sec=(ctx.currentTime-scoreStart)%bank.score.duration
  env('score',(.436+fast*.127)*(1-smooth(sec,106.6,111.86)),0,sec<106?.8:.24)
 }
 function event(name,i){
  if(name==='start'){start();return}
  if(!ctx)return
  if(name==='eave'){
     const close=play('chimes',.152,1.62,panOf(i)*.958,false,1.291,1.984)
     if(close)close.amp.gain.exponentialRampToValueAtTime(.002,ctx.currentTime+1.162)
     return
  }
  if(name==='thread'){
     // A short contact from the local chime recording. Only a newly
     // reached bend can sound, never a timer or an unaccepted victory.
     const q=play('chimes',.099,1.31,0,false,1.356,.376)
     if(q)q.amp.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.246)
     return
  }
  if(name==='pestle'){
     thump()
     const pan=panOf(i.at),level=.636*min(1,2.54/max(.1,j.pos.distanceTo(i.at)))
     play('thump',level,.945+.027*i.n,pan)
     return
  }
  if(name==='fin'){
     const u=panOf(i),t=ctx.currentTime
     const v=play('wind',0,.73,u,false,3.41,2.741)
     if(v){
       const g=v.amp.gain,p=v.dir.pan
       g.setValueAtTime(0,t)
       g.linearRampToValueAtTime(.268,t+1.328)
       g.exponentialRampToValueAtTime(.0001,t+3.72)
       p.setValueAtTime(u,t)
       p.linearRampToValueAtTime(.411,t+2.28)
     }
     return
  }
  if(name==='quench'){
      const pan=panOf(i)
      const v=play('falls',.567,1.903,pan,false,.876,1.352)
      if(v){
         const t=ctx.currentTime
         v.amp.gain.setValueAtTime(.393,t)
         v.amp.gain.exponentialRampToValueAtTime(.0001,t+.673)
      }
      play('chimes',.229,2.146,pan,false,1.289,.692)
   }else if(name==='strike'){
   const pan=panOf(i),k=Math.min(.86,2.931/(1+j.pos.distanceTo(i)**1.5))
   play('steps',.48*k,1.18,pan,false,.223,.196)
   const metal=play('bell',.336*k,2.946,pan,false,.071,.953)
   if(metal){
      const t=ctx.currentTime
      metal.amp.gain.setValueAtTime(.263*k,t)
      metal.amp.gain.exponentialRampToValueAtTime(.0001,t+.323)
   }
  }else if(name==='knock'){
   // A single contact sound from the existing impact sample. The two
   // mallets trigger it on contact and only within the tiny court.
   const v=play('steps',.255,.691,panOf(i),false,.234,.187)
   if(v){
       const t=ctx.currentTime
       v.amp.gain.setValueAtTime(.216,t)
       v.amp.gain.exponentialRampToValueAtTime(.001,t+.217)
   }
  }else if(name==='paw'){
   const wet=j.depth>.042
   play(wet?'falls':'steps',wet?.111:.128,wet?1.97:1.78,foot++%2?.115:-.115,false,wet?.423:.237,wet?.321:.204)
  }else if(name==='piece'){
   play('steps',.351,1.53,-.158,false,.244,.181)
  }else if(name==='stone'){
   play('chimes',.187,1.476,.09,false,1.116,.68)
  }else if(name==='step'){
   const shift=foot++%2
   if(j.depth>.076){
     const rate=1.46-.77*smooth(j.depth,.1,1.98)
     const v=play('falls',0,rate,shift?.23:-.23,false,.26+Math.random(),.575*rate)
     if(v){
       let t=ctx.currentTime
       v.amp.gain.setValueAtTime(.006,t);v.amp.gain.linearRampToValueAtTime(.69,t+.038)
       v.amp.gain.exponentialRampToValueAtTime(.001,t+.47)
     }
     return
   }
   play('steps',.373,1.023+Math.random()*.148,shift?.116:-.116,false,shift?1.163:.223,.458)
  }else if(name==='summon')play('summon',.781,1.029)
  else if(name==='slide'||name==='seat'){
   const latch=name==='seat',span=latch?.393:.512
   const voice=play('summon',0,latch?1.41:.824,latch?-.27:.136,false,latch?.631:.184,span*(latch?1.41:.824))
   if(voice){
     const gain=voice.amp.gain,now=ctx.currentTime
     gain.setValueAtTime(0,now)
     gain.linearRampToValueAtTime(latch?.227:.141,now+(latch?.012:.14))
     gain.linearRampToValueAtTime(0,now+span)
     voice.dir.pan.linearRampToValueAtTime(-.29,now+span)
   }
  }
  else if(name==='gate'){play('summon',.721,.763,-.036);play('chimes',.214,1.442,.323,false,0,3.21)}
  else if(name==='wake'||name==='waitBell'){
   const at=w.nodes[i].pos
   if(i===1){
     play('bell',.753,.608,panOf(at)*.73)
     if(name==='wake')play('summon',.52,.622,.26)
   }else{
     play('chimes',.42,i===2?1.231:.891,panOf(at)*.89,false,0,4.04)
     play(i===3?'bell':'summon',.536,[0,0,1.382,1.427,.823][i],panOf(at)*.7)
   }
  }else if(name==='landed')play('steps',.476,.812,0,false,.21,.568)
  else if(name==='arrive')play('chimes',.346,.854,-.51,false,0,2.981)
 }
 function mute(value=!muted){
  muted=value;focus(!document.hidden);return muted
 }
 function focus(on){
  if(ctx)master.gain.setTargetAtTime(muted||!on?0:.91,ctx.currentTime,.062)
 }
 document.addEventListener('visibilitychange',()=>focus(!document.hidden))
 return {tick,event,enable,start,stop,mute,focus,status,get silent(){return muted},get running(){return Boolean(voices.score&&ctx?.state==='running')}}
}

