import {vec,cos,sin,hypot,clamp,max,min,PI,smooth} from './base'
import {isPot} from './porcelain'
import {validTrail,fulfilled} from './trails'
import {validView} from './memory'
import {validMark} from './wish'
import {archiveCatch} from './bestiary'
import {validDye} from './papercarp'
import {restoreSteel,steelArchive} from './starforging'
import {inReach} from './interest'
import {onScrollTrail} from './guideway'
import {bentEye} from './bowview'

const vaultKey='cloudgate.v3.journal'
const spells={
 seam:['破岩取心','Cut a gem','对准矿心，一笔划出一道直线。','Face a gemstone and draw one straight slash.'],
 brand:['本命剑纹','Sword sigil','随心画一笔。它会刻进飞剑。','Draw any one-stroke sigil to inlay on the blade.'],
 mountains:['一纸江山','A world on silk','横向画出远山的起伏。','Draw a distant mountain range from side to side.'],
 coral:['一笔生珊瑚','Grow a coral','对准贝盏，画出一条你喜欢的线。','Draw a line in front of the shell bowl.'],
 shrink:['借形诀','Borrow a form','一笔两尖，画出一对猫耳','Draw two cat ears, like the letter M.'],
 call:['双燕归舟','Call your ship','落笔往下，画出双燕 W','Draw W in one stroke.'],
 weave:['织霞为帆','Weave the sky','用一笔画下帆印','Draw a sail emblem in one stroke.'],
 puppet:['牵线舞龙','Lead the dragon','面向绢幕，一笔画出龙要飞过的路线','Face the silk. Draw the dragon’s flight in one stroke.'],
 skylane:['落笔成路','Draw a sky path','面对云海画一条连贯的线','Draw one flowing line facing the clouds.'],
 constellation:['五曜阵','Five stars','对着供盘，一笔画出五角星','Face the dish and trace a five-point star.'],
 pound:['玉兔捣月','Pound the rice','面向石臼，向下划一杵','Draw down toward the mortar.'],
 clay:['山河瓶','Landscape vessel','从上到下画瓶身一侧的曲线','Trace one side of a vase from lip to foot.'],
 bottle:['纳山河','Keep a place','一笔先下后上，画出山谷 ∨','Draw a valley ∨ in one stroke.'],
 wish:['留一笔','Your mark','画下你喜欢的图案，松开让灯升空','Draw any shape in one stroke and release the lantern.'],
 cut:['一线破封','Sever','朝朱符划出一道直线','Draw a single straight slash across the seal.'],
 recall:['以星为信','A star in reply','画一笔五角星，让游衡认出你。也可以画圆。','Trace a five-point star or draw a circle.'],
 circle:['聚灵阵','Gather','一笔画圆，首尾相接','Draw a loop in one stroke.'],
 wind:['借风诀','Raise wind','一笔先上后下，画出山峰 ∧','Go up and down in one stroke to make ∧.']
}
export function adventures(w){
 const j=w.journey,marks=new Map()
 w.sightsByName=new Map((w.interests||[]).map(q=>[q.key,q]))
 const R={marks,revision:0,active:false,casting:null,draft:-100,settle:null,sleeping:false}
 let serial=0,last=-10,archive=null,seen='',lastFocus=-1,focus=null
 const has=key=>marks.has(key),elapsed=key=>has(key)?j.t-marks.get(key):1e6
 function message(zh,en,detail='',line='',duration=4.25,until=null,sealCue=false){
    const ui=w.ui
    if(!ui||j.mode!=='play')return
    const a=ui.txt(zh,en),b=ui.txt(detail,line)
    if(j.vr)w.vr?.label?.(a,b,duration,until)
    else ui.flash(a,b,duration,until,sealCue)
 }
 function save(){
   R.revision++
   if(!R.active||j.mode!=='play')return
   if(R.guide&&R.guide!=='free'&&fulfilled(w,R.guide))R.guide=''
   const state={v:3,steel:steelArchive(R),layout:R.layout,season:R.season||0,painting:R.painting,corals:R.corals,dimmed:!!R.dimmed,sprig:R.sprig,petal:R.petal,air:R.air,livery:R.livery,emblem:R.emblem,keeper:R.keeper,familiar:R.familiar,puppet:R.puppet||null,fiveMark:R.fiveMark,kunMark:R.kunMark,kunDye:R.kunDye,routeInk:R.routeInk,openSky:R.openSky,dye:R.dye,draftDye:R.draftDye,guide:R.guide,vessel:R.vessel||null,glaze:R.glaze||0,view:R.view||null,glyph:R.glyph||null,marks:[...marks.keys()],main:[...j.saved],sleeping:R.sleeping,foxRest:!!R.foxRest,pb:R.pb||0,temper:R.temper||0}
   archive=state
   try{localStorage.setItem(vaultKey,JSON.stringify(state))}catch(e){R.temporary=true}
 }
 function restore(){
   marks.clear()
   if(!archive)return
   for(let key of archive.marks)marks.set(key,-1e4)
   for(let id of archive.main){
      j.saved.add(id)
      if(w.nodes[id])w.nodes[id].active=true
   }
   restoreSteel(R,archive)
   archiveCatch(R,archive)
   R.painting=marks.has('silkwake')&&validMark(archive.painting)?archive.painting:null
   R.layout=R.painting&&Array.isArray(archive.layout)?archive.layout.slice(0,16):[]
   R.season=R.painting&&marks.has('climate')&&[1,2,3].includes(archive.season)?archive.season:0
   if(!R.painting){marks.delete('landscape');marks.delete('intopaper');marks.delete('climate')}
   R.corals=['coral-west','coral-east'].map((key,i)=>{
      if(marks.has('seed')&&validMark(archive.corals?.[i]))return archive.corals[i]
      marks.delete(key);return null
   })
   if(!R.corals.every(Boolean)){marks.delete('reef');marks.delete('lamplight')}
   R.dimmed=!!archive.dimmed
   R.emblem=validMark(archive.emblem)?archive.emblem:null
   if(!R.emblem)marks.delete('loom')
   R.sprig=[1,2].includes(archive.sprig)?archive.sprig:0
   R.petal=[1,2].includes(archive.petal)?archive.petal:0
   R.air=[1,2].includes(archive.air)?archive.air:0
   R.livery=[0,1,2,3].includes(archive.livery)?archive.livery:0
   R.puppet=validMark(archive.puppet)?archive.puppet:null
   if(!R.puppet)marks.delete('puppet')
   R.fiveMark=marks.has('five-blade')&&marks.has('awaken')&&validMark(archive.fiveMark)?archive.fiveMark:null
   if(!R.fiveMark)marks.delete('five-blade')
   R.kunMark=marks.has('starfriend')&&marks.has('inkroad')&&R.fiveMark&&validMark(archive.kunMark)?archive.kunMark:null
   R.kunDye=R.kunMark&&validDye(archive.kunDye)?archive.kunDye:-1
   if(!R.kunMark)marks.delete('starfriend')
   R.routeInk=validMark(archive.routeInk)&&marks.has('awaken')?archive.routeInk:null
   R.openSky=R.routeInk&&Number.isInteger(archive.openSky)?clamp(archive.openSky,0,7):0
   R.dye=validDye(archive.dye)?archive.dye:-1
   R.draftDye=validDye(archive.draftDye)?archive.draftDye:-1
   if(R.dye<0)marks.delete('fishlamp')
   R.vessel=isPot(archive.vessel)?archive.vessel:null
   R.glaze=[0,1,2,3].includes(archive.glaze)?archive.glaze:0
   R.view=R.vessel&&validView(archive.view)?archive.view:null
   if(!R.vessel)marks.delete('pottery')
   R.guide=validTrail(archive.guide);if(R.guide&&fulfilled(w,R.guide))R.guide=''
   R.glyph=archive.glyph;R.sleeping=!!archive.sleeping;R.foxRest=!!archive.foxRest;R.pb=Number.isFinite(archive.pb)&&archive.pb>0?archive.pb:0;R.temper=[0,1,2].includes(archive.temper)?archive.temper:0
   R.revision++
 }
 function recover(){
   try{
     let state=JSON.parse(localStorage.getItem(vaultKey)||'null')
     if(state?.v===3&&Array.isArray(state.main)&&Array.isArray(state.marks)){
        state.marks=state.marks.filter(k=>typeof k==='string'&&k.length<64).slice(0,191)
        state.main=state.main.filter(i=>Number.isInteger(i)&&i>=0&&i<=4)
        if(!validMark(state.glyph)){state.glyph=null;state.marks=state.marks.filter(k=>k!=='wish')}
        archive=state
     }
   }catch(e){R.temporary=true}
 }
 recover()
 function start(kind){
   R.active=kind!=='watch'
   R.draft=-100;R.settle=null;R.casting=null;focus=null;R.pb=0;R.sleeping=false;R.foxRest=false;R.temper=0
   marks.clear();R.puppet=null;R.fiveMark=R.kunMark=null;R.kunDye=-1;R.openSky=0;R.routeInk=null;R.dye=R.draftDye=-1;R.guide='';R.view=R.vessel=null;R.glaze=0;R.glyph=null;j.resetEvents()
   archiveCatch(R);R.season=0;R.layout=[];R.painting=null;R.corals=[null,null];R.dimmed=false;R.emblem=null;R.livery=0;R.air=0;R.petal=0;R.sprig=0
   restoreSteel(R,null);w.smithy.clear()
   if(R.active)restore()
   w.keeper.reset(R)
   w.dream?.stop();w.dream?.reset(R)
   w.angling?.reset()
   w.cat?.reset();w.kite?.reset();w.ship?.reset?.();w.ship?.map?.reset()
   R.revision++
 }
 function obtain(key){
   const first=!has(key)
   marks.set(key,j.t)
   save()
   return first
 }
 function restart(){
    archive=null
    try{localStorage.removeItem(vaultKey)}catch{}
    w.controls?.clear()
    j.start('explore')
    save()
 }
 function entered(){
   if(j.mode!=='play')return
   if(j.lastSite===2&&!j.saved.has(2)&&has('shoal'))message('沿灯笼下水','Below the garland','绕到莲台背面，下石阶，找金鲤守着的珍珠。','Walk behind the lotus and descend the steps beside the koi.')
 }
 function near(id,dist=13.41){
   const p=w.nodes[id]?.pos
   return !!p&&j.pos.distanceToSquared(p)<=dist*dist
 }
 const task=(key,zh,en,use)=>({key,zh,en,use})
 // The bell is tall enough to be seen above the low lecterns. Allow
 // a clear view of its waist, casting or rim. Distance alone used to
 // ring it through both the tiled hip and the floor of the reading room.
 const bellAim=vec(),bellRay=vec(),bellRows=[0,-.89,.672]
 function seeBell(node){
   const vr=j.vr&&w.vr?.active
   const eye=vr?w.vr.viewpoint:bentEye(j)
   if(vr)bellAim.copy(w.vr.heading)
   else bellAim.set(sin(j.yaw)*cos(j.pitch),sin(j.pitch),-cos(j.yaw)*cos(j.pitch))
   // Stand in the lift aisle and turn to face the bell to strike it.
   const x=w.studyFloor?.p.worldToLocal(bellRay.copy(eye)).x||0
   const side=Math.abs(x)>4.86&&eye.y>33.62&&eye.y<39.01
   for(const y of bellRows){
      bellRay.subVectors(node.pos,eye);bellRay.y+=y
      const d=bellRay.length()
      if(bellRay.dot(bellAim)<(side?.667:.155)*d)continue
      if(w.sight(eye.x,eye.y,eye.z,bellRay,1,0)*d>d-.22)return true
   }
   return false
 }
 // Reading the atlas sets a local intention, not an exclusive quest.
 // F across the causeways follows the four lamps. Look up at the sun to
 // borrow wind anyway. Q and the journal routes are still independent.
 const solarRay=vec(),solarLook=vec()
 function lookingUp(){
    if(!onScrollTrail(w)||j.fly||j.dive?.on)return true
    const vr=j.vr&&w.vr?.active
    solarRay.subVectors(w.nodes[3].pos,vr?w.vr.viewpoint:bentEye(j)).normalize()
    if(vr)solarLook.copy(w.vr.heading)
    else solarLook.set(sin(j.yaw)*cos(j.pitch),sin(j.pitch),-cos(j.yaw)*cos(j.pitch))
    return solarLook.y>.166&&solarLook.dot(solarRay)>.961
 }
 function findFocus(){
   if(w.dream?.travelling)return null
   if(j.mode!=='play'||j.riding)return null
   if(w.leap?.active)return w.leap.aiming?w.leap.task:null
   if(w.edition?.active)return w.edition.focus()
   const vessel=w.angling?.focus()||w.ship?.focus?.()
   if(vessel)return vessel
   if(w.borrow?.on||w.borrow?.atBell())return w.borrow.focus()
   const route=w.inkroad?.focus()
   if(route)return route
   const candidate=inReach(w)
   if(candidate)return candidate
   if(w.reef?.gateway()||j.bathing?.id===3&&j.depth>1.65)return null
   if(w.bridgeEnd&&j.pos.distanceToSquared(w.bridgeEnd)<6.97){
     if(!j.saved.has(3))return task('star-end','摘取星火','Catch the star',r=>{
       if(!r.has('steps'))return r.trace('wind')
       r.obtain('star');j.wake(3);w.verse?.begin('pole')
     })
   }
   if(near(4,12.31)&&!j.saved.has(4))return task('ward','划剑破封','Sever the seal',r=>r.trace('cut'))
   if(near(2,13.102)&&!j.saved.has(2)){
     if(has('shoal'))return task('pearl-guide','寻鲛珠','Find the pearl',entered)
     return task('fish','画阵引鲤','Summon carp',r=>r.trace('circle'))
   }
   if(near(3,13.572)&&!lookingUp())return null
   if(near(3,13.572)&&!j.saved.has(3)){
     if(has('steps'))return task('cloud-guide','寻找云阶','Find the bridge',r=>r.skyHint())
     return task('cloud-stair','借风架桥','Raise a bridge',r=>r.trace('wind'))
   }
   const old=j.nearest()
   if(old){
      if(old.id===1&&seeBell(old))return task('bell','叩响天钟','Ring the bell',()=>j.wake(1))
      if(old.id===3)return task('sky','转动星轨','Turn the stars',()=>j.wake(3))
      if(old.id===2)return task('spring','唤花雨','Shower of petals',()=>j.wake(2))
      if(old.id===4)return task('blade','古剑共鸣','Resonate',()=>j.wake(4))
   }
   return null
 }
 function touch(){
   if(j.mode==='tour')j.takeOver()
   const q=findFocus()
   if(!q){if(w.marketRite?.request())return true;j.notify('far');return false}
   if(j.t-last<.157)return false
   last=j.t
   q.use(R,j,q)
   R.revision++
   return true
 }
 function suggest(){
   if(w.borrow?.on)return w.borrow.houseStage()?'puppet':'shrink'
   if(w.borrow?.atBell())return 'shrink'
   if(w.inkroad?.canDraw())return 'skylane'
   if(w.dream?.canPaint())return 'mountains'
   const forge=w.smithy.suggest()
   if(forge)return forge
   if(w.reef?.selected()>=0)return 'coral'
   if(w.reef?.gateway())return null
   if(j.floor?.site===1&&!j.fly){
      const key=findFocus()?.key
      if(key==='loom')return 'weave'
      if(key==='talisman')return 'call'
   }
   if(w.wish?.accepting())return 'wish'
   if(w.kiln?.wants())return 'clay'
   if(j.floor?.site===-4&&w.marketRite?.eligible())return 'constellation'
   if(j.floor?.site===-4&&w.kitchen?.count(R)<3&&['hare','mortar'].includes(findFocus()?.key))return 'pound'
   if(j.bathing?.id===3&&j.depth>1.65)return null
   if(has('year')&&w.ferry?.atPier()>=0)return w.ferry.remembers()?'recall':'circle'
   if(w.sprigs?.some(q=>j.pos.distanceToSquared(q.pos)<3.1**2)&&findFocus()?.key?.startsWith('flower-'))return 'circle'
   if(near(4,14)&&!j.saved.has(4))return 'cut'
   if(near(2,14)&&!j.saved.has(2))return 'circle'
   if(near(3,14)&&!j.saved.has(3))return 'wind'
   return null
 }
 function trace(type=suggest()){
   if(j.vr){
     const v=spells[type]||spells.cut
     message(v[0],v[1],'握住右手侧键或双手捏合。'+v[2],'Grip or pinch both hands. '+v[3],5)
   }else{
     if(document.pointerLockElement)document.exitPointerLock()
     w.ink.prime(type)
   }
 }
 function arcPoint(){
   const dir=vec(sin(j.yaw)*cos(j.pitch),sin(j.pitch),-cos(j.yaw)*cos(j.pitch))
   const at=j.pos.clone().addScaledVector(dir,.861)
   at.y=j.bathing?.y??(j.floor&&j.pos.y-j.floor.y<2.269?j.floor.y:j.pos.y-1.427)
   at.y+=.078
   return at
 }
 function cast(type,normal,targetHint=null){
   if(type==='bottle')return w.memory.cast()
   const id=++serial
   const start=j.pos.clone(),origin=arcPoint(),direction=normal.clone().normalize()
   let garden=false,object=null,target=start.clone().addScaledVector(direction,13.5)
   const current=suggest()
   if(type==='cut'){
     // A valid slash may only cut a visible ward in front of the player.
     let aim=0
     for(let item of w.wards||[]){
       if(item.closed&&!item.closed(R,j))continue
       const delta=item.pos.clone().sub(start),distance=delta.length()
       if(distance<.23||distance>item.range)continue
       const q=direction.dot(delta)/distance
       if(q<.687||q<aim)continue
       if(w.sight(start.x,start.y,start.z,delta,1,0,item.wall)*distance<distance-item.tolerance)continue
       object=item;aim=q
       target.copy(item.pos)
     }
     if(!object){
       const line=target.clone().sub(start)
       target.lerpVectors(start,target,w.sight(start.x,start.y,start.z,line,1,.089))
       if(near(4,14)&&!j.saved.has(4))message('剑气未中','Out of reach','正对古剑前的朱符，再划一道直线。','Face the paper seals on the sword and slash again.')
       else if(current)miss(current)
       else message('剑气出鞘','A single cut','对准朱符或竹靶划出一剑。','Aim at a paper seal or bamboo target.',2.16)
     }
   }else if(type==='circle'){
     if(w.ferry?.summon()){
       origin.copy(j.pos);origin.y-=1.523
     }else if(near(2,14.42)){
       if(j.depth>.33)origin.set(j.pos.x,j.pos.y-.832,j.pos.z)
       else if(j.pos.z>-54)origin.set(-82.222,6.178,-50.99)
       else origin.set(-86,6.178,-60.17)
       if(obtain('shoal')&&!j.saved.has(2))message('金鲤引路','Follow the golden carp','从莲台两侧绕到灯笼下，沿石阶入水寻珠。','Go around the lotus. Follow the stairs under the lanterns.',6.3)
       else if(!j.saved.has(2))entered()
       else j.wake(2)
     }else{
       obtain('gather')
       if(current&&current!=='circle')miss(current)
       else if((garden=w.harvest?.(origin)))message('月见凝露','Moonwort dew','灵露已收。到浮生阁里，用一盏春茶同炼轻身散。','Brew the dew with spring tea in the furnace at Spring Court.',4.48)
       else message('聚灵阵','Spirit circle','画圆可采集灵草，在照花汀还能引出金鲤。','Cast by moonwort to harvest it or summon the carp at Peach Spring.',3.8)
     }
   }else if(type==='wind'){
     if(near(3,15.681)||w.bridgeEnd&&j.pos.distanceToSquared(w.bridgeEnd)<90){
        if(!has('steps'))obtain('steps')
        R.skyHint()
     }else if(current)miss(current)
     else{
       const ray=vec(0,5.416,0),gap=w.sight(start.x,start.y,start.z,ray,1,.16)
       if(gap>.721){
          if(!j.fly)j.takeoff()
          R.draft=j.t+(j.motion==='draw'?1.72:.15)
          message('借风扶摇','Wind under the blade','风会托你升空，转向后可继续御剑。','Ride the updraft. Turn to steer.',2.72)
       }else{
          R.incense()
       }
     }
   }
   R.casting={id,type,t:j.t,origin,object,target,start,trail:j.startTrail,garden}
   w.sound.event(type==='cut'?'summon':'arrive')
   return R.casting
 }
 function miss(symbol){
   const q=spells[symbol]
   message('再试一次 · '+q[0],'Try '+q[1],q[2],q[3],3.35)
 }
 function tick(dt){
   if(j.mode!=='play')return
   w.smithy.tick(dt)
   w.keeper.tick(dt)
   w.cat?.tick(dt)
   w.kite?.tick(dt)
   if(w.borrow?.on)return
   const c=R.casting
   if(c?.object&&j.t-c.t>.514&&!c.hit){
      c.hit=true
      if(c.trail===j.startTrail&&j.pos.distanceTo(c.start)<4.6)c.object.strike(R,j)
   }
   if(R.settle&&j.t>=R.settle.at){let a=R.settle;R.settle=null;a.fn()}
   if(!has('landfall')&&j.floor?.site===-3&&!j.fly&&!j.riding&&j.pos.y-j.floor.y<2.1)obtain('landfall')
   const spot=j.bathing
   if(spot?.id===3&&j.depth>1.716&&!has('well')){
      obtain('well')
      message('蜃汐海','Mirage Reef',j.vr?'捏住右手即可潜游，松手悬浮。':w.ui?.mobile?'点「潜游」可离开石阶，上下浮潜。':'按 E 潜游，空格上浮，C 下潜。沿石阶也能步行到底。',j.vr?'Pinch right to swim. Release to hover.':w.ui?.mobile?'Tap Swim to leave the steps and dive freely.':'E to swim, Space to rise, C to dive. Or walk down the stairs.',4.61)
   }
   if(spot?.id===2&&j.depth>1.61&&!has('dived')){
      obtain('dived')
      message('避水诀','Water breathing','水下可自由行走。靠近贝壳，面向鲛珠。','Breathe freely. Approach the clam and face its pearl.',4.62)
   }
 }
 function tea(key){
   if(elapsed(key)<3.862)return
   const fresh=!has('tea')
   obtain(key);obtain('tea');w.sound.event('arrive')
   const gather=has('herb')
   message('盏中山河','A mountain in a cup',
     fresh?(gather?'茶作引，月见入炉。且看杯中云起。':'细看杯中云起。取一味月见草，可与春茶同炼。'):'壶里日月长，且等白鹤归来。',
     fresh?(gather?'Watch the mist rise. Take tea and moonwort to the furnace.':'Watch the cup. Then find moonwort for the furnace.'):'Wait for the cranes to return.',3.41)
 }
 function brew(key){
   if(!has('tea')||!has('herb')){
     const needTea=!has('tea')
     message('丹方 · 轻身散','Recipe · Featherstep',needTea?'先在茶案煮一壶春茶。':'在前庭月见草旁画圆取露，或拉开药屉。',needTea?'Pour some spring tea at the tea table.':'Circle the flowers by the bridge or open the medicine drawer.')
     return
   }
   if(elapsed(key)<2.68)return
   obtain(key);obtain('elixir');w.sound.event('summon')
   const follow=w.cat?.state.active&&!has('puppet')
    message('轻身散已成','Featherstep',follow?'加速时快两成。跟上半夏，去楼梯下试着画一对猫耳。':'疾跑和加速御剑时，速度提升两成。',follow?'Boost is 20% faster. Follow Banxia and trace the ears under the stairs.':'Run or boost in flight to move 20% faster.',4.82)
 }
 function read(key,sign=false){
   if(sign){
     if(elapsed('signed-letter')<2.88)return
     R.sealedBefore=has('signed-letter')
     obtain('signed-letter')
   }
   obtain(key);w.sound.event('arrive')
   const pages={
    archive:['鹤谱 · 残页','The crane folio','「一卷朱砂藏白鹤。」找隔墙书架上带红穗的卷册。','The bookmark is red. Pull the bound volume behind you.'],
    letters:['给小徒的信','From your teacher','二楼书架藏有旧友。牵动朱卷，它会陪你越过群峰。','Pull the red book upstairs. An old friend will fly beside you.'],
    spring:['照花手记','On carp','「影圆则鲤现。」画圆布阵，沿莲台背面的石阶下水。','Draw a loop and descend the rear steps of the lotus.'],
    steel:['剑谱 · 无锋','The blade manual','面对藏剑峰古剑上的封条，挥出笔直的一剑。','Look at the ward on Sword Peak. Draw one straight slash.'],
    star:['风经','Raising wind','画一座山，风会替你把断桥接起来。','Draw ∧ to weave stepping stones out of wind.']
   }
   message(...(pages[key]||pages.letters),5.73)
 }
 function companion(){
    if(!has('crane'))obtain('crane')
    R.sleeping=false;save()
    message('纸鹤认主','Folded from memory','它会飞出木匣，跟你走，也陪你御剑。','The paper crane will follow you on foot and in flight.')
    w.sound.event('arrive')
 }
 function search(){
    if(elapsed('drawer')<3.079)return
    obtain('drawer');obtain('herb');w.sound.event('arrive')
    message('药柜 · 月见草','Moonwort','与春茶合炼，可得一炉轻身散。','Brew with spring tea to make Featherstep.')
 }
 function incense(){
   obtain('incense');w.sky.toggle();w.sound.event('arrive')
   message('一炷香，一昼夜','A day in incense','再焚一炷，可以换回原来的天色。','Burn incense again to turn the sky back.')
 }
 function meditate(){
   obtain('quiet');w.sound.event('arrive')
   message('静坐听风','Listen to the breeze','听风台北望天门，南过廊桥便是家。','The Cloud Gate lies north. The bridge south leads home.')
 }
 return Object.assign(R,{has,elapsed,obtain,save,restore,start,restart,entered,message,cast,tick,trace,suggest,touch,focus:findFocus,tea,brew,read,companion,search,incense,meditate,spells,
   skyHint:()=>message('风起云阶','Stairs of wind','从摘星楼东亭出去，沿浮石前往星火台。','Exit through the east pavilion. Follow the floating stones.',5.36)})
}
