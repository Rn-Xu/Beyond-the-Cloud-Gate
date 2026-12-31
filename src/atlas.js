// A painted chart, drawn from the game's own XZ axes. Screen labels
// have short leaders, so the house and the practice terrace can sit close.
import {PI,tau,abs,min,max,sin,cos,rng,clamp} from './base'
import {sites} from './locations'

const f=n=>+n.toFixed(1)
// Blend local offsets near the painted islands. Exact anchors coincide
// with their miniatures, and long flights move continuously between them.
function project(x,z,all){
 const position=(x,z)=>[45+.352*x+.058*z,57+.254*z]
 const [ox,oy]=position(x,z)
 let k=1/2500000,dx=0,dy=0
 all.forEach((a,i)=>{
    const [,,cx,cy]=landmarks[i], [px,py]=position(a.x,a.z)
    const weight=(1+(a.x-x)**2+(a.z-z)**2)**(-1.609)
    k+=weight;dx+=(cx/8.4-px)*weight;dy+=(cy/4.56-py+3.2)*weight
 })
 return [ox+dx/k,oy+dy/k]
}
export function fitAtlas(el){
 if(!el?.clientHeight)return
 const u=(840/456)*el.clientHeight/el.clientWidth
 el.style.setProperty('--ink-x',Math.sqrt(u).toFixed(4))
 el.style.setProperty('--ink-y',(1/Math.sqrt(u)).toFixed(4))
}
function ridge(x,y,w,h,r,near=false){
 const l=r(-.2,.23),pts=[]
 for(let i=0;i<=25;i++){
   let a=i/25,u=a*2-1
   const crown=1-abs(u)**2
   let k=crown**1.4*(1-.29*abs(u))*(1+.064*sin(7*i)+.052*sin(11*i))
   pts.push([f(w*u+h*.1*k*l),f(-h*k)])
 }
 const path='M'+pts.map(q=>q.join(',')).join('L')+'Z'
 let folds=''
 for(let i=2;i<=21;i+=1+(r()>.58?1:0)){
   const [u,v]=pts[i],bend=f(.17*w+u*.17)
   const dx=f(u+(.37*w-bend)*sin(i)+.14*w)
   folds+='<path d="M'+u+' '+v+' Q'+dx+' '+f(v*.76)+' '+f(u+bend*.32)+' '+f(v*.69)+' L'+f(u+.17*w)+' '+f(v*.55)+' '+f(u-.068*w)+' -1" stroke="'+(i%3?'#d0bb82':'#eff4d3')+'" fill="none" stroke-width="'+f(r(.37,1.65))+'" opacity="'+f(r(.157,.6))+'"/>'
 }
 return '<g transform="translate('+f(x)+' '+f(y)+')" opacity="'+(near?.94:.56)+'"><path d="'+path+'" fill="url(#a-rock)" stroke="#9bb6a0" stroke-width=".87"/><path d="'+path+'" fill="url(#a-lines)"/>'+folds+'</g>'
}
function mountainInk(){
 let r=rng(1377),ink=''
 for(let i=0;i<220;i++){
    ink+='<circle cx="'+f(r(0,840))+'" cy="'+f(r(0,432))+'" r="'+f(r(.24,1.41))+'" fill="'+(i%4?'#9bc6b4':'#ffe4a3')+'" opacity="'+f(r(.21,.78))+'"/>'
 }
 for(let [x,y,w,h,n] of [[-23,161,114,121,0],[52,196,77,133,1],[139,185,76,78,0],[234,109,54,73,0],
   [411,151,163,113,0],[502,151,55,108,1],[647,246,156,107,0],[787,208,98,142,0],[845,199,48,133,1],
   [72,427,147,123,0],[11,480,104,225,1],[170,504,121,122,1],[361,465,155,91,0],[558,443,125,97,0],[782,479,111,121,1]]){
   ink+=ridge(x,y,w,h,r,n)
 }
 for(let i=0;i<29;i++){
    const x=f(r(-110,750)),y=f(r(81,468)),k=f(r(.5,1.57))
    ink+='<use href="#a-mist" transform="translate('+x+' '+y+') scale('+k+')" opacity="'+f(r(.13,.58))+'"/>'
 }
 for(let [x,y,k] of [[121,107,.72],[267,36,.412],[556,195,.531],[710,102,.394],[114,368,.54],[777,187,.51],[631,62,.62]])ink+='<g transform="translate('+x+' '+y+') scale('+k+')"><use class="a-fit" href="#a-crane"/></g>'
 return ink
}
const defs=`<defs>
 <linearGradient id="a-stone" x1="0" y1="0" x2="0" y2="1">
  <stop stop-color="#39676a"/><stop offset=".53" stop-color="#15414c"/><stop offset="1" stop-color="#091f2f"/>
 </linearGradient>
 <linearGradient id="a-rock" x1="0" y1="0" x2=".33" y2="1">
  <stop stop-color="#86aba0"/><stop offset=".41" stop-color="#417172"/><stop offset="1" stop-color="#0d2e3c"/>
 </linearGradient>
 <linearGradient id="a-shell" x1="0" y1=".3" x2="1" y2="1">
  <stop stop-color="#d2c692"/><stop offset=".48" stop-color="#4b9c88"/><stop offset="1" stop-color="#173f4c"/>
 </linearGradient>
 <radialGradient id="a-dawn"><stop stop-color="#d7a15e" stop-opacity=".66"/><stop offset="1" stop-color="#b99468" stop-opacity="0"/></radialGradient>
 <pattern id="a-lines" width="4" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
  <path d="M0 0V12" fill="none" stroke="#082831" stroke-opacity=".42" stroke-width="1.46"/>
 </pattern>
 <g id="a-mist" fill="none" stroke="#bedfd0">
  <path d="M0 20H51Q64 20 68 15T88 11Q88 4 102 4Q117 3 118 10Q119 14 113 14H99M69 21H149M126 16H197" stroke-width="1.15"/>
  <path d="M21 27H141M89 17H103M173 23H211" stroke-width=".42"/>
 </g>
 <g id="a-crane" fill="#faedc3"><path d="M-31 -8 Q-5 -11 0 1 Q9 -14 42 -17 Q12 -8 0 6 Q-11 -3 -31 -8Z"/></g>
 <g id="a-pine" stroke="#aab286" stroke-width="1.46" fill="#255e59">
  <path d="M1 0l-4 -12 5 -6m-4 9 8 -3M-1 -13l-6 -3" fill="none"/>
  <path d="M-14 -15q2 -4 5 -3t9 4zM-3 -18q4 -6 8 -5t8 5zM2 -11q4 -4 8 -3t5 3z"/>
 </g>
 <g id="a-garden" stroke="#e9bd79" stroke-width="1.52" stroke-linejoin="round">
  <path d="M-30 -19Q-10 -19 0 -35Q11 -18 30 -19Q20 -15 20 -12H-20Q-23 -18 -30 -19Z" fill="#123442"/>
  <path d="M-21 0H21M-17 0V-13H17V0M-10 0V-13M10 0V-13M0 -39V-31M-27 -18Q0 -22 27 -18" fill="none"/>
  <path d="M-8 -9H8V-2H-8Z" fill="#e1b56b" stroke="none"/>
 </g>
 <g id="a-isle">
  <path d="M-46 3Q-29 -3 5 -4L46 3L32 11L25 10L21 21L11 23L1 38L-8 19L-26 14L-36 6Z" fill="url(#a-shell)" stroke="#f4d097" stroke-width="1"/>
  <path d="M-39 4L-21 6L-11 16M34 5L12 9L-1 31L-14 7M25 6L17 19M-26 9L-23 5H30" fill="none" stroke="#26535b" stroke-width="1.61"/>
  <path d="M-6 7L0 27M5 7L-1 16" fill="none" stroke="#decc98" stroke-width="1.21"/>
 </g>
 </defs>`
