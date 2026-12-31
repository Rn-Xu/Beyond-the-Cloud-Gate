// A moonwort yields the dew in three flowers. The same act of drawing
// a circle that calls the carp now extracts a dose for the tea furnace.
import {T,PI,tau,cos,sin,abs,clamp,min,max,smooth,lerp,vec,col,group,mesh,lit,flat,glow,tint,WHITE,Batch} from './base'
import {point} from './interest'
import {bentEye} from './bowview'
import {turn} from './craft'
import {moonClay,rhizome} from './moonstem'
import {attitude,flowerMesh,moonGlaze} from './moonpetal'

const Y=vec(0,1,0),X=vec(1,0,0)
export function dewGlass(){
 const b=new Batch()
 turn(b,0,0,0,[[-1,0,0xffdd94],[-.948,.33,0xffffc2],[-.741,.691,0xa3f6d5],[-.348,.817,0x75d2be],[.06,.771,0x3a9ea0],[.487,.558,0x7dd2d2],[.872,.325,0xd1f6dd],[1.264,.114,0xffefb3],[1.61,0,0xffffff]],16)
 b.egg(0xfffffb,-.32,.254,.559,.159,.223,.151,0,9,-.109,-.316,-.337)
 b.egg(0xd2fffd,-.074,.391,.59,.077,.077,.078,0,7)
 return b.geo()
}
const eyeOf=(j,w)=>j.vr&&w.vr.active?w.vr.viewpoint:bentEye(j)
function essence(w,origin,starts,index){
 const rig=group(w.scene)
 rig.name='月见 · 露聚成珠'
 const glass=w.plantGlass??=dewGlass()
 const dew=new T.InstancedMesh(glass,flat(WHITE,{vertexColors:true}),27)
 dew.frustumCulled=false
 rig.add(dew)
 const raw=starts.slice(0,3).map((spec,i)=>vec(0,.122,0).applyMatrix4(attitude(spec)).add(vec(0,i?.0137:.0168,0)))
 const source=raw.map(q=>q.clone().add(origin))
 const hub=origin.clone().add(vec(.047*index,1.384,.07))
 const at=vec(),q=vec(),d=vec(),tip=vec(),dummy=new T.Object3D()
 const spark=glow(rig,w.maps.glow,0xb3ffe0,0,0,0,.338,.425)
 function path(j,t,i,time,out){
    const u=smooth(time,.178+i*.079,.847+i*.079),v=smooth(time,.534,1.143)
    const f=smooth(time,1.111,1.896)
    const a=index*(t*.37+i*tau/3+u*3.848+v*.843),r=.18*u*(1-v)
    out.lerpVectors(source[i],hub,u)
    out.x+=r*sin(a);out.y+=.117*sin(u*PI)-.037*v;out.z+=r*cos(a)
    out.lerp(tip,f)
    out.y+=.135*sin(PI*f)
    return out
 }
 function tick(j,t,age,d2,plant){
    rig.visible=d2<18**2
    if(!rig.visible)return
    const fresh=age>=10&&d2<18**2,active=age<1.913
    if(!active&&!fresh){rig.visible=false;return}
    for(let i=0;i<3;i++)source[i].copy(raw[i]).applyQuaternion(plant.quaternion).add(plant.position).add(origin)
    const eye=eyeOf(j,w)
    let cut=false
    if(active){
       const tracked=j.vr&&age>1.064&&w.vr.offerPoint(tip,hub)
       if(!tracked)tip.set(-.105,-.166,-.393).applyAxisAngle(X,j.pitch).applyAxisAngle(Y,-j.yaw).add(eye)
       if(eye.distanceToSquared(tip)<.112**2||eye.distanceToSquared(hub)>4.48**2)cut=true
       else{
          d.subVectors(tip,hub)
          cut=w.sight(hub.x,hub.y,hub.z,d,1,.028)<.998
          if(cut)tip.copy(hub)
       }
    }
    let count=0
    const density=active?1-smooth(age,cut?1.014:1.584,cut?1.379:1.888):smooth(age,10.195,11.917)*(1-smooth(d2,13**2,18**2))
    if(density<.003){rig.visible=false;return}
    for(let i=0;i<3;i++){
       const size=lerp(i?.0139:.017,.0316,smooth(age,.09+i*.079,.57+i*.079)*(1-smooth(age,1.911,2.49)))
       let num=active?8:0
       for(let k=0;k<=num;k++){
          const time=active?age-.017*k:0
          if(k>0&&(time<.173+i*.079||age>1.774+k*.017))continue
          const scale=(i?1-smooth(time,.894,1.134):1+.308*smooth(time,.897,1.136))*size*density
          const stretch=active?1+.425*sin(PI*smooth(time,.09,.96))+.338*sin(PI*smooth(time,1.173,1.74)):1
          const v=k?scale*(.429-.045*k):scale
          if(v<.00065)continue
          path(j,t,i,time,at)
          if(!active)at.y+=.00037*sin(2.14*t+i)
          if(active){
             path(j,t,i,time-.009,q)
             d.subVectors(at,q)
             if(d.lengthSq()>.000001)dummy.quaternion.setFromUnitVectors(Y,d.normalize())
             else dummy.quaternion.identity()
          }else dummy.quaternion.identity()
          dummy.position.copy(at)
          dummy.scale.set(v,v*stretch,v)
          dummy.updateMatrix();dew.setMatrixAt(count++,dummy.matrix)
       }
    }
    dew.count=count;dew.instanceMatrix.needsUpdate=true
    spark.visible=density>.02
    spark.position.copy(active?path(j,t,0,age,at):source[0])
    const pulse=active?smooth(age,.316,.976):.057*(.5+.5*sin(t*1.828))+.048
    spark.scale.setScalar(.153+.244*pulse)
    spark.material.opacity=density*(.21+.319*pulse)
 }
 return {tick,rig,source,hub,dew}
}

