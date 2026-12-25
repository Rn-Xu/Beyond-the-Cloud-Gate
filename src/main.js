import {T,vec,group,PI,clamp,rad} from './base'
import {loadMaps,palette,daylight} from './palette'
import {heroBlade} from './blade'
import {silkNoise,atmosphere} from './atmosphere'
import {heaven} from './sky'
import {Journey,blocked,platform} from './flight'
import {tour} from './tour'
import {ascension} from './dragon'
import {wake} from './wake'
import {disciples} from './pilgrims'
import {breathe} from './life'
import {sanctuaries} from './shrines'
import {worldMap,sites} from './places'
import {inscription} from './ink'
import {cycle} from './dusk'
import {lens} from './film'
import {interfaceUI} from './ui'
import {soundStage} from './sound'
import {controls} from './input'
import {virtualReality} from './xr'
import {duration} from './tour'
const test=__DEBUG__&&location.search.includes('manual')
async function run(){
 const canvas=document.querySelector('#scene')
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:__DEBUG__})
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(61,innerWidth/innerHeight,.052,875)
 const compact=Math.min(innerWidth,innerHeight)<540||matchMedia('(pointer:coarse)').matches
 const time={value:0}
 let renderScale=1
 const ratio=()=>Math.min(devicePixelRatio,compact?1.41:1.42,Math.sqrt((compact?1680000:3760000)/(innerWidth*innerHeight)))*renderScale
 renderer.setPixelRatio(ratio())
 renderer.setSize(innerWidth,innerHeight)
 const maps=await loadMaps(renderer),pal=palette(maps,time)
 const w={dark:{value:0},maps,scene,eye,pal,renderer,compact,time,actors:[],waters:[],blocks:[],floors:[],gatePulse:0,paused:false}
 maps.lace=silkNoise()
 daylight(w);heaven(w);worldMap(w);sanctuaries(w);breathe(w);atmosphere(w)
 const blade=w.blade=heroBlade(w)
 const j=w.journey=new Journey(w)
 w.sky=cycle(w);wake(w);ascension(w);disciples(w)
 const sound=w.sound=soundStage(w)
 const ui=w.ui=interfaceUI(w)
 w.ink=inscription(w);w.controls=controls(w)
 const resize=()=>{
  if(j.vr)return
  renderer.setPixelRatio(ratio());renderer.setSize(innerWidth,innerHeight)
  eye.aspect=innerWidth/innerHeight
  eye.fov=eye.aspect<1?78:eye.aspect>2?63:61;eye.updateProjectionMatrix()
 }
 w.resize=resize;addEventListener('resize',resize);resize()
 w.vr=virtualReality(w)
 w.lens=lens(w)
 function draw(){
  const {yaw,pitch,t,flight,arm,vr,pos,speed}=j
  let h=0
  if(!vr){
   h=j.mode==='play'&&!j.fly?Math.sin(j.step)*.031*Math.min(j.speed/2.9,1):0
   eye.position.copy(pos);eye.position.y+=h
   let wide=eye.aspect<1?1-eye.aspect:0
   const aim=(j.mode==='title'?wide*.574:0)
   eye.rotation.set(pitch,-yaw-aim,0,'YXZ')
   eye.updateMatrixWorld()
  }
  time.value=t
  const displayedYaw=vr?yaw:-eye.rotation.y
  const state={t,flight,arm,yaw:displayedYaw,pitch,velocity:speed,turn:j.turn,pos,vr,eye}
  for(let f of w.actors)f(state)
  blade.sync(state)
  if(vr)w.vr.pose()
  ui.refresh();sound.tick()
  return w.lens.picture()
 }
 let last=0,elapsed=0,count=0,round=0
 function loop(ms,frame){
  const dt=last?clamp((ms-last)/1000,.0001,.0833):1/60;last=ms
  if(w.paused||document.hidden&&!j.vr)return
  if(!j.vr&&!test&&round<3&&j.t>1.73){
   elapsed+=dt;count++
   if(elapsed>2.33){
    let fps=count/elapsed;elapsed=count=0
    if(fps<31){
      // Keep the same lighting pass through an awakening. Reduce resolution
      // before considering the lighter pipeline, and only switch it on the title.
      if(round===2&&j.mode==='title'&&fps<22&&w.lens.enabled)w.lens.enabled=false
      else{renderScale=Math.max(.617,renderScale*(fps<22?.771:.849));resize()}
      round++
    }else if(fps>=42)round=3
   }
  }
  let input=j.vr?w.vr.collect(frame,dt):w.controls.sample()
  if(!input)return
  j.advance(dt,input)
  draw()
 }
 if(__DEBUG__){
  function pose(x,y,z,yaw,pitch,t=5,flight=w.flight??1,arm=w.arm??1){
   j.pos.set(x,y,z);j.yaw=j.goalYaw=yaw;j.pitch=j.goalPitch=pitch
   j.flight=flight;j.arm=arm;j.t=t
   return draw()
  }
  function look(x,y,z,a,b,c,t=5){return pose(x,y,z,Math.atan2(a-x,z-c),Math.atan2(b-y,Math.hypot(x-a,z-c)),t)}
  window.dev={w,j,T,draw,pose,look,blocked,platform,tour,advance:(dt,input={},fps=60)=>{
    let N=Math.max(1,Math.ceil(dt*fps))
    for(let i=0;i<N;i++)j.advance(dt/N,input)
    return draw()
   },go(t){
     if(t<j.pathTime||j.mode!=='tour'){j.t=0;j.start('watch')}
     while(j.t<t-.00001)j.advance(Math.min(1/60,t-j.t))
     return draw()
   }}
 }
 draw()
 if(!test)renderer.setAnimationLoop(loop)
 document.body.classList.add('ready')
}
run().catch(e=>{
 console.error(String(e),e.stack)
 document.querySelector('#load span').textContent='请使用支持 WebGL 2 的 Chrome 或 Edge，并开启硬件加速。 / A WebGL 2 browser with hardware acceleration is required.'
})

