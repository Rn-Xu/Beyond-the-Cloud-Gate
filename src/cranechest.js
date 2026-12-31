// One object in all states: the pin travels first, the arched lid follows
// it, and the crane inside uses the same local-space origin throughout.
import {T,PI,sin,cos,min,max,abs,smooth,vec,group,mesh,glow,flat,surface,Batch} from './base'
import {casket,hingeZ,hingeY,padAt} from './giltcase'
import {casketLid,lockTongue,boltPin,releaseCatch} from './casecover'
import {point} from './interest'
function archedContact(s,x,y,z){
 const {w}=s,N=8
 const pads=[]
 for(let i=0;i<N;i++){
    s.solid(x,y+hingeY,z,.59,.04,.03)
    const box=w.blocks.at(-1)
    box.mobile=true
    pads.push(box)
 }
 const Y=s.data.y+y+hingeY,Z=s.data.z+z-hingeZ
 const points=Array.from({length:65},(_,i)=>{
    const a=PI*i/64
    return [-hingeZ-.397*cos(a),.252*sin(a),-hingeZ-.341*cos(a),.202*sin(a)]
 })
 return a=>{
    const C=cos(a),S=sin(a)
    for(let i=0;i<N;i++){
       const b=pads[i]
       let front=1e4,back=-1e4,lo=1e4,hi=-1e4
       for(let j=i*8;j<=i*8+8;j++){
          const arc=points[j]
          for(let k=0;k<=2;k+=2){
             const q=arc[k],h=arc[k+1],v=Z-q*C+h*S,t=Y+h*C+q*S
             front=min(front,v);back=max(back,v);lo=min(lo,t);hi=max(hi,t)
          }
       }
       b.z=(front+back)*.5;b.rz=(back-front)*.5+.002
       b.low=lo-.004;b.y=hi+.003
    }
 }
}
export function chest(s,x,y,z,key){
 const {w,p,b}=s
 const base=group(p,x,y,z),lid=group(base,0,hingeY,hingeZ)
 base.name='云外有鹤 · 归信匣';lid.name='月下归鹤 · 螺钿弧盖'
 base.rotation.y=PI
 const a=new Batch(),q=new Batch(),knob=new Batch()
 a.compact=q.compact=knob.compact=w.compact
 casketLid(a);lockTongue(q);boltPin(knob)
 const vault=a.draw(lid,w.pal.arch),hasp=q.draw(lid,w.pal.arch)
 const bolt=knob.draw(base,w.pal.arch)
 bolt.position.set(0,.381,.441)
 hasp.name='鹤首搭扣';bolt.name='横销'
 b.frame(x,y,z,PI,()=>{
   b.contact?.(0,.003,0,1.648,1.179,.718,true)
   for(let d of [-1,1])for(let e of [-1,1])b.contact?.(d*.479,.002,e*.282,.318,.308,.804)
   casket(b)
 })
 const center=base.getWorldPosition(vec()),update=archedContact(s,x,y,z)
 update(0)
 const glowLock=glow(base,w.maps.glow,0xffb454,.174,.378,.46,.16,.111)
 const quilt=surface(29,35,(u,v)=>{
    const x=.436*(u-.5),z=.638*(v-.5)
    return [x,padAt(x,z)+.00064,z]
 },true)
 const pigment=new Float32Array(4*quilt.attributes.position.count)
 for(let i=0;i<quilt.attributes.position.count;i++){
    const x=quilt.attributes.position.getX(i)-.021,z=quilt.attributes.position.getZ(i)+.006
    const shade=Math.exp(-((x*13)**2+(z*7.44)**2))
    const feathers=Math.exp(-((x*6.81)**2+(z*17.1)**2))
    pigment.set([1,1,1,Math.min(.94,.713*shade+.409*feathers)],4*i)
 }
 quilt.setAttribute('color',new T.BufferAttribute(pigment,4))
 const shadow=mesh(base,quilt,flat(0x110d1e,{vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 shadow.name='纸上投影'
 const pose={},data=w.craneCase={base,lid,vault,hasp,bolt,center,pose}
 const advance=({pos,t})=>{
    const opened=w.realm?.has(key)
    const age=opened?w.realm.elapsed(key):-1
    releaseCatch(age,pose)
    base.visible=pos.distanceToSquared(center)<29**2
    if(lid.rotation.x!==-pose.open)update(pose.open)
    lid.rotation.x=-pose.open
    bolt.position.x=pose.slide
    glowLock.visible=!opened
    glowLock.material.opacity=.185+.093*sin(2.21*t)
    shadow.visible=age>=0&&age<1.963
    shadow.material.opacity=1.-smooth(age,1.252,1.963)
    data.age=age
 }
 w.actors.push(advance)
 if(__DEBUG__)data.advance=advance
 point(s,key,[x-.117,y+.428,z-.447],'打开鹤纹匣','Open the crane chest',r=>r.companion(),{range:2.687,
     when:r=>r?.has('shelf')&&r.elapsed('shelf')>.333&&!r?.has(key)})
}
