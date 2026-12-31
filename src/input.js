import {canBend} from './bowview'
import {clamp,hypot,PI,max,min,abs} from './base'
export function controls(w){
 const {journey:j,ui,renderer}=w,el=renderer.domElement
 const down=new Set(),pad=document.getElementById('pad')
 let tug=null,pen=null,look=null,propel=null,stick=null,dx=0,dy=0,lastGame=[],lastPanel=false
 const hold=k=>down.has(k)?1:0
 function clear(){
  w.ink.reset();w.weiqi?.reset();pen=tug=null;down.clear();dx=dy=0;look=propel=stick=null;pad.firstChild.style.transform=''
 }
 const keyHandler=e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||j.vr)return
  const k=e.code
  if(k==='Tab')return
  if(ui.panel){
   if(k==='Escape'||k==='KeyJ'&&ui.panel==='journal'||k==='KeyM'&&ui.panel==='map'||k==='F1'&&ui.panel==='help'){e.preventDefault();ui.restore()}
   return
  }
  if((k==='Enter'||k==='Space'&&j.mode==='title')&&document.activeElement?.tagName==='BUTTON')return
  if(!['Space','KeyE','KeyF','KeyR','KeyM','KeyJ','KeyH','KeyV','KeyG','KeyL','KeyT','KeyW','KeyA','KeyS','KeyD','KeyC','KeyQ','KeyX','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Escape','Enter','F1','Slash'].includes(k))return
  e.preventDefault()
  if(e.repeat)return
  if(k==='F1'||k==='Slash'){ui.modal('help');return}
  if(k==='KeyG')return ui.fullscreen()
  if(k==='KeyV')return ui.toggleSound()
  if(j.mode==='title'){
    // Title shortcuts consume the press. Only movement keys carry through.
    // Otherwise Space would launch on the porch and E would skip the lesson.
    if(k==='Enter')return ui.begin('festival')
    else if(k==='Space')return ui.begin('explore')
    else if(k==='KeyE')return ui.begin('lesson')
    else if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))ui.begin('play')
    else return
  }
  if(k==='KeyC'&&canBend(j)){down.add('BowC');return}
  if(k==='KeyX'&&w.edition?.active)return w.edition.turn(e.shiftKey?-1:1)
  if(k==='KeyX')return w.leap.toggle()
  if(k==='KeyQ'){if(document.pointerLockElement)document.exitPointerLock();return w.ink.toggle()}
  if(k==='KeyT')return w.sky.toggle()
  if(k==='KeyH')return ui.toggleClean()
  if(k==='KeyM')return ui.modal('map')
  if(k==='KeyJ')return ui.modal('journal')
  if(k==='Escape'){
   if(w.leap.cancel())return
   if(w.edition?.active)return w.edition.cancel()
   if(w.ink.armed||w.ink.active){pen=null;return w.ink.reset()}
   if(document.body.classList.contains('clean'))return ui.toggleClean(false)
   if(j.mode==='tour')return j.takeOver()
   return ui.modal('help')
  }
  if(k==='KeyL'){
    if(document.pointerLockElement)document.exitPointerLock()
    else el.requestPointerLock?.()?.catch?.(()=>{})
    return
  }
  if(k==='KeyR'){j.warp(0);return}
  if(k==='KeyE'){j.rideAction();return}
  if(k==='KeyF'){down.add(k);j.takeOver();j.touch();return}
  if(k==='Enter'&&j.mode==='tour'){j.takeOver();return}
  if(k==='Space'&&j.mode==='play'&&!j.fly&&!w.ship?.piloting)j.takeoff()
  down.add(k)
 }
 document.addEventListener('keydown',keyHandler)
 document.addEventListener('keyup',e=>{
   down.delete(e.code)
   if(e.code==='KeyC')down.delete('BowC')
 })
 window.addEventListener('blur',clear)
 document.addEventListener('visibilitychange',clear)
 el.addEventListener('contextmenu',e=>e.preventDefault())
 el.addEventListener('pointerdown',e=>{
   if(ui.panel||j.vr||j.mode==='title')return
   el.focus({preventScroll:true});el.setPointerCapture(e.pointerId)
   if(w.ink.armed&&e.button===0){pen=e.pointerId;w.ink.screen(e.clientX,e.clientY,true);return}
   if(e.button===2){j.takeOver();propel=e.pointerId}
   look={x:e.clientX,y:e.clientY,id:e.pointerId,len:0,time:performance.now(),button:e.button}
 })
 el.addEventListener('pointermove',e=>{
   if(j.vr||ui.panel||j.mode==='title')return
   if(e.pointerId===pen){w.ink.screen(e.clientX,e.clientY);return}
   if(w.weiqi?.active&&!look)w.weiqi.cursor(e.clientX,e.clientY)
   const lock=document.pointerLockElement===el
   if(!lock&&(!look||look.id!==e.pointerId))return
   let x=lock?e.movementX:e.clientX-look.x,y=lock?e.movementY:e.clientY-look.y
   if(look){
     look.x=e.clientX;look.y=e.clientY;look.len+=abs(x)+abs(y)
     if(look.len<3&&!lock)return
   }
   const r=lock?.00275:2.757/max(512,min(1016,innerWidth)),sign=e.pointerType==='touch'?-1:1
   j.aim(sign*x*r,-sign*y*r*.821)
 })
 const release=e=>{
  if(e.pointerId===pen){
    pen=null
    if(e.type==='pointerup'){w.ink.screen(e.clientX,e.clientY);w.ink.end()}
    else w.ink.reset()
    return
  }
  if(look?.id===e.pointerId){
   if(look.button===0&&look.len<5&&performance.now()-look.time<481&&e.type==='pointerup'){
    if(j.mode==='tour')j.takeOver()
    else if(!w.ink.armed){
      if(w.weiqi?.active)w.weiqi.pick(e.clientX,e.clientY)
      else if(w.realm.focus())j.touch()
    }
   }
   look=null
  }
  if(tug===e.pointerId)tug=null
  if(propel===e.pointerId)propel=null
  if(stick===e.pointerId){stick=null;dx=dy=0;pad.firstChild.style.transform=''}
 }
 for(let ev of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(ev,release)
 function stickMove(e){
  if(e.pointerId!==stick)return
  const r=pad.getBoundingClientRect(),maxD=r.width*.368
  dx=(e.clientX-r.left-r.width/2)/maxD
  dy=(e.clientY-r.top-r.height/2)/maxD
  const s=max(1,hypot(dx,dy));dx/=s;dy/=s
  pad.firstChild.style.transform='translate('+dx*maxD+'px,'+dy*maxD+'px)'
 }
 pad.addEventListener('pointerdown',e=>{stick=e.pointerId;pad.setPointerCapture(stick);stickMove(e)})
 pad.addEventListener('pointermove',stickMove)
 for(let [id,k] of [['up','Space'],['down','KeyC'],['stoop','BowTouch']]){
  let o=document.getElementById(id)
  o.addEventListener('pointerdown',e=>{o.setPointerCapture(e.pointerId);down.add(k)})
  for(let t of ['pointercancel','lostpointercapture','pointerup'])o.addEventListener(t,()=>down.delete(k))
 }
 const act=document.getElementById('act')
 act.addEventListener('pointerdown',e=>{
    if(!w.angling?.active||tug!==null||e.button!==0)return
    tug=e.pointerId;act.setPointerCapture(tug)
 })
 function sample(){
  let bend=!!(hold('BowC')||hold('BowTouch'))
  let reel=!!hold('KeyF')||tug!==null
  let f=hold('KeyW')-hold('KeyS')-dy+(propel!==null?1:0),right=hold('KeyD')-hold('KeyA')+dx,up=hold('Space')-hold('KeyC')
  let turn=hold('ArrowRight')-hold('ArrowLeft'),tilt=hold('ArrowUp')-hold('ArrowDown'),boost=hold('ShiftLeft')+hold('ShiftRight')
  if(!ui.panel&&navigator.getGamepads){
   const p=Array.from(navigator.getGamepads()).find(a=>a?.mapping==='standard')
   if(p){
    let axis=i=>abs(p.axes[i])>.171?p.axes[i]:0
    let b=p.buttons.map(a=>a.pressed),rise=i=>b[i]&&!lastGame[i]
    if(j.mode!=='title'){
      if(rise(0))j.rideAction();if(rise(2))j.touch()
      if(b[2])reel=true
      if(rise(9))ui.modal('map')
      f-=axis(1);right+=axis(0);turn+=axis(2)*1.46;tilt-=axis(3)
      if(b[4]&&canBend(j))bend=true
      else up-=Number(b[4])
      up+=Number(b[5]);boost+=Number(b[7])
    }else if(rise(0))ui.begin('explore')
    lastGame=b
   }
  }
  return {f,right,turn,tilt,up,boost,reel,bend}
 }
 return {sample,clear}
}

