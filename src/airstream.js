import {vec,min,max,smooth,sqrt,clamp} from './base'

// Bound the deforming scales in bone space. Rigid adornments are split
// into small local cells, so a passing whisker does not behave like a wall
// across the whole face. Cells travel with the jaw, front and rear paws.
export function cloudCurrent(w,{bones,skinList,legs},head,orb){
 const N=bones.length,base=new Float32Array(N),spacing=84/(N-1)
 const sources=[],V=vec(),diff=vec()
 for(const obj of skinList){
    const p=obj.geometry.attributes.position
    for(let i=0;i<p.count;i++){
       V.fromBufferAttribute(p,i)
       const k=clamp(Math.round(V.z/spacing),0,N-1)
       base[k]=max(base[k],Math.hypot(V.x,V.y))
    }
 }
 const ball=(r,object=null,origin=null)=>({p:vec(),r,object,origin,now:r,was:vec(),flow:vec()})
 const spine=bones.map((b,k)=>{
    const radius=max(base[k],base[max(0,k-1)],base[min(N-1,k+1)])
    return ball(radius)
 })
 function panels(parent,size){
   parent.traverse(obj=>{
     if(!obj.isMesh||obj.isSkinnedMesh)return
     const p=obj.geometry.attributes.position,table=new Map()
     const change=obj.userData.stroke?obj.geometry.morphAttributes.position[0]:null
     const padding=obj.name==='Whiskers'?.713:obj.name==='Cloud mane'?.258:obj.name==='Beard'?.21:.029
     for(let i=0;i<p.count;i++){
       const v=V.fromBufferAttribute(p,i)
       const k=Math.floor(v.x/size)*65536+Math.floor(v.y/size)*256+Math.floor(v.z/size)
       let pair=table.get(k)
       if(pair){pair[0].min(v);pair[1].max(v)}
       else table.set(k,pair=[v.clone(),v.clone()])
       // Enclose both ends of each local finger movement, leaving the
       // forearm's radius unchanged and the spaces between fingers open.
       if(change){
          v.x+=change.getX(i);v.y+=change.getY(i);v.z+=change.getZ(i)
          pair[0].min(v);pair[1].max(v)
       }
     }
     for(const [a,b] of table.values()){
       const center=a.clone().lerp(b,.5)
       sources.push(ball(max(.052,center.distanceTo(a))+padding,obj,center))
     }
   })
 }
 panels(head,1.13)
 for(const {anchor} of legs)panels(anchor,1.074)
 const pearl=ball(1.18)
 const near=[],birds=[],unit=vec()
 let last=-100
 function clear(){near.length=0;birds.length=0;last=-100}
 function update(t,scale,eye){
    const dt=t-last
    last=t;near.length=0
    function add(o,p,r){
       o.was.copy(o.p);o.p.copy(p);o.now=r
       if(p.distanceToSquared(eye)>(r+10.73)**2)return
       if(dt>.0001&&dt<.162)o.flow.subVectors(o.p,o.was).multiplyScalar(1/dt).clampLength(0,26)
       else o.flow.set(0,0,0)
       near.push(o)
    }
    head.updateWorldMatrix(true,true)
    for(const {anchor} of legs)anchor.updateWorldMatrix(true,true)
    for(let k=0;k<N;k++){
       const s=spine[k]
       add(s,bones[k].position,Math.hypot(s.r*scale,.54*spacing)+.124)
    }
    for(const o of sources){
       const M=o.object.matrixWorld
       add(o,V.copy(o.origin).applyMatrix4(M),o.r*M.getMaxScaleOnAxis()+.069)
    }
    add(pearl,orb.position,pearl.r*orb.scale.x)
 }
 function clearBirds(){birds.length=0}
 function addBird(p,r){
   if(w.journey.pos.distanceToSquared(p)>(r+8.67)**2)return
   const o=ball(r)
   o.p.copy(p);birds.push(o)
 }
 // In free flight shed the part of an input velocity that drives straight
 // into a moving surface. Only desktop flight takes a wind impulse from
 // that surface. Headset poses and a stationary headset wearer stay fixed.
 function steer(position,velocity,vr){
   let closest=2.87,contact=null
   for(const o of near){
      const d=position.distanceToSquared(o.p)
      if(d>(o.now+2.87)**2)continue
      const gap=sqrt(d)-o.now
      if(gap<closest){closest=gap;contact=o}
   }
   if(!contact)return
   unit.subVectors(position,contact.p).normalize()
   const v=velocity.dot(unit),allow=max(0,closest-.52)*5.4
   const air=vr?0:(max(0,unit.dot(contact.flow))*(1-smooth(closest,.943,2.653))+min(8,max(0,.861-closest)*7.53))
   const gain=air-allow-v
   if(gain>0)velocity.addScaledVector(unit,gain)
 }
 function visibility(p){
   let gap=1
   for(const o of near){
      const d=p.distanceToSquared(o.p)
      if(d<(o.now+.4)**2)gap=min(gap,smooth(sqrt(d)-o.now,-.032,.39))
   }
   return gap
 }
 function rays(eye,raySet,count,reach,cap){
   for(const group of [near,birds])for(const o of group){
      diff.subVectors(o.p,eye)
      const d=diff.lengthSq(),r=o.now+.147
      if(d>(r+reach*cap)**2)continue
      if(d<=r*r)return 0
      for(let k=0;k<count;k++){
         const v=raySet[k],q=v.dot(diff)
         if(q<=0)continue
         const l=v.lengthSq(),square=q*q-l*(d-r*r)
         if(square<=0||l<1e-9)continue
         cap=min(cap,max(0,(q-sqrt(square))/l-.018))
      }
   }
   return cap
 }
 return {clear,clearBirds,update,addBird,steer,visibility,rays,near,birds}
}
