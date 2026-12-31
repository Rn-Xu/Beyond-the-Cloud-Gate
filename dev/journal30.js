'use strict'
const id=x=>document.getElementById(x)
const html=(target,value)=>{id(target).innerHTML=value}
const fmt=(v,digits=0)=>v.toLocaleString('en-US',{maximumFractionDigits:digits,minimumFractionDigits:digits})
const two=n=>String(n).padStart(2,'0')
const text=(i,s)=>{id(i).textContent=s}
function player(root,tracks,at=0,start=0){
  html(root,'<div class="panel"><a class="stage" target="_blank" rel="noopener"><img alt=""><span>打开原图 ↗</span></a><div class="side"><div class="tabs" role="group" aria-label="选择视角或路线"></div><div class="steps" role="group" aria-label="选择画面"></div><p class="note" aria-live="polite"></p><div class="switch"><span class="index"></span><button aria-label="上一幅">←</button><button aria-label="下一幅">→</button></div></div></div>')
  const node=id(root),sel=name=>node.querySelector(name)
  const tabs=sel('.tabs'),stops=sel('.steps'),stage=sel('.stage'),photo=sel('img')
  let track=-1,phase=at
  const btn=(parent,label,action)=>{
     const button=document.createElement('button')
     button.type='button';button.innerHTML=label;parent.append(button)
     button.addEventListener('click',action)
  }
  const mark=(group,k)=>Array.from(group.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===k)))
  function move(q){
     const poses=tracks[track][1],n=poses.length
     phase=(q+n)%n
     const [name,note,file]=poses[phase]
     photo.alt=tracks[track][0]+' · '+name
     stage.href=file;photo.src=file
     sel('.note').textContent=note;mark(stops,phase)
     sel('.index').textContent=two(phase+1)+'　/　'+two(n)
  }
  function switchTrack(q){
     if(track===q)return
     track=q;mark(tabs,q);stops.replaceChildren()
     tracks[q][1].forEach(([name],i)=>btn(stops,'<i>'+two(i+1)+'</i>'+name,()=>move(i)))
     move(phase)
  }
  tracks.forEach(([t],i)=>btn(tabs,t,()=>switchTrack(i)))
  sel('.switch button:first-of-type').onclick=()=>move(phase-1)
  sel('.switch button:last-of-type').onclick=()=>move(phase+1)
  node.addEventListener('keydown',ev=>{
     if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){ev.preventDefault();move(phase+(ev.key==='ArrowRight'?1:-1))}
  })
  switchTrack(start)
}
const channels=['中文桌面','英文触控','模拟双眼'].map((title,i)=>[title,data.gesture.map(v=>[v[0],v[1],v[2+i]])])
player('story',channels,9,2)
if(data.walk){
   id('pass').hidden=false
   if(data.keys){
      const [walk,fly,festival]=data.keys
      html('keycheck','首页按空格进入浮生院时，<a href="'+data.keysBefore+'">原来同时触发起飞</a>，<a href="'+data.keysAfter+'">现在双脚落在桥面</a>。用 <a href="'+walk+'">空格进院</a>，用 <a href="'+fly+'">E 御剑入山</a>，用 <a href="'+festival+'">Enter 进集市</a>。对照了重复按键和点击入口后的状态，再次按键还能起飞或接手御剑。<a href="Records/threshold.json">按键记录</a>')
   }
   player('ramble',[['进屋与下水',data.walk],['飞剑收放',data.blade]])
}
if(data.access){
   const {water,reach}=data.access
   id('wading').hidden=false
   html('wading','照花汀两侧入水口，桌面检查 '+fmt(water[0].samples)+' 个位置，竖屏检查 '+fmt(water[1].samples)+' 个位置。所测路线都有支撑，未发现阻塞。另有 '+fmt(reach.land)+' 次自由降落。通行检查不覆盖每一处角落，门框、家具、树干、栏杆等实物仍会挡住去路。<a href="Records/waterline.json">桌面入水口</a>　<a href="Records/waterline-m.json">竖屏入水口</a>　<a href="Records/freeflight.json">自由飞行</a>')
}
function mark(pts,label,colour){
  return '<figure><svg role="img" aria-label="'+label+'的笔迹" viewBox="-20 -20 296 296"><circle cx="128" cy="128" r="142" fill="none" stroke="#9ebebc" opacity=".35" stroke-width="2"/><polyline fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="5" stroke="'+colour+'" points="'+pts.map(p=>p.join(',')).join(' ')+'"/><circle r="9" cx="'+pts[0][0]+'" cy="'+pts[0][1]+'" fill="'+colour+'"/></svg><figcaption>'+label+'</figcaption></figure>'
}
const signed=data.signatures
const signlabel=signed?'重画之后，游衡记得哪一笔':'你画的星，落在哪里'
const signnote=signed?'首次赠星后，沿长街再走一次，在供盘前逆向画一颗倾斜的星。保存再重载，剑上是新星，游衡保留的仍是最初收到的 49 个点。图形按存档重绘，圆点标出起笔。':'桌面和竖屏分别记录了 49 个点。把剑上首次保存的点与游衡收到的逐个比较，两次都全部相同。图形按存档绘制，圆点标出起笔。'
const f=signed?[signed.a,signed.b]:data.trace
const links=signed?'<div class="links"><a href="'+signed.pictures[1]+'">第二次画阵 ↗</a><a href="'+signed.pictures[3]+'">新的剑印 ↗</a><a href="Records/signature32-frames.json">存档对照 ↗</a></div>':''
html('strokes','<div><h3>'+signlabel+'</h3><p>'+signnote+'</p>'+links+'</div><div class="stamp">'+mark(f[0],signed?'游衡 · 初赠':'桌面','#f7c174')+mark(f[1],signed?'剑印 · 重画':'竖屏','#83e2d2')+'</div>')
function table(columns,rows){
    const row=(r,kind)=>'<tr>'+r.map(v=>'<'+kind+'>'+v+'</'+kind+'>').join('')+'</tr>'
    return '<div class="metrics"><table><thead>'+row(columns,'th')+'</thead><tbody>'+rows.map(r=>row(r,'td')).join('')+'</tbody></table></div>'
}
function showWind(){
   const w=data.wind,pairs=w.pairs,pick=id('pick-wind'),seam=id('reveal'),canvas=id('ridge')
   const topics=[...new Set(pairs.map(p=>p.group))]
   let serial=0,current=0
   const expose=()=>{
      const v=Number(seam.value)
      canvas.style.setProperty('--split',v+'%')
      seam.setAttribute('aria-valuetext','左侧 H31 占 '+v+'%，右侧 H32 占 '+(100-v)+'%')
      canvas.querySelector('.former').hidden=v*canvas.clientWidth/100<77
      canvas.querySelector('.later').hidden=(100-v)*canvas.clientWidth/100<77
   }
   async function swap(i){
      const token=++serial
      const ix=current=(i+pairs.length)%pairs.length
      const item=pairs[ix],group=item.group
      pick.value=String(ix)
      canvas.setAttribute('aria-busy','true')
      text('wind-count',two(ix+1)+' / '+pairs.length)
      Array.from(id('choose-wind').children).forEach(button=>button.setAttribute('aria-pressed',String(group===button.textContent)))
      const images=item.file.map((src,j)=>{
          const n=new Image()
          n.alt=item.title+' · H3'+(1+j)
          n.src=src;return n
      })
      try{
         await Promise.all(images.map(n=>n.decode()))
         if(token!==serial)return
         id('layers').replaceChildren(images[1],images[0])
         id('wind-left').href=item.file[0];id('wind-right').href=item.file[1]
         text('mirror-note',item.note)
         const q=item.poses[0]
         html('wind-meta',(q.night?'夜间':'白天')+'　·　游戏时刻 '+fmt(q.time,3)+' 秒　·　机位 '+q.eye.map(v=>fmt(v,2)).join(' / ')+' 米　 <a href="Records/wind-frames.json">机位与原图校验值 ↗</a>')
         canvas.dataset.pair=item.key
         expose()
      }catch(e){
         if(token!==serial)return
         id('layers').replaceChildren()
         text('mirror-note','未能读取整组原图，请确认已解压 Gallery 文件夹。')
         text('wind-meta','')
         canvas.dataset.pair=''
      }finally{
         if(token===serial)canvas.setAttribute('aria-busy','false')
      }
   }
   for(const topic of topics){
      const button=document.createElement('button'),opt=document.createElement('optgroup')
      opt.label=topic
      button.type='button';button.textContent=topic
      button.onclick=()=>swap(pairs.findIndex(q=>q.group===topic))
      id('choose-wind').append(button)
      pairs.forEach((q,i)=>{if(q.group===topic)opt.append(new Option(q.title,String(i)))})
      pick.append(opt)
   }
   id('wind-prev').onclick=()=>swap(current-1);id('wind-next').onclick=()=>swap(current+1)
   pick.onchange=()=>swap(+pick.value)
   window.addEventListener('resize',expose)
   seam.oninput=expose;swap(0)
   const [old,now,mobile]=w.stats
   html('stone-hint','可落脚的 14 座山中，12 座重塑了山脊。桌面与轻量模型共检查 '+w.grove.branch+' 处木枝连接、'+w.grove.stone+' 段树根。每段根都贴到石面。另对照 '+w.samples+' 个固定机位，扫描 '+w.sky.scans+' 组云雾亮度。<a href="Records/canopyFinal32.json">根系记录</a>　<a href="Records/skyFinal32.json">云雾记录</a>')
   const frames=w.coverage.reduce((s,q)=>s+q.compared,0)
   html('fins-hint','同样的 '+old.frames+' 帧里，旧版在 '+old.missFrames+' 帧中漏掉了鳍或护甲的动态形变。现在只裁掉完全离开视野的部分，桌面和竖屏各自检出 '+now.lost+' 和 '+mobile.lost+' 次遗漏。把画外的鳍加回去再画，三种视图共对照 '+fmt(frames)+' 帧，像素一致。<a href="Records/matchS32-draws.json">桌面</a>　<a href="Records/matchS32m-draws.json">竖屏</a>　<a href="Records/matchS32xr.json">双眼</a>')
   const labels=['桌面','竖屏模拟']
   player('journey',w.trails.map((r,i)=>[labels[i],r.stills.map(v=>[v.title,v.note,v.file])]),7)
   text('arc-notes','这张原帧里，剑尖的轮廓压在树干上。从侧面看，两者仍相隔约 '+fmt(w.arc.circle*100,1)+' 厘米。回放共 '+w.arc.frames+' 帧，剑尖参考点到木面最近约 '+fmt(w.arc.gap*100,1)+' 厘米。拖到「避让」附近，可以看到剑移向眼前，侧面看会变小。近观页保留了这个变化。')
   html('tree-report','从山图的鳌背集落点起步，使用游戏的移动、转头、降落与御剑指令，每步为 1/60 秒，连续记录。逐帧测试实体剑、鞘对松干与山石的相交，未计透明剑气、松针和两步之间的瞬态。另在 14 座山顶上方分别设定初始位置再降落。<a href="Records/peaks32.json">桌面山顶 ↗</a>　<a href="Records/peaksTouch32.json">竖屏山顶 ↗</a>')
   html('ridge-data',table(['视图','连续步数','总路程','松下单程步行','回到起点相差','剑鞘射线命中','山顶落脚'],w.trails.map(({tag,trail:t},i)=>[
       '<a href="Records/'+tag+'-path.json">'+labels[i]+' ↗</a>',fmt(t.steps),fmt(t.meters,1)+' m',fmt(t.ground,2)+' m',
       fmt(t.home*100,1)+' cm',t.hits+' / '+fmt(t.touches),w.ledger[i].peaks+' / 14'
   ])))
   html('turn-times',table(['版本','标题就绪','首个双眼画面','首圈最慢帧','首圈新增着色程序','次圈最慢帧'],w.clock.map(([ready,first,a,n,b],i)=>[
       i?'H32':'H31',fmt(ready/1000,1)+' 秒',fmt(first/1000,1)+' 秒',fmt(a,1)+' ms',n,fmt(b,1)+' ms'
   ])))
}
showWind()
const retry=data.wind.retry
html('retry-list',retry.map(({panel},i)=>'<div><h3>'+(i?'竖屏模拟':'桌面')+'</h3><div class="retry-photos">'+panel.map((f,k)=>'<a href="'+f+'" target="_blank" rel="noopener"><img src="'+f+'" alt="五曜阵，'+['画错','反向描画','抬头提示','星灯摹写笔迹'][k]+'" loading="lazy"><span>'+['试画圆圈','重新连星','抬头指引','五灯摹星'][k]+'</span></a>').join('')+'</div></div>').join(''))
html('retry-data','两次从游戏入口进入。步行和手势使用控制输入，观察角度与时钟由脚本指定。连线中加入偏移，松手后再检查阵盘翻转时笔迹与盘面的相对位置。三维笔迹相对盘面的最大偏移为 '+fmt(Math.max(...retry.map(t=>t.drift))*1000,3)+' 毫米。<a href="Records/knotDesk32-track.json">桌面记录</a>　<a href="Records/knotTouch32-mobile-track.json">竖屏记录</a>')
const flower=data.plants
function flowerReel(){
   const node=id('lotus'),buttons=id('botany'),play=id('animate'),time=id('sun'),stamp=id('fold')
   let camera=0,generation=0,timer=null,running=false,direction=1
   function stop(){
      clearTimeout(timer)
      running=false
      play.setAttribute('aria-pressed','false')
      play.textContent='回放'
   }
   // Decode each pair together. Even on a slow drive, the viewer never
   // intentionally combines a new frame on one side with an old one.
   async function swap(i){
      const serial=++generation
      time.value=String(i)
      node.setAttribute('aria-busy','true')
      const reel=data.reels[camera],r=reel.frames[i]
      const title='第 '+(i+1)+' 幅，'+reel.title+'，收拢量 '+fmt(r.amount,1)+'%'
      time.setAttribute('aria-valuetext',title)
      const labels=['改前 · 露出花药','改后 · 双层花丝']
      const figures=r.pair.map((src,k)=>{
         const figure=document.createElement('figure'),image=new Image()
         figure.innerHTML='<a href="'+src+'" target="_blank" rel="noopener"></a><figcaption><b>'+labels[k]+'</b><span>照花汀　 /　'+reel.title+'</span></figcaption>'
         image.alt=labels[k]+'，'+title
         image.src=src
         figure.querySelector('a').append(image)
         return figure
      })
      try{
         await Promise.all(figures.map(f=>f.querySelector('img').decode()))
      }catch(e){
         if(serial===generation){
            stop();stamp.textContent='图片未加载，请检查解压的 Gallery 目录。'
            node.setAttribute('aria-busy','false')
         }
         return
      }
      if(serial!==generation)return
      node.replaceChildren(...figures)
      node.dataset.frame=r.key
      node.setAttribute('aria-busy','false')
      stamp.textContent=two(i+1)+' / 13　'+fmt(r.at,2)+' 秒　收拢量 '+fmt(r.amount,1)+'%'
      if(running){
         if(!i)direction=1
         if(i===12)direction=-1
         timer=setTimeout(()=>swap(i+direction),!i||i===12?690:328)
      }
   }
   function optic(index){
      if(index===camera&&buttons.children[index]?.getAttribute('aria-pressed')==='true')return
      stop();camera=index
      ;[...buttons.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===camera)))
      swap(+time.value)
   }
   for(const [index,view] of data.reels.entries()){
      const b=document.createElement('button')
      b.type='button';b.textContent=view.title;b.onclick=()=>optic(index)
      buttons.append(b)
   }
   time.oninput=()=>{stop();swap(+time.value)}
   play.onclick=()=>{
      if(running){stop();return}
      running=true;direction=1
      play.textContent='暂停';play.setAttribute('aria-pressed','true')
      swap(+time.value===12?0:+time.value)
   }
   document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
   if(window.IntersectionObserver)new IntersectionObserver(([e])=>{if(!e.isIntersecting)stop()}).observe(id('flower-box'))
   optic(0)
}
flowerReel()
html('intersections',table(['收拢进度','原相交面组','改后相交面组'],flower.measures.map(([a,b,c])=>[fmt(a*100,a===.014?1:0)+'%',fmt(b),String(c)]))+'<p class="caption">第一种近模。只统计三个顶点均高于局部高度 0.295 的花心三角面。种子嵌入莲房、花丝插入花托属于连接。<br><a href="Records/heartBefore31.json">改前记录</a>　<a href="Records/heartAfter31.json">改后记录</a></p>')
text('geometry','四种花形、三档细节，'+flower.samples+' 个开合样本均无花心上部穿瓣。对 52 片花瓣和边沿，还在关键姿态之间检查了 '+fmt(flower.petal)+' 对候选三角面，另有 '+fmt(flower.core)+' 对花心及相邻面的检查。没有遗留未分离的候选对。'+flower.joins+' 次端点连接检查均通过。')
const files=data.collection
text('filecheck',files.count+' 件模型，'+files.animated+' 件带动画。逐件核对 GLB 和万象阁嵌入的副本。格式校验为 '+files.errors+' 错误、'+files.warnings+' 警告，另有 '+files.infos+' 条关于空节点或纹理尺寸的提示。')
html('sculptures',data.detail.map(([name,key,compare,note,path,n])=>'<figure><a href="万象阁.html#'+key+'"><img loading="lazy" alt="'+name+'" src="'+path+'"></a><figcaption><b>'+name+'</b><span>'+fmt(n)+' 面</span></figcaption><p>'+note+'</p><div class="links"><a href="万象阁.html#'+key+'">模型 ↗</a><a href="实景对照.html#'+compare+'">实景 ↗</a><a href="Models/'+key+'.glb" download>GLB ↓</a></div></figure>').join(''))
if(data.rendered){
   id('cabinet').hidden=false
   const toggles=Array.from(id('cabinet').children)
   toggles.forEach((b,k)=>b.addEventListener('click',()=>{
      toggles.forEach((q,i)=>q.setAttribute('aria-pressed',String(i===k)))
      const keys=[4,6,7]
      id('sculptures').querySelectorAll('img').forEach((image,i)=>{
         image.src=data.detail[i][keys[k]]
         image.alt=data.detail[i][0]+' · '+b.textContent
      })
   }))
}
html('world',data.albums.map(([title,label,image,compare])=>'<figure><a href="'+(compare?'实景对照.html#'+compare:image)+'"><img loading="lazy" alt="'+title+' · '+label+'" src="'+image+'"></a><figcaption><b>'+title+'</b><span>'+label+'</span></figcaption></figure>').join(''))
if(data.lenses){
   const box=id('dragon-eye')
   box.hidden=false
   html('facets',data.lenses.map(([name,note,photo,t])=>'<figure><a href="'+photo+'" target="_blank" rel="noopener"><img loading="lazy" src="'+photo+'" alt="青龙 · '+name+'，'+note+'"></a><figcaption><b>'+name+'</b><span>'+note+'　'+fmt(t,2)+' s</span></figcaption></figure>').join(''))
   html('eyelids','同一游戏世界中使用固定时刻与观察机位。近景镜头不代表能走到该处。十个眼睑时刻　'+data.eyes.map(([t,photo],i)=>'<a href="'+photo+'" title="'+fmt(t,3)+' 秒" target="_blank" rel="noopener">'+two(i+1)+'</a>').join('　')+'　<a href="Records/dragon-lenses.json">机位与时间</a>')
   const open=()=>{if(location.hash==='#dragon-eye')box.open=true}
   open();window.addEventListener('hashchange',open)
}
if(data.wall){
   const d=data.wall
   id('wallclear').hidden=false
   html('wallclear','贴着栏杆起飞时，剑和鞘会一起向眼前收回。这种避让在狭窄处可能改变距离感。另在照花汀重放了 '+d.frames+' 步极端路线，按固定步长输入。其中 '+d.short+' 帧触发较强避让，逐帧比较同一视角下还原原始尺寸的投影，画框内的实体顶点数都相同。仰头时剑身有 '+d.belowFrame.length+' 帧完全低于画面下沿，随后回到视野。未发现近裁面截断。这项检查不判断前景遮挡。查看 '+d.stills.map(([i,photo])=>'<a href="'+photo+'">第 '+(i+1)+' 帧</a>').join('、')+'　<a href="Records/edge-blade.json">逐帧记录</a>')
}
function modelFiles(){
   const panel=id('models'),query=id('q-model'),motion=id('motion')
   const esc=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
   const children=data.index.map(d=>{
      const section=document.createElement('article')
      const meta=fmt(d.triangles)+' 面　'+(d.animations?'动画':'静态')+'　'+d.source
      section.innerHTML='<div><a href="万象阁.html#'+d.id+'">'+esc(d.zh)+' ↗</a><em>'+esc(d.en)+'</em><p>'+esc(d.category)+'　·　'+meta+'</p></div><a href="'+d.file+'" download="'+d.id+'.glb" aria-label="取出 '+d.id+'.glb">取出 GLB ↓<span>'+fmt(d.bytes/1048576,1)+' MiB</span></a>'
      id('single').append(section)
      return {section,hay:[d.zh,d.en,d.category,d.note,d.file,d.source].join(' ').toLowerCase(),moving:d.animations?'yes':'no'}
   })
   function filter(){
      const words=query.value.toLowerCase().trim().split(/\s+/)
      let n=0,total=0
      children.forEach(({section,hay,moving},i)=>{
         section.hidden=(motion.value&&motion.value!==moving)||!words.every(q=>hay.includes(q))
         if(!section.hidden){n++;total+=data.index[i].bytes}
      })
      text('found',n?n+' 件　'+fmt(total/1048576,1)+' MiB':'没有匹配项，试试去掉筛选条件。')
   }
   function reveal(){if(location.hash==='#models')panel.open=true}
   filter();reveal()
   query.oninput=filter;motion.onchange=filter
   window.addEventListener('hashchange',reveal)
}
modelFiles()
const h=data.hands,arm=h.wrist
text('pose','记录 '+arm.frames+' 帧，持剑 '+arm.held+' 帧。手与握把平均偏差 '+fmt(arm.average*1000,2)+' 毫米，最大 '+fmt(arm.gap*1000,2)+' 毫米。赠星后从两眼投向额心的 '+arm.view+' 条视线中，手和剑遮挡 '+arm.block+' 条。')
text('higher','放低手的 '+h.rest[0]+' 帧中，'+fmt(h.rest[1])+' 个灯芯、'+fmt(h.rest[3])+' 个瓣尖没有被手挡住。之前的抬手对照中分别挡住 '+h.raised[2]+' 次和 '+h.raised[4]+' 次。高举手或刻意低头仍可能错过灯阵。')
html('hard','手势过程另计 '+fmt(h.frames)+' 个双眼绘制样本，中位 '+h.ms[0]+' ms，P95 为 '+h.ms[1]+' ms，最慢 '+h.ms[3]+' ms。耗时包括双眼绘制、动作检查和同步读回。'+(h.slow?.length?'至少 100 ms 的样本共 '+h.slow.length+' 个'+(h.slow.every(q=>q[0]==='age')?'，都出现在引星入剑段':'')+'。':'')+'计时不能单独判断头显卡顿的原因。 <a href="Records/'+h.stereo+'-profile.json">时序记录</a>　<a href="Records/'+h.stereo+'-wrist.json">手剑记录</a>')
text('device',h.gpu+'。Windows 计数器只统计本轮 Chrome 进程树，按 MiB 列出各自峰值。共享显存使用主内存，不能与工作集简单相加。')
const profiles=data.performance
const stereo=profiles.find(v=>v.title==='模拟双眼')
if(profiles.length){
   const chart=table(['测试窗口','画布','每帧面数','H31 中位','H32 中位','H32 P95','H32 峰值'],profiles.map(v=>[
     '<a href="Records/'+v.name+'.json">'+v.title+' ↗</a>',v.canvas.join(' × '),fmt(v.last.faces),fmt(v.first.p50,1),
     '<strong>'+fmt(v.last.p50,1)+'</strong>',fmt(v.last.p95,1),fmt(v.peak,1)
   ]))
   html('ranges',chart+'<p class="annotate">单位为毫秒。P95 指按从快到慢排序后接近第 95 百分位的数值。每组 '+profiles[0].last.n+' 次。H31 取前一轮相同机位，温度、系统负载和浏览器缓存会改变时长。</p><div class="timeline"><label for="view">查看每一帧</label><select id="view" aria-label="选择测试窗口">'+profiles.map((v,i)=>'<option value="'+i+'">'+v.title+'</option>').join('')+'</select><div id="chart"></div></div><p class="warning" id="limit"></p>')
   const selection=id('view')
   selection.onchange=()=>{
     const picked=profiles[+selection.value],ms=picked.traces.flatMap(t=>t.run)
     const h=Math.max(60,Math.ceil(Math.max(...ms)/10)*10)
     const y=t=>169-152*t/h
     let code='<svg class="chart" role="img" aria-label="'+picked.title+'各机位的每帧用时" viewBox="0 0 1000 193">'
     const unit=928/21
     for(let k=0;k<21;k++){
        const x=52+unit*k
        if(k%2===0)code+='<rect x="'+x+'" y="17" width="'+unit+'" height="152" fill="#123830" opacity=".05"/>'
        if(k%2===0)code+='<text x="'+(x+unit/2)+'" y="186" text-anchor="middle" font-size="13" fill="currentColor">'+two(k+1)+'</text>'
        code+='<polyline fill="none" stroke="#156660" stroke-width="1.7" points="'+picked.traces[k].run.map((t,i)=>[x+1.5+i*(unit-3)/30,y(t)].join(',')).join(' ')+'"><title>'+two(k+1)+' · '+picked.traces[k].key+'</title></polyline>'
     }
     for(const n of [h,33.33,13.89,0])code+='<text x="44" y="'+(y(n)+5)+'" text-anchor="end" font-size="14" fill="currentColor">'+Number(n.toFixed(1))+'</text><path d="M52 '+y(n)+' H985" stroke="'+(n===13.89?'#a43a18':'#416666')+'" stroke-dasharray="5 5" opacity=".61"/>'
     html('chart',code+'</svg><p class="caption">'+picked.title+'，横轴依次为 21 个机位。虚线标出 33.3 ms 和 13.9 ms。与上轮同视点的 JPEG 相比，本组最低结构相似度为 '+fmt(picked.score,5)+'。此数值只用于找出需要目视检查的变化。</p>')
   }
   selection.value=String(profiles.length-1);selection.onchange()
   if(stereo)text('limit','按 72 Hz 换算，每帧约 13.9 ms。模拟双眼有 '+stereo.outliers+' / '+stereo.last.n+' 帧超过这一比较线。同步读回会等待渲染完成，不能把数值直接换算成头显帧率。')
   const withRam=profiles.filter(r=>r.readings>0)
   if(withRam.length)html('ram',table(['窗口','采样','工作集','专用显存','共享显存'],withRam.map(v=>[v.title,v.readings,fmt(v.ram[0]),fmt(v.ram[2]),fmt(v.ram[3])])))
   else text('ram','本轮未读到显存计数器。')
}
if(data.cadence?.length){
   id('pulse').hidden=false
   html('cadence',table(['场景','窗口大小','实际画布','间隔数','每秒回调','中位间隔','P95 间隔'],data.cadence.map(r=>[
      '<a href="Records/'+r.key+'.json">'+r.title+' ↗</a>',r.width+' × '+r.height,r.resize.map(q=>q.width+' × '+q.height).join(' → '),
      fmt(r.n),'<strong>'+fmt(r.hz,1)+'</strong>',fmt(r.p50,1)+' ms',fmt(r.p95,1)+' ms'
   ])))
}
if(data.paired){
   const d=data.paired
   const change=(t,unit=' ms')=>t>0?'多用 '+fmt(t,1)+unit:t<0?'少用 '+fmt(-t,1)+unit:'相同'
   const p=d.pooled.H31,q=d.pooled.H32
   const row=(title,r)=>[title,fmt(r.n),fmt(r.p50,1)+' ms',fmt(r.p95,1)+' ms',fmt(r.max,1)+' ms']
   const rows=d.runs.map((r,i)=>row('<a href="Records/'+r.label+'.json">'+(i+1)+'　'+r.version+' ↗</a>',r))
   html('double-table',table(['次序与版本','采样','中位用时','P95','最慢一帧'],[...rows,row('合计　H31',p),row('合计　H32',q)]))
   html('double-result','同一台机器，分别用两个顺序重测。每次都启动一个新的浏览器会话。两轮中，新版的中位用时比旧版分别'+change(d.differences[0])+'、'+change(d.differences[1])+'。合并后每版 '+fmt(p.n)+' 帧，新版中位用时'+change(d.change)+'，P95 '+change(q.p95-p.p95)+'。')
   html('double-sub','本次只看固定相机下的模拟双眼绘制。画布 2016 × 1104。两版每帧平均提交 '+fmt(p.faces)+' 和 '+fmt(q.faces)+' 个三角面。前面的汇总表保留了首轮数据。重复测试没有锁定机器温度或后台负载，结果不足以确定单项修改的开销。<a href="Records/duo32.json">位置和逐机位用时 ↗</a>')
   id('double').hidden=false
}
const status=(kind,label,desc)=>'<div class="claim"><span class="'+kind.toLowerCase()+'">'+kind+'</span><b>'+label+'</b><p>'+desc+'</p></div>'
const tests=data.build.items,sums=data.build.totals
const load=data.build.loads||[]
if(load.length)id('device').textContent+=' 冷启动从导航到页面就绪的 '+load.length+' 次记录约 '+fmt(Math.min(...load),1)+' 至 '+fmt(Math.max(...load),1)+' 秒。'
const level=items=>items.some(v=>v.state==='Fail')?'Fail':items.some(v=>v.state==='Untested')?'Untested':'Pass'
const media=data.movie
html('verdict',[
 status('Pass','五曜阵与星鲲','空存档进入、捣米供奉、引星入剑、七莲御剑、赠星返航及重访。键鼠和触屏使用脚本输入及固定时钟，模拟双眼用手部数据。'+(data.confirm?'<a href="Records/signature32.log">桌面</a>　<a href="Records/'+data.confirm.phone+'.log">触控</a>　<a href="Records/'+data.confirm.rig+'.log">双眼</a>　<a href="Records/star-runs.json">两轮对照</a>':'<a href="Records/publicD31.log">正式页记录</a>')),
 status(level(tests.slice(0,15)),'正式版与模拟 VR','七条正式页路线分别在中文桌面和英文触摸窗口运行，再测试一次模拟 VR 入口。支线包括制陶、鹿鸣涧、蜃汐海、工坊、风船、入画和铸剑。'),
 status(level(tests.slice(15)),'漫游、飞剑和池水','包含碰撞体、起飞腾挪、剑鞘对齐、收剑逆转、进屋、石阶、涉水和潜游。部分通过设定初始区域和固定时钟复现。检查路线以外仍可能遇到局部穿插或卡住。'),
 status('Pass','松峰往返与玄鳌摆鳍','桌面和竖屏模拟完成御剑、落地、步行、回航。比对了 '+fmt(data.wind.rail)+' 次扫掠查询和 '+fmt(data.wind.normals)+' 个手袖法线向量。<a href="#wind">查看松峰 ↗</a>　<a href="Records/rail32.json">扫掠查询</a>　<a href="Records/stitchFinal32.json">手与袖口</a>'),
 status(files.errors?'Fail':'Pass','模型与影片','检查展厅逐件加载，核对独立 GLB、演示的帧数与解码结果。高光和视觉风格另行目视检查，缩略图检查只覆盖黑白场及相邻完全重复。'),
 status(stereo?stereo.outliers?'Fail':'Pass':'Untested','模拟双眼 72 Hz 参考线','以单帧不超过 13.9 ms 为性能参考。完整场景测试包括读取 GPU 结果的等待时间。'),
 status('Untested','实体设备','未测实体头显、手机或独立显卡上的性能。无法据此保证特定头显兼容性、手部精度、持续帧率或舒适度。')
].join(''))
text('ledger-title','展开分项日志　'+sums.Pass+' / '+tests.length+' 通过　·　'+sums.Fail+' 失败　·　'+sums.Untested+' 待测')
html('cases',table(['检查项','结果','时长','记录'],tests.map(t=>[t.id,'<span class="'+t.state.toLowerCase()+'">'+t.state+'</span>',t.elapsed?fmt(t.elapsed/1000,1)+' 秒':'—',t.log?'<a href="Records/Field/'+t.log+'">日志 ↗</a>':'—'])))
text('film','《五曜入剑》取自 H32 版鳌背路线。脚本推进 '+fmt(media.steps)+' 步，飞行与步行合计 '+fmt(media.distance,1)+' 米，导出 '+fmt(media.main)+' 帧，画面每秒 30 帧。声音按事件重放。中文键鼠、英文触控和模拟双眼都重新走完了主线。正式页另测了按键入口、重画存档、进屋潜游、飞剑和实际回调间隔。较早的室内短片为 '+media.tea+' 帧，无声。荷花开合原图取自 H31 专项修复。实景对照跨越多个迭代，比较条件见各组题注。')
