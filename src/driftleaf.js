// The moving wrappings shed a handful of curved silk leaves. The scale
// envelope vanishes at both the particle wrap and the ends of the ride.
// A soft binocular exclusion zone also protects riders off the centre.
import {T,PI,tau,abs,cos,sin,min,max,clamp,lerp,smooth,col,vec,flat,surface,WHITE} from './base'
export function silkLeaf(w,key){
 const hall=key==='hallW',autumn=key==='starsE'
 if(!w.foilLift)w.foilLift={}
 const id=hall?'court':autumn?'wheat':'spring'
 if(w.foilLift[id])return w.foilLift[id]
 const dusk=hall?0xdb7453:autumn?0xde7c49:0x5fa999
 const pale=hall?0xffe2a4:autumn?0xf3b55e:0xf8beae
 const gleam=hall?0xfff2db:autumn?0xffedaf:0xfff7dc
 const g=surface(w.compact?4:8,w.compact?6:12,(u,v)=>{
    const z=2*u-1,f=sin(PI*v)
    const x=.021*(.021+Math.pow(max(0,f),.652))*(.466+.727*v)*z+.011*sq(v)
    const y=.075*(v-.5)-.0037*f*sq(z)
    const h=.012*sq(v-.134)+(.0034*sq(z)+.0038*sq(1-abs(z))-.0032)*f-.009*sq(z)*v*v
    const color=col(dusk).lerp(col(pale),.817*smooth(v,.031,.774))
    color.lerp(col(gleam),min(.972,.398*f+.296*sq(sq(z))+.419*sq(1-abs(z))+.12*v))
    color.multiplyScalar(.711+.119*f+.157*cos(z*8+.591*v)*f+.099*v)
    return [x,y,h,u,v,color]
 })
 const m=flat(WHITE,{vertexColors:true,side:T.DoubleSide})
 m.name='缀金绢瓣'
 return w.foilLift[id]={g,m}
}
const sq=x=>x*x
export function silkPose(q,t,d,up,i,visitor){
   const k=i*2.399963
   const rate=.516+.079*sin(k*3.68)
   const v=(t*rate+i*.38196601125)%1
   const H=v*v*(3-2*v)
   const u=up?v:1-v
   const a=k+t*.288+H*(.757+.113*sin(k*1.88))+.053*cos(v*6-k)
   const r=.649+.086*sin(PI*v*1.661+k)+.013*cos(8.48*t+1.46*k)
   q.position.set(r*cos(a),.027+u*1.659+.034*sin(k*4.69)*sin(PI*v),r*sin(a))
   const phase=t*1.142+k,vane=.44*cos(phase*2.83)+.217*sin(t*5.331+k)
   const fall=up?-.242:.524
   q.rotation.set(.361+vane*.805,phase+.662*sin(k-t*1.07),fall+.628*cos(k+3.34*t)+1.37*H,'YXZ')
   // Fades are geometric. The material stays opaque, with depth write,
   // no alpha sorting at edge-on angles or one-eye order changes.
   const s=smooth(min(t,d-t),0,.28)*smooth(min(v,1-v),.028,.242)
   const near=smooth(visitor.distanceToSquared(q.position),.361**2,.611**2)
   q.scale.setScalar(s*near*(.577+.244*sin(k*7.16+3.891)+.11*cos(9.18*k)))
   q.updateMatrix()
}
