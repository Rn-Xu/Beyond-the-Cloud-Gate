import {T,PI,half,tau,cos,sin,min,max,smooth,exp,vec,group,Batch,lit,WHITE} from './base'
import {bellPair} from './eightbell'
import {turn,pair} from './craft'
import {sweep} from './carving'
import {damascene} from './handcast'
const wire=0xe0ae58,red=0xa72c24,gem=0x287466
const rust=[0x531c2a,0x9f222b,0xd9442d,0xc52b25,0x8c2125,0x551528]
export function pendants(w,o,energy){
 const rings=[],small=w.compact,kit={gold:damascene(w,energy,3.18)}
 const fibre=lit(0xeee2d9,{side:T.DoubleSide,vertexColors:true,specular:0x392022,shininess:21})
 for(let d of pair){
    const q=group(o,d*1.118,1.694,-.102)
    q.name='承月 · 同心铃'
    const {mount,hang}=bellPair(q,kit,small,'承月')
    mount.scale.setScalar(1.964)
    // Pendulum, short ruching above the knot, and a silk fly whisk
    // following the lighter clapper. The links articulate independently.
    const knot=new Batch(),silk=new Batch()
    knot.ring(wire,0,-.054,0,.0089,.00161,0,half,0,small?9:16,5)
    knot.ring(wire,0,-.07,0,.0112,.0018,0,0,0,small?12:18,5)
    knot.egg(gem,0,-.077,0,.0087,.0117,.0074,0,12)
    knot.ring(wire,0,-.087,0,.0065,.002,half,0,0,small?9:16,6)
    turn(knot,0,-.113,0,[[0,.0072,red],[.005,.0126,wire],[.011,.0134,red],[.018,.0113,red],[.024,.0068,wire]],small?8:13)
    knot.draw(hang,kit.gold).name='承月 · 玉络'
    const whisk=group(hang,0,-.102,0)
    for(let i=0;i<10;i++){
       const a=tau*i/10,x=cos(a),z=sin(a)
       const l=.134+.019*sin(i*3.671)+.011*cos(i*2.461)
       const q=[[x*.006,.004,z*.006],[x*.009,-.019,z*.009],[x*.011-.004,-l*.368,z*.011+.003],
          [x*.013,-l*.718,z*.013+.004],[x*.018+.006,-l,z*.016+.002]]
       sweep(silk,q,[.0031,.0041,.0039,.0031,.0004],i%4?rust:[0x6f2426,0xfba83e,0xeba240,0xaa3a20],.813,5,small?8:13,[1,0,0])
    }
    silk.draw(whisk,fibre).name='承月 · 朱穗'
    rings.push({q,mount,hang,whisk,d})
 }
 let touch=-100
 o.userData.ring=()=>{touch=w.journey.t}
 return (t,age)=>{
   const k=min(age<0?100:age,max(0,t-touch))
   const force=sin(k*7.812)*exp(-1.64*k)
   for(const {q,mount,hang,whisk,d} of rings){
      const breeze=.78*cos(t*2.43+d*.59)+.22*sin(t*3.763-.647*d)
      mount.rotation.z=d*.021+.071*breeze+.287*force
      mount.rotation.x=.056*cos(t*2.9+.79*d)+.115*force
      hang.rotation.z=.143*sin(t*2.357-1.43+d*.637)-.576*force
      hang.rotation.x=.084*sin(t*2.74-.712*d)
      whisk.rotation.z=.167*breeze+.095*sin(t*5.073+d)-.089*force
      whisk.rotation.x=.071*sin(t*4.4-.92*d)
   }
 }
}
