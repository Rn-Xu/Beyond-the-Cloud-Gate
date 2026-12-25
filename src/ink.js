import {T,PI,tau,sin,cos,hypot,abs,clamp,mod,lerp,smooth,vec,col,rng,floor,max,min,group,mesh,surface,flat,glow,WHITE} from './base'
import {echoMesh} from './wake'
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
 const steel=echoMesh(w,18)
 function visible(value){for(let o of [...bank,steel,tip])o.visible=value}
 visible(false)
 function set(on){
   armed=on;document.body.classList.toggle('ink',on)
   if(on){j.takeOver();w.ui.flash(w.ui.txt('空中写剑','Skywriting'),w.ui.txt('在空中划一笔，松开化剑','Drag a curve, then release to loose the blades.'),2.64)}
 }
 function reset(){points=[];active=false;curve=null;pending=null;set(false);visible(false)}
 function begin(at,d){
  if(j.mode!=='play')return
  reset()
  epoch=j.startTrail;active=true;finished=-100
  normal.copy(d).normalize()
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
 }
 function end(){
  set(false)
  if(!active)return
  active=false;finished=j.t
  if(points.length<3){reset();return}
  const clean=points.map((p,i)=>i>0&&i+1<points.length?p.clone().multiplyScalar(.48).addScaledVector(points[i-1],.26).addScaledVector(points[i+1],.26):p)
  curve=new T.CatmullRomCurve3(clean)
  curve.arcLengthDivisions=360
  length=curve.getLength()
  if(length<(j.vr?.097:.172)){reset();return}
  pending=j.nearest()
  w.sound.event('summon')
 }
 function screen(x,y,start=false){
   let p=vec(x/innerWidth*2-1,1-y/innerHeight*2,.32).unproject(w.eye)
   const fwd=w.eye.getWorldDirection(vec()),dir=p.sub(w.eye.position).normalize()
   let hit=w.eye.position.clone().addScaledVector(dir,3.437/max(.28,dir.dot(fwd)))
   if(start)begin(hit,fwd);else add(hit)
 }
 function draw({t}){
  if(!active&&!curve)return
  if(j.startTrail!==epoch||j.mode!=='play'){reset();return}
  const dt=active?0:t-finished
  if(dt>4.142){reset();return}
  if(pending&&dt>1.166){
    if(j.pos.distanceTo(pending.pos)<9.91)j.wake(pending.id)
    pending=null
  }
  const fade=active?1:1-smooth(dt,.733,3.97)
  const line=active&&points.length>1?new T.CatmullRomCurve3(points):curve
  visible(true);tip.position.copy(last);tip.material.opacity=fade*.841
  if(!line){steel.count=0;for(let o of bank)o.visible=false;return}
  const m=active?min(N,points.length*2+8):N
  let pts=line.getPoints(m-1)
  for(let r=0;r<3;r++){
    const o=bank[r],a=o.geometry.attributes.position
    for(let i=0;i<N;i++){
     let q=min(m-1,i),p=pts[q],u=q/(m-1)
     dir.subVectors(pts[min(m-1,q+1)],pts[max(0,q-1)]).normalize()
     aux.crossVectors(dir,normal).normalize()
     const off=r===2?width*(1.38+sin(u*7.132)*.46):0,wid=width*[2.178,.672,.19][r]*(.078+sin(u*PI)**.749*(.823+.18*cos(u*19.73+t*1.3)))*fade
     tmp.copy(p).addScaledVector(aux,off-wid);a.setXYZ(i,tmp.x,tmp.y,tmp.z)
     tmp.copy(p).addScaledVector(aux,off+wid);a.setXYZ(i+N,tmp.x,tmp.y,tmp.z)
    }
    a.needsUpdate=true;o.material.opacity=fade*(r===0?.581:.965)
  }
  steel.count=0
  if(active)return
  let count=min(18,max(5,Math.floor(length/(j.vr?.23:.471))))
  for(let i=0;i<count;i++){
    let phase=i/(count-1),u=clamp((dt-.36*phase)*1.27,0,1)
    if(u<.0005)continue
    const travel=smooth(u,.181,1),prog=clamp((u*.89+.211)*(1-phase*.901))
    let p=line.getPointAt(prog),dest=p.clone().addScaledVector(normal,13.35)
    if(pending){
      dest.copy(pending.pos)
      // Stop blades on the near side of the bronze shell, even when cast from the side.
      if(pending.id===1){
        aux.subVectors(p,dest);aux.y*=.28
        if(aux.lengthSq()>.01)dest.addScaledVector(aux.normalize(),.963)
      }
    }
    else if(dt>1.16)dest.copy(p).addScaledVector(normal,8.723)
    dir.copy(line.getTangentAt(prog)).lerp(aux.copy(dest).sub(p).normalize(),travel).normalize()
    dummy.position.copy(p).lerp(dest,travel*travel)
    dummy.quaternion.setFromUnitVectors(forward,dir)
    dummy.rotateZ(t*2.3+phase*13)
    dummy.scale.setScalar((j.vr?.147:.294)*smooth(u,.0,.189)*(1-smooth(u,.854,1)))
    dummy.updateMatrix();steel.setMatrixAt(steel.count++,dummy.matrix)
  }
  steel.instanceMatrix.needsUpdate=true
 }
 w.actors.push(draw)
 return {reset,add,begin,end,screen,toggle:()=>set(!armed),get visible(){return !!curve||active},get count(){return points.length},get active(){return active},get armed(){return armed}}
}

