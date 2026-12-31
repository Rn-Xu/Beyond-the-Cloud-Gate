import {createStage} from './studio35'
const data=__EXHIBIT__,texts=data.label,objects=texts.objects
const $=id=>document.getElementById(id)
const tr=(zh,en)=>english?en:zh
const num=k=>String(k).padStart(2,'0')
const tx=(id,s)=>{$(id).textContent=s}
const toggle=(id,v)=>{$(id).hidden=!v}
const selected=(b,v)=>b.setAttribute('aria-pressed',v?'true':'false')
const mp=matchMedia('(max-width:620px)')
let english=new URLSearchParams(location.search).get('lang')==='en'
let tab='Pear',view=mp.matches?'Touch':'Desktop',eye=0,lastView=view
let scene={Pear:'front',Light:'dawn'},item='Pear',compact=false,section=-1,split=25
let size=[1,1],serial=0,light='split',stage=null,pose='front',scale=0
const oldTitle=document.title
const stageName=()=>item+(compact?'-compact':'')
const options=(id,names,chosen,set)=>{
 const root=$(id)
 root.replaceChildren()
 for(const [key,zh,en] of names){
    const b=document.createElement('button')
    b.type='button';b.textContent=tr(zh,en);b.dataset.key=key
    selected(b,key===chosen)
    b.onclick=()=>set(key)
    root.append(b)
 }
}
function fillSelect(id,keys,chosen,change){
 const box=$(id)
 box.replaceChildren()
 for(const [key,d] of Object.entries(keys)){
    const node=new Option(d[+english],key)
    node.selected=key===chosen
    box.add(node)
 }
 box.onchange=()=>change(box.value)
}
function fail(error){
 tx('busy',tr('暂未载入。请保留展览文件夹的目录结构，使用支持 WebGL 2 的新版浏览器。','This view could not load. Keep the folders together and use a recent browser with WebGL 2.'))
 toggle('busy',true)
 console.error(String(error))
}
function localise(){
 document.documentElement.lang=english?'en':'zh-CN'
 document.title=tr(oldTitle,'Five Lights · Cloud Gate')
 for(let el of document.querySelectorAll('[data-en]')){
   if(el.dataset.zh===undefined)el.dataset.zh=el.textContent
   el.textContent=tr(el.dataset.zh,el.dataset.en)
 }
 tx('lang',tr('EN','中文'))
 $('lang').setAttribute('aria-label',tr('English','简体中文'))
 for(let [id,zh,en]of [
   ['prev','上一景','Previous'],['next','下一景','Next'],['scenes','视角','View'],['objects','展品','Exhibit'],
   ['model','拖动旋转，双指或滚轮缩放','Drag to orbit and pinch or scroll to zoom'],
   ['split','拖动分隔线','Drag to compare'],['seek','动画进度','Animation time'],['book','展览分区','Sections']
 ])$(id).setAttribute('aria-label',tr(zh,en))
 for(let link of document.querySelectorAll('a[href]')){
    if(!/先看这里|循星实测/.test(link.getAttribute('href')))continue
    const p=link.getAttribute('href').split('?')[0]
    link.setAttribute('href',p+(english?'?lang=en':''))
 }
}
function heading(id,count,theme,title,note){
 tx('count',id+' / '+count);tx('theme',theme);tx('name',title);tx('caption',note)
}
function path(key,side,device=view){
 const dest='Records/Axis/'+tab+'/'+device+'/'
 return dest+(tab==='Pear'?side+'/'+key:side.toLowerCase()+'-'+key)+'.jpg'
}
// Both exposures share the same crop in one-eye coordinates. Never
// magnify the divider, text, or adjacent eye of a stereo capture.
const crop={on:false,u:.5,v:.5,drag:null,key:'',label:''}
// The basket weave is below the fruit. The horizontal camera points
// closer to the rim than the portrait view does. These are fractions
// of the extra width/height exposed by 2x, not retouched images.
const details={
 weft:[[.5,.965],[.5,.69]],rim:[[.61,.705],[.915,.49]],
 slope:[[.976,.307],[.985,.426]],stalk:[[.532,.234],[.524,.381]],
 skin:[[.481,.402],[.513,.492]],tray:[[.509,.624],[.565,.55]],
 incise:[[.493,.61],[.487,.553]],lid:[[.467,.625],[.466,.519]],
 kettle:[[.516,.595],[.512,.531]],steam:[[.226,.438],[.055,.419]],
 stand:[[.534,.609],[.743,.568]],herbs:[[.57,.612],[.664,.571]],
 crown:[[.5,.283],[.5,.445]],entrance:[[.5,.208],[.5,.355]],
 bridge:[[.5,.2],[.5,.38]],table:[[.5,.105],[.5,.325]]
}
const limit=t=>Math.max(0,Math.min(1,t))
const plate=$('frame')
function magnify(){
 const stereo=view==='Stereo'
 for(const img of [$('old'),$('new')]){
    img.style.transformOrigin=stereo&&eye?'50% 0':'0 0'
    img.style.transform=crop.on?'translate('+(-crop.u*(stereo?50:100))+'%, '+(-crop.v*100)+'%) scale(2)':''
 }
}
function loupe(on){
 const idle=tr('放大 2×','Zoom 2×'),reset=tr('还原','Reset')
 const move=light==='split'?tr('拖图移动 · 拖线对照','Drag image or divider'):tr('拖图移动','Drag to pan')
 if(on&&!crop.on&&tab==='Pear'&&view!=='Stereo'){
    const start=details[scene.Pear]?.[view==='Touch'?1:0]
    if(start)[crop.u,crop.v]=start
 }
 crop.on=on;crop.drag=null
 if(!on)crop.u=crop.v=.5
 plate.classList.toggle('magnified',on)
 plate.classList.remove('moving')
 plate.tabIndex=on?0:-1
 const key=tr('方向键移动，Esc 还原','Arrow keys to pan, Esc to reset')
 plate.setAttribute('aria-label',on?key:tr('新旧实景','Matched views'))
 tx('mag',on?reset:idle)
 $('mag').title=on?key:idle
 selected($('mag'),on)
 tx('angle',on?'2× · '+move:crop.label)
 magnify()
}
plate.addEventListener('pointerdown',e=>{
 if(!crop.on||crop.drag||e.button!==0||!e.isPrimary)return
 const rect=plate.getBoundingClientRect()
 const cut=light==='split'&&Math.abs(e.clientX-rect.left-rect.width*split/100)<=24
 crop.drag={id:e.pointerId,cut,u:crop.u,v:crop.v,x:e.clientX,y:e.clientY,w:rect.width,h:rect.height,start:split}
 plate.setPointerCapture(e.pointerId)
 plate.focus({preventScroll:true})
 if(!cut)plate.classList.add('moving')
 e.preventDefault()
})
plate.addEventListener('pointermove',e=>{
 const d=crop.drag
 if(!d||d.id!==e.pointerId)return
 const x=(e.clientX-d.x)/d.w,y=(e.clientY-d.y)/d.h
 if(d.cut){
    split=Math.round(100*limit(d.start/100+x))
    reveal()
 }else{
    crop.u=limit(d.u-x);crop.v=limit(d.v-y)
    magnify()
 }
})
for(const event of ['pointerup','pointercancel','lostpointercapture']){
 plate.addEventListener(event,e=>{
    if(crop.drag?.id!==e.pointerId)return
    crop.drag=null;plate.classList.remove('moving')
 })
}
$('mag').onclick=()=>{
 loupe(!crop.on)
 if(crop.on)plate.focus({preventScroll:true})
}
plate.addEventListener('keydown',e=>{
 if(!crop.on||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='Escape'){
    e.preventDefault();e.stopPropagation()
    loupe(false);$('mag').focus({preventScroll:true});return
 }
 if(e.target!==plate)return
 const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key]
 if(!delta)return
 e.preventDefault();e.stopPropagation()
 crop.u=limit(crop.u+delta[0]/8);crop.v=limit(crop.v+delta[1]/8)
 magnify()
})
function frame(){
 if(tab==='Art')return
 const box=$('stage'),stereo=view==='Stereo',w=stereo?1008:size[0],h=size[1]
 const s=Math.min(box.clientWidth/w,box.clientHeight/h)
 $('frame').style.width=Math.round(w*s)+'px'
 $('frame').style.height=Math.round(h*s)+'px'
 for(let img of [$('old'),$('new')]){
    img.style.width=stereo?'200%':'100%'
    img.style.left=stereo&&eye?'-100%':'0'
 }
 magnify()
}
function reveal(){
 const v=light==='before'?100:light==='after'?0:split
 $('frame').style.setProperty('--cut',v+'%')
 toggle('oldTag',v>17);toggle('newTag',v<83)
 toggle('divider',light==='split');toggle('split',light==='split')
 $('split').value=split
 $('original').href=path(scene[tab],light==='before'?'Before':'After')
 for(let b of $('picture').children)selected(b,b.dataset.key===light)
}
function setScene(key,mode=false){
 if(tab==='Art')return
 const world=tab==='Light',device=view,keys=Object.keys(texts[tab])
 if(!keys.includes(key))key=keys[0]
 scene[tab]=key
 const label=texts[tab][key],index=keys.indexOf(key)
 const orbit=key.startsWith('round')
 const intro=world?tr('拖动分隔线，核对两版相同机位下的山色、薄雾和水光。部分视角的差异只有几个像素。','Drag the divider across the mist, water and ridges. Some matched views differ by only a few pixels.'):
    orbit?tr('每次转过 22.5 度，镜头与灯芯保持同样的距离。能数清八片绢面和十二瓣灯座吗？','These views circle the lantern in 22.5° steps at a constant radius. Look for eight panels and twelve lobes.'):
    tr('看清八片灯面的接缝，再把视角转到灯座。昼夜各有独立的场景光照。','Look for the eight silk seams and then the mount. Day and night are lit in the scene.')
 heading(num(index+1),num(keys.length),world?tr('山海拾景','Landscapes'):tr('棲霞樹舍','Tree house'),label[+english],label[2+Number(english)]||intro)
 size=device==='Desktop'?(world?[1600,900]:[1920,1080]):device==='Stereo'?[2016,1104]:[393,852]
 tx('number',num(index+1)+' / '+num(keys.length))
 $('scenes').value=key
 if(orbit){
    const degree=+key.slice(5)
    if(!mode)$('around').value=degree
    tx('degrees',+$('around').value*22.5+'°')
 }else{$('around').value=0;tx('degrees','—')}
 for(let b of $('tiles').children)selected(b,b.dataset.key===key)
 const n=++serial
 toggle('busy',false)
 const imgs=[$('old'),$('new')]
 for(let i=0;i<2;i++){
    const side=i?'After':'Before'
    imgs[i].src=path(key,side)
    imgs[i].alt=label[+english]+' · '+(i?'H35.2':'H35.1')
 }
 // Keep the two halves paired even if image decoding finishes out of order.
 $('frame').style.visibility='hidden'
 Promise.all(imgs.map(o=>o.decode())).then(()=>{
    if(serial!==n)return
    if(imgs.some(o=>o.naturalWidth!==size[0]||o.naturalHeight!==size[1]))throw Error('Unexpected view dimensions')
    $('frame').style.visibility='visible'
    frame()
    $('frame').dataset.shot=key
    $('frame').dataset.device=device
 }).catch(e=>{if(serial===n)fail(e)})
 const lab=device==='Stereo'?tr('模拟双眼','IWER')+' '+(eye?'R':'L'):device==='Touch'?tr('竖屏模拟','Touch layout'):tr('桌面','Desktop')
 const token=tab+'/'+key+'/'+device
 crop.label=lab+'  ·  '+(device==='Stereo'?1008:size[0])+' × '+size[1]
 loupe(crop.on&&crop.key===token)
 crop.key=token
 tx('caption2',world?tr('相同光照与投影。这里选取室外 13 景，完整 27 个测试视角和原始读数随包提供。','Matched lighting and projection. Thirteen exterior views selected from 27 recorded poses.'):
    tr('取自实时场景。灯具含高处机位，桌面与竖屏的局部细节用长焦观察。双眼为模拟原始视野。','In-engine views. Some lamp cameras are elevated. Table details use magnification on flat screens only. Stereo keeps the simulated field of view.'))
 tx('swap',world?tr('看树屋灯具　→','Explore the lantern  →'):index>=16&&index<28?tr('拆看竹篮　→','Inspect the tray  →'):tr('拆开雪梨灯　→','Inspect the model  →'))
 reveal()
}
function still(){
 const world=tab==='Light'
 if(world&&view==='Stereo')view='Desktop'
 let devices=[['Desktop','桌面','Desktop'],['Touch','竖屏','Portrait']]
 if(!world)devices.push(['Stereo','模拟双眼','Stereo'])
 options('devices',devices,view,s=>{view=s;if(!world)lastView=s;still()})
 toggle('eyes',view==='Stereo')
 options('eyes',[[0,'左眼','Left eye'],[1,'右眼','Right eye']],eye,s=>{eye=s;still()})
 fillSelect('scenes',texts[tab],scene[tab],setScene)
 toggle('orbital',!world)
 const tiles=world?['dawn','peach','market','valley']:['front','under','tray','incise']
 $('tiles').replaceChildren()
 for(const key of tiles){
    const b=document.createElement('button')
    const img=document.createElement('img')
    b.dataset.key=key;b.title=img.alt=texts[tab][key][+english]
    img.src=path(key,'After','Touch')
    b.append(img);b.onclick=()=>setScene(key);$('tiles').append(b)
 }
 options('picture',[['before','旧景','Before'],['split','对照','Compare'],['after','新景','After']],light,v=>{light=v;reveal();loupe(crop.on)})
 setScene(scene[tab])
}
function localMotion(){
 const active=$('run').getAttribute('aria-pressed')==='true'
 tx('run',active?tr('暂停动作','Pause'):tr('播放动作','Play'))
 let surface=$('model').dataset.surface
 $('meshNote').dataset.study=surface==='clay'?tr('素胎','Clay'):surface==='wire'?tr('线框','Wire'):''
}
const inPieces=()=>item==='Pear'||item==='Willow'
function assemble(){
 if(!stage||tab!=='Art'||!inPieces()||stage.active!==stageName())return
 stage.examine(section,scale/100)
 $('disperse').value=section<0?scale:0
 tx('spread',section<0?scale+'%':tr('独看','Isolated'))
 for(let b of $('parts').children)selected(b,+b.dataset.key===section)
}
function glb(){
 const text=objects[item],key=stageName(),asset=data.model[key]
 const id=Object.keys(objects).indexOf(item)
 heading(num(id+1),num(Object.keys(objects).length),inPieces()?tr('新作 · 棲霞樹舍','New · Tree house'):tr('山中器物 · H35','Collection · H35'),text[+english],text[2+Number(english)])
 fillSelect('objects',objects,item,k=>{section=-1;scale=0;item=k;glb()})
 options('angles',[['front','正面','Front'],['edge','侧面','Side'],['back','背面','Back'],['top','俯看','Top'],['base','仰看','Base']],pose,k=>{
    pose=k;stage?.orient(k)
    for(let b of $('angles').children)selected(b,b.dataset.key===k)
 })
 options('quality',[[false,'完整模型','Full'],[true,'轻量模型','Compact']],compact,k=>{compact=k;glb()})
 toggle('assemblies',inPieces())
 options('parts',item==='Willow'?[[-1,'整篮','Whole'],[0,'竹编','Weave'],[1,'缠口','Rim'],[2,'底层','Lower'],[3,'上层','Upper'],[4,'手中山梨','Ripe pear']]:[[-1,'整灯','Whole'],[3,'承灯座','Socket'],[2,'吊环与灯纽','Links'],[1,'卷檐铜箍','Rims'],[0,'梨花绢罩','Shade'],[4,'绦结与缨穗','Tassel']],section,k=>{
    section=k;scale=0;assemble()
    pose=item==='Willow'?(k===1||k===2?'top':'front'):k===3||k===1?'base':'front'
    stage?.orient(pose)
    for(const b of $('angles').children)selected(b,b.dataset.key===pose)
 })
 $('glb').setAttribute('href',data.files+asset.file)
 $('glb').download=asset.file
 tx('faces',asset.count.toLocaleString('en-US')+tr(' 三角面',' triangles'))
 tx('angle',tr('拖动旋转　·　双指或滚轮缩放','Drag to orbit  ·  Pinch or scroll to zoom'))
 tx('studioNote',item==='Willow'?tr('展台沿用游戏里十一枚梨的实际落点。拖动滑杆可以看清上下两层如何相互承托。','At rest, all eleven pears use their in-game positions. Separate the layers to see how they support one another.'):item==='Pear'?tr('离线展台使用原始网格和独立照明。绢面织纹和随风明灭的灯光请看实景。','Original mesh in studio lighting. See the in-game views for the woven shader and flicker.'):
    tr('H35 留存的模型。独立布光，可在素胎或线框模式下查看结构。','An original H35 export under studio lighting. Use Clay or Wire to inspect its contours.'))
 const n=++serial
 toggle('busy',true);tx('busy',tr('正在点灯…','Preparing the stage…'))
 try{
    if(!stage)stage=createStage()
    stage.visibility(true)
 }catch(e){fail(e);return}
 $('model').style.visibility='hidden'
 if(!inPieces())delete $('model').dataset.part
 stage.choose(key).then(ok=>{
   if(!ok||n!==serial)return
   assemble()
   stage.orient(pose);localMotion()
   $('model').style.visibility='visible';toggle('busy',false)
   $('stage').dataset.exhibit=key
 }).catch(e=>{if(n===serial)fail(e)})
}
function choose(next){
 tab=next
 const art=tab==='Art'
 if(art&&crop.on)loupe(false)
 if(tab==='Pear')view=lastView
 options('book',[['Pear','灯下对照','In the room'],['Art','三维展台','Models'],['Light','山海留影','Landscapes']],tab,choose)
 document.body.classList.toggle('art',art)
 document.body.dataset.page=tab
 for(const el of ['art','artBar','model','meshNote'])toggle(el,art)
 for(const el of ['frame','still','stillBar'])toggle(el,!art)
 if(!art){
    if(stage){stage.pause();stage.visibility(false)}
    toggle('timeBar',false)
    still()
 }else glb()
}
function shift(d){
 if(tab==='Art')return
 const list=Object.keys(texts[tab])
 const i=list.indexOf(scene[tab])
 setScene(list[(i+d+list.length)%list.length])
}
$('prev').onclick=()=>shift(-1)
$('next').onclick=()=>shift(1)
$('disperse').oninput=e=>{scale=+e.target.value;section=-1;assemble()}
$('around').oninput=e=>setScene('round'+(+e.target.value%16),true)
$('split').oninput=e=>{split=+e.target.value;reveal()}
$('swap').onclick=()=>{const n=Object.keys(texts.Pear).indexOf(scene.Pear);item=tab==='Pear'&&n>=16&&n<28?'Willow':'Pear';section=-1;scale=0;choose(tab==='Pear'?'Art':'Pear')}
$('lang').onclick=()=>{english=!english;localise();choose(tab)}
new ResizeObserver(frame).observe($('stage'))
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input, select, canvas'))return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();shift(e.key==='ArrowLeft'?-1:1)}
})
new MutationObserver(localMotion).observe($('run'),{attributes:true,attributeFilter:['aria-pressed']})
new MutationObserver(localMotion).observe($('model'),{attributes:true,attributeFilter:['data-surface']})
localise()
const marker=decodeURIComponent(location.hash.slice(1))
if(Object.hasOwn(objects,marker)){item=marker;choose('Art')}
else if(Object.hasOwn(texts.Light,marker)){scene.Light=marker;choose('Light')}
else {if(Object.hasOwn(texts.Pear,marker))scene.Pear=marker;choose('Pear')}
