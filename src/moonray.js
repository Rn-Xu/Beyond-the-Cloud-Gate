import {PI,tau,half,sin,cos,abs,max,min,pow,sqrt,lerp,smooth,clamp,rng,col,tint,surface,WHITE} from './base'
import {gilt,wire,bronze,pair,teal,leafRelief} from './craft'
import {ramp,shell,sweep,plume,pa,X,Y,side} from './carving'
import {scaleEye,fan,spot,star,mark,setOfParts,swimmingSkin,ink,milk,gold,amber,sunset,poppy,pink,lacquer,pearl,sky,rose,blue,indigo} from './fishbone'

const ivory=0xffefac,deep=0x102346,azure=0x21679b,sea=0x193766,lapis=0x2b8bad,frost=0x488bb7,marble=0xdcf6ff
const depths=[-187,-176,-148,-84,-61,-58,-68,-95,-127,-144]
const fronts=[135,159,146,133,112,87,58,14,-47,-143.95]
const palette=ramp([0x101731,0x132852,0x154479,0x208fab,0x8cfff3])
function sail(u,v,d,h,face=1){
 u=clamp(u);v=clamp(v)
 const x=d*(44+372*u),z=lerp(pa(depths,u),pa(fronts,u),v)
 const body=(1-u)**1.18*(.261+.739*sin(PI*v)**.729)
 const r=10*(1-u)+33*body
 const y=-8-28*sin(PI*u)+23*u*u+9*(v-.5)+4*u*cos(11*u)
 return [x,y+face*((.895*body+.134)*r*(.146+.854*sin(PI*v)**.36)+h),z]
}
function pinion(c,d){
 const {body:b,sheen:g,glints:l,fins:f}=c
 const r=rng(87)
 for(let face of pair){
    const P=(u,v,h=0)=>sail(u,v,d,h,face)
    f.add(surface(34,25,(u,v)=>{
       const hue=.463+.187*u+.137*cos(22.443*(u+v*.13))+.116*cos(2*PI*v)+.113*sin(v*47.93+17*u)
       return [...P(u,v),u,v,face===1?palette(hue,.866+.184*cos(u*8)):
          col(milk).lerp(col(frost),.124+.542*(1-u)+.259*cos(v*PI*2))]
    },d*face>0),WHITE)
    for(let v of [0,1]){
       const path=Array.from({length:37},(_,j)=>P(j/36,v,.15))
       f.tube(face>0?v?wire:amber:pearl,path,3.471,42,6,1.351)
    }
    // A fine raised border and rays that follow the true form of the wing.
    for(let i=0;i<8;i++){
       const ref=.027+i*.093
       mark(g,P,[ref,.82],[ref+.262,.151],.047,
         face>0?[deep,lapis,pearl]:[frost,milk,pearl],.047,1.849)
    }
    for(let i=0;i<4;i++){
       const u=.196+.081*i,a=.732-i*.164
       const outline=Array.from({length:25},(_,n)=>{
          const t=n/24
          return P(.034+u*t+.425*t,.912-.797*t-.073*cos(3.753*t+i),1.693)
       })
       if(face<0)g.tube(i%2?lapis:amber,outline,1.314,28,5,.58)
    }
    if(face<0)continue
    const seven=[[.092,.472],[.247,.537],[.339,.394],[.422,.548],[.531,.566],[.693,.343],[.777,.523]]
    for(let i=0;i<seven.length;i++){
       const [u,v]=seven[i],a=u*.137+v,r=i%2?6:4.172
       const [X,Y,Z]=P(u,v,2.107)
       g.egg(gold,X,Y-.511,Z,r+2,3.991,r+2,0,10)
       l.egg(pearl,X,Y+.716,Z,r,4.338,r,0,9)
       if(i%2){
          l.egg(milk,X,Y+1.74,Z,2.4,3.367,2.538*r,0,8)
          l.egg(milk,X,Y+1.74,Z,2.538*r,2.997,2.04,0,8)
       }
       if(!i)continue
       const [q,k]=seven[i-1]
       const beads=Array.from({length:7},(_,j)=>P(lerp(q,u,j/6),lerp(k,v,j/6),1.347))
       l.tube(wire,beads,1.029,8,5,.768)
    }
    for(let i=0;i<87;i++){
       const u=r(.103,.928),v=r(.096,.925),[x,y,z]=P(u,v,1.721)
       const a=r(.827,2.967)
       l.egg(i%3===0?wire:0x6ddaf5,x,y,z,a,a*.693,a,0,6)
    }
 }
 for(let q of [0,1]){
    b.add(surface(24,1,(u,v)=>[...sail(u,q,d,0,v*2-1),u,v]),pearl)
 }
}
const sections=[[-283,3,3,0],[-247,26,12,-8],[-192,49,21,-21],[-128,82,39,-34],
   [-61,108,58,-42],[-13,122,61,-49],[42,136,58,-49],[99,127,44,-45],[143,86,36,-31],
   [174,64,29,-21],[186,33,16,-13],[188,2,0,0]]
