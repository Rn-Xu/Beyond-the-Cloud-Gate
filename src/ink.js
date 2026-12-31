import {T,PI,tau,sin,cos,hypot,abs,clamp,mod,lerp,smooth,vec,col,rng,floor,max,min,group,mesh,surface,flat,glow,WHITE} from './base'
import {echoMesh} from './wake'
import {contour} from './porcelain'
import {paperMark} from './wish'
import {classify,castStar,starCadence,castEars,castBoat} from './gesture'
import {echoClearance} from './formation'
// Input is retained as world-space samples, including the depth of a tracked hand.
export function inscription(w){
 const j=w.journey,N=118,forward=vec(0,0,-1),up=vec(0,1,0),tmp=vec(),dir=vec(),aux=vec(),dummy=new T.Object3D()
 let active=false,armed=false,points=[],finished=-100,curve=null,length=0,epoch=0,pending=null,last=vec(),age=0,normal=vec(),width=.041
 const tip=glow(w.scene,w.maps.glow,0xb8fff4,0,0,0,.363,.815)
 const bank=[]
 for(let i=0;i<3;i++){
  let g=surface(N-1,1,()=>[0,0,0])
  const m=flat([0x39adb4,0x8dffff,0xffda81][i],{transparent:true,side:T.DoubleSide,depthWrite:false,blending:i===1?T.AdditiveBlending:T.NormalBlending})
  const o=mesh(w.scene,g,m);o.renderOrder=5+i;o.frustumCulled=false
  bank.push(o)
 }
 const steel=echoMesh(w,1)
 const clearance=echoClearance(w,steel,dummy)
 let depth=1,stamp=-1
 function visible(value){for(let o of [...bank,steel,tip])o.visible=value}
 visible(false)
 let expected=null,unrecognised=false,cadence=0
 const plane=vec()
 const guide=document.getElementById('gesture')
 function set(on,type=null){
   armed=on;document.body.classList.toggle('ink',on)
   if(guide){
     guide.classList.toggle('windcall',!!w.ship?.canSummon?.())
     guide.classList.toggle('smallspell',!!w.borrow?.allowed()&&!w.borrow?.on)
     guide.hidden=!on;guide.dataset.stencil=type||'all'
     if(on&&type==='recall'){
        const path=guide.querySelector('#starreply')
        const saved=w.realm.kunMark
        if(path&&saved){
           // The gift itself is the tracing guide. A fresh sword mark,
           // a dye change or a subsequent stroke never writes into it.
           const d=saved.map(([x,y])=>[(8+x*84/255).toFixed(2),(8+y*84/255).toFixed(2)])
           path.setAttribute('d','M'+d.join('L'))
           const dot=guide.querySelector('#replystart')
           dot.setAttribute('cx',d[0][0]);dot.setAttribute('cy',d[0][1])
        }
     }
     guide.dataset.bottle=!w.realm.vessel?'locked':!w.realm.view?'mark':w.memory.near()&&!j.fly?'clear':'return'
   }
   if(on){
     expected=type
     if(type==='constellation'&&!active)w.marketRite?.loom?.cue()
     j.takeOver();w.ui.silence()
   }
 }
 function reset(){cadence=0;w.marketRite?.loom?.guide.clear();guide?.classList.remove('drawing');points=[];active=false;curve=null;pending=null;set(false);visible(false)}
 function begin(at,d){
  if(j.mode!=='play'||w.marketRite?.settling())return
  const prior=armed?expected:w.realm?.suggest()
  reset();expected=prior;unrecognised=false
  epoch=j.startTrail;active=true;finished=-100;depth=1;stamp=-1;clearance.reset()
  normal.copy(d).normalize()
  plane.set(sin(j.yaw)*cos(j.pitch),sin(j.pitch),-cos(j.yaw)*cos(j.pitch))
  if(!j.vr){
     set(true,expected)
     guide?.classList.add('drawing')
  }
  points.push(at.clone());last.copy(at);j.vel.set(0,0,0);width=j.vr?.013:.032
  w.ui.silence()
 }
 function add(p){
  if(!active)return
  let r=p.distanceTo(last)
  if(r<(j.vr?.012:.024))return
  if(r>2.284&&j.vr)return
  if(points.length>180)points=points.filter((_,i)=>i%2===0)
  points.push(p.clone());last.copy(p)
  if(expected==='constellation')cadence=Math.max(cadence,starCadence(points,plane,j.vr))
 }
 function end(){
  set(false);guide?.classList.remove('drawing')
  if(!active)return
  active=false;finished=j.t
  if(points.length<2){
    reset()
    w.realm?.message('一笔画完','One stroke','按住拖动，画完再松开。','Hold and draw, then release.',2.25)
    return
  }
  const clean=points.map((p,i)=>i>0&&i+1<points.length?p.clone().multiplyScalar(.48).addScaledVector(points[i-1],.26).addScaledVector(points[i+1],.26):p)
  curve=new T.CatmullRomCurve3(clean)
  curve.arcLengthDivisions=160
  length=curve.getLength()
  if(expected==='brand'){
    const mark=paperMark(clean,plane,j.vr)
    if(mark&&w.smithy.mark(mark))return
    unrecognised=true
    w.realm.message('尚未落款','No mark yet','等矿心入盘，面向铁砧画一笔长些的纹。','Wait for the gem to settle, face the anvil, and draw a longer line.')
    return
  }
  if(expected==='seam'&&classify(points,plane,j.vr)!=='cut'){
    unrecognised=true
    w.realm.message('矿心未动','The heart is sealed','朝矿心划出一条干脆的直线。','Slash a straight line across the crystal.')
    return
  }
  if(expected==='mountains'){
    const mark=paperMark(clean,plane,j.vr)
    if(mark&&w.dream?.paint?.(mark))return
    unrecognised=true
    w.realm.message('山水待墨','Waiting for ink','对着案上长卷，从左到右画一笔远山。','Face the desk and paint a mountain range from left to right.')
    return
  }
  if(expected==='coral'){
    const mark=paperMark(clean,plane,j.vr)
    if(mark&&w.reef.plant(mark))return
    unrecognised=true
    w.realm.message('海种等雨','Waiting to grow','对准贝盏，再画一笔长一些的线。','Face the shell bowl and draw a longer stroke.')
    return
  }
  if(expected==='weave'){
    const mark=paperMark(clean,plane,j.vr)
    if(mark&&w.desks?.sideW?.machine?.embroider(mark))return
    unrecognised=true
    w.realm.message('经线未合','Try again','对准织机，在锦缎前画一条长些的线。','Face the loom. Draw a longer line on the silk.')
    return
  }
  if(expected==='puppet'){
    const mark=paperMark(clean,plane,j.vr)
    if(mark&&w.borrow.play(mark))return
    unrecognised=true
    w.realm.message('灯影未动','Still waiting','对准绢幕，画得再长一点。','Face the screen and make a longer mark.')
    return
  }
  if(expected==='shrink'||!expected&&w.borrow?.allowed()){
    if(castEars(points,plane,j.vr)){
       if(w.borrow.on)w.borrow.restore()
       else w.borrow.begin()
       return
    }
    if(expected==='shrink'){
       unrecognised=true
       w.realm.message('借形诀','Borrow a form','由低到高再落下，连画两个尖耳朵。','Draw two pointed ears in one stroke, like M.')
       return
    }
  }
  if(expected==='clay'){
    const shape=contour(clean,plane,j.vr,j.pos)
    if(shape&&w.kiln?.shape(shape))return
    unrecognised=true
    w.realm.message('再试一次','Another try','面向转盘，从上到下画一条长些的曲线。','Face the wheel. Draw a longer curve from top to bottom.',4.733)
    return
  }
  if(expected==='skylane'){
    const mark=paperMark(clean,plane,j.vr)
    if(mark&&w.inkroad?.draw(mark))return
    unrecognised=true
    w.realm.message('云路未成','No path yet','站在鳌首朝向云海，按住画一笔长一点的线。','Face out from the brow. Try a longer line.',4.235)
    return
  }
  if(expected==='wish'){
    const mark=paperMark(clean,plane,j.vr)
    if(mark&&w.wish?.release(mark))return
    unrecognised=true
    w.realm.message('灯还没升起','Try again','靠近纸灯，按住画一个大些的图案。','Move close and make a larger mark.')
    return
  }
  if(expected==='constellation'){
    if(castStar(points,plane,j.vr)&&w.marketRite?.ignite(paperMark(clean,plane,j.vr)))return
    unrecognised=true
    w.realm.message('再试一笔','Try once more',j.vr?'从一颗星出发，连完五颗再回到起点。':'再按「连星唤鳌」，沿五条金线回到起点。',j.vr?'Connect all five and finish where you started.':'Choose Join the five stars again. Follow the gold lines back to the start.',4.215)
    return
  }
  if(expected==='call'){
    if(castBoat(points,plane,j.vr)&&w.desks.sideE.machine.accept())return
    unrecognised=true
    w.realm.message('燕不成双','Two swallows','面对山河仪，一笔先下后上，画出 W。','Face the model ship. Draw W from top left to top right.')
    return
  }
  if(expected==='recall'){
    if(castStar(points,plane,j.vr)&&w.ferry?.answer())return
    if(classify(points,plane,j.vr)==='circle'&&w.ferry?.atPier()>=0&&w.realm.has('year')){
       w.realm.cast('circle',plane)
       return
    }
    unrecognised=true
    w.realm.message('再唤一声','Call once more',w.ferry?.atPier()<0?'回到渡口圆盘上，再画一笔五角星。':'一笔连成五角星，回到起点。也可以画圆唤鲲。',w.ferry?.atPier()<0?'Stand on the pier seal to call the Kun.':'Join all five points and return to the first, or draw a circle.',4.561)
    return
  }
  if(w.ship.canSummon()&&castBoat(points,plane,j.vr)){w.ship.summon();return}
  const symbol=classify(points,plane,j.vr,!!w.realm.vessel)
  if(expected==='pound'&&symbol==='cut'){
    const a=points[0],b=points.at(-1),r=w.realm
    if(r.suggest()==='pound'&&a.y-b.y>a.distanceTo(b)*.694)w.kitchen.strike(r,j)
    else{unrecognised=true;r.message('再来一杵','Another strike','面向石臼，从上往下划。','Face the mortar. Draw downward.')}
    return
  }
  if(!symbol){
    unrecognised=true
    const g=w.realm?.spells[expected]
    w.realm?.message('符形未成','Unformed seal',g?.[2]||'试试一条直线、一个圆，或一座山 ∧。',g?.[3]||'Draw a straight line, a loop, or ∧.',3.352)
    return
  }
  const result=w.realm.cast(symbol,plane)
  pending=symbol==='cut'?result:null
 }
 function screen(x,y,start=false){
   let p=vec(x/innerWidth*2-1,1-y/innerHeight*2,.32).unproject(w.eye)
   const fwd=w.eye.getWorldDirection(vec()),dir=p.sub(w.eye.position).normalize()
   let hit=w.eye.position.clone().addScaledVector(dir,3.437/max(.28,dir.dot(fwd)))
   if(start)begin(hit,fwd);else add(hit)
   if(active&&expected==='constellation')w.marketRite?.loom?.guide.press(x,y,innerWidth,innerHeight,start)
 }
 function draw({t}){
  if(!active&&!curve)return
  if(j.startTrail!==epoch||j.mode!=='play'){reset();return}
  const dt=active?0:t-finished
  if(dt>1.536){reset();return}
  const weaving=expected==='constellation'&&!j.vr
  const latch=weaving&&!active&&!unrecognised
  if(latch&&dt>.723){visible(false);return}
  const fade=active?1:1-smooth(dt,unrecognised?.081:latch?.35:.284,unrecognised?.774:latch?.723:1.53)
  const line=active&&points.length>1?new T.CatmullRomCurve3(points):curve
  const factor=w.borrow?.scale??1
  // Recognition works in unscaled hand metres. Bring the whole stroke,
  // including its first spark, back into the same space as the fingers.
  const sketch=weaving?.102:1
  const cut=pts=>factor<1?pts.reduce((d,p)=>w.collision.cast(j.pos.x,j.pos.y,j.pos.z,tmp.subVectors(p,j.pos),d,.019),min(factor,sketch)):clearance.stroke(pts,sketch)
  visible(true);tip.scale.set(.363*factor*sketch,.363*factor*sketch,1);tip.position.copy(last);tip.material.opacity=fade*.841
  if(!line){
    steel.count=0;for(let o of bank)o.visible=false
    tip.position.lerpVectors(j.pos,last,min(cut([last]),sketch))
    return
  }
  const m=active?min(N,points.length*2+8):N
  const pts=line.getPoints(m-1)
  // Project the whole line at one common depth so the stroke retains its
  // original shape even across the edge of a step or a lattice window.
  const limit=min(cut(pts),sketch)
  depth=stamp<0||t-stamp>.179?limit:min(limit,depth+(limit-depth)*(1-Math.exp(-14*max(0,t-stamp))))
  stamp=t
  const transferred=latch?w.marketRite.loom.letter(pts,tip.position,normal):0
  const thickness=width*(transferred||depth)
  if(transferred)tip.scale.setScalar(.363*transferred)
  else if(depth<1){
    for(const p of pts)p.lerpVectors(j.pos,p,depth)
    tip.position.lerpVectors(j.pos,last,depth)
  }
  for(let r=0;r<3;r++){
    const o=bank[r],a=o.geometry.attributes.position
    for(let i=0;i<N;i++){
     let q=min(m-1,i),p=pts[q],u=q/(m-1)
     dir.subVectors(pts[min(m-1,q+1)],pts[max(0,q-1)]).normalize()
     aux.crossVectors(dir,normal).normalize()
     const off=r===2?thickness*(1.38+sin(u*7.132)*.46):0,wid=thickness*[2.178,.672,.19][r]*(.078+sin(u*PI)**.749*(.823+.18*cos(u*19.73+t*1.3)))*fade
     tmp.copy(p).addScaledVector(aux,off-wid);a.setXYZ(i,tmp.x,tmp.y,tmp.z)
     tmp.copy(p).addScaledVector(aux,off+wid);a.setXYZ(i+N,tmp.x,tmp.y,tmp.z)
    }
    a.needsUpdate=true;o.material.opacity=fade*(r===0?.581:.965)
  }
  steel.count=0
  if(active||!pending)return
  // The line condenses into ONE sword. Other gestures never instantiate
  // a barrage of blades, even when performed on top of an altar.
  const u=clamp(dt/.632)
  if(u>0&&u<1){
    const travel=smooth(u,.164,.924)
    const p=line.getPointAt(clamp(u*2.614,.017,.684))
    if(depth<1)p.lerpVectors(j.pos,p,depth)
    const dest=pending.target
    dir.copy(line.getTangentAt(.472)).lerp(aux.subVectors(dest,p).normalize(),smooth(u,0,.347)).normalize()
    dummy.position.copy(p).lerp(dest,travel)
    dummy.quaternion.setFromUnitVectors(forward,dir)
    dummy.rotateZ(u*1.26)
    dummy.scale.setScalar((j.vr?.214:.425)*smooth(u,.0,.163)*(1-smooth(u,.705,1)))
    clearance.blade(0)
    dummy.updateMatrix();steel.setMatrixAt(0,dummy.matrix);steel.count=1
  }
  steel.instanceMatrix.needsUpdate=true
 }
 if(__DEBUG__)w.brush={steel,draw,bank,tip}
 w.actors.push(draw)
 return {nibs:[...bank,tip],reset,add,begin,end,screen,prime:type=>{reset();set(true,type)},toggle:()=>{if(w.leap?.active)return w.leap.cancel();if(w.edition?.active)return w.edition.cancel();if(w.angling?.active)return w.angling.cancel();if(w.ship?.piloting)return w.ship.call();if(armed||active)reset();else if(!w.marketRite?.request()){reset();set(true,w.realm.suggest())}},get visible(){return !!curve||active},get count(){return points.length},get active(){return active},get armed(){return armed},get retry(){return !!curve&&expected==='constellation'&&unrecognised},get symbol(){return active||armed?expected:null},get cadence(){return active&&expected==='constellation'?cadence:0}}
}

