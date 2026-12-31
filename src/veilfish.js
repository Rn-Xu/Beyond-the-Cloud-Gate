import {PI,tau,half,sin,cos,abs,max,min,pow,sqrt,lerp,smooth,clamp,rng,col,tint,surface,WHITE} from './base'
import {gilt,wire,bronze,pair,teal} from './craft'
import {ramp,shell,sweep,plume,pa,X,Y,side} from './carving'
import {scaleEye,fan,spot,star,mark,setOfParts,swimmingSkin,ink,milk,gold,amber,sunset,poppy,pink,lacquer,pearl,sky,rose,blue,indigo} from './fishbone'

const ivory=0xffedd5,terra=0x9d2a1c,flame=0xd94416,rosewood=0x73132d
const zones=[
 [-224,2,11,9,1],[-218,19,26,-7,1],[-162,37,41,-34,1],[-128,54,65,-51,1],[-86,66,89,-67,1],
 [-43,77,111,-79,1],[0,83,123,-87,1],[55,81,117,-87,1],[108,71,97,-78,1],
 [146,59,82,-63,1],[187,47,56,-49,1],[213,32,33,-34,1],[225,18,12,-13,1],[227,2,2,-2,1]]
const [Z,R,U,L]=[0,1,2,3].map(k=>zones.map(q=>q[k]))
function body(t,a,d,depth=0){
 const x=pa(R,t),top=pa(U,t),low=pa(L,t),r=(top-low)/2
 return [d*(x+depth)*cos(a),(top+low)/2+sin(a)*(r+depth),pa(Z,t)]
}
function paint(q,v,p){
 const r=sin(17*v-.712+q*1.34+.326*cos(q*8))*sin(7*v-2.772*q)
 const patch=cos(q*7.7+v*5.47)*cos(31*v-q*4.5)
 const marking=smooth(q-.549*r+.233*patch,-.456,-.191)
 const c=col(0xffefde).lerp(col(0xedc2b3),.231+.213*cos(v*18))
 c.lerp(col(poppy).lerp(col(sunset),.536+.434*sin(v*24.923+q*1.69)),marking)
 c.lerp(col(amber),smooth(q,.692,1)*.5+.312*smooth(v,.77,.94))
 return c.multiplyScalar(.762+.241*smooth(q,-.817,.76)+.07*sin(32*v+3*q))
}
function scales(c,d){
 const {body:b,sheen:g,glints:l}=c
 const rand=rng(123)
 for(let i=0;i<13;i++){
    const t=.161+.032411*i
    const n=i<4?5:i<8?7:9
    for(let j=0;j<n;j++){
       const a0=-.727+(j+.5*(i%2))*1.927/n
       const cell=(u,v,o=0)=>{
          const a=a0+(2*u-1)*(.982/n)*(1-.297*v)
          const T=t-v*.046*(.741+.283*sin(PI*u))+.011*(1-sin(PI*u))
          return body(T,a,d,.871+v*1.086+sin(u*PI)*.492+o)
       }
       const shade=rand(.81,1.04),light=rand(.124,.484)
       g.add(surface(5,3,(u,v)=>{
          const color=paint(sin(a0+(2*u-1)*.113),t-v*.034,d).multiplyScalar(shade+.174*sin(PI*u))
          color.lerp(col(ivory),light*(.23+.77*sin(PI*u))*v**6)
          return [...cell(u,v),u,v,color]
       },d<0),WHITE)
       if(j%3!==0||i%2===0)continue
       const path=Array.from({length:6},(_,k)=>cell(k/5,1,.294))
       g.tube(j%4?gilt:ivory,path,.826,7,4,.571)
    }
 }
 for(let i=0;i<6;i++){
    const a=.921+.111*sin(i)
    const p=body(.536-i*.057,a,1,3.267)
    spot(l,...p,i%2?2.77:1.92,d,wire)
 }
}
function pennants(c,d){
 const {body:b,sheen:g,glints:l,fins:f}=c
 // Two trailing veils are rooted in the caudal peduncle.
 const T=(u,v,h)=>{
    const a=.071+.947*v
    const r=.872+.477*sin(PI*v*.81)+.125*sqrt(v)
    return [h+d*(6+21*u*(v-.2)+18*sin(PI*u)*v),13+d*(13*v+u*(a*184+17*sin(7*u)*v+41*sin(PI*u)*v)),
       -194+v*5-u*(216*r+72*sin(PI*v*1.24)+23*v-7*cos(v*21))]
 }
 fan(c,f,T,[0x8c2534,flame,0xfb813c,pink,ivory],10,wire,1.261)
 for(let i of [0,1,2]){
    const path=Array.from({length:14},(_,j)=>{
       const u=j/13,[x,y,z]=T(u,[.34,.721,.927][i],0)
       return [x+d*(11+27*u),y+d*19*sin(9*u),z-52*u**3]
    })
    g.tube(i===1?ivory:gilt,path,2.917,20,6,.666)
 }
 // Pectoral fins fork like pairs of silk ribbons.
 const arm=(u,v,h)=>[d*(72-8*v+u*(57+56*v)+21*sin(PI*u)+h),
     -4-25*v-u*(53+101*v)+12*sin(7*u+.344*v),62-29*v-u*(82+124*sin(PI*(v*.68+.26)))]
 fan(c,f,arm,[terra,sunset,0xffa658,ivory],8,wire,.961)
 for(let i=0;i<4;i++){
    const A=arm(.811,i/3,0)
    const path=[A,arm(.964,i/3,0),[A[0]+24*d,A[1]-33,A[2]-67-i*12],[A[0]+39*d,A[1]-11,A[2]-74-i*21]]
    g.tube(i%2?amber:ivory,path,2.814,11,5,.396)
 }
 fan(c,f,(u,v,h)=>[d*(33+42*u+h),-68+16*v-u*(45+23*sin(PI*v)),-19-72*v-u*(69+54*v)],
    [poppy,sunset,pink,ivory],5,amber,.734)
 // The brow, gill arch and whiskers carry a hammered edge.
 const face=(t,a,h)=>body(.604+.263*t,a,d,h)
 const cheek=ramp([ivory,amber,flame])
 g.add(surface(16,12,(u,v)=>{
    const a=-.786+v*1.669,T=.063+.278*u+.117*(2*v-1)**2
    return [...face(T,a,(2.438+2.143*sin(PI*u))*sin(PI*v)-.331),u,v,cheek(.091+.64*v+.242*u)]
 },d>0),WHITE)
 for(let i=0;i<3;i++){
    let path=Array.from({length:13},(_,j)=>{
       const v=j/12
       return face(.067+.099*i+.11*(2*v-1)**2,-.713+v*1.516,3.077+3*sin(PI*v))
    })
    g.tube(i===0?terra:i===1?amber:milk,path,3.09-i*.497,17,6,.761)
 }
 scaleEye(c,d,[48,18,159],22.491,0xf99c21,terra)
 plume(g,side([[39,31,185],[49,42,159],[65,51,131],[78,69,96],[64,96,81]],d),7.641,[poppy,gilt,wire,ivory],Y,.166,14,.572,8)
 for(let i=0;i<4;i++)spot(g,57+i*3.481,-16-6*i,151-16.41*i,4.382-i*.496,d,i%2?ivory:sunset)
 const barbel=side([[16,-3,219],[47,-11,236],[79,-37,236],[106,-48,197],[118,-39,149],[135,-59,112]],d)
 sweep(g,barbel,[2.427,3.967,2.71,1.62,1.172,.483],[terra,sunset,gilt,ivory],.951,7,21,X)
 b.egg(terra,25*d,18,206,5.4,2.49,4.8,0,9)
 g.tube(amber,side([[18,17,206],[27,21,208],[32,18,205]],d),1.972,7,5,1.14)
}
export function silkFlame(){
 const c=setOfParts(),{body:b,sheen:g,fins:f}=c
 shell(b,zones,paint,42,55)
 for(let d of pair){scales(c,d);pennants(c,d)}
 const lip=Array.from({length:17},(_,i)=>{
    const t=i/8-1
    return [t*29,1.436-t*t*5.287,228.392-t*t*15.2]
 })
 b.tube(rosewood,lip,3.892,18,7)
 g.tube(0xffad71,lip.map(([x,y,z])=>[x,y+3.282,z+.648]),2.491,19,6)
 g.tube(pink,lip.map(([x,y,z])=>[x,y-3.681,z-.416]),2.7,19,6)
 fan(c,f,(u,v,h)=>{
    const t=.573-.398*v
    const height=pa(U,t)+u*(72+45*sin(v*PI*1.1))
    return [h+7.131*sin(7*v)*u,height-6.78,pa(Z,t)-u*(42+36*v)]
 },[terra,poppy,0xff8532,ivory],11,wire,1)
 c.flex=(p,t)=>{
    const q=smooth(-p.z,-107,519),f=t-p.z*.00693
    p.x+=119*q*sin(f)+.196*p.y*sin(f-.517)*q
    p.z+=(p.z<0?1:-1)*23*q*sin(f)**2
    p.y+=q*17*cos(t-p.z*.01169)
    if(abs(p.x)>84&&p.z> -214){
       const d=smooth(abs(p.x),84,182)
       p.y+=d*26.6*sin(t*2+.00944*p.z)
    }
 }
 return swimmingSkin('霞绫鱼',c,0)
}
