import {T,PI,tau,half,sin,cos,hypot,sqrt,abs,clamp,mod,lerp,smooth,vec,col,rng,floor,max,min,group,mesh,surface,tint,flat,lit,glow,Batch,PAVE,STONE,MOSS,WOOD,GOLD,DOOR,TILE,DISK,WHITE} from './base'
const UP=vec(0,1,0)
import {echoMesh} from './guard'
import {echoClearance} from './formation'
export {echoMesh}
export function tailMesh(w,N,color,opacity=.776,add=true){
 const g=surface(N-1,1,(u,v)=>[0,0,0,u,v,tint(color,.521+.49*(1-u))])
 const mat=flat(WHITE,{vertexColors:true,transparent:true,opacity,side:T.DoubleSide,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending})
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 edgeUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nedgeUV=uv;')
  s.fragmentShader='varying vec2 edgeUV;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a*=(1.-smoothstep(0.,1.,edgeUV.x))*(1.-abs(edgeUV.y*2.-1.)*.91);')
 }
 const o=mesh(w.scene,g,mat);o.frustumCulled=false;o.renderOrder=3
 const a=g.attributes.position
 return {o,set(i,p,v,h){
  a.setXYZ(i,p.x+v.x*h,p.y+v.y*h,p.z+v.z*h)
  a.setXYZ(i+N,p.x-v.x*h,p.y-v.y*h,p.z-v.z*h)
 },commit(){a.needsUpdate=true}}
}
export function wake(w){
 const j=w.journey,rand=rng(747),num=12,obj=new T.Object3D()
 const echoes=echoMesh(w,num),trail=[]
 const clearance=echoClearance(w,echoes,obj)
 const cross=vec(),lift=vec(),wing=vec(),zero=vec(),alignment=new T.Matrix4()
 const v=vec(),right=vec(),f=vec(),pos=vec(),perp=vec(),p=vec()
 const tintColors=[0x76eceb,0x76eceb,0xffd38b,0xffd38b]
 for(let i=0;i<num;i++)trail.push(tailMesh(w,18,tintColors[i%4],.86))
 const fronts=[-1,1].map(d=>({d,r:tailMesh(w,37,0x93fcff,.81),r2:tailMesh(w,37,0xffc499,.74)}))
 if(__DEBUG__)w.wakeProps={echoes,trail,fronts}
 w.actors.push(({t,yaw,pitch,flight,velocity,vr})=>{
   let fly=j.mode==='title'?0:flight,speed=clamp(velocity/10)
   if(vr)pitch=0
   v.set(sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch))
   const age=t-j.lastGate
   // The gate is the only place where the rider calls a formation. No trail of
   // sword meshes follows the rider into another island or catches up at a turn.
   const pass=age>=0&&age<4.706&&j.gateEpoch===j.startTrail&&fly>.01
   const c=pass?num:0
   if(pass){
     wing.copy(j.gateDir)
     wing.lerp(v,smooth(wing.dot(v),.62,.941)*.816*smooth(age,.241,2.16)).normalize()
     cross.crossVectors(wing,UP).normalize()
     lift.crossVectors(cross,wing).normalize()
   }
   for(let i=0;i<num;i++){
     const r=trail[i]
     r.o.visible=i<c
     if(i>=c)continue
      const d=i%2?1:-1,k=floor(i/2),u=k/5
      const t0=age-.045*k,enter=smooth(age,.062,1.051),release=smooth(t0,2.164,4.368)
      const scale=fly*(.95+.148*u)*smooth(t0,.031,.621)*(1-smooth(t0,3.368,4.445))
      const depth=(3.14+enter*.384+1.872*u+release*(17.311-3.172*u))
      const span=depth*(.448+.313*u)*(1-.774*release)
      const y=(-.286+u*.594)*depth*(1-.738*release)+.07*sin(age*2.49-u*PI)
      const fall=(1-enter)*.227*depth
      const x=span*(1.042-.042*enter)
      pos.copy(j.pos).addScaledVector(wing,depth).addScaledVector(cross,d*x).addScaledVector(lift,y-fall)
      f.copy(wing).addScaledVector(cross,-d*(.081+.244*u+.203*release))
         .addScaledVector(lift,.177*(1-enter)+.169-.342*u+.143*release).normalize()
      obj.position.copy(pos)
      obj.quaternion.setFromRotationMatrix(alignment.lookAt(zero,f,lift))
      obj.rotateZ(d*(.514+.72*u+.268*sin(t0*1.594+.66*k)+release*PI))
      obj.scale.setScalar(scale)
      // The fixed tour's full-width passage is tested against the stone arch.
      // In free flight the rider can skim its edge or turn in the middle.
      const depthScale=j.mode==='play'?clearance.blade(i,true):1
      obj.updateMatrix();echoes.setMatrixAt(i,obj.matrix)
      const narrow=(.046+.019*u)*(1+.38*release)
      r.o.material.opacity=obj.scale.x*(.624+.286*speed)
      for(let k2=0;k2<18;k2++){
       const h=k2/17,dist=(.561*scale+h*(1.419+release*12.446+u*.834))
       p.copy(pos).addScaledVector(f,-dist).addScaledVector(lift,-.26*h*h+.044*h*sin(age*6-h*4))
       p.addScaledVector(cross,-d*h*h*(.172+release*1.839))
       if(depthScale<1)p.lerpVectors(j.pos,p,depthScale)
       r.set(k2,p,lift,narrow*obj.scale.x*(1-.31*h))
      }
      r.commit()
   }
   echoes.visible=c>0;echoes.count=c;echoes.instanceMatrix.needsUpdate=true
 })
 if(__DEBUG__)w.wakeProps.draw=w.actors.at(-1)
 // The sword may retract at a wall. Rebuild the leading ribbons only
 // after the flight hull has been clamped, from the actual blade basis.
 w.swordWake=(t,amount,velocity)=>{
   const {o,carrier}=w.blade
   const speed=clamp(velocity/11.1)
   const ride=amount*smooth(carrier.scale.x,.548,.918)
   if(ride>.001){
     o.updateWorldMatrix(true,false)
     right.setFromMatrixColumn(o.matrixWorld,0).normalize()
     perp.setFromMatrixColumn(o.matrixWorld,1).normalize()
   }
   for(let {d,r,r2} of fronts){
     r.o.visible=r2.o.visible=ride>.001
     if(!r.o.visible)continue
     w.tintBlade?.(r.o.material,w.realm?.temper||0)
     const scale=o.scale.x*carrier.scale.x
     for(let k=0;k<37;k++){
       const u=k/36,phase=t*2.561-u*5.461+d*.381,open=sin(u*1.781)
       p.set(d*(.043+open*(.693+speed*.405+sin(phase)*.137)),
         .019+(sin(phase*.924)*.103+.11)*open,-5.412+u*4.248).applyMatrix4(o.matrixWorld)
       r.set(k,p,perp,(.009+.051*u)*scale)
       p.addScaledVector(perp,(cos(phase)*.217-.047)*open*scale)
       r2.set(k,p,perp,(.008+.031*u)*scale)
     }
     r.o.material.opacity=ride*(.126+speed*.463);r2.o.material.opacity=ride*(.104+.332*speed)
     r.commit();r2.commit()
   }
 }
 const burst=new T.InstancedMesh(new T.OctahedronGeometry(.097,0),flat(WHITE),258)
 burst.setColorAt(0,new T.Color()) // Include instanced colour in shader warm-up.
 burst.frustumCulled=false;w.scene.add(burst)
 const petal=surface(6,7,(u,v)=>{
    const x=u*2-1,d=sin(PI*v)**.655
    return [x*.066*d,(v-.5)*.165-.021*(1-x*x)*v*v,.036*x*x*d+.022*sin(PI*v),u,v,tint(0xffebe3,.692+.362*v)]
 })
 const blossom=new T.InstancedMesh(petal,flat(WHITE,{vertexColors:true,side:T.DoubleSide}),171)
 blossom.setColorAt(0,new T.Color()) // Include instanced colour in shader warm-up.
 blossom.frustumCulled=false;w.scene.add(blossom)
 const blips=Array.from({length:258},()=>[rand(0,tau),rand(1,11),rand(-2.4,3.8),rand(.2,1.6),rand(0,6.28)])
 w.actors.push(({t})=>{
  let k=0,blooms=0
  for(let node of w.nodes){
   if(!node)continue
   let dt=t-node.when
   if(dt>5.83||dt<0)continue
   let fade=smooth(dt,0,.547)*(1-smooth(dt,2.481,5.82))
   for(let i=0;i<171&&k<258;i++){
    let [a,r,h,s,b]=blips[i],q=a+dt*1.234,r0=r*smooth(dt,-.311,2.14)
    obj.position.copy(node.pos)
    obj.position.x+=r0*cos(q);obj.position.z+=r0*sin(q)
    obj.position.y+=h*smooth(dt,-.257,1.518)+sin(q*2+b)+dt*.646
    // Feather particles near the lens instead of flashing a solid colour on a close pass.
    const soft=fade*smooth(obj.position.distanceToSquared(j.pos),.438,3.29)
    if(node.id===2){
      obj.rotation.set(2.43*dt+b,q*1.324,a+dt);obj.scale.setScalar(soft*s*.782)
      obj.updateMatrix();blossom.setMatrixAt(blooms,obj.matrix)
      blossom.setColorAt(blooms++,col(i%3?0xffa8ad:0xffecd1))
      continue
    }
    obj.rotation.set(dt+b,q,a);obj.scale.set(.389*s,.958*s,.355).multiplyScalar(soft*(node.id===1?.34:node.id===4?.416:.624))
    obj.updateMatrix();burst.setMatrixAt(k,obj.matrix)
    burst.setColorAt(k++,col(i%2?node.color:0xffeab7))
   }
  }
  blossom.count=blooms;blossom.visible=blooms>0
  if(blooms)blossom.instanceMatrix.needsUpdate=blossom.instanceColor.needsUpdate=true
  burst.count=k;burst.visible=k>0;burst.instanceMatrix.needsUpdate=true
  if(burst.instanceColor)burst.instanceColor.needsUpdate=true
 })
}
