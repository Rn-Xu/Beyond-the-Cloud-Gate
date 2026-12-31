'use strict'
const $=id=>document.getElementById(id),controls=[...document.querySelectorAll('[data-clip]')]
const stage=$('player'),video=stage.querySelector('video'),language=$('language')
let english=false,name='stars',enabled=false,current='',track=null
const words=[...document.querySelectorAll('[data-en]')].map(node=>[node,node.textContent])
const alts=[...document.querySelectorAll('[data-alt]')].map(node=>[node,node.alt])
const stories=/*CUES*/
const chapters=/*CHAPTERS*/
const text=(cn,en)=>english?en:cn
function localise(){
   document.documentElement.lang=english?'en':'zh-CN'
   language.textContent=text('EN','中文')
   language.lang=text('en','zh')
   document.title=text('叩天门 · 五曜入剑','Beyond the Cloud Gate · Five Stars')
   for(const [n,s] of words)n.textContent=text(s,n.dataset.en)
   for(const [n,s] of alts)n.alt=text(s,n.dataset.alt)
   $('close').setAttribute('aria-label',text('关闭','Close'))
   enable()
}
function enable(){
   $('cc').hidden=name!=='stars'
   $('cc').setAttribute('aria-pressed',String(enabled))
   $('ccState').textContent=enabled?text('开','On'):text('关','Off')
   if(track)track.mode=enabled&&name==='stars'?'showing':'disabled'
}
function addCues(){
   if(track){
     track.mode='hidden'
     while(track.cues?.length)track.removeCue(track.cues[0])
   }
   if(!window.VTTCue||name!=='stars'){if(track)track.mode='disabled';$('cc').hidden=true;return}
   if(!track)track=video.addTextTrack("captions",text('五曜入剑','Five Stars'),document.documentElement.lang)
   track.mode='hidden'
   for(const [a,b,cn,en]of stories){
     const cue=new VTTCue(a,b,text(cn,en))
     cue.line=-2
     track.addCue(cue)
   }
   enable()
}
function go(seconds){
   const at=Number(seconds)
   if(!Number.isFinite(at))return
   video.currentTime=at
   video.play().catch(()=>{})
}
function highlight(){
   const sel=chapters.filter(a=>a[0]<=video.currentTime+.012).at(-1)
   for(const btn of $('timecodes').children){
      if(sel&&+btn.dataset.t===sel[0])btn.setAttribute('aria-current','step')
      else btn.removeAttribute('aria-current')
   }
}
function openFilm(el){
   name=el.dataset.clip
   const first=name==='stars',source=first?'五曜入剑.mp4':'盏中山河.mp4'
   $('filmTitle').textContent=first?text('五曜入剑','Five Stars'):text('盏中山河','A mountain in a teacup')
   $('videoHelp').hidden=true
   const row=$('timecodes');row.replaceChildren()
   if(first)for(const [seconds,cn,en] of chapters){
      const btn=document.createElement('button')
      btn.textContent=text(cn,en);btn.dataset.t=seconds;btn.onclick=()=>go(seconds)
      row.append(btn)
   }
   stage.showModal()
   if(current!==source){video.src=current=source;video.load()}
   addCues();go(el.dataset.start);highlight()
}
language.onclick=()=>{english=!english;localise()}
$('cc').onclick=()=>{enabled=!enabled;enable()}
for(const b of controls)b.onclick=()=>openFilm(b)
$('close').onclick=()=>stage.close()
stage.addEventListener('close',()=>video.pause())
stage.addEventListener('click',e=>{
   const box=stage.getBoundingClientRect()
   if(e.target===stage&&(e.clientX<box.x||e.clientX>box.right||e.clientY<box.y||e.clientY>box.bottom))stage.close()
})
video.addEventListener('timeupdate',highlight)
video.addEventListener('error',()=>{$('videoHelp').hidden=false})
localise()
