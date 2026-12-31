'use strict'
const takes=__TAKES__
const $=k=>document.getElementById(k),views=[$('v0'),$('v1')],images=[$('j0'),$('j1')]
let english=new URLSearchParams(location.search).get('lang')==='en'
const say=(cn,en)=>english?en:cn
const text=(id,s)=>{$(id).textContent=s}
const flag=(key,state)=>$(key).setAttribute('aria-pressed',!!state)
const d=n=>String(n).padStart(3,'0')
let name='Return',take=takes.Return,i=97,eye=1,speed=.5,active=false,token=0,stamp=0,request=0
const labels={
 Return:[
 [46,'落地','Touchdown'],[83,'回环','Arc'],[97,'柱前','Approach'],[98,'过柱','Clear post'],
 [131,'接剑','Catch'],[146,'对鞘','Align'],[183,'入鞘','Seat'],[195,'落至身侧','At the hip'],[203,'步行','Walk'],[217,'回望','Finish']],
 Draw:[
 [0,'起手','Begin'],[6,'侧提','Lift'],[14,'抬腕','Raise'],[24,'转向','Turn'],
 [29,'贴栏','At the rail'],[30,'近裁检查','Near plane'],[31,'离栏','Clear rail'],[38,'离鞘','Draw'],[62,'落脚','Mount'],[118,'起飞','Fly']]
}
function pose(){
 const dual=eye===2,ratio=(dual?2016:1008)/1104
 $('comp').dataset.eye=eye
 for(let v of views){
    const box=v.closest('.frame')
    const h=Math.min(box.clientHeight,box.clientWidth/ratio)
    v.parentElement.style.height=h+'px'
    v.parentElement.style.width=ratio*h+'px'
 }
 for(const [k,j]of ['left','right','both'].entries())flag(j,k===eye)
}
function paths(){
 for(let [k,item]of take.views.entries()){
    $('movie'+k).setAttribute('href',item.path+'stereo.mp4')
    let q='',drawing=false
    for(let [index,val]of item.frames.entries()){
       if(!Number.isFinite(val)){drawing=false;continue}
       q+=(drawing?' L':' M')+(1000*index/(take.count-1)).toFixed(3)+' '+(67-62*val/take.peak).toFixed(3)
       drawing=true
    }
    $('line'+k).setAttribute('d',q)
 }
}
function chart(){
 $('scrub').max=take.count-1
 $('scrub').value=i
 text('index',d(i)+' / '+d(take.count-1)+'  ·  '+(i/take.fps).toFixed(2)+' s')
 $('marker').setAttribute('transform','translate('+(1000*i/(take.count-1)).toFixed(2)+' 0)')
 for(let b of $('cues').children)b.setAttribute('aria-pressed',+b.dataset.frame===i)
 for(let [k,item]of take.views.entries()){
    const q=item.frames[i],a=$('a'+k)
    text('p'+k,q==null?'—':(name==='Return'?q.toFixed(3)+' m':(100*q).toFixed(2)+' cm'))
    const sharp=!active&&item.stills.includes(i)
    const f=item.path+(sharp?'at'+i+'.jpg':'stereo.mp4#t='+((i+.15)/take.fps).toFixed(6))
    a.href=f
    a.textContent=sharp?say('原帧 ↗','JPEG ↗'):say('影片 ↗','MP4 ↗')
    if(sharp){
       if(images[k].getAttribute('src')!==f)images[k].src=f
       images[k].hidden=false
    }else images[k].hidden=true
 }
 text('play',active?say('暂停','Pause'):say('播放','Play'))
 flag('play',active)
 $('comp').dataset.frame=i
 $('comp').dataset.state=active?'playing':'paused'
}
function timing(){
 for(let v of views)v.playbackRate=speed
 for(const [k,val]of [['quarter',.25],['half',.5],['normal',1]])flag(k,speed===val)
}
function gap(message){
 $('warning').hidden=!message
 $('warning').textContent=message||''
}
function seek(n){
 i=Math.min(take.count-1,Math.max(0,Math.round(n)))
 stamp++;active=false
 cancelAnimationFrame(request)
 for(let v of views){
    v.pause()
    // A fractional frame inside the interval avoids round-off near a cut.
    if(v.readyState>=1)v.currentTime=(i+.144)/take.fps
 }
 chart()
}
function animate(){
 if(!active)return
 const old=views[0],now=views[1]
 if(now.ended||now.currentTime>=(take.count-.05)/take.fps){seek(take.count-1);return}
 const next=Math.min(take.count-1,Math.floor(now.currentTime*take.fps+1e-4))
 if(next!==i){i=next;chart()}
 if(!old.seeking&&Math.abs(old.currentTime-now.currentTime)>1.52/take.fps){
    old.currentTime=now.currentTime
 }
 request=requestAnimationFrame(animate)
}
async function play(){
 if(active){seek(i);return}
 gap('')
 if(i>=take.count-1)seek(0)
 const current=++stamp
 for(const v of views){
   v.muted=true;v.playbackRate=speed
   if(v.readyState>=1)v.currentTime=(i+.07)/take.fps
 }
 active=true;chart()
 try{
   await Promise.all(views.map(v=>v.play()))
   if(current===stamp&&active)animate()
 }catch(e){
   if(current!==stamp)return
   seek(i)
   gap(say('请把视频放回原目录，或单独打开影片。仍可点选原帧。','Keep the videos beside their records or open a movie separately. Original stills remain available.'))
 }
}
function choose(mode){
 name=mode;take=takes[name]
 const record=++token
 gap('')
 for(const [k,v]of views.entries()){
   v.pause()
   v.onloadedmetadata=()=>{
      if(record!==token)return
      if(v.videoWidth!==2016||v.videoHeight!==1104||Math.abs(v.duration*take.fps-take.count)>.2){
          gap(say('影片尺寸或时长与记录不吻合。','Video dimensions or duration differ from the ledger.'))
          return
      }
      if(!active)v.currentTime=(i+.144)/take.fps
      v.dataset.take=name
   }
   v.removeAttribute('data-take')
   v.onerror=()=>{if(record===token)gap(say('未能打开影片，请检查解压目录或选择下方原帧。','Video unavailable. Check the folder or choose a saved frame.'))}
   v.src=take.views[k].path+'stereo.mp4';v.load()
 }
 flag('Return',name==='Return');flag('Draw',name==='Draw')
 $('comp').dataset.action=name
 paths();seek(name==='Return'?97:30);copy();timing();pose()
}
function copy(){
 document.documentElement.lang=say('zh-CN','en')
 document.title=say('循星实测 · 叩天门','In motion · Cloud Gate')
 for(const node of document.querySelectorAll('[data-en]')){
    if(!node.dataset.zh)node.dataset.zh=node.textContent
    node.textContent=say(node.dataset.zh,node.dataset.en)
 }
 for(const [key,a,b]of [['step0','上一帧','Previous frame'],['step1','下一帧','Next frame'],['scrub','逐帧查看','Seek to frame'],['book','动作','Sequences']]){
    $(key).setAttribute('aria-label',say(a,b))
 }
 text('lang',say('EN','中文'))
 $('lang').setAttribute('aria-label',say('English','简体中文'))
 for(const link of document.querySelectorAll('a[href]')){
    const address=link.getAttribute('href').split('?')[0]
    if(['先看这里.html','五曜留影.html'].includes(address))link.setAttribute('href',address+say('','?lang=en'))
 }
 const back=name==='Return'
 text('measure',take.count+say(' 帧',' frames')+'　'+take.fps+' fps')
 text('name',back?say('剑过廊柱','Passing the post'):say('花下出鞘','At the railing'))
 text('lead',back?say('在第 97 帧看剑柄和木柱，再前进一帧。剑尖划过栏前，提示框让开回剑的弧线。继续播放，看剑入鞘后如何退到身侧。','Watch the hilt and pillar between frames 97 and 98. The hint clears the returning blade. Play on to follow the sheathed sword to the hip.'):
    say('看右眼第 30 帧。旧版护手几乎贴住视线下缘，新版先提剑越过低栏，再向脚下落。切换左右眼，比较剑鞘的位置。','Inspect the right eye at frame 30. The old guard reaches the bottom edge. The new blade rises over the rail and settles at the foot. Switch eyes to compare the scabbard.'))
 text('detail',back?say('曲线与画面下的数字表示剑柄在相邻帧之间移动的距离。横轴从第 0 帧起。暂停时，标有「原帧」的画面直接使用编码前的双眼截图。','Distance the hilt moved since the previous frame. Frame numbers start at zero. Paused frames marked JPEG show the original stereo captures.'):
    say('曲线表示两眼画幅内最近剑具顶点的前向深度。没有可测顶点时留空。数据在编码前采集，单眼切换不改变读数。','The curve shows the closest depth of an in-frame blade or sheath vertex across both eyes. Gaps indicate no such vertex. Switching eyes does not change the readings.'))
 $('cues').replaceChildren()
 for(const [n,cn,en]of labels[name]){
   const b=document.createElement('button'),a=document.createElement('small')
   b.textContent=say(cn,en);a.textContent=d(n);b.append(a)
   b.dataset.frame=n;b.onclick=()=>seek(n)
   $('cues').append(b)
 }
 const titles=back?[['回环时最大步长','Peak hilt step'],['视差单帧变化峰值','Peak disparity step'],['提示区相交眼次','Cue overlaps']]:
    [['穿过近裁面的三角形','Clipped triangles'],['最近顶点深度','Nearest vertex'],['低于 15 厘米的眼次','Eye views under 15 cm']]
 $('stats').replaceChildren()
 const label=document.createElement('label')
 label.textContent='H35.1　→　H35.2';$('stats').append(label)
 titles.forEach(([cn,en],index)=>{
    const p=document.createElement('p'),v=document.createElement('span'),prior=document.createElement('em')
    prior.textContent=take.measures[0][index]
    v.append(prior,' → ',take.measures[1][index]);p.append(say(cn,en),v)
    $('stats').append(p)
 })
 text('explain',back?say('第 136 帧回到脚下，第 183 帧入鞘，第 195 帧随鞘退到身侧。最后 22 帧步行，脚下无剑。','The blade returns at frame 136, seats at 183 and reaches the hip at 195. It stays out of view for 22 walking frames.'):
    say('旧版只在一个眼次遇到近裁。单独重绘被裁部分时，四重抗锯齿下仅涉及底边 3 个像素。','The original near-plane issue affected one eye at one instant. A separate four-sample raster check found coverage on three bottom-edge pixels.'))
 $('notes').replaceChildren()
 const notes=[
 ['两版使用相同操作、时间步长和双眼机位。视频为电脑上的 IWER 双眼模拟。帧率是逐帧录制的时间基准，实际头显尚未测试。','The two runs share inputs, simulation steps and eye poses in IWER on a PC. The export cadence sets playback time. No physical headset was tested.'],
 ['浏览器同时解码两支影片时可能相差少量帧。精确对比请暂停并切到原帧。「←」「→」切换单帧，空格播放或暂停。','Two decoders can drift during playback. Pause on an original JPEG for a precise comparison. Use the arrow keys to step and Space to play or pause.'],
 ['回环阶段用剑柄的世界位置计算步长。只在双眼连续看得到剑柄的相邻帧计算水平视差的变化。提示框包括透明留白，相交只代表可能挡住提示的几何范围。','Step uses the hilt’s world position during the turn. Disparity changes use consecutive frames where both eyes can see the hilt. Cue rectangles include transparent margins, so overlap is a conservative geometric test.'],
 ['召剑的 6 个三角形来自第 30 帧右眼，近裁面约在 5.2 厘米处。顶点最小深度和三角形跨面的判定分别计算。这里的目标是减少近眼遮挡，无法据此判断佩戴舒适度。','Six triangles meet the right-eye near plane at frame 30 of the old draw. The plane is about 5.2 cm away. Triangle intersections and vertex depths are independent checks. Neither establishes headset comfort.']
 ]
 for(const pair of notes){const p=document.createElement('p');p.textContent=pair[+english];$('notes').append(p)}
 chart()
}
$('Return').onclick=()=>choose('Return')
$('Draw').onclick=()=>choose('Draw')
$('play').onclick=play
$('step0').onclick=()=>seek(i-1)
$('step1').onclick=()=>seek(i+1)
$('scrub').oninput=e=>seek(+e.target.value)
$('lang').onclick=()=>{english=!english;copy()}
for(const [k,val]of [['quarter',.25],['half',.5],['normal',1]])$(k).onclick=()=>{speed=val;timing()}
for(const [k,j]of ['left','right','both'].entries())$(j).onclick=()=>{eye=k;pose()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)seek(i)})
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.target.closest('input'))return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek(i+(e.key==='ArrowLeft'?-1:1))}
 if(e.code==='Space'&&!e.target.closest('button,a,summary')){e.preventDefault();play()}
})
new ResizeObserver(pose).observe(document.querySelector('.projection'))
choose(location.hash==='#Draw'?'Draw':'Return')