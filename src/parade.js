// 流灯过市. Keep a common arclength clock so the carp can follow one
// another round the corners. A replay adds a wave without resetting them.
import {T,PI,tau,half,sin,cos,abs,atan2,min,max,sqrt,hypot,clamp,lerp,smooth,surface,vec,col,group,lit,glow,mesh,flat,Batch,WHITE} from './base'
import {showCarp,shoalShape,validDye,colors} from './papercarp'
export const shoalStart=7.32
export const course=[
   // The brow is now a real departure landing. Clear the visitor's
   // standing eye, the lead fish's knot and the tail at full flexion.
   [0,5.237,-25.71],[-.269,4.781,-21.3],[.696,4.916,-17.128],
   [4.789,4.658,-13.613],[6.462,5.317,-9.824],[2.736,6.413,-7.785],
   [.326,6.834,-3.562],[-.283,7.398,3.894],[.417,8.369,10.483],
   [6.169,8.962,16.564],[13.165,7.851,14.925],[15.581,6.363,6.194],
   [15.993,6.748,-1.554],[10.445,9.115,-5.265],[3.964,10.544,-2.563],
   [-4.349,10.816,5.817],[-10.587,9.148,10.062],[-15.821,6.622,7.209],
   [-15.475,5.333,-3.731],[-11.541,4.851,-8.607],[-6.247,3.159,-12.421],
   [-4.392,4.595,-18.439],[-6.425,6.806,-23.048],[-3.674,6.859,-30.782],
   [1.009,5.921,-31.191],[1.361,5.374,-28.641]
]
export function lanternCourse(){
 const loop=new T.CatmullRomCurve3(course.map(a=>vec(...a)),true)
 loop.arcLengthDivisions=1264
 const length=loop.getLength()
 const A=vec(),D=vec(),B=vec()
 function at(o,rad,time,k,size,grow=1){
    const f=rad/length,angle=k*3.728,side=(k%2?1:-1)*(k===0?0:k%4===1?.612:.831)
    loop.getPointAt(f-Math.floor(f),A)
    const after=f+.796/length
    loop.getPointAt(after-Math.floor(after),B)
    D.subVectors(B,A).normalize()
    const current=sin(time*.891+angle)
    const u=side*(.861+.143*current)
    const pitch=atan2(D.y,hypot(D.x,D.z))
    o.position.set(A.x+D.z*u,A.y+.158*cos(time*1.984+angle)+.273*side,A.z-D.x*u)
    o.rotation.order='YXZ'
    o.rotation.set(-pitch+.052*current,atan2(D.x,D.z)+.101*sin(time*2.981+angle),.075*cos(time*1.293+angle),'YXZ')
    o.scale.setScalar(size*grow)
    o.updateMatrix()
 }
 return {length,at}
}
function stringLights(p,mat,g,count){
 const o=new T.InstancedMesh(g,mat,count)
 o.instanceMatrix.setUsage(T.DynamicDrawUsage)
 o.frustumCulled=false
 p.add(o)
 return o
}
export function parade(s){
 const {w,p}=s,root=group(p),center=vec(-2,7,-7).add(p.position)
 root.name='游鳞 · 五曜鱼灯会'
 const lead=showCarp(w,root)
 w.festivalCarp=lead
 const lane=lanternCourse(),tailMatrix=new T.Matrix4(),holder=new T.Object3D(),translation=new T.Matrix4()
 const groups=Array.from({length:4},(_,i)=>{
   const {body,tail,material,joint}=shoalShape(w,i)
   return {joint,material,fish:stringLights(root,material,body,5),tails:stringLights(root,material,tail,5)}
 })
 const points=new T.BufferGeometry()
 const positions=new T.BufferAttribute(new Float32Array(60),3),tints=new T.BufferAttribute(new Float32Array(60),3)
 for(let i=0;i<20;i++){
   const c=col(colors[(i+3)%4].light)
   tints.setXYZ(i,c.r,c.g,c.b)
 }
 points.setAttribute('position',positions);points.setAttribute('color',tints)
 const shine=new T.Points(points,new T.PointsMaterial({size:3.284,map:w.maps.glow,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 shine.frustumCulled=false;root.add(shine)
 const halo=glow(root,w.maps.glow,0xffea7b,0,0,0,2.114,.742)
 const streams=Array.from({length:3},(_,i)=>{
   const g=surface(28,1,()=>[0,0,0])
   const o=mesh(root,g,flat(WHITE,{transparent:true,opacity:i===1?.467:.776,side:T.DoubleSide,depthWrite:false}))
   o.frustumCulled=false
   return o
 })
 const brow=w.ao.brow,heart=glow(root,w.maps.glow,0xffd375,brow.x,brow.y+.176,brow.z,3.741,.66)
 // First the five sockets send the star to the guard, then a lamp
 // picks up the movement. Do not fly across the expanding handwriting.
 const start=shoalStart
 const courseTimer=r=>r.elapsed(r.has('parade')?'parade':'awaken')-start
 const speed=4.27
 const state=w.parade={root,lead,groups,lane,speed,start,courseTimer,headDistance:0}
 root.visible=false
 w.actors.push(({pos,t})=>{
    const r=w.realm
    const elapsed=courseTimer(r)
    const d=pos.distanceToSquared(center)
    root.visible=r.has('awaken')&&elapsed>-.387&&d<(w.compact?93:132)**2
    if(!root.visible)return
    const count=d>76**2?8:w.compact?14:20
    const k=validDye(r.dye)?r.dye:0,tone=colors[k]
    const burst=r.elapsed('awaken')-4.16
    const pulse=smooth(burst,-.316,.09)*(1-smooth(burst,.19,2.06))
    heart.material.opacity=.147+.067*sin(1.563*t)+.293*pulse
    heart.scale.setScalar(1.824+pulse*2.636)
    lead.appearance(k,r.elapsed('fishlamp'))
    lead.swim(t,1.13)
    const rad=elapsed*speed
    state.headDistance=rad%lane.length
    lead.root.visible=elapsed>=0
    lane.at(lead.root,rad,t,0,1.423,smooth(elapsed,0,.746))
    halo.position.copy(lead.root.position)
    halo.material.color.setHex(tone.light)
    halo.material.opacity=smooth(elapsed,0,.854)*(.043+w.dark.value*.164)
    halo.scale.setScalar(3.234)
    for(const batch of groups){
       batch.fish.count=batch.tails.count=0
       batch.material.emissiveIntensity=.144+w.dark.value*1.377
    }
    let drawn=0
    for(let i=1;i<=count;i++){
       const distance=rad-1.001-3.341*i
       if(distance<0)break
       const group=groups[(i+2)%4]
       const scale=.628+.414*(.5+.5*sin(i*172.2+1.211))
       lane.at(holder,distance,t,i,scale,smooth(distance,0,3.276))
       positions.setXYZ(drawn++,holder.position.x,holder.position.y+.02,holder.position.z)
       group.fish.setMatrixAt(group.fish.count++,holder.matrix)
       const wobble=.479*sin(t*4.643+i*1.11)
       translation.makeTranslation(0,.064,group.joint)
       tailMatrix.makeRotationY(wobble).premultiply(translation).premultiply(holder.matrix)
       group.tails.setMatrixAt(group.tails.count++,tailMatrix)
    }
    points.setDrawRange(0,drawn);positions.needsUpdate=true;shine.material.opacity=.083+w.dark.value*.387
    for(const g of groups){
       g.tails.instanceMatrix.needsUpdate=true;g.fish.instanceMatrix.needsUpdate=true
    }
    for(let [i,o] of streams.entries()){
       o.visible=elapsed>.389
       if(!o.visible)continue
       const line=o.geometry.attributes.position
       o.material.color.setHex(i===0?0xffdc81:i===1?tone.rim:tone.light)
       for(let k=0;k<=28;k++){
          const f=k/28,point=rad-1.673-f*7.583
          lane.at(holder,max(0,point),t-.77*f,0,1)
          const j=i-1,h=sin(t*4.337-f*4.571+j*.412)
          const a=holder.position
          const s=.101*f+.439
          const dx=(j*s+.197*h)*smooth(f,0,.231)
          const y=a.y+(j*s+.078)*h*smooth(f,0,.231),z=a.z-dx*sin(holder.rotation.y)
          const x=a.x+dx*cos(holder.rotation.y)
          const w=(i===1?.049:.024)*smooth(point,0,.743)*sin(f*PI)**.7
          line.setXYZ(k,x,y-w,z);line.setXYZ(k+29,x,y+w,z)
       }
       line.needsUpdate=true
    }
 })
}