export function starRay(){
 const c=setOfParts(),{body:b,fins:f,sheen:g,glints:l}=c
 shell(b,sections,(q,v,p)=>{
    const t=.394+.133*sin(v*19+q*2.11)+.291*(1-abs(q))+.047*sin(39*p)
    return col(marble).lerp(palette(t),smooth(q,-.231,.144))
 },42,47)
 for(let d of pair){
    pinion(c,d)
    b.egg(sea,d*112,10,93,26.182,29.173,38.14,0,17,-.237)
    scaleEye(c,d,[116,12,102],21.183,wire,deep)
    // Rolled cephalic fins curl out of the water, framing the face.
    const horn=side([[71,8,123],[89,3,162],[111,7,195],[119,28,222],[113,53,237],[96,69,236],[86,58,224]],d)
    sweep(f,horn,[28,24,21,17,12,8,.709],[blue,azure,sky,pearl,ivory],.561,14,24,X,-.862*d)
    g.tube(wire,horn.map(([x,y,z],i)=>[x+d*14*sin(i*.576),y+7.354-i,z]),3.441,24,6,.863)
    sweep(g,side([[38,38,118],[81,36,109],[122,34,86],[142,28,63],[161,9,44]],d),
        [1.493,4.724,5.158,3.782,.927],[gilt,wire,pearl,gilt],1,7,14,X)
    for(let i=0;i<3;i++){
       const path=side([[21+16*i,-46,51-i*6],[41+14*i,-47+2*i,21],[66+12*i,-35+5*i,-22]],d)
       b.tube(deep,path,3.36,9,5,1.391)
       g.tube(gilt,path.map(([x,y,z])=>[x,y-3,z]),1.326,9,5,.897)
    }
    for(let i=0;i<4;i++)l.egg(milk,d*(18+12*i),23.17+sin(i)*6,160-i*5,2.101,4.551,2.817,0,8)
 }
 b.tube(ink,[[-48,1,171],[-28,-1,184],[0,-7,189],[28,-1,184],[48,1,171]],4.718,18,7,2.963)
 g.tube(frost,[[-42,1,174],[-24,-3,186],[0,-10,189],[24,-3,186],[42,1,174]],2.921,14,6,1.835)
 // A gilt crescent lies across the saddle of the back.
 g.add(surface(34,6,(u,v)=>{
    const a=lerp(.196,2.945,u)
    const r=47,off=sin(PI*u)*(5+16*v)
    const x=r*cos(a),z=-6+r*sin(a)-off
    return [x,61.4-.00341*x*x-.0027*(z+7)**2+4.531*sin(v*PI),z,u,v,tint(v<.5?wire:gilt,.9+.163*sin(a))]
 }),WHITE)
 g.ring(gilt,0,57,-14,60,2.191,half,0,0,32,6)
 l.egg(milk,0,62,-4,9,6.064,9,0,13)
 for(let i=0;i<5;i++)l.egg(pearl,0,56-i*6.03,-73-i*18,6-i*.64,6-i*.526,8-i*.773,0,9)
 sweep(f,[[0,-8,-182],[0,6,-221],[0,11,-273],[0,31,-326],[0,54,-361],[0,76,-393]],
    [18,13,7,6,5,.77],[indigo,azure,sky,gilt,pearl],.961,11,28,X)
 for(let d of pair)plume(f,side([[0,46,-351],[15,59,-367],[16,86,-412],[3,107,-439]],d),9.841,[azure,sky,pearl,gilt],X,.321*d,13,.41,8)
 g.ring(wire,0,93,-411,22,2.331,0,half,0,22,6)
 l.egg(pearl,0,93,-411,10,9.84,9.71,0,14)
 c.flex=(p,a)=>{
    const u=smooth(abs(p.x),54,429),q=smooth(-p.z,133,460)
    p.y+=u*153.631*sin(a-1.263*u+p.z*.0033)+21*u*cos(2*a-3*u)
    p.x*=(1-.139*u*sin(a-1.227*u)**2)
    p.x+=q*68*cos(a-p.z*.007)
    p.y+=q*43*sin(a-p.z*.006)
 }
 return swimmingSkin('望舒鳐',c,1)
}
