import {T,vec,clamp,PI,cos,sin,abs,hypot,atan2,min,max,wrap,mod} from './base'
import {sites} from './places'
import {duration,lessonTime} from './tour'
const $=s=>document.getElementById(s)
const cn=['听风台','天阙宫','照花汀','摘星楼','藏剑峰']
const names=[['听风台','Wind Terrace'],['天阙宫','Cloud Palace'],['照花汀','Peach Spring'],['摘星楼','Star Pavilion'],['藏剑峰','Sword Sanctuary']]
const art=[['穿越天门','Cross the gate'],['叩响天钟','Ring the bell'],['唤醒花灵','Awaken the lotus'],['转动星轨','Turn the stars'],['共鸣古剑','Wake the blade']]
const seals=[['天门已开','The gate opens'],['青龙应钟','The dragon rises'],['花雨入剑','Blossoms awakened'],['星河入剑','Stars awakened'],['千锋入剑','Blades awakened']]
const note=[['十二飞剑列阵，随你穿云','Twelve blades take wing at your side'],['转身，青龙正从殿外的云海升起','Turn around. A jade dragon rises beyond the hall.'],['花瓣会随你的剑风飞起','Petals now turn in your wake'],['星轨在掌心转动','The heavens turn in your palm'],['古剑听到了你的召唤','The ancient sword answers your call']]
const set=(el,v)=>{if(el.textContent!==v)el.textContent=v}
export function interfaceUI(w){
 let {journey:j,eye,sound}=w
 let en=navigator.language?.startsWith('en')||false
 const txt=(zh,eng)=>en?eng:zh,choose=pair=>pair[en?1:0]
 const body=document.body,mobile=matchMedia('(pointer:coarse)').matches
 const overlay=$('overlay'),content=$('content')
 const marker=$('sign'),keys=$('keys')
 let panel='',noticeEnd=-1,noticeId='',updated='',lastFocus=null,resumeFocus=null
 const action=$('act'),ride=$('ride')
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
 function flash(a,b='',seconds=3.15){
  if(j.mode!=='play'||j.vr)return
  set($('hint').querySelector('strong'),a)
  set($('hint').querySelector('span'),b)
  $('hint').classList.add('show');noticeEnd=j.t+seconds
 }
 function mode(){
  body.dataset.mode=j.mode
  $('hint').classList.remove('show');updated=''
  if(j.mode==='title')toggleClean(false)
 }
 function restore(){
  overlay.hidden=true;panel='';w.paused=false
  w.controls?.clear()
  if(lastFocus?.isConnected&&lastFocus.offsetWidth)lastFocus.focus({preventScroll:true})
  else $('scene').focus({preventScroll:true})
  lastFocus=null;resumeFocus=null
 }
 function modal(kind){
  if(panel===kind){restore();return}
  if(w.vr?.active)return
  if(!panel)lastFocus=document.activeElement
  panel=kind;w.paused=true;overlay.hidden=false
  document.exitPointerLock?.()
  w.controls?.clear()
  const t=$('panelTitle')
  if(kind==='help'){
    t.textContent=txt('御剑诀','How to fly')
    const instructions=[
      ['拖动视野 · 按住右键向前飞','Drag to look. Hold the right mouse button to move.'],
      ['行走或御剑 · 抬头上飞，低头下潜','Move. Look up to climb and down to dive.'],
      ['拔剑起飞 · 平台上空按 E 降落并归鞘','Draw and fly. Press E over a terrace to land and sheathe.'],
      ['升降 · 按 C 落地后可再次起飞，迈步自动归鞘','Climb or descend. Land with C, then lift off with Space or walk to sheathe.'],
      ['靠近古剑、莲花、星仪或天钟时互动','Use the nearby sword, lotus, orrery or bell.'],
      ['打开山图 · 选择地点直接抵达','Open the atlas to travel to any terrace.'],
      ['隐藏界面 · 切换全屏 · 声音','Hide controls, switch fullscreen or sound.'],
      ['切换晨光和星夜','Switch between dawn and starlight.'],
      ['按 Q 后拖动写剑，松开时飞剑循笔迹而出','Press Q, draw a curve and release to cast a flight of swords.'],
      ['开关自由视角 · 也可用方向键环顾','Toggle mouse look. The arrow keys also turn.']
    ]
    let list=mobile?[[txt('左下摇杆','Left pad'),txt('行走或御剑，右侧滑动转向','Move. Swipe on the right to look.')],[txt('御剑','Fly'),txt('召剑出鞘起飞，收剑落地归鞘','Summon to draw and fly. Sheathe to land and put the sword away.')],[txt('写剑','Draw'),txt('点写剑后在屏上划一笔，松手放剑','Tap Draw, trace a stroke, then release.')],['↑　↓',txt('升降 · 按住 ↓ 落地后，迈步自动归鞘','Hold ↓ to land. Start walking to sheathe.')],[txt('靠近机关','At a shrine'),txt('点按金色按钮唤醒灵印','Use the gold button to wake a seal.')]]:instructions.map((a,i)=>[[txt('鼠标','Mouse'),'W A S D','E','Space / C','F','M','H / G / V','T','Q','L'][i],choose(a)])
    content.innerHTML='<p>'+txt('飞过天门，唤醒藏剑峰、照花汀和摘星楼的三枚灵印。回天阙宫叩钟，转身看青龙出云。途中随时可以自由游历。','Cross the gate and awaken the blade, lotus and stars in any order. Ring the bell in Cloud Palace and turn to see the dragon. Explore at your own pace.')+'</p><ul>'+list.map(([a,b])=>'<li><b>'+a+'</b><span>'+b+'</span></li>').join('')+'</ul>'+
     '<p>'+txt('随剑漫游约 112 秒。拖动画面或按方向键，随时接手。拖动眩晕时可在山图中直接换峰。','Take control at any point during the 112-second tour. The atlas lets you travel without continuous movement.')+'</p>'+buttons()
  }else if(kind==='vr'){
    t.textContent=txt('戴上头显入山','Enter in VR')
    content.innerHTML='<p>'+txt('在支持 WebXR 的头显浏览器中，用 HTTPS 打开这个世界，选择右上角 VR。当前浏览器没有提供可启动的沉浸式会话。','Use the HTTPS version in a WebXR headset browser, then select VR. An immersive session is unavailable in this browser.')+'</p><ul>'+[
     [txt('右手','Right'),txt('按住扳机或捏合，指向要飞的方向。松手悬停。','Hold trigger or pinch. Aim to fly and release to hover.')],
     [txt('左手','Left'),txt('轻扣扳机或捏合与机关互动。远离机关时，可在平台上空降落归鞘。','Tap the trigger or pinch to interact. Away from a shrine, tap over a terrace to land and sheathe.')],
     [txt('摇杆','Sticks'),txt('左手移动，右手左右分段转向、上下升降。','Move with the left stick. Snap turn and change altitude with the right stick.')],
     [txt('空中写剑','Skywriting'),txt('握住右手柄的侧握键或双手同时捏合，挥动右手后松开。','Hold right grip or pinch both hands. Trace a stroke with the right hand and release.')],
     [txt('掌中山图','Palm atlas'),txt('左手按住约一秒，直达下一处山峰。','Hold the left input for one second to travel to the next stop.')]
    ].map(([a,b])=>'<li><b>'+a+'</b><span>'+b+'</span></li>').join('')+'</ul>'+buttons()
  }else{
    t.textContent=txt('云山图','Mountain atlas')
    const pins=[[49,86],[59,43],[16,60],[83,69],[55,14]]
    const map=sites.map((s,i)=>'<button class="'+((i&&j.saved.has(i))?'made':'')+'" style="left:'+pins[i][0]+'%;top:'+pins[i][1]+'%" data-visit="'+i+'">'+choose(names[i])+'<small>'+(!i?txt('归山','Home'):j.saved.has(i)?txt('已共鸣','Awake'):choose(art[i]))+'</small></button>').join('')
    content.innerHTML='<p>'+txt('点地名直达。飞过圆形天门，集齐剑、花、星三印，再回主殿鸣钟。','Select a place to travel. Pass through the gate, collect three seals and ring the palace bell.')+'</p><div id="diagram"><svg viewBox="0 0 500 300" preserveAspectRatio="none" fill="none"><g fill="none" stroke="#f9d58e" stroke-dasharray="6 5" stroke-width="1"><path d="M245 258Q235 169 295 130L275 42Q124 44 80 180Q215 231 415 207L295 130"/></g><g stroke="#b3e5da" opacity=".72" stroke-width=".8"><circle cx="295" cy="130" r="42"/><ellipse cx="295" cy="130" rx="145" ry="81"/><ellipse cx="295" cy="130" rx="157" ry="91"/></g></svg>'+map+'<i id="me" title="'+txt('所在位置','Your position')+'" style="left:'+clamp(49+j.pos.x*.381,3,97)+'%;top:'+clamp(86+(j.pos.z-6)*.402,3,97)+'%">◆</i></div><p>'+txt('天门','Gate')+' '+(j.saved.has(0)?'✓':'◇')+'　·　'+txt('灵印 ','Seals ')+[2,3,4].filter(id=>j.saved.has(id)).length+' / 3　·　'+txt('天钟','Bell')+' '+(j.saved.has(1)?'✓':'◇')+'</p>'+buttons(true)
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
  w.controls?.clear();j.start(kind);sound.focus(true)
  $('scene').focus({preventScroll:true})
 }
 function events(name,i){
  sound.event(name,i)
  if(name==='mode'){mode();return}
  if(name==='start'&&i!=='watch'&&i!=='lesson')flash(choose(names[j.lastSite]),mobile?txt('滑动环顾，点「召剑」飞向天门','Swipe to look. Summon your sword to fly.'):txt('拖动环顾 · E 召剑 · M 山图','Drag to look  ·  E summon  ·  M atlas'),4)
  if(name==='control')flash(txt('现在由你御剑','Take the reins'),mobile?txt('左下摇杆前进，滑动转向','Move with the left pad. Swipe to look.'):txt('按住 W 前飞，拖动画面转向','Hold W and drag to steer'),3.51)
  if(name==='gate'||name==='wake'){
    let n=name==='gate'?0:i;flash(choose(seals[n]),choose(note[n]),n===1?6.1:4.375)
  }
  if(name==='waitBell')flash(txt('远山回响','A distant reply'),txt('先穿天门，再唤醒剑、花、星三印','Cross the gate and awaken the three seals.'))
  if(name==='arrive'||(name==='discover'&&j.t>noticeEnd))flash(choose(names[i]),i?choose(art[i]):txt('云上剑宗','School of the Cloud Blade'),2.5)
  if(name==='approach')flash(txt('天门在前','Face the gate'),mobile?txt('摇杆向前，穿过圆门','Move forward through the gate.'):txt('按住 W，穿过圆门','Hold W to fly through the gate.'))
  if(name==='roof')flash(txt('下方有遮挡','Landing obstructed'),txt('移到空旷的庭院上方再收剑','Move over an open courtyard to land.'))
  if(name==='noFloor')flash(txt('下方是云海','No landing beneath you'),txt('飞到平台上方收剑，或用山图直达','Land above a terrace or travel by atlas.'))
  if(name==='far')flash(txt('靠近灵物','Move closer'),txt('金色方位标指向下一处目标','Follow the gold diamond to your next destination.'))
 }
 function refresh(){
  if(j.mode==='title'||j.vr)return
  if(j.t>noticeEnd)$('hint').classList.remove('show')
  if(j.mode==='tour'){
    $('timeline').firstChild.style.width=(j.pathTime/(j.path==='watch'?duration:lessonTime)*100)+'%';return
  }
  const near=j.nearest(),goal=j.target
  let id=near?.id??-1,region=j.floor&&j.pos.y-j.floor.y<16?j.floor.site:-1
  const canStow=j.fly||j.arm>0&&!j.stowOnCatch
  let ver=[j.fly,canStow,id,j.saved.size,region].join(',')
  if(ver!==updated){
    updated=ver;body.classList.toggle('flying',j.fly)
    set($('region'),region<0?txt('云海','Cloud Sea'):choose(names[region]))
    set($('next'),goal?choose(art[goal.id]):txt('万剑归宗','The swords return'))
    $('seals').innerHTML=[0,4,2,3,1].map(i=>'<i class="'+(j.saved.has(i)?'on':'')+'"></i>').join('')
    ride.innerHTML=(mobile?'':'<kbd>E</kbd>')+txt(canStow?'收剑':'召剑',canStow?'Sheathe':'Summon')
    action.hidden=!near
    if(near)action.innerHTML=(mobile?'':'F　')+choose(art[id])
    keys.innerHTML=j.fly?txt('<kbd>WASD</kbd> 御剑 <kbd>拖动</kbd> 转向 <kbd>Space / C</kbd> 升降 <kbd>Shift</kbd> 加速','<kbd>WASD</kbd> Fly <kbd>Drag</kbd> Look <kbd>Space / C</kbd> Up / down <kbd>Shift</kbd> Boost'):txt('<kbd>WASD</kbd> 行走 <kbd>拖动</kbd> 环顾 <kbd>H</kbd> 隐藏界面','<kbd>WASD</kbd> Walk <kbd>Drag</kbd> Look <kbd>H</kbd> Hide UI')
  }
  marker.hidden=!goal||!!near&&goal.id===id||body.classList.contains('clean')
  if(!marker.hidden){
    const q=goal.pos.clone(),d=q.distanceTo(j.pos)
    q.project(eye)
    if(d<6.9){marker.hidden=true;return}
    let xx=q.x,yy=q.y
    if(q.z>1){
     let ang=wrap(atan2(goal.pos.x-j.pos.x,j.pos.z-goal.pos.z)-j.yaw)
     xx=ang>0?1:-1;yy=clamp((goal.pos.y-j.pos.y)/d,-.66,.66)
    }
    const h=max(1,abs(xx)/.897,abs(yy)/.627)
    marker.style.left=(50+xx/h*50)+'%'
    marker.style.top=(50-yy/h*50)+'%'
    set(marker.lastElementChild,Math.round(d)+' m')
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
 $('enter').onclick=()=>begin('lesson')
 $('tour').onclick=()=>begin('watch')
 $('walk').onclick=()=>begin('play')
 $('exitTour').onclick=()=>j.takeOver()
 $('audio').onclick=toggleSound
 $('full').onclick=fullscreen
 $('day').onclick=()=>w.sky.toggle()
 $('hide').onclick=()=>toggleClean()
 $('reveal').onclick=()=>toggleClean(false)
 $('ink').onclick=()=>w.ink.toggle()
 ride.onclick=()=>j.rideAction();action.onclick=()=>j.touch()
 overlay.onclick=e=>{if(e.target===overlay)restore()}
 if(!document.fullscreenEnabled)$('full').hidden=true
 document.addEventListener('keydown',e=>{
  if(!panel||e.code!=='Tab')return
  const buttons=[...overlay.querySelectorAll('button')],a=buttons.indexOf(document.activeElement)
  e.preventDefault();buttons[mod(a+(e.shiftKey?-1:1),buttons.length)]?.focus()
 })
 translate();j.notify=events;mode()
 return {silence:()=>$('hint').classList.remove('show'),modal,events,restore,toggleClean,toggleSound,fullscreen,begin,refresh,flash,txt,get en(){return en},get panel(){return panel}}
}

