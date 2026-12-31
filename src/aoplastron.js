// Paired gular, humeral, pectoral, abdominal, femoral and anal shields.
// All seams use the same ventral profile as the carapace's return. The
// cheek of each plate turns back into that surface around the perimeter.
import {T,PI,tau,abs,atan2,max,min,sin,cos,sqrt,smooth,pow,clamp,lerp,hypot,vec,col,Batch,surface,WHITE} from './base'
import {weld,pair} from './craft'
import {pa,ramp,sweep,X,Y} from './carving'
import {aoEnamel} from './aolacquer'
const rows=[-.783,-.558,-.296,-.079,.304,.549,.793]
const flex=[.102,.077,.043,-.039,-.058,-.051,-.09]
const rim=ramp([0x132c36,0x376057,0x86744d,0xc8a561,0x8e6e43,0x47473a,0x2d4441])
const enamel=ramp([0x123746,0x245052,0x367067,0x83966c,0xb3995d,0xecba72])
const hues=[0xce9b63,0xc49964,0xe0af69,0xe4be83,0xd8a05a,0xaf915a]
const contour=x=>x-.119*sin(tau*x)
const suture=(i,u,d)=>rows[i]+flex[i]*u**1.689+.0183*sin(5.164*u+.914*i)*sin(u*PI)+.007*d*sin(u*PI)
const width=z=>.756*sqrt(max(.019,1-(z/.833)**2))
const seam=z=>.017*sin(7.153*z-.413)+.006*cos(16.214*z)
const dim=col(0x351f1b),warm=col(0xebc989),verdant=col(0x345950)
const scar=t=>.027*sin(17.48*t+.719)+.038*cos(22.31*t-.898)
function soft(u,v){
 const x=abs(2*u-1),y=abs(2*v-1)
 return max(x,y)+.113*pow(min(x,y),3.376)
}
import {keel} from './aoprofile'
function plate(s,parts,b,profile,i,d){
 const {w}=s,{metal:m,fine}=parts
 const edge=(u,t,h=0)=>{
    const U=.005+.991*u,V=.009+.982*t
    const z=lerp(suture(i,U,d),suture(i+1,U,d),V)
    const k=U-.0017*sin(PI*U)*cos(17.18*V+i)
    const x=lerp(seam(z),d*width(z),k)
    const r=soft(u,t)
    const lift=.332-.134*r*r+.022*cos(13.42*r+i*.881)
       -.159*smooth(r,.792,1)-.124*smooth(r,.955,1.02)
    return profile(x,z,lift+h)
 }
 const n=w.compact?18:27,m0=w.compact?14:21
 b.add(surface(n,m0,(a,t)=>{
    const u=contour(a),v=contour(t),r=soft(u,v)
    const pigment=col(hues[i]).lerp(verdant,smooth(u,.453,1)*.913)
    pigment.lerp(warm,.263*smooth(1-u,.165,.741))
    pigment.multiplyScalar(.898+.078*cos(r*29.44)+scar(v)+.069*cos(u*16.384-v*7.33+i*.33))
    pigment.lerp(dim,.722*smooth(r,.807,.996))
    pigment.lerp(rim(.317+.249*cos(u*3+i)),.331*smooth(r,.699,.736)*(1-smooth(r,.76,.812)))
    return [...edge(u,v),u,v,pigment]
 },d<0),WHITE)
 // Irregular keratin growth rings confined to the outer third of each
 // shield. The smaller concentric lines are dyed in the horn shader.
 for(let j=0;j<2;j++){
    const points=Array.from({length:25},(_,k)=>{
       const v=.119+.78*k/24
       return edge(.769+.106*j-.201*pow(abs(2*v-1),3.48),v,-.007)
    })
    sweep(fine,points,[.017,.03,.046,.039,.008],j?[0x847847,0xc09a55,0x877443]:[0x876342,0xa58554,0xb79460],.839,6,26,X)
 }
}
export function plastron(s,parts,cap){
 const {w}=s,{metal:m,fine}=parts,b=new Batch()
 const profile=(x,z,h=0)=>{
    const a=atan2(x,z),r=hypot(x,z),p=cap(a,r)
    const v=max(0,1-pow(r,1/.726))**(1/1.44)
    return [p[0],keel(a,v)-h,p[2]]
 }
 for(let d of pair)for(let i=0;i<6;i++)plate(s,parts,b,profile,i,d)
 // The bridge plates turn almost vertical as they meet the marginal lip.
 const N=26
 for(let i=0;i<N;i++){
    const A=(i+.5)*tau/N,scale=.986*PI/N
    const P=(u,t,h=0)=>{
       const x=2*u-1
       const a=A+scale*(x+.098*(t-.5)*sin(3*A))
       const lo=.778+.024*cos(2*a)+.037*x*x
       const r=lerp(lo,.997-.012*x*x,t)
       const roll=soft(u,t)
       const H=.146+.049*cos(roll*13.28)-.324*smooth(roll,.802,1)
       return profile(r*sin(a),r*cos(a),h+H)
    }
    const n=w.compact?9:14
    b.add(surface(n,n,(u,v)=>{
       const t=contour(v),k=soft(u,t)
       const c=enamel(.248+.347*(1-t)+.122*cos(3*A)+.127*sin(4.135*u),.764+.139*cos(k*17.2))
       c.lerp(dim,.538*smooth(k,.76,1))
       return [...P(u,t),u,t,c]
    }),WHITE)
 }
 const o=b.draw(parts.parent,aoEnamel(w,'armor'))
 o.name='玄鳌 · 十二腹甲';parts.extras.push(o);b.release()
 // These are the actual soffit triangles. Never register as a walking site.
 w.masonry.push(o)
}