function ornament(i){
 if(i===7)return `<path d="M-5 -12Q-24 -19 -32 -7L-38 -2L-30 -3L-7 -9Q8 1 25 -8L40 -5L33 -12L26 -14Q25 -23 -1 -19Z" fill="#3bb8a7" stroke="#f3d39b" stroke-width="1.7"/><path d="M-16 -15Q-4 -34 16 -21L23 -13Z" fill="#103a45" stroke="#c19a61"/><use href="#a-garden" y="-32" transform="scale(.62)"/>`
 if(i===4)return `<path d="M0 3L-4 -34L0 -58L4 -34Z" stroke="#fff5c7" stroke-width="1.8" fill="#5ad7c8"/><path d="M-12 -12Q0 -6 12 -12L2 -3H-2Z" fill="#ffbf65"/>
 <path d="M-11 -30C42 -39 29 -58 -16 -45S-14 -22 17 -18" stroke="#f49c6e" stroke-width="1.7" fill="none"/>`
 if(i===1)return `<circle cy="-20" r="33" stroke="#e7c388" fill="none"/><circle cy="-20" r="30" stroke="#73d5bf" fill="none" stroke-dasharray="2 5"/><use href="#a-garden" y="-14" transform="scale(.86)"/><use href="#a-garden"/>`
 if(i===2)return `<path d="M0 0q-12 -15 -6 -30M-3 -7l13 -11m-19 4l-10 -7" fill="none" stroke="#a07158" stroke-width="5"/><g fill="#f79d97" stroke="#ffdfbd" stroke-width="1"><path d="M-29 -16q-3 -12 10 -11q-1 -18 14 -13q3 -8 12 -4q9 0 8 12q13 -2 10 7q10 9 -1 11q-11 4 -13 -4q-8 -1 -9 -7q-10 7 -18 3q0 9 -13 6"/><circle cx="-18" cy="-5" r="1.8"/><circle cx="34" cy="-11" r="2.4"/></g>`
 if(i===3)return `<g fill="none" stroke="#ffd284" stroke-width="1.5"><ellipse cy="-22" rx="21" ry="21"/><ellipse cy="-22" rx="13" ry="25" transform="rotate(34 0 -22)"/><ellipse cy="-22" rx="11" ry="28" transform="rotate(-50 0 -22)"/></g><path d="M0 -38L3 -25L12 -22L3 -19L0 -8L-3 -19L-12 -22L-3 -25Z" fill="#ffeba6"/>`
 if(i===6)return `<path d="M1 0Q-5 -11 3 -33M0 -21L-12 -32M0 -13L18 -24" stroke="#e1b16c" stroke-width="4" fill="none"/><path d="M-31 -24q-6 -14 11 -13q7 -20 23 -13q12 -7 22 9q14 1 9 14q-4 6 -14 5q-3 -6 -17 -7q-5 8 -13 0q-13 10 -21 5" fill="#eaba4d" stroke="#ffecad"/><path d="M-21 -23v10M23 -24v16" stroke="#e46342" stroke-width="3"/>`
 if(i===5)return '<use href="#a-garden"/><use href="#a-garden" x="22" y="3" transform="scale(.69)"/>'
 return '<use href="#a-garden"/>'
}
const landmarks=[
 // Plate centre in percent, miniature in viewBox pixels.
 [43,56,276,271],[49,34,486,163],[18,42,90,135],[81,49,694,169],
 [46,12,298,67],[38,86,385,331],[80,83,583,374],[12,86,124,322]
]
let drawing=''
export function atlasInk(){
 if(drawing)return drawing
 const mini=landmarks.map(([, ,x,y],i)=>'<g transform="translate('+x+' '+y+')"><g class="a-fit"><use href="#a-isle"/><use href="#a-pine" transform="translate(-29 0) scale(.64)"/><use href="#a-pine" transform="translate(26 0) scale(.76)"/>'+ornament(i)+'</g></g>').join('')
 let compass=''
 for(let i=0;i<12;i++)compass+='<path transform="rotate('+30*i+')" d="M0 -23V-28"/>'
 drawing=`<svg viewBox="0 0 840 456" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" fill="none" aria-hidden="true">${defs}
 <rect width="840" height="456" fill="url(#a-stone)"/><circle cx="686" cy="76" r="173" fill="url(#a-dawn)"/>
 <g transform="translate(686 76)"><circle class="a-fit" r="32" fill="#eed496" opacity=".87"/></g>${mountainInk()}
 <g fill="none" stroke-linecap="round">
 <path d="M385 331Q399 316 277 269 Q485 244 486 163Q448 36 298 67Q126 37 90 135 Q81 263 266 274 M486 163Q605 238 694 169 Q801 334 583 374 Q475 425 385 331Q266 382 124 322 Q42 255 90 135" stroke="#f1c678" stroke-width="1.76" stroke-dasharray="2 7"/>
 <path d="M690 178Q770 299 584 373" stroke="#7adfda" stroke-width="3.2" stroke-dasharray="8 12"/>
 <path d="M90 135Q148 61 298 67M276 271Q504 272 489 165" stroke="#ceba88" opacity=".41" stroke-width=".87"/>
 <g transform="translate(61 66)" stroke="#ffe2a9"><g class="a-fit"><circle r="23"/><circle r="32" stroke-width=".52"/>${compass}<path d="M0 -21L-5 9L0 5L5 9Z" fill="#fbd58a"/><path d="M0 9V19"/></g></g>
 <path d="M9 35V9H33M809 9H831V35M831 419V447H808M33 447H9V419" stroke="#e5c886" stroke-width="1.64"/>
 <path d="M16 23V16H24M816 16H824V23M824 433V440H816M24 440H16V433" stroke="#ffdb9e"/>
 </g>${mini}</svg>`
 return drawing
}
export function atlas(w,txt){
 const j=w.journey,r=w.realm
 const state=v=>v?txt('已共鸣','Awake'):null
 const labels=[txt('青竹试剑','Bamboo'),state(j.saved.has(1))||txt('鸣钟见龙','The bell'),
   r.has('seamoon')?txt('海月已归','Moon jellies'):j.saved.has(2)?txt('水底探殿','Sunken hall'):txt('下水寻珠','Pearl dive'),
   j.saved.has(3)?txt('点灯乘鲲','Ride the Kun'):txt('借风架桥','Raise a bridge'),state(j.saved.has(4))||txt('一线破封','Break the seal'),
   txt('书阁与西院','House & kiln'),txt('一笔长明','Lanterns'),txt('五曜醒鳌','Star ritual')]
 const extra=[{zh:'浮生院',en:'Manor',x:0,z:40},{zh:'长明洲',en:'Lantern Isle',x:89,z:99},{zh:'鳌背集',en:'Turtle Fair',x:-84,z:97}]
 const all=[...sites,...extra],near=all.map(({x,z})=>Math.hypot(x-j.pos.x,z-j.pos.z))
 const here=Math.min(...near)<18?near.indexOf(Math.min(...near)):-1
 const where=here===-1?txt('云海','Cloud sea'):txt(all[here].zh,all[here].en)
 const pins=all.map(({zh,en},i)=>{
   const [x,y]=landmarks[i]
   const tag=i===5?'house':i===6?'isle':i===7?'market':'visit="'+i+'"'
   const name=i===4?txt(zh,'Sword Peak'):txt(zh,en)
   return '<button class="pin'+(i!==0&&j.saved.has(i)||i===6&&r.has('wish')||i===7&&r.has('awaken')?' made':'')+'" data-'+tag+(here===i?' aria-current="location"':'')+' style="left:'+x+'%;top:'+y+'%"><b>'+name+'</b><small>'+labels[i]+'</small></button>'
 }).join('')
 const [x,y]=project(j.pos.x,j.pos.z,all)
 const me='<i id="me" title="'+txt('所在位置','Current location')+'" style="left:'+clamp(x,1.6,98.4)+'%;top:'+clamp(y,2.6,97.4)+'%;--heading:'+j.yaw+'rad"></i>'
 const progress=txt('天门','Gate')+' '+(j.saved.has(0)?'✓':'◇')+'　 '+txt('灵印 ','Seals ')+[2,3,4].filter(id=>j.saved.has(id)).length+' / 3　 '+txt('天钟','Bell')+' '+(j.saved.has(1)?'✓':'◇')
 const entry='<div class="atlas-head"><strong>'+txt('身在','At')+' · '+where+'</strong><span>'+progress+'</span></div>'
 const guide=(zh,en)=>'<p class="map-tip">'+txt(zh,en)+'</p>'
 const tip=r.kunMark&&!r.has('voyage')&&here===1&&!r.has('annals')&&!r.has('year')?
   guide('上正殿石阶，进门向右找莲台。二楼中央的书案上有《天门志》。','Climb the centre stair, then turn right inside the hall. Take the lotus to the book at the middle desk upstairs.'):
   r.kunMark&&!r.has('voyage')&&here!==3&&here!==6&&here!==1&&!r.has('annals')&&!r.has('year')?
   guide('游衡记得你。去天阙宫，乘莲台上楼。案上的《天门志》记着重逢的地方。','Take the lotus upstairs at Cloud Palace. Read the chronicles to find the Kun again.'):
   r.kunMark&&!r.has('voyage')&&(here===7||here===1||here===3)&&r.has('year')?
   guide('去摘星楼南渡口，面向云海画五角星。游衡会带着你的笔迹来接你。','Draw a star on the south pier at Star Pavilion. The Kun will bring your mark.'):
   r.kunMark&&!r.has('voyage')&&(here===7||here===1||here===3)&&r.has('annals')?
   guide('去摘星楼，西阁点春夏，东阁点秋冬。再到南渡口画星唤游衡。','Light the two lamps in each tower at Star Pavilion. Draw a star on the south pier.'):
   here===7?guide('左看桂月坊，右访千灯铺。沿街走到底，鳌首前是五曜阵。','Mooncakes on the left, lanterns on the right. The star altar lies at the end of the street.'):
   here===2?guide('在莲台前画 ○。绕到莲花背后，从一排灯笼下顺石阶走入水中。','Draw ○ and walk behind the lotus. Take the stairs into the water under the lanterns.'):
   here===3?guide('东、西两楼各有一座可乘的莲台。点亮四盏灯，到南边的渡口画 ○ 唤鲲。','Ride the lotus in each tower and light all four lamps. Draw ○ on the south pier for a ride.'):
   here===5?guide('进门摸摸半夏。左边楼梯下画猫耳，楼上轻拉朱卷。出西门可以制瓶。','Pet the cat. Trace M under the stairs or pull the red book upstairs. Go west for pottery.'):
   here===6?guide('沿着灯道走到银杏树下。提笔留下一盏灯，回家再看看屋檐。','Walk under the golden ginkgo and inscribe a lantern. Then look under the eaves back home.'):
   guide('点地名直达。御剑穿过圆门，收齐剑、花、星三印后，去天阙宫鸣钟。','Choose a destination. Fly through the gate and collect three seals, then ring the palace bell.')
 return entry+'<div id="diagram">'+atlasInk()+me+pins+'</div>'+tip
}
