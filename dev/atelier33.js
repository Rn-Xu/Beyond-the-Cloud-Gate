import {display} from './moonorbit33'
const id=k=>document.getElementById(k),els=k=>Array.from(document.querySelectorAll(k))
const {shots,route,depth}=__DETAILS__
const camera=id('view'),track=id('fstep'),dev=id('size'),slider=id('cut')
let segment=0,bay=0,day=true,eyes='left'
function pad(n){return String(n).padStart(2,'0')}
const press=(el,on)=>el.setAttribute('aria-pressed',String(on))
function put(a,path){
   if(a.id==='fullOld'||a.id==='fullNew'){
      id(a.id==='fullOld'?'old':'new').src=path
   }else a.querySelector('img').src=path
   a.href=path
}
function show(){
 const media=dev.value,[name,title,desc]=shots[bay],path='Court/'+media+'/'+name+(day?'Day':'')+'.jpg'
 id('duo').className=media
 const dimension={desk:'1920 × 1080',stereo:'2016 × 1104',portrait:'393 × 852'}[media]
 put(id('fullOld'),path.replace('Court/','Court/Old/'))
 put(id('fullNew'),path)
 camera.value=String(bay)
 press(id('sun'),day);press(id('night'),!day)
 id('pose').textContent=dimension+'　·　'+desc
 document.querySelectorAll('[data-pose]').forEach(b=>press(b,b.dataset.pose===name))
 divide()
}
function divide(){
 id('duo').style.setProperty('--split',slider.value+'%')
 id('duo').querySelector('.old').hidden=+slider.value<17
 id('duo').querySelector('.new').hidden=+slider.value>83
 slider.setAttribute('aria-valuetext','旧版占 '+slider.value+'%，新版占 '+(100-slider.value)+'%')
}
function shift(n){bay=(shots.length+n)%shots.length;show()}
for(const [i,[name,title]]of shots.entries()){
 camera.add(new Option(pad(i+1)+'　'+title,i))
 if(['front','center','close','left','gate','inside','flank','sill','end','sign','court'].includes(name)){
   const btn=document.createElement('button');btn.dataset.pose=name;btn.textContent=title;btn.onclick=()=>shift(i);id('jump').append(btn)
 }
}
slider.oninput=divide
camera.onchange=()=>shift(+camera.value)
dev.onchange=show
id('sun').onclick=()=>{day=true;show()}
id('night').onclick=()=>{day=false;show()}
id('next').onclick=()=>shift(bay+1);id('back').onclick=()=>shift(bay-1)
const scene=id('pair')
function compare(e){
 const box=scene.getBoundingClientRect()
 slider.value=String(Math.round(100*Math.min(1,Math.max(0,(e.clientX-box.left)/box.width))))
 divide()
}
scene.onpointerdown=e=>{if(e.button!==0)return;scene.setPointerCapture(e.pointerId);compare(e)}
scene.onpointermove=e=>{if(scene.hasPointerCapture(e.pointerId))compare(e)}
function fly(n=segment){
 segment=(n+route.length)%route.length
 track.value=String(segment)
 const [p,title,description]=route[segment]
 id('reading').className=id('flight').className='duet '+eyes
 for(let s of ['Old','New'])put(id('lift'+s),'Court/Ride/'+s+p+'.jpg')
 id('fcap').textContent=description
 els('[data-eye]').forEach(btn=>press(btn,btn.dataset.eye===eyes))
}
for(const [i,[name,title]] of route.entries())track.add(new Option(pad(i+1)+'　'+title,i))
track.onchange=()=>fly(+track.value)
id('fprev').onclick=()=>fly(segment-1);id('fnext').onclick=()=>fly(segment+1)
els('[data-eye]').forEach(btn=>btn.onclick=()=>{eyes=btn.dataset.eye;fly()})
function pane(i){
 const [range,letter]=depth[i]
 for(const key of ['Old','New'])put(id('w'+key),'Court/Fit/'+key+range+'.png')
 ;[...id('depth').children].forEach((b,k)=>press(b,k===i))
 id('wcaption').textContent=letter
}
for(const [[range],i]of depth.map((e,i)=>[e,i])){
 const b=document.createElement('button')
 b.textContent=range+' 米';b.onclick=()=>pane(i);id('depth').append(b)
}
show();fly(route.findIndex(r=>r[0]==='hold4'));pane(0)
let loaded=false
function start(){
 if(loaded)return
 loaded=true
 try{display(__ASSETS__)}catch(e){
   console.error(e)
   id('spin').textContent='当前浏览器未能显示 WebGL 模型。可下载 GLB，或在下方继续查看实景。'
   id('glblink').href='Court/Moon.glb'
 }
}
const observer=new IntersectionObserver(list=>{if(list.some(e=>e.isIntersecting)){start();observer.disconnect()}},{rootMargin:'280px'})
observer.observe(id('stage'))
