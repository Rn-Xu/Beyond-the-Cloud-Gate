import {createStage,paper} from './studio35'
const data=__ATLAS35__
const $=i=>document.getElementById(i)
function selected(button,active){button.setAttribute('aria-pressed',!!active)}
function create(tag,parent,text,events){
 const a=document.createElement(tag)
 if(text!==undefined)a.textContent=text
 parent.append(a)
 if(typeof events==='function')a.onclick=events
 else if(events)a.href=events
 return a
}
function menu(id,items,picked,call){
 const parent=$(id);parent.replaceChildren()
 for(let [key,title]of items){
    const b=create('button',parent,title)
    b.dataset.key=key;selected(b,key===picked)
    b.onclick=()=>call(key)
 }
}
function jumps(title,dest,minor=false){
 const a=create(typeof dest==='function'?'button':'a',$('links'),title,dest)
 if(minor)a.className='minor'
 return a
}
const {sites,craft,layouts,entries}=data
const art=$('art'),film=$('film'),plate=$('plate')
const keyOf=s=>s.id+'/'+device
const reverse=()=>+($('drag').value)
const two=number=>String(number).padStart(2,'0')
let tab='',site=sites[0],device='Desk',eye='both',pose=site.lead,day=0,angle=null
let stage,select='Seal',quality='full',memory=null,stamp=0
let take=0,pupil='both',eventId=-1,lastTime=''
function fail(t){
 console.error(t)
 $('busy').textContent='未能打开。请完整解压文件，再用新版 Chrome 或 Edge 打开。'
 $('busy').hidden=false
}
function busy(v){
 $('busy').textContent='正在展卷…';$('busy').hidden=!v
}
function target(mode){
 tab=mode
 for(let b of document.querySelectorAll('nav button'))selected(b,b.dataset.mode===tab)
 const view=mode==='compare',model=mode==='studio',movie=mode==='ride'
 document.body.dataset.mode=tab
 $('stills').hidden=$('stillSettings').hidden=!view
 $('stage').hidden=$('studioSettings').hidden=!model
 $('timeBar').hidden=!model||!stage?.animated
 $('projection').hidden=$('clipSettings').hidden=!movie
 $('flips').hidden=movie
 $('subrow').hidden=!view
 $('links').replaceChildren();$('scope').textContent=''
 $('ribbon').hidden=true
 stage?.visibility(model)
 art.classList.toggle('model',model)
 if(!movie)film.pause()
 busy(false);stamp++
}
function head(section,h,body,more='',num=''){
 $('category').textContent=section
 $('title').textContent=h
 $('blurb').textContent=body
 $('scope').textContent=more
 $('total').textContent=num
}
function flip(i,n,f,words='幅'){
 $('back').textContent='←　上一'+words;$('forward').textContent='下一'+words+'　→'
 $('count').textContent=two(i+1)+' / '+two(n)
 $('back').onclick=()=>f((i+n-1)%n)
 $('forward').onclick=()=>f((i+1)%n)
}
function fitPanel(){
 if(tab==='studio')return
 const still=tab==='compare',p=still?plate:$('screen')
 const [w,h]=still?angle.size:(data.takes[take].stereo?[2016,1104]:[1920,1080])
 const choice=still?eye:pupil
 const mono=(still?device==='Stereo':data.takes[take].stereo)&&choice!=='both'
 const ratio=w/h/(mono?2:1)
 art.classList.toggle('vertical',ratio<1.12)
 const span=Math.min(art.clientWidth,art.clientHeight*ratio)
 p.style.width=span+'px';p.style.height=span/ratio+'px'
 p.style.setProperty('--sw',mono?'200%':'100%')
 p.style.setProperty('--sx',mono&&choice==='right'?'-100%':'0')
 if(!still)film.controls=!mono
}
new ResizeObserver(fitPanel).observe(art)
function align(){
 const f=reverse()
 plate.style.setProperty('--pct',f/10+'%')
 plate.classList.toggle('single',f===0||f===1000)
 plate.classList.toggle('old',f===1000)
 plate.classList.toggle('current',f===0)
 for(let b of $('fraction').children)selected(b,+b.dataset.key===(f===1000?1000:!f?0:500))
 $('drag').setAttribute('aria-valuetext','旧版 '+Math.round(f/10)+'%，新版 '+Math.round(100-f/10)+'%')
}
$('drag').oninput=align
const eyes=[['left','左眼'],['both','双眼'],['right','右眼']]
function loadShot(){
 const k=pose+(day?'Day':'')
 const letter=site.id==='Letter'
 $('old').alt=letter?'H35 回信构图调整前':'H34 实景'
 $('current').alt=letter?'H35 回信构图调整后':'H35 实景'
 $('leftTag').textContent=letter?'调整前':'H34　改前'
 $('rightTag').textContent=letter?'调整后':'H35　改后'
 const dest=angle.roots.map(s=>s+k+'.jpg')
 const id=++stamp
 busy(true);plate.style.visibility='hidden'
 const pairs=dest.map((src,j)=>{
    const img=$(j?'current':'old')
    img.src=src
    return img.decode()
 })
 Promise.all(pairs).then(()=>{
    if(stamp!==id)return
    busy(false);plate.style.visibility='visible'
 }).catch(e=>{if(stamp===id)fail(e)})
 fitPanel();align()
 for(let [j,src] of dest.entries()){
    const link=jumps((letter?(j?'调整后':'调整前'):(j?'H35':'H34'))+' 原图 ↗',src,true)
    link.target='_blank';link.rel='noopener'
 }
}
let outsideFraction=500
function chooseView(s,key,keep=false){
 if(!s)s=sites[0]
 const swap=s!==site
   // The return star is drawn at the far left. A half-and-half
   // comparison conceals the entire new stroke on this view.
   if(swap&&s.id==='Letter'){
      outsideFraction=reverse()
      $('drag').value=0
   }else if(swap&&site.id==='Letter')$('drag').value=outsideFraction
 site=s
 const seal=site.id==='Seal',letter=site.id==='Letter'
 if(!keep)day=s.light
 if(swap||!keep)eye='both'
 const choices=seal?[['Desk','夜 · 键鼠'],['Touch','夜 · 触控'],['Dye','昼 · 染穗']]:[['Desk','桌面'],['Touch','竖屏'],['Stereo','模拟 XR']]
 const devices=choices.filter(([k])=>!!layouts[site.id+'/'+k])
 if(!devices.some(([k])=>device===k))device='Desk'
 angle=layouts[keyOf(site)]
 const list=site.scenes.filter(s=>angle.frames.includes(s.key))
 if(!list.some(q=>q.key===key))key=list.find(q=>q.key===site.lead)?.key||list[0].key
 pose=key
 const info=list.find(q=>q.key===key)
 const daylight=!seal&&angle.frames.includes(key+'Day')
 if(!daylight)day=0
 target('compare')
 $('tagline').textContent=letter?list.length+' 个时刻　·　回信构图':data.draft?'内部机位核查':data.check.pairs.toLocaleString('en-US')+' 组　·　原机位实录'
 menu('chapters',sites.map(s=>[s.id,s.deck]),site.id,k=>chooseView(sites.find(s=>s.id===k)))
 menu('modePick',devices,device,k=>{
    device=k;eye='both';chooseView(site,pose,true)
 })
 menu('eyePick',device==='Stereo'?eyes:[],eye,k=>{eye=k;chooseView(site,pose,true)})
 menu('timePick',!daylight?[]:[['day','昼'],['night','夜']],day?'day':'night',k=>{day=+(k==='day');chooseView(site,pose,true)})
 menu('fraction',[[1000,letter?'调整前':'旧'],[500,'对照'],[0,letter?'调整后':'新']],!reverse()?0:reverse()===1000?1000:500,k=>{$('drag').value=k;align()})
 const special=angle.inside.includes(pose+(day?'Day':''))
 const map=angle.size[0]+' × '+angle.size[1]
 const motion=site.id==='Wick'
 const code=letter?'两次都低头约 9°。按 ← → 看动作，点「对照」拖动分隔线看同一时刻。':motion?'片中 '+(+pose/30).toFixed(2)+' 秒，第 '+pose+' 帧。用翻页按钮或左右键逐帧看动作，左右拖动查同一时刻。':seal?'键鼠与触控实走，按连星后的同一时刻配对。':special?'细节检查机位，镜头进入了角色碰撞边界。':'同坐标、同视线与时刻的实机检查机位。'
 const position=list.indexOf(info)
 head(info.group,info.title,info.caption,code+(device==='Stereo'?' 双眼由 IWER 模拟。':''),map)
 if(motion)jumps('从这里看原片 →',()=>{
    startMovie(0)
    film.currentTime=64
    sync()
    film.play().catch(fail)
 })
 else if(letter)jumps('看双眼回信 →',()=>{
    const reel=data.takes.findIndex(q=>q.stereo)
    if(reel<0)return
    startMovie(reel)
    const cue=info.key.endsWith('Out')?'对岸认星':'一笔唤游衡'
    const j=data.takes[reel].marks.findIndex(q=>q[1]===cue)
    if(j>=0)$('indices').children[j].click()
 })
 else if(info.model)jumps('转看模型 →',()=>showModel(info.model))
 else jumps('转看游衡 ↗',data.gallery+'#Kun')
 loadShot()
 const group=[...new Set(list.map(v=>v.group))]
 const sel=$('subsets');sel.replaceChildren()
 for(let name of group)create('option',sel,name).value=name
 sel.value=info.group
 sel.onchange=()=>chooseView(site,list.find(v=>v.group===sel.value).key,true)
 $('subrow').hidden=group.length===1
 const subset=list.filter(v=>v.group===info.group)
 menu('indices',subset.map(s=>[s.key,s.title]),pose,x=>chooseView(site,x,true))
 flip(position,list.length,i=>chooseView(site,list[i].key,true))
 $('edition').textContent=letter?'本组对照 H35 同一轮的两次实机检查，视角与光照相同。左右翻看分段采样。完整动作在「御剑行迹」。':'拖动分隔线对照改前与改后。H34 与 H35 使用同一组检查镜头，其中一些近景超出步行范围。按 ← → 翻页，按 F 切换全屏。'
 settle()
}
function settle(){
 const list=$('indices'),b=list.querySelector('[aria-pressed=true]')
 if(b){
    const top=b.getBoundingClientRect().top-list.getBoundingClientRect().top
    if(top<0||top+b.offsetHeight>list.clientHeight)list.scrollTop+=top-12
 }
 const bar=$('chapters'),x=bar.querySelector('[aria-pressed=true]')
 if(x){
    const left=x.getBoundingClientRect().left-bar.getBoundingClientRect().left
    if(left<0||left+x.offsetWidth>bar.clientWidth-16)bar.scrollLeft+=left-12
 }
}
const folders=[
 ['雕铸',['Seal','Pedestal','Tapestry']],
 ['市井',['Honey','Hare','Carp']],
 ['星仪',['Vault','Orrery','Dawn','Frost']],
 ['入海',['Gateway','Tide']],
 ['四时案',['Silk','Treatise','Peach','Lotus','Harvest','Snow']]
]
const keylist=folders.flatMap(a=>a[1])
const stroke=paper(data.marks[1],pen=>{memory=pen;showModel('Seal')})
$('sketch').onclick=()=>{stage?.pause();stroke()}
async function showModel(which){
 try{
    select=which
    target('studio')
    const id=stamp
    const k=which+(quality==='compact'?'-compact':'')
    const e=entries[k],seal=which==='Seal'
    // Reserve the actual timeline before decoding heavy local GLBs.
    // A fast second tap must stay over the same item, even on a phone.
    $('timeBar').hidden=!e.duration
    $('run').disabled=$('seek').disabled=true
    const [title,desc,idSite,move]=craft[select]
    const group=folders.find(t=>t[1].includes(select))
    art.classList.remove('vertical')
    $('tagline').textContent='十八组器物　·　三十六件 GLB'
    menu('chapters',folders.map(q=>[q[0],q[0]]),group[0],f=>showModel(folders.find(q=>q[0]===f)[1][0]))
    menu('indices',group[1].map(key=>[key,craft[key][0].split(' · ').at(-1)]),which,showModel)
    menu('quality',[['full',seal?'展开':'精细'],['compact',seal?'归位':'简化']],quality,value=>{quality=value;showModel(which)})
    const angles=[['front','正面'],['edge','侧面'],['back','背面'],['top','俯看']]
    menu('aspect',angles,'front',s=>{stage?.orient(s);for(let b of $('aspect').children)selected(b,b.dataset.key===s)})
    flip(keylist.indexOf(which),keylist.length,i=>showModel(keylist[i]),'件')
    const caption=seal&&memory?'当前展示本页新刻的笔迹。下载后可在常用三维软件中继续查看。':which==='Tapestry'?'转动时剖开近侧壁，露出内壁上的海天图。俯看或下载可见完整四壁。':which==='Silk'?'展台上将册页和绢轴移近。下载保留书案上的原始间距。':'独立模型使用展灯。游戏光照与交互请看实景。'
    const [first,last]=title.split(' · ')
    head(first,last,desc,caption,quality==='full'?'01　/　02':'02　/　02')
    $('meshNote').textContent=e.total.toLocaleString('en-US')+' 三角面'
    const item=sites.find(s=>s.id===idSite)
    jumps('看游戏实景 →',()=>seal?chooseView(sites[0],'detailUi'):chooseView(item,move))
    if(seal&&memory){
       const down=jumps('下载亲笔 GLB',async()=>{
          down.disabled=true
          try{await stage.save()}catch(e){fail(e)}finally{down.disabled=false}
       })
       jumps('恢复原笔',()=>{memory=null;showModel('Seal')},true)
    }else{
       const link=jumps('下载 GLB ↓',data.files+e.name,true)
       link.download=e.name
    }
    $('edition').textContent='拖动环视，滚轮或双指缩放。暂停动作后，点「素胎」看起伏，点「线框」查网格，再按一次还原。下载保留器物本色。'
    $('sketch').hidden=true
    settle();busy(true)
    if(!stage)stage=createStage()
    if(!await stage.choose(k,memory)||id!==stamp)return
    $('run').disabled=$('seek').disabled=false
    $('sketch').hidden=!seal
    busy(false)
 }catch(e){fail(e)}
}
function tc(t){return Math.floor(t/60)+':'+two(Math.floor(t%60))}
// Both local films were recorded at 30 Hz. Use the middle of a frame
// for seeking, not a codec boundary. Source ledger numbering starts at 0.
function frameCount(){
 return Number.isFinite(film.duration)?Math.max(1,Math.round(film.duration*30)):0
}
function frameAt(t){
 return Math.min(frameCount()-1,Math.max(0,Math.floor(t*30+1e-5)))
}
function goStill(number){
 const n=frameCount()
 if(!n)return
 film.pause()
 film.currentTime=(Math.min(n-1,Math.max(0,number))+.5)/30
 sync()
}
function countAt(t){
 const j=frameAt(t),s=j<0?'':'帧 '+j+' / '+(frameCount()-1)
 if($('frameNo').textContent!==s)$('frameNo').textContent=s
 $('prevStill').disabled=j<1
 $('nextStill').disabled=j<0||j===frameCount()-1
}
function sync(){
 if(tab!=='ride')return
 const t=film.currentTime
 countAt(t)
 const time=tc(t)
 if(time!==lastTime){$('tc').textContent=time;lastTime=time}
 $('head').value=Math.max(0,frameAt(t))
 $('head').setAttribute('aria-valuetext',time+'，帧 '+$('head').value)
 const cues=data.takes[take].marks
 let at=0
 for(let [i,[start]] of cues.entries())if(t>=start-.03)at=i
 if(at!==eventId){
    eventId=at
    for(let [i,b] of Array.from($('indices').children).entries())selected(b,i===at)
    settle()
 }
}
function startMovie(i){
 const current=data.takes[i]
 const changed=take!==i||!film.getAttribute('src')
 take=i
 target('ride')
 $('tagline').textContent='实机录制　·　按节点回看'
 menu('chapters',data.takes.map((t,j)=>[j,t.title]),take,startMovie)
 head(current.stereo?'双眼模拟':'桌面游戏',current.title,current.note,current.stereo?'使用 IWER 模拟双眼，未使用实体头显录制。':'按操作节点跳转。录制采用固定时间步，帧率数据请看独显实测。')
 if(changed){
    pupil='both'
    film.pause()
    film.defaultPlaybackRate=film.playbackRate=1
    selected($('quarter'),false)
    film.src=current.src
    film.replaceChildren()
    if(current.vtt)for(let [j,name] of current.vtt.entries()){
       const track=create('track',film)
       track.kind='subtitles';track.label=j?'English':'简体中文';track.srclang=j?'en':'zh';track.src=name
    }
    film.load()
 }
 jumps('单独打开 ↗',current.src)
 jumps('返回实景',()=>chooseView(site,pose,true),true)
 eventId=-1
 menu('indices',current.marks.map(([t,name],j)=>[j,tc(t)+'　'+name]),-1,j=>{
    film.currentTime=current.marks[j][0]
    sync();if(film.paused)film.play().catch(fail)
 })
 menu('movieEye',current.stereo?eyes:[],pupil,s=>{
    pupil=s;fitPanel()
    for(let b of $('movieEye').children)selected(b,b.dataset.key===s)
 })
 $('head').max=Math.max(1,frameCount()-1)
 $('edition').textContent=(current.stereo?'单眼回放用下方时间条。':'点「入山试玩」亲自画星。')+'逗号、句号逐帧查看，帧号从 0 开始。'
 fitPanel();sync()
}
$('play').onclick=()=>{if(film.paused)film.play().catch(fail);else film.pause()}
$('head').oninput=()=>{if(frameCount())film.currentTime=(+$('head').value+.5)/30;sync()}
$('prevStill').onclick=()=>goStill(frameAt(film.currentTime)-1)
$('nextStill').onclick=()=>goStill(frameAt(film.currentTime)+1)
$('quarter').onclick=()=>{
 film.playbackRate=film.playbackRate===.25?1:.25
 selected($('quarter'),film.playbackRate===.25)
}
film.onratechange=()=>selected($('quarter'),film.playbackRate===.25)
film.ontimeupdate=film.onseeked=sync
film.onplay=film.onpause=()=>{
 $('play').textContent=film.paused?'播放':'暂停';selected($('play'),!film.paused);sync()
}
film.onloadedmetadata=()=>{$('head').max=Math.max(1,frameCount()-1);sync()}
film.onerror=()=>{if(tab==='ride')fail(film.error)}
async function fullscreen(){
 try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await art.requestFullscreen()
 }catch(e){
    $('edition').textContent='这个浏览器不支持全屏。可以用原图链接查看。'
 }
}
document.onfullscreenchange=()=>{for(let id of ['wide','wideModel','wideFilm'])$(id).textContent=document.fullscreenElement?'退出':'全屏'}
for(let id of ['wide','wideModel','wideFilm'])$(id).onclick=fullscreen
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||$('write').open||['SELECT','INPUT','VIDEO'].includes(e.target.tagName))return
 if(e.code==='KeyF'){fullscreen();e.preventDefault()}
 if(tab==='compare'||tab==='studio'){
    if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
       $(e.code==='ArrowRight'?'forward':'back').click();e.preventDefault()
    }
 }
 if(tab==='ride'&&(e.code==='Period'||e.code==='Comma')){
    e.preventDefault();$(e.code==='Period'?'nextStill':'prevStill').click()
 }
 if(tab==='ride'&&e.code==='Space'&&e.target===document.body){e.preventDefault();$('play').click()}
})
function act(m){
 if(m==='studio')showModel(select)
 else if(m==='ride')startMovie(take)
 else chooseView(site,pose,true)
}
$('enter').href=data.games
for(let b of document.querySelectorAll('nav button'))b.onclick=()=>act(b.dataset.mode)
const first=location.hash.slice(1)
const [chapter,detail,mode,side]=first.split('/')
const start=sites.find(q=>q.id===chapter)
if(start&&detail){
 const light=detail.endsWith('Day')
 const key=light?detail.slice(0,-3):detail
 if(layouts[start.id+'/'+mode])device=mode
 day=Number(light)
 chooseView(start,key,true)
 if(device==='Stereo'&&['left','right'].includes(side)){
   eye=side
   chooseView(start,key,true)
 }
}else if(first==='art'||first==='studio')showModel('Seal')
else if(chapter==='ride'||chapter==='xr'){
 startMovie(chapter==='xr'?Math.max(0,data.takes.findIndex(k=>k.stereo)):0)
 if(chapter==='xr'&&['left','right'].includes(mode))$('movieEye').querySelector('[data-key="'+mode+'"]')?.click()
 if(/^\d{1,6}$/.test(detail||'')){
    const initial=take,jump=()=>{if(take===initial&&tab==='ride')goStill(+detail)}
    if(frameCount())jump()
    else film.addEventListener('loadedmetadata',jump,{once:true})
 }
}
else if(craft[first])showModel(first)
else chooseView(sites.find(q=>q.id===first)||site)
