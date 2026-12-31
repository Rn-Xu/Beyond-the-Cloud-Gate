import {display} from './studyinspect34'
const data=__DETAILS__,id=k=>document.getElementById(k)
const entries=(s,fn)=>Array.from(document.querySelectorAll(s)).forEach(fn)
let en=new URL(location).searchParams.get('lang')==='en',mode=0,day=false,sun=true,layout='Desk',path='Ride',n=0,drawing
let object='Censer'
const pair=(cn,english)=>en?english:cn,word=(row,k=0)=>row[k+Number(en)]
const set=(k,v)=>id(k).textContent=v
const active=(element,flag)=>element.setAttribute('aria-pressed',!!flag)
function button(label,fn){
 const o=document.createElement('button')
 o.type='button';o.textContent=label;o.onclick=fn
 return o
}
function toggle(group,key){
 entries('#'+group+' button',b=>active(b,b.value===key))
}
function frame(a,i,src,text){
 id(a).href=src
 const image=id(i)
 image.alt=text
 if(image.getAttribute('src')!==src)image.src=src
}
const modes=[0,1,3,7,15]
function page(){
 const k=Number(id('page').value),p=data.phases[k],title=mode===4&&k>=5&&k<8?pair('金光画圆','A circle of light'):word(p)
 const asset='Chamber/Paper/leaf'+modes[mode]+'p'+k+(day?'Day':'')+'.jpg'
 set('folio',pair('卷内　','PLATE  ')+String(k+1).padStart(2,'0')+' / 11')
 set('elapsed',data.seconds[k].toFixed(2)+' s')
 set('moment',title)
 set('meaning',k>=5&&k<8?word(data.guidance[mode]):word(p,2))
 active(id('day'),day)
 set('day',day?pair('看夜景','Night'):pair('看日景','Daylight'))
 id('page').setAttribute('aria-valuetext',title)
 frame('paperLink','sky',asset,title+' '+word(data.guidance[mode]))
 entries('#lamps button',(b,i)=>{
    b.classList.toggle('lit',i<mode);active(b,i===mode-1)
    b.setAttribute('aria-label',word(data.seasons[i])+(i<mode?pair(' 已点亮',' lit'):pair(' 未点亮',' unlit')))
 })
 active(id('clear'),mode===0)
}
for(const d of [-1,1])id(d>0?'next':'prev').onclick=()=>{const p=id('page');p.value=(Number(p.value)+d+11)%11;page()}
id('page').oninput=page
id('day').onclick=()=>{day=!day;page()}
function showSeason(i){mode=i;id('page').value=6;page()}
id('clear').onclick=()=>showSeason(0)
const {views}=data
for(const [object,cn,eng] of [['jade','梅瓶','Plum'],['smoke','香炉','Censer']])for(let i=0;i<12;i++){
 const a=i*30+'°'
 views.push([object+'Turn'+i,cn+' · '+a,eng+' · '+a,
   '环绕机位，每步转 30°。从不同侧面核对轮廓、背面与遮挡。',
   'Orbit in 30° steps. Inspect the profile, rear faces and overlapping parts.'])
}
let selected=0
function compare(){
 const row=views[selected],k=row[0]+(sun?'Day':'')+'.jpg'
 const source=(edition)=>'Chamber/'+edition+'/'+layout+'/'+k
 const {width:w,height:h}=data.dims[layout]
 id('duo').style.aspectRatio=w+' / '+h
 id('duo').style.setProperty('--ratio',w/h)
 for(const [a,i,v]of [['old','before','H33'],['new','after','H34']])frame(a,i,source(v),v+' '+word(row,1))
 id('clearance').hidden=!data.close[layout].includes(k.slice(0,-4))
 set('size',w+' × '+h)
 set('remark',word(row,3))
 id('point').value=String(selected)
 active(id('sun'),sun);set('sun',sun?pair('看夜景','Night'):pair('看日景','Daylight'))
 toggle('platform',layout)
}
id('point').onchange=e=>{selected=Number(e.target.value);compare()}
id('sun').onclick=()=>{sun=!sun;compare()}
id('wipe').oninput=e=>id('duo').style.setProperty('--stop',e.target.value+'%')
for(const d of [-1,1])id(d>0?'nextFrame':'prevFrame').onclick=()=>{selected=(selected+views.length+d)%views.length;compare()}
entries('#platform button',b=>b.onclick=()=>{layout=b.value;compare()})
function renderState({key,light,layers,faces,visible,opened}){
 object=key
 const q=data.props[key]
 toggle('tools',key)
 set('objkey',pair('器物','OBJECT')+'　0'+(['Censer','Plum','Pair'].indexOf(key)+1))
 set('objtitle',word(q));set('objNote',word(q,2));set('scale',word(q,4))
 set('count',(light?pair('轻量','Compact'):pair('标准','Standard'))+' · '+faces.toLocaleString('en-US')+pair(' 三角面',' triangles'))
 set('expansion',Math.round(opened*100)+'%')
 id('large').href='Chamber/'+key+'.glb';id('small').href='Chamber/'+key+'-compact.glb'
 const parts=id('parts')
 if(parts.dataset.group!==key||parts.dataset.lang!==String(en)){
    parts.replaceChildren(...layers.map(i=>button(word(data.layers[i]),()=>drawing.layer(i))))
    parts.dataset.group=key;parts.dataset.lang=String(en)
 }
 for(let [i,o]of Array.from(parts.children).entries())active(o,visible.includes(layers[i]))
}
function initialize(){
 if(drawing)return
 try{drawing=display(__ASSETS__,renderState)}
 catch(err){
    id('rescue').hidden=false
    console.warn('WebGL',String(err))
    drawing={choose(k){object=k;this.refresh()},refresh(){renderState({key:object,light:false,layers:[],visible:[],faces:0,opened:0});set('count','GLB')},place(){},reset(){}}
    drawing.refresh()
 }
}
entries('#tools button',b=>b.onclick=()=>{initialize();drawing.choose(b.value,true)})
entries('#poses button',b=>b.onclick=()=>{initialize();drawing.place(b.value)})
id('home').onclick=()=>{initialize();drawing.reset()}
function journey(){
 const route=path==='Trip'?data.trip:path==='Ride'?data.journey:data.walk
 toggle('device',path)
 const row=route[n]
 set('meter',String(n+1).padStart(2,'0')+' / '+route.length)
 frame('link','ridePic','Chamber/'+path+'/'+row[0]+'.jpg',word(row,1))
 entries('#places button',(b,i)=>active(b,i===n))
 const note=path==='Trip'?word(row,3):path==='Ride'?pair('同一次模拟双眼飞行的过程帧，使用追踪手关节输入。进入二楼、收剑、走到案前、轻捏读卷、再召剑离开，最后返回庭院叩钟。','One simulated two-eye journey with tracked joint input. Fly in, sheathe the sword, walk to the desk, pinch to read, fly out and return to the court to sound the bell.'):
  pair('书室、西阁、东阁分别从各自入口附近开始。步行使用移动输入，读卷和点灯使用游戏内操作。卷面从全暗变为西阁两灯亮，再变为四灯齐明。','Three staged entrance positions. Walking and activation use the game controls. Reading the scroll reveals no lamps, then two in the west, then all four.')
 set('log',note)
}
function pathMenu(){
 const route=path==='Trip'?data.trip:path==='Ride'?data.journey:data.walk
 const panel=id('places')
 panel.replaceChildren(...route.map((r,i)=>{
    const b=button(word(r,1),()=>{n=i;journey()})
    const mark=document.createElement('span');mark.textContent=String(i+1).padStart(2,'0')
    b.prepend(mark)
    return b
 }))
 journey()
}
entries('#device button',b=>b.onclick=()=>{path=b.value;n=0;pathMenu()})
const take=id('take'),bar=id('head')
const measure=t=>String(Math.floor(t/60))+':'+String(Math.floor(t)%60).padStart(2,'0')
const steps=[['court','入庭','Court'],['air','飞向月梁','Approach'],['threshold','越檐入室','Enter'],['desk','绕剑归鞘','Sheathe'],['sheathed','走近书案','Walk'],['book','捏指展卷','Read'],['closed','回望门外','Turn'],['facingOut','召剑离开','Leave']]
const times=Object.fromEntries(data.take.events.map(([n,k])=>[k,n/data.take.rate]))
function updatePlayer(){
 const d=take.duration||data.take.frames/data.take.rate
 set('stamp',measure(take.currentTime)+' / '+measure(d))
 set('play',take.paused?pair('播放','Play'):pair('暂停','Pause'))
 bar.value=1000*take.currentTime/d
 bar.setAttribute('aria-valuetext',measure(take.currentTime))
 entries('#chapters button',(b,i)=>b.classList.toggle('current',take.currentTime+.025>=times[steps[i][0]]&&(i===steps.length-1||take.currentTime+.025<times[steps[i+1][0]])))
}
function player(){
 id('chapters').replaceChildren(...steps.map(s=>{
    const time=times[s[0]]
    const b=button(word(s,1),()=>{take.currentTime=time;take.play().catch(updatePlayer)})
    const stamp=document.createElement('span')
    stamp.textContent=measure(time);b.prepend(stamp)
    return b
 }))
 updatePlayer()
}
take.onplay=take.onpause=take.ontimeupdate=take.onloadedmetadata=updatePlayer
take.onclick=id('play').onclick=()=>{
 if(take.paused)take.play().catch(updatePlayer)
 else take.pause()
}
bar.oninput=()=>{take.currentTime=+bar.value*(take.duration||data.take.frames/data.take.rate)/1000}
entries('#eye button',b=>b.onclick=()=>{id('film').dataset.scope=b.value;toggle('eye',b.value)})
function language(){
 document.documentElement.lang=en?'en':'zh-CN'
 document.title=pair('案上乾坤 · 叩天门','A River in a Scroll · Beyond the Cloud Gate')
 set('language',en?'中文':'EN')
 entries('[data-en]',b=>{b.dataset.cn??=b.textContent;b.textContent=pair(b.dataset.cn,b.dataset.en)})
 id('lamps').replaceChildren(...data.seasons.map((s,i)=>button(word(s),()=>showSeason(i+1))))
 const list=id('point')
 list.replaceChildren(...views.map((r,i)=>new Option(String(i+1).padStart(2,'0')+'　'+word(r,1),String(i))))
 page();compare();pathMenu();player()
 if(drawing)drawing.refresh()
}
id('language').onclick=()=>{en=!en;language()}
language()
if(!window.IntersectionObserver)initialize()
else {
 const observer=new IntersectionObserver(e=>{
    if(e.some(x=>x.isIntersecting)){
       initialize()
       observer.disconnect()
    }
 },{rootMargin:'460px 0px'})
 observer.observe(id('stage'))
}
