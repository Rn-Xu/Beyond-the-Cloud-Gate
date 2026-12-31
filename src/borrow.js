import {T,PI,tau,sin,cos,abs,min,max,hypot,clamp,vec,damp,lerp,smooth,group,flat,glow} from './base'
import {platform,blocked,gateX,gateZ} from './flight'
import {GATE} from './locations'
import {validMark} from './wish'

// 借形诀. Measure a different body over the same room and the same triangles.
// In particular the stairs do NOT have a standing-height solid beneath them.
export const smallEye=.284
const gate=vec(4.365,1.565,39.449),door=vec(4.415,.859,39.449)
const screen=vec(5.304,.931,38.383),entry=vec(5.316,.874,39.683)
const down=vec(0,-1,0),up=vec(0,1,0)
const inCourt=p=>abs(p.x-5.304)<.93&&p.z<40.216&&p.z>38.264&&p.y<1.693
const byManor=p=>hypot(p.x,p.z-40)<16.74&&p.y<9.2&&p.y>-.631
function task(key,zh,en,use){return {key,zh,en,use}}
function motif(w){
 const {scene,maps}=w,parent=group(scene)
 const ember=glow(parent,maps.glow,0xffcb67,0,0,0,.31,.337)
 const q=new T.Object3D()
 const motes=new T.InstancedMesh(new T.OctahedronGeometry(1),flat(0xffd27a,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}),48)
 parent.add(motes);motes.frustumCulled=false;parent.visible=false
 parent.name='借形诀 · 入微'
 return (j,moving,progress,growing,scale)=>{
    // The phase is -1, 0 or 1. Three culls only a strict false.
    // At rest 48 identity transforms used to stack up at world origin.
    parent.visible=!!moving&&!j.vr
    if(!parent.visible)return
    const f=sin(PI*progress)
    parent.position.copy(j.pos)
    parent.rotation.y=-j.yaw
    parent.scale.setScalar(max(.231,scale))
    ember.position.set(0,-.281,-.946)
    ember.scale.set(1.884,.82,1)
    ember.material.opacity=.441*f
    motes.material.opacity=.79*f
    for(let i=0;i<motes.count;i++){
       const a=tau*i*.386+(growing?1:-1)*progress*2.432
       const r=.49+.18*sin(i*3.712+j.t*4.32)
       q.position.set(sin(a)*r,-.18+.74*cos(i*7.9+progress*3.217),-.572+.34*cos(a))
       q.rotation.set(a,a+i,tau*progress-i)
       q.scale.set(.009,.028,.009).multiplyScalar(f*(1+.29*cos(i)))
       q.updateMatrix();motes.setMatrixAt(i,q.matrix)
    }
    motes.instanceMatrix.needsUpdate=true
 }
}
export function borrowShape(w){
 const j=w.journey,human=j.eyeH,ratio=smallEye/human
 const cache=vec(),home=vec(),base=vec(),guide=motif(w),delta=vec(),ahead=vec()
 let assist=null
 let on=false,scale=1,change=0,elapsed=0,baseY=0,blink=false,seen=false,protection=0
 const moving=w.blocks.filter(b=>b.mobile||b.berth)
 const state=()=>w.realm
 const smallFree=(x,y,z)=>{
    if(w.tiny?.drum&&x>5.53&&x<6.269&&z>38.218&&z<39.561&&!w.tiny.drum.clear(x,y,z))return false
    for(const b of moving){
       if(b.off||y+.354<b.low||y+.109>b.y)continue
       const dx=abs((b.rotate?gateX(x,z)+GATE.x:x)-b.x)
       const dz=abs((b.rotate?gateZ(x,z)+GATE.z:z)-b.z)
       const r=b.rx+.065,s=b.rz+.065
       if(dx>r||dz>s)continue
       if(b.kind!=='cyl'||dx*dx/(r*r)+dz*dz/(s*s)<=1)return false
    }
    // Three overlapping samples, down to the wrist. A shallow threshold
    // or a rug can pass beneath them. The camera stays inside the top cap.
    for(let h of [.281,.216,.164]){
       if(w.collision.body(x,y+h,z,true,true,.067)<.067)return false
    }
    return true
 }
 function clearColumn(x,y,z){
    if(blocked(w,x,y+human,z,true)||!smallFree(x,y,z))return false
    if(w.collision.cast(x,y+smallEye,z,up,human-smallEye+.103,0)<human-smallEye+.103)return false
    return true
 }
 function reset(){
    assist=null
    on=false;scale=1;change=0;elapsed=0;seen=blink=false;protection=0
 }
 function allowed(){
    if(j.mode!=='play'||j.fly||j.riding||j.prepare||j.motion||j.arm||!j.floor||j.floor.lotus||w.moon?.race||w.inkroad?.piloting||w.ship?.piloting||w.ship?.returning&&j.floor?.ship)return false
    const r=state()
    return r.has('puppet')||byManor(j.pos)&&(r.has('banxia')||r.has('borrow')||gate.distanceToSquared(j.pos)<3.912**2)
 }
 const bearing=(q)=>{
    if(j.vr&&w.vr?.heading)ahead.copy(w.vr.heading)
    else ahead.set(sin(j.yaw)*cos(j.pitch),sin(j.pitch),-cos(j.yaw)*cos(j.pitch))
    return delta.subVectors(q,j.pos).normalize().dot(ahead)
 }
 function atBell(){
    const p=j.pos
    return !on&&allowed()&&p.y<3.114&&p.y>1.912&&p.x>2.713&&p.x<4.224&&p.z>38.664&&p.z<41.735&&bearing(gate)>.447&&
      w.collision.cast(p.x,p.y,p.z,delta.subVectors(gate,p),1,0)>.846
 }
 function begin(){
    const r=state(),p=j.pos
    if(change)return false
    if(on)return restore()
    if(!allowed())return false
    const h=j.floor.y
    if(abs(p.y-human-h)>.219||!clearColumn(p.x,h,p.z)){
       r.message('施展不开','Find open ground','在平地上留出一点空间，再画猫耳。','Move away from the step or the furniture and try again.')
       return false
    }
    assist=!j.vr&&atBell()&&bearing(gate)>.85?{from:j.pitch,last:j.pitch}:null
    home.set(p.x,h,p.z);cache.copy(home);base.copy(home)
    baseY=h;elapsed=0;change=-1;on=true;blink=seen=false
    j.vel.set(0,0,0);j.speed=0
    r.obtain('borrow');w.sound.event('arrive')
    return true
 }
 function valid(p){
    const ground=platform(w,p.x,p.z,p.y+.138)
    return ground&&abs(p.y-ground.y)<.151&&clearColumn(p.x,ground.y,p.z)
 }
 function restore(){
    if(!on||change)return false
    const p=j.pos
    base.set(p.x,baseY,p.z)
    blink=!valid(base)
    if(blink){
       if(valid(cache))base.copy(cache)
       else if(valid(home))base.copy(home)
       else{
          // A lift or a door can leave both remembered places occupied.
          // Use the clear landing by the estate rather than grow through it.
          base.set(.009,platform(w,.009,26.483,2.1)?.y??.062,26.483)
       }
    }
    j.vel.set(0,0,0);j.speed=0;change=1;elapsed=0
    w.ink?.reset()
    w.sound.event('arrive')
    return true
 }
 function finish(grow){
    const r=state()
    change=0;elapsed=0
    if(grow){
       on=false;scale=1
       // Recheck door latches, without sending the occupied lift downstairs.
       w.movingParts?.forEach(m=>m.update(j.pos,0,false))
       r.message('归形','Full size',blink?'刚才的地方太窄，回到了最近能站立的地方。':'灵息归身。',blink?'You returned to a spot with room to stand.':'Your spirit returns.',3.24)
    }else{
       scale=ratio
       r.message('借形 · 半夏','Borrowed form',byManor(j.pos)?'走进楼梯下的小门，向左看戏台。':'钻过低处的空隙，随时归形。',
          byManor(j.pos)?'Walk under the stairs. Turn left to see the stage.':'Slip through low gaps. Return to full size at any time.',4.5)
    }
    j.floor=platform(w,j.pos.x,j.pos.z,baseY+.135)
    r.revision++
 }
 function shifting(dt){
    const grow=change>0
    elapsed=clamp(elapsed+dt/(j.vr?.542:blink?.777:1.087))
    let f=j.vr||blink?(elapsed<.5?0:1):smooth(elapsed,.073,.936)
    scale=lerp(ratio,1,grow?f:1-f)
    if(!blink||f>.5){
       baseY=base.y
       j.pos.set(base.x,baseY+human*scale,base.z)
    }
    if(assist&&!grow&&!j.vr){
       if(abs(j.goalPitch-assist.last)>.002)assist=null
       else assist.last=j.pitch=j.goalPitch=lerp(assist.from,.016,smooth(elapsed,.187,.96))
    }
    if(elapsed>=1){assist=null;finish(grow)}
 }
 const sills=w.sills.map(a=>{
    const p=a.p.localToWorld(vec(a.x,a.y,a.z))
    return {...a,pos:p,c:cos(a.p.rotation.y),s:sin(a.p.rotation.y)}
 })
 const sill=(x,y,z)=>{
    for(const a of sills){
       if(abs(y-a.pos.y)>.094)continue
       const X=x-a.pos.x,Z=z-a.pos.z
       if(abs(a.c*X-a.s*Z)>a.rx)continue
       const d=abs(a.s*X+a.c*Z)-a.rz
       if(d<.114)return a.h*(1-smooth(d,-.074,.114))
    }
    return 0
 }
 function move(dt,input){
    if(!on)return false
    if(change){shifting(dt);return true}
    const {f=0,right=0,boost=false}=input,yaw=j.yaw
    const P=j.pos,V=j.vel
    const x=P.x,z=P.z,s=sin(yaw),c=cos(yaw)
    delta.set(f*s+right*c,0,right*s-f*c)
    if(delta.lengthSq()>1)delta.normalize()
    delta.multiplyScalar(j.vr?boost?.711:.421:boost?1.397:.786)
    delta.multiplyScalar(1-.34*smooth(j.depth,.078,.91))
    if(w.ink.active)delta.setScalar(0)
    V.lerp(delta,1-Math.exp(-17.6*dt));V.y=0
    const steps=max(1,Math.ceil(V.length()*dt/.031)),d=dt/steps
    for(let k=0;k<steps;k++){
       const step=(dx,dz)=>{
          const X=P.x+dx,Z=P.z+dz,h=platform(w,X,Z,baseY+.246)
          if(!h||h.y<baseY-.611){
             // The little spirit cannot glide. At a cliff edge return to
             // standing before the normal sword catch can begin.
             if(dx*dx+dz*dz>1e-7)restore()
             return false
          }
          if(!smallFree(X,h.y,Z))return false
          P.x=X;P.z=Z;baseY=h.y;j.floor=h
          P.y=max(baseY+.192,damp(P.y,baseY+smallEye+sill(X,baseY,Z),31,d))
          return true
       }
       if(!step(V.x*d,V.z*d)){
          if(change)break
          if(!step(V.x*d,0))V.x=0
          if(!change&&!step(0,V.z*d))V.z=0
       }
    }
    const dist=hypot(P.x-x,P.z-z)
    j.speed=damp(j.speed,dist/dt,14,dt)
    j.step+=dist*16.66
    j.stepDistance+=dist
    if(j.stepDistance>.184){j.stepDistance=0;w.sound.event('paw')}
    if(j.t-protection>.147&&clearColumn(P.x,baseY,P.z)){cache.set(P.x,baseY,P.z);protection=j.t}
    if(!seen&&inCourt(P)){
       seen=true;state().obtain('theatre')
       state().message('一寸戏台','Shadow theatre','对准绢幕，提笔画一条游龙的路线。','Face the silk screen and draw the dragon’s path.',4.21)
    }
    return true
 }

 function houseStage(){return on&&!change&&inCourt(j.pos)&&bearing(screen)>.412}
 function focus(){
    if(change)return null
    if(!on)return atBell()?task('small-door','借形入戏','Borrow a form',r=>r.trace('shrink')):null
    const drum=w.tiny?.drum
    if(drum&&inCourt(j.pos)&&j.pos.distanceToSquared(drum.spot)<1.436&&
       max(bearing(drum.spot),bearing(drum.drumspot))>.959&&bearing(screen)<.953)
       return task('drummer','给铜钱换拍','Set the tempo',drum.change)
    if(houseStage())return task('strings',state().has('puppet')?'重画一折':'牵线舞龙',state().has('puppet')?'Choreograph again':'Lead the dragon',r=>r.trace('puppet'))
    return task('full-size','归形','Full size',()=>restore())
 }
 function play(mark){
    if(!houseStage()||!validMark(mark))return false
    const r=state()
    r.puppet=mark;r.obtain('puppet')
    r.message('一笔游龙','Shadow dragon','灯影会记得你这一笔。今后在别处落地，也能画猫耳借形。','The dragon remembers. Trace two ears to shrink wherever you land.',4.578)
    w.sound.event('summon')
    return true
 }
 function goal(){
    if(change||!on||!byManor(j.pos)||state().has('puppet'))return null
    const inside=inCourt(j.pos),second=j.pos.x>4.638&&j.pos.z<40.787
    return {id:0,zh:inside?'牵线舞龙':second?'入戏台':'入小门',en:inside?'Lead the dragon':second?'Find the stage':'Through the arch',pos:inside?screen:second?entry:door}
 }
 let alpha=0
 w.actors.push(()=>{
    guide(j,change,elapsed,change>0,scale)
    const now=(!j.vr&&blink&&change)?smooth(.5-abs(elapsed-.5),.061,.357):0
    if(now!==alpha){
       document.body.style.setProperty('--catveil',String(now));alpha=now
    }
 })
 return {reset,move,begin,restore,focus,play,goal,allowed,atBell,houseStage,smallFree,clearColumn,
    get on(){return on},get change(){return change},get scale(){return scale},
    get veil(){return change?smooth(.5-abs(elapsed-.5),.012,.35):0},
    get floorY(){return baseY},get safe(){return cache.clone()}}
}
