import score from '../assets/score.mp3'
import pines from '../assets/pines.mp3'
import falls from '../assets/falls.mp3'
import wind from '../assets/wind.mp3'
import summon from '../assets/summon.mp3'
import steps from '../assets/steps.mp3'
import chimes from '../assets/chimes.mp3'
import bell from '../assets/bell.mp3'
import {vec,hypot,min,max,sin,cos,clamp,smooth} from './base'
import {sites,GATE,localToWorld} from './places'
const files={score,pines,falls,wind,summon,steps,chimes,bell}
function bytes(data){
 const str=atob(data.slice(data.indexOf(',')+1)),u=new Uint8Array(str.length)
 for(let i=0;i<str.length;i++)u[i]=str.charCodeAt(i)
 return u.buffer
}
export function soundStage(w){
 let ctx,master,wash,room,bank={},voices={},muted=false,active=false,loading,serial=0,foot=0
 const j=w.journey
 const status={ready:false,failed:false}
 function enable(){
  if(!ctx&&!(window.AudioContext||window.webkitAudioContext)){status.failed=true;return}
  if(!ctx){
   ctx=new (window.AudioContext||window.webkitAudioContext)()
   const compressor=ctx.createDynamicsCompressor()
   compressor.threshold.value=-9;compressor.ratio.value=4;compressor.knee.value=7
   master=ctx.createGain();master.gain.value=muted?0:.91
   master.connect(compressor);compressor.connect(ctx.destination)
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
 const bells=[localToWorld(0,[-2.49,2.71,-11.187]),localToWorld(0,[2.48,2.24,-8.681]),...halls.slice(1)]
 let last=-100,scoreStart=0,prior=-1
 function tick(){
  if(!ctx||!voices.score||j.t-last<.064)return
  last=j.t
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
  env('falls',.286/(1+(nearest/13)**2),panOf(water)*.97)
  env('wind',.012+flight*(.071+.221*fast),j.turn*.196,.167)
  let sec=(ctx.currentTime-scoreStart)%bank.score.duration
  env('score',(.436+fast*.127)*(1-smooth(sec,106.6,111.86)),0,sec<106?.8:.24)
 }
 function event(name,i){
  if(name==='start'){start();return}
  if(!ctx)return
  if(name==='step'){
   const shift=foot++%2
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

