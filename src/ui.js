import {T,vec,clamp,smooth,PI,cos,sin,abs,hypot,atan2,min,max,wrap,mod} from './base'
import {canBend,pondLean} from './bowview'
import {compassFrame} from './compass'
import {sites} from './locations'
import {atlas,fitAtlas} from './atlas'
import {journal,goalFor} from './journal'
import {duration,lessonTime} from './tour'
const $=s=>document.getElementById(s)
const cn=['听风台','天阙宫','照花汀','摘星楼','藏剑峰']
const names=[['听风台','Wind Terrace'],['天阙宫','Cloud Palace'],['照花汀','Peach Spring'],['摘星楼','Star Pavilion'],['藏剑峰','Sword Sanctuary']]
const art=[['穿越天门','Cross the gate'],['叩响天钟','Ring the bell'],['聚灵寻珠','Gather the pearl'],['借风架桥','Raise a bridge'],['御剑破封','Cut the seal']]
const seals=[['天门已开','The gate opens'],['青龙应钟','The dragon rises'],['鲛珠归莲','Pearl returned'],['星火入剑','Starlight gathered'],['古剑破封','The seal breaks']]
const note=[['十二飞剑列阵，随你穿云','Twelve blades take wing at your side'],['转身，青龙正从殿外的云海升起','Turn around. A jade dragon rises beyond the hall.'],['花瓣会随你的剑风飞起','Petals now turn in your wake'],['星轨在掌心转动','The heavens turn in your palm'],['古剑听到了你的召唤','The ancient sword answers your call']]
const set=(el,v)=>{if(el.textContent!==v)el.textContent=v}
export function interfaceUI(w){
 let {journey:j,eye,sound}=w
 let en=navigator.language?.startsWith('en')||false
 const txt=(zh,eng)=>en?eng:zh,choose=pair=>pair[en?1:0]
 const body=document.body,mobile=matchMedia('(pointer:coarse)').matches
 const overlay=$('overlay'),content=$('content')
 const marker=$('sign'),keys=$('keys')
 const compass=compassFrame()
 let sealStart=null,panel='',noticeEnd=-1,noticeId=null,updated='',lastFocus=null,resumeFocus=null
 const action=$('act'),ride=$('ride'),tether=$('tether')
 body.classList.toggle('touch',mobile)
 window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!mobile){body.classList.add('touch')}},{passive:true})
 function translate(){
  document.documentElement.lang=en?'en':'zh-CN';body.lang=en?'en':'zh'
  for(let e of document.querySelectorAll('[data-en]')){
   e.dataset.zh??=e.textContent;e.textContent=en?e.dataset.en:e.dataset.zh
  }
  for(let el of document.querySelectorAll('[data-tip]')){
    el.dataset.zhTip??=el.title;el.setAttribute('aria-label',el.title=en?el.dataset.tip:el.dataset.zhTip)
  }
  $('lang').textContent=en?'中':'EN'
  $('hint').classList.remove('show');updated=''
 }
 function flash(a,b='',seconds=3.15,until=null,sealCue=false){
  if(j.mode!=='play'||j.vr)return
  set($('hint').querySelector('strong'),a)
  set($('hint').querySelector('span'),b)
  // The return of the five lights and the rising jade use game time.
  // Keep this single line on the same clock even during a catch-up frame.
  const label=$('hint')
  label.classList.toggle('sealCue',sealCue)
  sealStart=sealCue?j.t:null
  if(sealCue)label.style.setProperty('--cue','0')
  label.classList.add('show');noticeEnd=j.t+seconds+(sealCue?.175:0);noticeId=until
 }
 function mode(){
  body.dataset.mode=j.mode
  $('hint').classList.remove('show');updated=''
  if(j.mode==='title')toggleClean(false)
 }
 const fitChart=new ResizeObserver(()=>fitAtlas($('diagram')))
 function restore(){
  fitChart.disconnect()
  overlay.hidden=true;panel='';w.paused=false
  w.controls?.clear()
  if(lastFocus?.isConnected&&lastFocus.offsetWidth)lastFocus.focus({preventScroll:true})
  else $('scene').focus({preventScroll:true})
  lastFocus=null;resumeFocus=null
 }
 function modal(kind){
  w.leap?.cancel()
  if(w.dream?.travelling)return
  if(panel===kind){restore();return}
  if(w.vr?.active)return
  if(!panel)lastFocus=document.activeElement
  fitChart.disconnect();panel=kind;overlay.dataset.panel=kind;w.paused=true;overlay.hidden=false
  document.exitPointerLock?.()
  w.controls?.clear()
  const t=$('panelTitle')
  if(kind==='journal'){
    t.textContent=txt('山行录','Travel journal')
    content.innerHTML=journal(w,txt)+buttons()
    content.querySelector('[data-atlas]').onclick=()=>modal('map')
    for(const b of content.querySelectorAll('[data-seal]'))b.onclick=()=>{restore();w.edition.pick(+b.dataset.seal)}
    content.querySelector('[data-festival]').onclick=()=>{restore();w.festival.visit()}
    content.querySelector('[data-stagwood]').onclick=()=>{restore();w.keeper.visit()}
    for(const b of content.querySelectorAll('[data-ironhall],[data-forge]'))b.onclick=()=>{restore();w.smithy.visit()}
    for(const b of content.querySelectorAll('[data-sword]'))b.onclick=()=>{restore();w.smithy.equip(+b.dataset.sword)}
    const sample=content.querySelector('[data-sample]'),lastPrint=content.querySelector('[data-last-print]')
    const homing=content.querySelector('[data-homing]')
    if(homing)homing.onclick=()=>{restore();w.cot.home()}
    if(sample)sample.onclick=()=>{restore();w.edition.sample()}
    if(lastPrint)lastPrint.onclick=()=>{restore();w.edition.recall(w.edition.plan.length-1)}
    for(const b of content.querySelectorAll('[data-chapter]'))b.onclick=()=>{
        const chapter=b.dataset.chapter
        for(const tab of content.querySelectorAll('[data-chapter]'))tab.setAttribute('aria-pressed',String(tab===b))
        for(const row of content.querySelectorAll('[data-section]'))row.hidden=row.dataset.section!==chapter
    }
    for(const b of content.querySelectorAll('[data-trail]'))b.onclick=()=>{
        const key=b.dataset.trail,r=w.realm
        const name=b.closest('li')?.querySelector('b')?.textContent
        w.festival?.stop()
        r.guide=key===r.guide?'':key
        r.save()
        restore()
        if(r.guide==='free')flash(txt('自由探索','Free roaming'),txt('已收起路标。打开山行录可恢复指引。','Open the journal to restore wayfinding.'))
        else if(!r.guide)flash(txt('随地引路','Local hints'),txt('路标会随所在地点变化。','The marker follows nearby discoveries.'))
        else flash(txt('循迹 · ','Tracking · ')+name,txt('跟着金色路标走。山图可以直接换峰。','Follow the gold marker. Travel between peaks with the atlas.'),3.418)
    }
    content.querySelector('[data-race]').onclick=()=>{restore();if(w.moon.race)w.moon.cancel();else w.moon.visit()}
    const fox=content.querySelector('[data-fox]')
    if(fox)fox.onclick=()=>{w.realm.foxRest=!w.realm.foxRest;w.realm.save();restore()}
    const friend=content.querySelector('[data-friend]')
    const call=content.querySelector('[data-call]')
    if(call)call.onclick=()=>{restore();w.callCrane();flash(txt('纸鹤引路','Your crane leads'),txt('跟随纸鹤的朝向，留意金色方位标。','Follow its beak and the gold marker.'),3.536)}
    if(friend)friend.onclick=()=>{
       w.realm.sleeping=!w.realm.sleeping;w.realm.save();restore()
    }
    for(const el of content.querySelectorAll('[data-studio]'))el.onclick=()=>{restore();w.memory.studio(el.dataset.studio)}
    content.querySelector('[data-dream]').onclick=()=>{restore();w.dream.visit()}
    content.querySelector('[data-reef]').onclick=()=>{restore();w.reef.visit()}
    const light=content.querySelector('[data-nightlight]')
    if(light)light.onclick=()=>{restore();w.reef.toggle()}
    content.querySelector('[data-pier]').onclick=()=>{restore();w.memory.pier()}
    const spirit=content.querySelector('[data-familiar]')
    if(spirit)spirit.onclick=()=>{restore();w.ship.mirror.toggle()}
    content.querySelector('[data-workshop]').onclick=()=>{restore();w.memory.visit()}
    const jump=content.querySelector('[data-return-view]'),clear=content.querySelector('[data-clear-view]')
    if(jump)jump.onclick=()=>{restore();w.memory.recall()}
    if(clear)clear.onclick=()=>{restore();w.memory.clear()}
    const reset=content.querySelector('[data-restart]')
    reset.onclick=()=>{
       if(reset.dataset.confirm){restore();w.realm.restart();return}
       reset.dataset.confirm='yes'
       reset.textContent=txt('再次点击清空本机游历进度','Press again to erase saved progress')
    }
  }else if(kind==='help'){
    t.textContent=txt('游历须知','Exploring the realm')
    const instructions=[
      ['拖动视野 · 按住右键向前飞','Drag to look. Hold the right mouse button to move.'],
      ['行走或御剑 · 抬头上飞，低头下潜','Move. Look up to climb and down to dive.'],
      ['拔剑起飞 · 平台上空按 E 降落并归鞘','Draw and fly. Press E over a terrace to land and sheathe.'],
      ['升降 · 按 C 落地后可再次起飞，迈步自动归鞘','Climb or descend. Land with C, then lift off with Space or walk to sheathe.'],
      ['靠近物件互动，或描画附近机关的符形','Interact or trace the sign for a nearby seal.'],
      ['打开山图 · 选择地点直接抵达','Open the atlas to travel to any terrace.'],
      ['隐藏界面 · 切换全屏 · 声音','Hide controls, switch fullscreen or sound.'],
      ['切换晨光和星夜','Switch between dawn and starlight.'],
      ['画符 · 一划破封，圆聚灵，山峰借风','Cast a spell. Slash to sever, ○ to gather, ∧ to raise wind.'],
      ['开关自由视角 · 也可用方向键环顾','Toggle mouse look. The arrow keys also turn.'],
      ['山行录 · 查看任务和已收集的奇遇','Open the journal to see progress and discoveries.']
    ]
    let list=mobile?[[txt('左下摇杆','Left pad'),txt('行走或御剑，右侧滑动转向','Move. Swipe on the right to look.')],[txt('御剑','Fly'),txt('召剑出鞘起飞，收剑落地归鞘','Summon to draw and fly. Sheathe to land and put the sword away.')],[txt('画符','Cast'),txt('点画符后画一笔。直线破封，○ 聚灵，∧ 借风。','Tap Cast. Slash to sever, ○ to gather, ∧ to raise wind.')],['↑　↓',txt('升降 · 按住 ↓ 落地后，迈步自动归鞘','Hold ↓ to land. Start walking to sheathe.')],[txt('靠近机关','At a shrine'),txt('点按金色按钮唤醒灵印','Use the gold button to wake a seal.')]]:instructions.map((a,i)=>[[txt('鼠标','Mouse'),'W A S D','E','Space / C','F','M','H / G / V','T','Q','L','J'][i],choose(a)])
    list.splice(3,0,[mobile?txt('俯身','Lean'):'C',txt('步行时按住俯身细看，松开起身。在照花汀的浅水里也能俯身观鱼。','Hold to lean in. Try it in the shallows at the peach grove to see the carp. Release to stand.')])
    list.push([txt('扶摇舟','Windship'),txt('从浮生院东门到码头。船头掌舵，停舟后可走动。掌舵时按 Q 或点返航。','Board east of the manor. Steer at the bow, anchor to walk, or choose Return at the helm.')],[txt('垂星云钓','Fishing'),txt('面向船腰的竹竿抛竿，线变青收线，变红松手。船舱里可以选航线、唤灵物。','Cast at the bamboo rod. Reel on blue and release on red. Set a course or invite a companion inside.')])
    content.innerHTML='<p>'+txt('浮生阁二楼藏有暗室。去照花汀下水寻珠，去藏剑峰挥剑破封，到摘星楼借风搭桥。御剑穿越天门后，回天阙宫叩钟见龙。点上方山行录查看线索。','Cross the gate and awaken the blade, lotus and stars in any order. Ring the bell in Cloud Palace and turn to see the dragon. Explore at your own pace.')+'</p><ul>'+list.map(([a,b])=>'<li><b>'+a+'</b><span>'+b+'</span></li>').join('')+'</ul>'+
     '<p>'+txt('随剑漫游约 112 秒。拖动画面或按方向键，随时接手。拖动眩晕时可在山图中直接换峰。','Take control at any point during the 112-second tour. The atlas lets you travel without continuous movement.')+'</p>'+buttons()
  }else if(kind==='vr'){
    t.textContent=txt('戴上头显入山','Enter in VR')
    content.innerHTML='<p>'+txt('在支持 WebXR 的头显浏览器中，用 HTTPS 打开这个世界，选择右上角 VR。当前浏览器没有提供可启动的沉浸式会话。','Use the HTTPS version in a WebXR headset browser, then select VR. An immersive session is unavailable in this browser.')+'</p><ul>'+[
     [txt('右手','Right'),txt('按住扳机或捏合，指向要飞的方向。松手悬停。','Hold trigger or pinch. Aim to fly and release to hover.')],
     [txt('左手','Left'),txt('轻扣扳机或捏合与机关互动。俯看脚下平台轻扣，可降落归鞘。','Tap the trigger or pinch to interact. Look down at a platform and tap to land and sheathe.')],
     [txt('徒手走路','Hand walking'),txt('左手捏住后平移，推得越远走得越快。松手停步。','Pinch left and slide horizontally to walk. Release to stop.')],
     [txt('摇杆','Sticks'),txt('左手移动，右手左右分段转向、上下升降。','Move with the left stick. Snap turn and change altitude with the right stick.')],
     [txt('八方舆图','VR atlas'),txt('捏住左手或扣住左扳机，向下拉一掌。望向浮岛，金环合拢后松手抵达。移开视线再松手可取消。','Hold a left pinch or trigger. Pull down a handspan. Look at an island until the ring fills, then release. Look away to cancel.')],
     [txt('凌空画符','Hand casting'),txt('握住右侧握键或双手捏合，右手画一笔再松开。直线破封，○ 聚灵，∧ 借风。','Hold right grip or pinch both hands. Trace a slash, a loop or ∧ with the right hand.')],
     [txt('船上','Aboard'),txt('掌舵用左手推行，双手捏合返航。垂钓时左手捏住收线，变红松手，右手收竿。','At the helm push left to sail, pinch both to return. While fishing hold left to reel, let go on red. Right recalls the line.')],
     [txt('掌中山图','Palm atlas'),txt('左手捏住不动一秒换峰。捏住上提一掌后保持，或同时握住左扳机和侧键一秒回浮生院。','Hold left for a second to travel. To go home, pinch and lift a handspan, or hold left trigger and grip together.')]
    ].map(([a,b])=>'<li><b>'+a+'</b><span>'+b+'</span></li>').join('')+'</ul>'+buttons()
  }else{
    t.textContent=txt('云山图','Mountain atlas')
    content.innerHTML=atlas(w,txt)+buttons(true)
    fitChart.observe($('diagram'));fitAtlas($('diagram'))
    content.querySelector('#bottomBtns').insertAdjacentHTML('beforeend','<button class="plain" data-log>'+txt('山行录','Journal')+'</button>')
    const extra=(key,zh,en,fn)=>{
       const button=document.createElement('button')
       button.className='plain';button.dataset[key]='';button.textContent=txt(zh,en)
       button.onclick=()=>{restore();fn();sound.focus(true)}
       content.querySelector('#bottomBtns').append(button)
    }
    extra('pier','栖鸾埠 · 登舟','Ship pier',w.memory.pier)
    extra('workshop','山河瓶 · 西院','Pottery wheel',w.memory.visit)
    content.querySelector('[data-market]').onclick=()=>{restore();w.memory.market();sound.focus(true)}
    content.querySelector('[data-isle]').onclick=()=>{restore();w.memory.isle();sound.focus(true)}
    if(w.realm.view)extra('returnView','入瓶中境','My marker',w.memory.recall)
    content.querySelector('[data-house]').onclick=()=>{restore();j.home();sound.focus(true)}
    content.querySelector('[data-log]').onclick=()=>modal('journal')
    content.querySelector('[data-gate]').onclick=()=>{restore();j.approach();sound.focus(true)}
    for(const b of content.querySelectorAll('[data-visit]'))b.onclick=()=>{restore();j.warp(+b.dataset.visit);sound.focus(true)}
  }
  content.querySelector('[data-continue]').onclick=restore
  const t0=content.querySelector('[data-tour]'),h=content.querySelector('[data-return]')
  if(t0)t0.onclick=()=>{restore();begin('watch')}
  if(h)h.onclick=()=>{restore();sound.stop();j.title()}
  overlay.querySelector('section').scrollTop=0;$('close').focus()
 }
 function buttons(hasGate=false){
  let p=j.mode==='title'
  return '<div id="bottomBtns"><button class="primary" data-continue>'+txt(p?'知道了':'继续游历',p?'Got it':'Continue')+'</button>'+(hasGate?'<button class="plain" data-gate>'+txt('飞到门前','Face the gate')+'</button>':'')+(!p?'<button class="plain" data-tour>'+txt('重新漫游','Replay tour')+'</button><button class="plain" data-return>'+txt('回到首页','Title screen')+'</button>':'')+'</div>'
 }
 function begin(kind){
  const stars=kind==='festival'
  w.controls?.clear();j.start(stars?'play':kind);sound.focus(true)
  if(stars)w.festival.visit()
  $('scene').focus({preventScroll:true})
 }
 function events(name,i){
  sound.event(name,i)
  if(name==='mode'){mode();return}
  if(name==='start'&&i==='explore'||name==='home')flash(txt('浮生院','The Scholar’s House'),txt(mobile?'走近门会自动打开。低头摸摸半夏，或点左上角换峰。':'走近门会自动打开。低头看半夏，按 F 摸摸它。按 M 换峰。','Walk to the door. Look down and pet Banxia, or open the atlas.'),5.2)
  if(name==='start'&&i==='play')flash(choose(names[j.lastSite]),mobile?txt('滑动环顾，点「召剑」飞向天门','Swipe to look. Summon your sword to fly.'):txt('拖动环顾 · E 召剑 · M 山图','Drag to look  ·  E summon  ·  M atlas'),4)
  if(name==='control')flash(txt('现在由你御剑','Take the reins'),mobile?txt('左下摇杆前进，滑动转向','Move with the left pad. Swipe to look.'):txt('按住 W 前飞，拖动画面转向','Hold W and drag to steer'),3.51)
  if(name==='gate'||name==='wake'){
    let n=name==='gate'?0:i;flash(choose(seals[n]),choose(note[n]),n===1?6.1:4.375)
  }
  if(name==='waitBell')flash(txt('远山回响','A distant reply'),txt('先穿天门，再唤醒剑、花、星三印','Cross the gate and awaken the three seals.'))
  if(name==='arrive'||(name==='discover'&&j.t>noticeEnd))flash(choose(names[i]),i?choose(art[i]):txt('云上剑宗','School of the Cloud Blade'),2.5)
  if(name==='approach')flash(txt('天门在前','Face the gate'),mobile?txt('摇杆向前，穿过圆门','Move forward through the gate.'):txt('按住 W，穿过圆门','Hold W to fly through the gate.'))
  if(name==='roof')flash(txt('下方有遮挡','Landing obstructed'),txt('移到空旷的庭院上方再收剑','Move over an open courtyard to land.'))
  if(name==='catch')flash(txt('剑来护身','Your blade caught you'),txt('离开崖沿自动御剑。飞回实地后可落脚。','Fly back over firm ground to land.'),2.697)
  if(name==='noFloor')flash(txt('下方是云海','No landing beneath you'),txt('飞到平台上方收剑，或用山图直达','Land above a terrace or travel by atlas.'))
  if(name==='far')flash(txt('靠近灵物','Move closer'),txt('金色方位标指向下一处目标','Follow the gold diamond to your next destination.'))
 }
 function refresh(){
  if(j.mode==='title'||j.vr)return
  if(j.t>noticeEnd){
     $('hint').classList.remove('show')
     sealStart=null
  }else if(sealStart!==null){
     const k=smooth(j.t-sealStart,0,.234)*smooth(noticeEnd-j.t,0,.247)
     $('hint').style.setProperty('--cue',k.toFixed(3))
  }
  if(j.mode==='tour'){
    $('timeline').firstChild.style.width=(j.pathTime/(j.path==='watch'?duration:lessonTime)*100)+'%';return
  }
  const stoop=$('stoop'),showStoop=canBend(j),carpView=showStoop&&pondLean(j)
  if(stoop.hidden!==!showStoop)stoop.hidden=!showStoop
  const near=w.realm.focus(),sailing=w.ship?.piloting,line=w.angling?.active
  const leap=w.leap,aiming=leap.aiming,showStep=aiming||leap.available()
  const aimKey=aiming?(leap.spot.ok?'good':leap.spot.reason):'off'
  const goal=w.edition?.active||leap.active?null:line?{pos:w.angling.rod.orb.root.getWorldPosition(vec())}:goalFor(j,w)
  const hollow=w.smithy.close(),wood=w.stag?.life
  let id=near?.key??null,region=j.floor&&j.pos.y-j.floor.y<16?j.floor.site:-1
  const petal=j.fly&&!j.floor&&w.realm.has('nectar')&&!w.moon.race&&!w.inkroad?.piloting
  const swim=j.dive.ready(),deep=j.bathing?.id===3&&j.depth>1.6
  const canStow=j.fly||j.arm>0&&!j.stowOnCatch
  const manor=j.pos.distanceToSquared(vec(0,3,40))<18**2
  if(id&&noticeId?.includes(id)){
    $('hint').classList.remove('show');noticeId=null;noticeEnd=-1
  }
  const mortar=w.festival?.attending&&(id==='mortar'||id==='hare')&&!w.realm.has('press-c')
  const cooling=mortar?w.kitchen.recovery(w.realm):1
  if(cooling<1)action.style.setProperty('--swing',cooling.toFixed(3))
  let ver=[cooling<1,mortar,!!w.verse?.open,carpView,wood?.phase,wood?.flower,aimKey,showStep,leap.busy,hollow,aiming?'':near?.zh,swim,j.dive.on,j.dive.sinking,deep,petal,line,sailing,w.ship?.returning,w.borrow?.on,w.ferry.aboard,j.fly,canStow,id,j.saved.size,region,manor,!!w.moon.race,w.ink.armed,w.ink.active,w.realm.revision,j.depth>1.6,goal?.zh].join(',')
  if(ver!==updated){
    compass.invalidate()
    updated=ver;body.classList.toggle('reeling',!!line)
    $('hint').classList.toggle('starhint',id==='pentagram'||!!w.marketRite?.settling())
    body.classList.toggle('loose',id==='ship-loose')
    body.classList.toggle('flying',!!(j.fly||sailing||j.dive.on))
    set($('region'),hollow?txt('熔星剑庐','Starfire Forge'):w.borrow?.on?txt('借形 · 微境','Little realm'):manor?txt('浮生院','Scholar’s House'):deep?txt('蜃汐海','Mirage Reef'):j.depth>1.6?txt('沉珠窟','Pearl Grotto'):region===-8?txt('鹿鸣涧','Stagwood'):region===-7?txt('画中山河','Painted realm'):region===-6?txt('扶摇舟','Windship'):region===-4?txt('鳌背集','Turtle Market'):region===-3?txt('长明洲','Lantern Isle'):region===-2?txt('松风岭','Pine Ridge'):region<0?txt('云海','Cloud Sea'):choose(names[region]))
    set($('next'),line?txt('垂星云钓','Cloud fishing'):sailing?txt('掌舵中','At the helm'):w.ship?.returning&&region===-6?w.ship.passage.dest?txt('往'+w.ship.passage.dest.zh,'To '+w.ship.passage.dest.en):txt('返航中','Returning'):goal?(goal.zh&&goal.en?txt(goal.zh,goal.en):choose(art[goal.id])):hollow?txt('随心游历','Wander freely'):w.borrow?.on?txt('自如穿行','Roam freely'):w.ferry.aboard?txt('云海行舟','Riding the Kun'):w.realm.guide==='free'?txt('自由探索','Free roaming'):region===-8?(wood.phase==='chew'?txt('九秋尝梨','A sweet pear'):wood.phase==='offer'?txt('递出山梨','An offering'):wood.phase==='nuzzle'?txt('鹿角生花','A flowering crown'):txt('鹿鸣涧','Stagwood')):txt('青龙应钟','The dragon rises'))
    set($('goal').querySelector('small'),txt(mobile?'山行录':'山行录 J',mobile?'Journal':'Journal J'))
    const steps=w.festival?.steps()
    $('seals').innerHTML=(steps||[0,4,2,3,1].map(i=>j.saved.has(i))).map(on=>'<i class="'+(on?'on':'')+'"></i>').join('')
    $('seals').title=steps?txt('取团子 · 供奉 · 引星入剑 · 七莲 · 赠星','Cakes · Offering · Stars · Flowers · Gift'):''
    ride.innerHTML=w.edition?.active&&w.edition.held.k!==2?(mobile?'':'<kbd>X</kbd>')+txt('转向','Rotate'):(mobile?'':'<kbd>E</kbd>')+(swim?(j.dive.on?j.dive.sinking?txt('悬浮','Float'):txt('落底','Settle'):txt('潜游','Swim')):w.borrow?.on?txt('归形','Full size'):w.ferry.aboard||sailing?txt('御剑离开','Leave on sword'):petal?txt('踏莲','Petals'):txt(canStow?'收剑':'召剑',canStow?'Sheathe':'Summon'))
    const launch=$('swordstep')
    launch.hidden=!showStep
    launch.classList.toggle('ready',aimKey==='good')
    $('stepsight').hidden=!aiming
    $('stepsight').classList.toggle('ready',aimKey==='good')
    if(showStep)launch.innerHTML=(mobile?'':'<kbd>X</kbd>')+(aiming?txt('确认剑遁','Confirm'):txt('剑遁','Swordstep'))
    if(aiming&&aimKey!=='good')set($('stepsight').lastElementChild,aimKey==='close'?txt('再看远些','Look farther'):txt('对准空地或屋顶','Aim at open ground or a roof'))
    ride.hidden=leap.active
    $('ink').hidden=leap.busy
    action.hidden=!near||w.festival?.home&&id==='road-face'||near.key==='kun-wait'||w.verse?.open||w.ink.armed||w.ink.active||leap.active
    action.classList.toggle('pounding',cooling<1)
    if(near)set(action,(mobile?'':'F　')+(mortar?txt('与团雪捣米','Pound rice'):txt(near.zh,near.en)))
    set($('ink').querySelector('span'),aiming?txt('取消','Cancel'):w.edition?.active?txt('放回','Cancel'):line?txt('收竿','Recall'):sailing?txt('返航','Return'):w.ink.armed?txt('取消','Cancel'):txt('画符','Cast'))
    keys.innerHTML=aiming?txt('<kbd>拖动</kbd> 瞄准 <kbd>X / F</kbd> 移形 <kbd>Q</kbd> 取消','<kbd>Drag</kbd> Aim <kbd>X / F</kbd> Travel <kbd>Q</kbd> Cancel'):w.edition?.active?txt('<kbd>WASD</kbd> 移位 <kbd>X</kbd> 转向 <kbd>F</kbd> 落印 <kbd>Q</kbd> 放回','<kbd>WASD</kbd> Move <kbd>X</kbd> Rotate <kbd>F</kbd> Place <kbd>Q</kbd> Cancel'):j.dive.on?txt('<kbd>WASD</kbd> 潜游 <kbd>Space / C</kbd> 升降 <kbd>E</kbd> 落底','<kbd>WASD</kbd> Swim <kbd>Space / C</kbd> Rise / dive <kbd>E</kbd> Settle'):line?txt('<kbd>F</kbd> 按住收线 · 线变红时松手 <kbd>Q</kbd> 收竿','<kbd>F</kbd> Hold to reel · Release on red <kbd>Q</kbd> Recall'):sailing?txt('<kbd>WASD</kbd> 行舟 <kbd>Space / C</kbd> 升降 <kbd>Shift</kbd> 扬帆 <kbd>Q</kbd> 返航','<kbd>WASD</kbd> Sail <kbd>Space / C</kbd> Rise / sink <kbd>Shift</kbd> Boost <kbd>Q</kbd> Return'):j.fly?txt('<kbd>WASD</kbd> 御剑 <kbd>拖动</kbd> 转向 <kbd>Space / C</kbd> 升降 <kbd>Shift</kbd> 加速','<kbd>WASD</kbd> Fly <kbd>Drag</kbd> Look <kbd>Space / C</kbd> Up / down <kbd>Shift</kbd> Boost'):carpView?txt('<kbd>WASD</kbd> 涉水 <kbd>C</kbd> 按住观鱼 <kbd>拖动</kbd> 环顾','<kbd>WASD</kbd> Wade <kbd>C</kbd> Hold to watch koi <kbd>Drag</kbd> Look'):txt('<kbd>WASD</kbd> 行走 <kbd>拖动</kbd> 环顾 <kbd>C</kbd> 俯身 <kbd>H</kbd> 隐藏','<kbd>WASD</kbd> Walk <kbd>Drag</kbd> Look <kbd>C</kbd> Lean <kbd>H</kbd> Hide')
  }
  if(aimKey==='good')set($('stepsight').lastElementChild,Math.round(leap.spot.distance)+' '+txt('米','m'))
  if(line){
    tether.style.setProperty('--draw',w.angling.progress.toFixed(3))
    tether.style.setProperty('--stress',w.angling.tension.toFixed(3))
  }
  if(w.moon.race){
    const race=w.moon.race
    const time=race.time??(race.start!==null?j.t-race.start:0)
    set($('region'),txt('逐月','Pursuit')+'   '+time.toFixed(1)+' s')
  }
  const turning=w.festival?.attending&&id==='road-face'&&!w.festival.home&&!w.verse?.active
  const signal=turning&&goal?.pos||w.verse?.active&&w.marketRite?.bearing()
  marker.hidden=body.classList.contains('clean')||w.ink.armed||w.ink.active||
    !signal&&(!goal||goal.quiet||w.verse?.active||w.festival?.attending&&id&&(goal.target===id||mortar&&goal.target==='mortar'))
  if(!marker.hidden){
    const dest=signal||goal.pos,q=dest.clone(),d=q.distanceTo(j.pos)
    // On a bend the compass points along the walkable path. Count down
    // to the destination, not to the turning point under the player's feet.
    const remaining=!signal&&goal.arrival?goal.arrival.distanceTo(j.pos):d
    q.project(eye)
    if(!signal&&(line?q.z<1&&abs(q.x)<.9&&abs(q.y)<.87:remaining<(w.moon.race?5.7:w.borrow?.on?.553:goal.chosen?1.365:near?3.63:goal.zh?2.126:6.9))){marker.hidden=true;return}
    let xx=q.x,yy=q.y
    if(q.z>1){
     let ang=wrap(atan2(dest.x-j.pos.x,j.pos.z-dest.z)-j.yaw)
     xx=ang>0?1:-1;yy=clamp((dest.y-j.pos.y)/d,-.66,.66)
    }
    // The horizon shows a direction, never a distance to an imaginary platform.
    if(turning){xx=wrap(-j.yaw)>0?1:-1;yy=0}
    marker.classList.toggle('look',!!signal)
    if(signal)marker.style.setProperty('--turn',atan2(xx,yy)+'rad')
    const h=compass.scale(xx,yy,signal?max(.001,abs(xx)/(mobile?.802:.91),abs(yy)/.61):max(1,abs(yy)/.627))
    marker.style.left=(50+xx/h*50)+'%'
    marker.style.top=(50-yy/h*50)+'%'
    set(marker.lastElementChild,turning?txt('转身','Turn'):signal?txt('星灯','Follow'):line?txt('星珠','Pearl'):Math.round(remaining)+' m')
  }
 }
 function toggleClean(on=!body.classList.contains('clean')){
  body.classList.toggle('clean',on&&j.mode!=='title')
 }
 function toggleSound(){
  sound.enable();let mute=sound.mute()
  $('audio').querySelector('use').setAttribute('href',mute?'#silence':'#sound')
  $('audio').setAttribute('aria-pressed',String(!mute))
 }
 async function fullscreen(){
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}
 }
 $('lang').onclick=()=>{en=!en;translate()}
 $('vrBtn').onclick=async()=>{if(w.vr?.supported)await w.vr.enter();else modal('vr')}
 $('help').onclick=()=>modal('help')
 $('atlas').onclick=()=>modal('map')
 $('close').onclick=restore
 $('enter').onclick=()=>begin('explore')
 $('festival').onclick=()=>begin('festival')
 $('goal').onclick=()=>modal('journal')
 $('tour').onclick=()=>begin('watch')
 $('walk').onclick=()=>begin('lesson')
 $('exitTour').onclick=()=>j.takeOver()
 $('audio').onclick=toggleSound
 $('full').onclick=fullscreen
 $('day').onclick=()=>w.sky.toggle()
 $('hide').onclick=()=>toggleClean()
 $('reveal').onclick=()=>toggleClean(false)
 // Some touch browsers withhold the compatibility click after a traced
 // gesture. Use the real tap, ignore its synthetic click, keep keyboard clicks.
 // A touch-generated click can be retargeted to a sibling after the
 // interaction disappears. Share the time stamp across all three slots.
 let swallow=-1e6,reelPress=-1,delivered=false
 // A swipe on the WebGL canvas sometimes suppresses Chrome's next click.
 // Handle HUD taps on release even then. If a panel opens under the finger,
 // its backdrop must not mistake the synthetic event for a second tap.
 document.addEventListener('pointerdown',()=>{delivered=false},true)
 document.addEventListener('click',e=>{
    if(!delivered||!e.detail||performance.now()-swallow>725)return
    if(e.pointerType==='mouse'&&!e.sourceCapabilities?.firesTouchEvents)return
    e.preventDefault();e.stopImmediatePropagation();delivered=false
 },true)
 function command(button,run){
   let pointer=null
   button.addEventListener('pointerdown',e=>{
      if(button===action)reelPress=w.angling?.active?j.t:-1
      if(e.pointerType==='touch'||e.pointerType==='pen')pointer=e.pointerId
   })
   button.addEventListener('pointercancel',()=>{pointer=null})
   button.addEventListener('pointerup',e=>{
      if(e.pointerId!==pointer)return
      pointer=null
      const r=button.getBoundingClientRect()
      swallow=performance.now();delivered=true
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return
      run()
   })
   button.onclick=e=>{
      if(e.detail!==0&&performance.now()-swallow<725&&
        (e.pointerType!=='mouse'||e.sourceCapabilities?.firesTouchEvents)){
         e.preventDefault();return
      }
      run()
   }
 }
 for(let id of ['atlas','goal','help','lang','day','hide','reveal','audio','close']){
    const item=$(id)
    if(item?.onclick)command(item,item.onclick)
 }
 command($('swordstep'),()=>w.leap.toggle())
 command($('ink'),()=>w.ink.toggle())
 command(ride,()=>w.edition?.active&&w.edition.held.k!==2?w.edition.turn():j.rideAction())
 command(action,()=>{
    const held=reelPress>=0&&(!w.angling?.active||j.t-reelPress>.223)
    reelPress=-1
    if(!held)j.touch()
 })
 overlay.onclick=e=>{if(e.target===overlay)restore()}
 if(!document.fullscreenEnabled)$('full').hidden=true
 document.addEventListener('keydown',e=>{
  if(!panel||e.code!=='Tab')return
  const buttons=[...overlay.querySelectorAll('button')].filter(b=>!b.disabled&&b.offsetWidth),a=buttons.indexOf(document.activeElement)
  e.preventDefault();buttons[mod(a+(e.shiftKey?-1:1),buttons.length)]?.focus()
 })
 translate();j.notify=events;mode()
 return {mobile,silence:()=>$('hint').classList.remove('show'),modal,events,restore,toggleClean,toggleSound,fullscreen,begin,refresh,flash,txt,get en(){return en},get panel(){return panel}}
}