export function moonRoot(parent,seed,small,living,petals){
 const plant=group(parent),b=new Batch()
 plant.name=small?'月见 · 远影':'月见 · 含芳'
 const list=rhizome(b,seed,small)
 const leaves=b.draw(plant,living),head=mesh(plant,flowerMesh(list,small),petals)
 leaves.name='披针叶与花葶'
 head.name='月见花 · 初绽与含苞'
 return {plant,leaves,head,list}
}

function gather(w,origin){
 const j=w.journey,eye=eyeOf(j,w),d=vec()
 let subject=null,limit=3.719**2
 const fwd=j.vr?w.vr.heading:vec(sin(j.yaw)*cos(j.pitch),sin(j.pitch),-cos(j.yaw)*cos(j.pitch))
 for(let q of w.sprigs){
    const span=origin.distanceToSquared(q.pos)
    if(w.realm.elapsed(q.key)<12||span>=limit)continue
    d.subVectors(q.pos,eye)
    if(d.lengthSq()>3.27**2||d.dot(fwd)<-.073)continue
    if(w.sight(eye.x,eye.y,eye.z,d,1,.006)<.982)continue
    subject=q;limit=span
 }
 if(!subject)return false
 origin.copy(subject.soil);origin.y+=.04
 w.realm.obtain(subject.key);w.realm.obtain('herb')
 return true
}

export function moonwort(s,x,y,z,key){
 const {p,b,w}=s,seed=x>0?3571:7253
 moonClay(b,x,y,z,seed)
 // The rim sits below shin clearance. Stop at the porcelain edge.
 b.obstacle?.(x,y,z,.351,.343,.351,true)
 const anchor=group(p,x,y,z)
 anchor.name='月见草 · '+(x>0?'东':'西')
 const living=w.moonLeaves??=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:13,specular:0x141c18})
 const petals=w.moonBloom??=moonGlaze()
 const full=moonRoot(anchor,seed,false,living,petals),far=moonRoot(anchor,seed,true,living,petals)
 const soil=p.localToWorld(vec(x,y,z)),pos=soil.clone().add(vec(0,.862,.016)),d=x>0?1:-1
 const extract=essence(w,soil,full.list,d)
 const patch={soil,pos,key,full,far,extract,anchor}
 ;(w.sprigs??=[]).push(patch)
 w.harvest??=origin=>gather(w,origin)
 point(s,key,[x,y+.862,z+.016],'画圆取月见露','Circle to gather dew',r=>r.trace('circle'),{range:2.672,when:r=>r.elapsed(key)>=12,tolerance:.159})
 let near=true
 w.actors.push(({t,pos:eye})=>{
    const age=w.realm.elapsed(key),d2=pos.distanceToSquared(eye)
    anchor.visible=d2<54**2
    if(!anchor.visible){extract.rig.visible=false;return}
    near=d2<(near?12:10)**2
    full.plant.visible=near;far.plant.visible=!near
    const {plant,head}=near?full:far
    const fold=smooth(age,.233,1.98)*(1-smooth(age,8.137,11.95))
    const a=t*.994+d+sin(t*.763)
    const bend=.0092*sin(a)+.0057*sin(2.934*a+d)+.028*sin(smooth(age,.09,1.478)*PI)
    plant.rotation.set(.0071*sin(.938*t+d),.019*sin(.838*t+d),bend*d)
    plant.position.set(.317*plant.rotation.z,0,-.317*plant.rotation.x)
    extract.tick(w.journey,t,age,d2,plant)
    head.morphTargetInfluences[0]=1-abs(2*fold-1)
    head.morphTargetInfluences[1]=max(0,2*fold-1)
 })
}
