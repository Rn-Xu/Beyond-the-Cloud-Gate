import {suspendChimes} from './chimecord'
import {bentEye,sightAngle} from './bowview'
import {swordstep} from './swordstep'
import {swordworks} from './starforging'
import {inkLandscape} from './dreamland'
import {inkSpace} from './inkspace'
import {cloudWalk} from './flowerpath'
import {fitStudios} from './workrooms'
import {shipMap} from './shipmap'
import {waterMirror} from './riverglass'
import {cloudFishing} from './angler'
import {species,shoalMate} from './bestiary'
import {captains} from './pilot'
import {airChart} from './airchart'
import {shipSpace} from './boatspace'
import {shipwright} from './windship'
import {borrowShape} from './borrow'
import {mountainPass} from './threshold'
import {T,vec,group,PI,clamp,rad} from './base'
import {loadMaps,palette,daylight} from './palette'
import {heroBlade} from './blade'
import {returnedStar} from './returnstar'
import {starVisit} from './starvisit'
import {silkNoise,atmosphere} from './atmosphere'
import {heaven} from './sky'
import {Journey,blocked,platform} from './flight'
import {tour} from './tour'
import {installCrowns} from './ridgecrown'
import {buildClearance} from './clearspace'
import {ascension} from './dragon'
import {wake} from './wake'
import {disciples} from './pilgrims'
import {breathe} from './life'
import {cranes} from './flock'
import {sanctuaries} from './shrines'
import {worldMap,sites} from './places'
import {pathMemory,marketArrival} from './memory'
import {manor} from './manor'
import {inscription} from './ink'
import {adventures} from './realm'
import {magic} from './magic'
import {companion} from './origami'
import {illuminate} from './offerings'
import {cycle} from './dusk'
import {packProps} from './geopack'
import {rangeProps} from './rangeprops'
import {modelDetail} from './outlines'
import {distantDetail} from './distance'
import {lens} from './film'
import {interfaceUI} from './ui'
import {soundStage} from './sound'
import {controls} from './input'
import {crescent} from './moongate'
import {ferry} from './ferry'
import {keeper} from './keeper'
import {stagwood} from './stagwood'
import {farshore} from './farshore'
import {brushRoute} from './inkroad'
import {market} from './market'
import {moonrun} from './moonrun'
import {virtualReality} from './xr'
import {lineOfSight} from './clearance'
import {duration} from './tour'
const test=__DEBUG__&&location.search.includes('manual')
async function run(){
 const stage=mountainPass(test)
 await stage(0)
 const canvas=document.querySelector('#scene')
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:__DEBUG__})
 // Bin the nearest opaque draws ahead of distant ones. Explicit ordering
 // (water, air and magic) and transparent sorting remain unchanged.
 renderer.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||
    Math.floor(a.z*3000)-Math.floor(b.z*3000)||a.material.id-b.material.id||a.z-b.z||a.id-b.id)
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(61,innerWidth/innerHeight,.052,875)
 const compact=Math.min(innerWidth,innerHeight)<540||matchMedia('(pointer:coarse)').matches
 const time={value:0}
 let renderScale=1
 const ratio=()=>Math.min(devicePixelRatio,compact?1.41:1.42,Math.sqrt((compact?1680000:3760000)/(innerWidth*innerHeight)))*renderScale
 renderer.setPixelRatio(ratio())
 renderer.setSize(innerWidth,innerHeight)
 const display={immersive:false,market:marketArrival}
 display.check=Promise.resolve().then(()=>navigator.xr?.isSessionSupported?.('immersive-vr'))
    .then(ok=>display.immersive=!!ok,()=>false)
 const maps=await loadMaps(renderer),pal=palette(maps,time)
 const w={display,dark:{value:0},maps,scene,eye,pal,renderer,compact,time,actors:[],waters:[],blocks:[],floors:[],gatePulse:0,paused:false}
 maps.lace=silkNoise()
 await stage(1)
 daylight(w)
 const optical=lens(w)
 optical.prepare(true)
 heaven(w);worldMap(w)
 species(w,0)
 optical.prepare()
 await stage(2)
 sanctuaries(w)
 optical.prepare(false)
 species(w,1)
 await stage(3)
 manor(w);breathe(w);atmosphere(w);farshore(w)
 species(w,2)
 optical.prepare()
 await stage(4)
 market(w);shipwright(w)
 species(w,3)
 optical.prepare()
 await stage(5)
 w.lunarAltar=crescent(w)
 inkLandscape(w)
 stagwood(w)
 installCrowns(w)
 optical.prepare()
 w.ship.space=shipSpace(w.ship,inkSpace(w.dream,buildClearance(w)))
 w.collision=w.ship.space.collider
 suspendChimes(w)
 w.sight=lineOfSight(w)
 if(!__DEBUG__)w.masonry.length=0
 w.tintBlade=illuminate
 const blade=w.blade=heroBlade(w)
 await stage(6)
 const j=w.journey=new Journey(w)
 w.sky=cycle(w);wake(w);ascension(w);cranes(w);disciples(w)
 const sound=w.sound=soundStage(w)
 w.smithy=swordworks(w)
 w.keeper=keeper(w)
 w.realm=adventures(w);brushRoute(w);w.memory=pathMemory(w);magic(w);companion(w);moonrun(w);w.ferry=ferry(w)
 w.verse=returnedStar(w);w.festival=starVisit(w)
 w.ship.chart=airChart(w)
 w.borrow=borrowShape(w);captains(w)
 w.angling=cloudFishing(w)
 w.ship.mirror=waterMirror(w)
 w.ship.map=shipMap(w)
 w.mate=shoalMate(w)
 fitStudios(w)
 w.petalWay=cloudWalk(w)
 const ui=w.ui=interfaceUI(w)
 w.ink=inscription(w);w.leap=swordstep(w);w.controls=controls(w)
 const resize=()=>{
  if(j.vr)return
  renderer.setPixelRatio(ratio());renderer.setSize(innerWidth,innerHeight)
  eye.aspect=innerWidth/innerHeight
  eye.fov=sightAngle(eye.aspect,j.zoom);eye.updateProjectionMatrix()
 }
 w.resize=resize;addEventListener('resize',resize);resize()
 w.vr=virtualReality(w)
 rangeProps(w)
 modelDetail(w)
 packProps(w)
 w.lens=distantDetail(w,optical)
 optical.prepare()
 function draw(){
  const {yaw,pitch,t,flight,arm,vr,pos,speed}=j
  let h=0
  if(!vr){
   h=j.mode==='play'&&!j.fly&&!j.dive.on?Math.sin(j.step)*.031*w.borrow.scale*Math.min(j.speed/(2.9*w.borrow.scale),1):0
   eye.position.copy(bentEye(j));eye.position.y+=h*(1.-.664*j.zoom)
   const fov=sightAngle(eye.aspect,j.zoom)
   if(fov!==eye.fov){eye.fov=fov;eye.updateProjectionMatrix()}
   let wide=eye.aspect<1?1-eye.aspect:0
   const aim=(j.mode==='title'?Math.min(.329,wide*.782):0)
   eye.rotation.set(pitch,-yaw-aim,0,'YXZ')
   eye.updateMatrixWorld()
  }
  time.value=t
  const displayedYaw=vr?yaw:-eye.rotation.y
  const state={t,flight,arm,yaw:displayedYaw,pitch,velocity:speed,turn:j.turn,pos,vr,eye}
  for(let f of w.actors)f(state)
  blade.sync(state)
  w.verse.adorn(state,blade.offering)
  if(w.smithy.gift)w.smithy.receive(state)
  w.dream.camera()
  if(vr)w.vr.pose()
  w.keeper.hand.draw(state)
  w.marketRite.carry.draw(state)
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
 await stage(7)
 j.titlePose()
 draw()
 optical.prime()
 await stage(8)
 if(!test)renderer.setAnimationLoop(loop)
 document.body.classList.add('ready')
}
run().catch(e=>{
 console.error(String(e),e.stack)
 document.querySelector('#load span').textContent='请使用支持 WebGL 2 的 Chrome 或 Edge，并开启硬件加速。 / A WebGL 2 browser with hardware acceleration is required.'
})

