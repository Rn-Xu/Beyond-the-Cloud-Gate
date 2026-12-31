import {T,PI,cos,sin,pow,smooth,max,min,abs,mod,surface,Batch,WHITE} from './base'
import {ramp} from './carving'

export const fitEye=(a,b,x)=>pow(max(0,1-(x/a)**2),.885)*b
export const eyelidName='Sovereign eyelids'
export function cornea(x,y){
 const t=x/.568,k=max(.001,fitEye(.568,.201,x)),v=.5*(y/k+1+.056*t)
 return .223+(1-t*t)*sin(PI*min(1,max(0,v)))*.117
}

// A quick, quiet blink on the turn, followed by a slower reopening.
// Leave the long approach, the meeting of eyes, and the portraits clear.
export function blinkAt(t){
 const q=mod(t,55.29)
 const cues=[4.632,11.836,19.203,28.416,36.659,42.813,51.74]
 for(let k=0;k<cues.length;k++){
    const h=(q-cues[k])/(k%2?1.173:.988)
    if(h>-.167&&h<.263)return smooth(h,-.167,-.01)*(1-smooth(h,.044,.263))
 }
 return 0
}
export function weightLids(weights,b){
 const n=weights.length
 for(let i=0;i<n;i++)weights[i]=max(0,1-abs(b*n-i-1))
}

const upper=ramp([0x112031,0x165664,0x137479,0x1d7776,0x0b4657,0xb5752d,0xffcf76,0x26131b])
const lower=ramp([0x502e20,0xa4652f,0x153b48,0x196469,0x102a3b,0x946033,0xffbf54,0x281520])
const rolls=[0,.17,.338,.526,.711,.817,.886,.941,.977,1]
export function eyelids(parent,eyes,material,small){
 const n=small?46:82
 function shape(b){
    const batch=new Batch()
    for(const {d,xyz} of eyes)for(const top of [true,false]){
       const edge=(top?.992:.013)*(1-b)+.353*b
       const lip=top?upper:lower
       batch.add(surface(n,rolls.length-1,(u,_,i,j)=>{
          const v=rolls[j],t=(2*u-1)*.99972,x=.568*t
          const fall=(1-v)*(top?1.049:-.043)+v*edge
          const y=fitEye(.568,.201,x)*(2*fall-1-.056*t)
          const r=((x+.098)/.253)**2+(y/.202)**2
          const vault=.013+.074*max(0,1-r)
          const rim=.013*sin(v*PI)+.006*cos(v*PI*4)*sin(v*PI)
          const z=cornea(x,y)+(vault+rim)*(.915+.085*(1-t*t))-.019*(1-smooth(v,.086,.526))
          return [...xyz(x,y,z),u,v,lip(v,.593+.229*(1-t*t)+.052*cos(23*t))]
       },top?d<0:d>0),WHITE)
    }
    return batch.geo()
 }
 const rest=shape(0),frames=6
 rest.morphAttributes.position=[];rest.morphAttributes.normal=[]
 for(let i=1;i<=frames;i++){
    const g=shape(i/frames)
    for(const key of ['position','normal']){
       const a=g.attributes[key]
       a.name='Blink '+i
       rest.morphAttributes[key].push(a)
    }
 }
 const mesh=new T.Mesh(rest,material)
 mesh.name=eyelidName
 parent.add(mesh)
 return time=>{
    const b=blinkAt(time)
    weightLids(mesh.morphTargetInfluences,b)
    return b
 }
}
