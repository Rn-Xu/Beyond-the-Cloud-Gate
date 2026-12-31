// A fitted tray. The boards, brass handle, ceramic basin and returning
// teapot use exactly the same local coordinates as the pouring solver.
import {T,PI,tau,half,sin,cos,abs,sqrt,pow,lerp,clamp,min,max,floor,ceil,rng,vec,col,tint,WHITE,WOOD,surface} from './base'
import {teaOfferings} from './teaoffering'
import {boshan} from './teacenser'
import {pair,weld} from './craft'
import {CELADON,COPPER,FIBRE,TEA,ink,kiln,umber,rust,leaf,snow,celadon,ice,lime,shade,deep,gilt,sun,claret,spun,firedRing,lotusSlip,bentTube} from './springclay'

export const trayY=.046
export const guest={x:-.408,y:trayY+.014,z:.063}
export const receiving={x:-.035,y:trayY+.014,z:.119}
export const kettleAt={x:.364,y:trayY+.0047,z:.032}
export const scoopAt={x:-.239,y:trayY,z:-.124}
export const bowlLip=receiving.y+.1024
const walnut=0x7c4330,almond=0xbd7750,cut=0xe8b477,brown=0x462222,night=0x204646
const pearl=0xece1bd,pale=0xe9eedc,bisque=0xb08763,celery=0xadd8b4,dark=0x2b5454
export const contactTray=[
  [-.038,.001,.04,1.569,.773,.656,true],
  [guest.x,trayY+.0008,guest.z,.301,.326,.493],
  [receiving.x,trayY+.0008,receiving.z,.304,.328,.643],
  [guest.x,guest.y+.0004,guest.z,.147,.143,.459],
  [receiving.x,receiving.y+.0004,receiving.z,.147,.143,.459],
  [scoopAt.x,trayY+.0009,scoopAt.z,.469,.159,.486,true],
  [-.782,.002,-.17,.339,.339,.671],
  [.745,.001,-.178,.352,.322,.642],
  [kettleAt.x,trayY+.0007,kettleAt.z,.352,.348,.548]
]
const centreX=-.038,centreZ=.04,U=.647,V=.269
function roundedRail(b){
 // A closed, radiused frame. A recessed return catches the ends of each
 // slat, so the brass corners are continuous on the four curved sections.
 const P=[[.008,.041,brown],[.006,.017,walnut],[.009,.012,walnut],[.016,.003,almond],[.021,.001,walnut],[.033,0,brown],
 [.037,0,brown],[.041,-.0007,gilt],[.0436,0,cut],[.047,.001,walnut],[.056,.003,walnut],[.061,.006,almond],[.0625,.009,cut],[.063,.0126,almond],[.062,.017,brown],
 [.062,.019,ink],[.062,.0204,0xe1b771],[.062,.023,ink],[.061,.026,walnut],
 [.058,.028,almond],[.049,.0295,walnut],[.04,.0305,brown],[.028,.032,brown],[.026,.042,brown],[.008,.041,brown]]
 const I=b.compact?5:8,M=I+1,N=M*4
 const rail=surface(N,P.length-1,(u,v,i,j)=>{
    const a=half*(floor(i/M)+(i%M)/I)
    const sx=sin(a+.00001+((i%M===I)?-.00002:0))>0?1:-1
    const sz=cos(a+.00001+((i%M===I)?-.00002:0))>0?1:-1
    const [h,k,c]=P[j],r=.077-k
    return [sx*(U-.077)+sin(a)*r,h,sz*(V-.077)+cos(a)*r,u*2.741,h,c]
 })
 delete rail.gridSize
 b.add(weld(rail,N),WHITE,WOOD)
}
// A narrow fillet rounds the upper edge of every strip individually.
function strip(b,x,L,W,k,color){
 const R=L*.5,D=W*.5,P=[[0,0x43211e],[.0018,0x865033],[.0031,0xebb57e],[.0059,0xa16139]]
 const f=i=>P[i>3?7-i:i],sg=i=>i>3?1:-1
 const g=surface(7,7,(u,v,i,j)=>{
   const a=f(i),q=f(j),n=min(a[0],q[0]),y=n<.001?-.011:n<.002?-.003:n<.004?-.0006:0
   const c=n===0?.433:n<.002?.728:n<.004?1.29:1.
   return [x+sg(i)*(D-a[0]),trayY+y,sg(j)*(R-q[0]),(.317*k+L*v)*.911,u*.166,tint(color,c)]
 },true)
 b.add(g,WHITE,WOOD)
}
function tray(b){
 const random=rng(75503)
 b.frame(centreX,0,centreZ,0,()=>{
    roundedRail(b)
    b.box(brown,0,.029,0,1.236,.011,.479,WOOD)
    const dx=1.234/31
    for(let i=-15;i<=15;i++){
       const length=.487-(abs(i)===15?.017:0)
       strip(b,i*dx,length,dx-.0029,i,random()<.56?0xec9965:0xf8aa76)
    }
    for(let d of pair){
       b.box(umber,.48*d,.012,0,.053,.024,.363,WOOD)
       for(let sign of pair){
          const x=d*(U-.049),z=sign*(V-.052)
          b.egg(gilt,x,.0626,z,.007,.003,.007,COPPER,8)
          b.rod(kiln,[x-.0047,.0653,z],[x+.0047,.0653,z],.00088,.00089,0,5)
       }
       // An inset grip sits above the side of the tray. Fulcrums and
       // handles fit within the width of the carved teak support.
       const x=d*(U-.013)
       for(let s of pair){
         b.cyl(gilt,x,.067,s*.108,.013,.012,.012,COPPER,10)
         b.cyl(ink,x,.076,s*.108,.011,.008,.01,COPPER,10)
       }
       b.tube(gilt,[[x,.073,-.108],[x,.099,-.091],[x,.107,-.063],[x,.109,0],[x,.107,.063],[x,.099,.091],[x,.073,.108]],.0077,18,8,.0077,COPPER)
       b.rod(deep,[x,.108,-.067],[x,.108,.067],.0093,.0093,CELADON,13)
       for(let s of pair)b.rod(sun,[x,.108,s*.054],[x,.108,s*.059],.0102,.0102,COPPER,13)
    }
 })
 const {x,y,z}=kettleAt
 b.frame(x,trayY,z,0,()=>{
    spun(b,[[0,0,umber],[0,.139,umber],[.0018,.141,walnut],[.0039,.139,almond],[.0041,.135,gilt],[.0045,.132,umber],[.0047,0,0x553328]],b.compact?32:60,null,FIBRE)
    for(let r of [.121,.101,.082])firedRing(b,.00463,r,.00071,bisque,42,FIBRE,.628)
 })
}
// The same inside profile is used to integrate the volume of tea, fit the
// surface meniscus to the changing radius, and test the incoming trajectory.
export const inner=[[.0196,.0],[.02,.012],[.0212,.021],[.0248,.0293],[.03,.0358],[.0374,.0414],
   [.047,.0467],[.058,.0517],[.07,.0559],[.082,.0592],[.091,.0614],[.0968,.0631],[.0998,.0654]]
export function teaRadius(y){
 const h=y-receiving.y
 for(let i=1;i<inner.length;i++)if(h<=inner[i][0]){
   const [a,r]=inner[i-1],[z,w]=inner[i]
   return lerp(r,w,clamp((h-a)/(z-a)))
 }
 return inner.at(-1)[1]
}
function bowl(b,second){
 const N=b.compact?32:56,A=second?0x997966:0x397e78,B=second?0xe0bd94:0x8ac0a8
 const F=(a,h)=>.64*cos(a*8)+.126*cos(a*16)
 spun(b,[[.005,0,deep],[.004,.029,dark],[0,.031,bisque],[0,.039,bisque],[.001,.041,deep],[.004,.042,A],
   [.0064,.043,shade],[.007,.063,A],[.009,.082,celery,.0006],[.014,.097,ice,.0016],[.02,.106,ice,.0024],
   [.024,.1097,snow,.003],[.026,.1094,gilt,.003],[.0268,.107,pearl,.0028],[.024,.103,snow,.0023],
   [.019,.092,ice,.0011],[.016,.078,ice],[.0142,.054,B],[.0141,.046,shade],[.0159,.042,deep],[.0159,.039,deep],
   [.014,.036,A],[.014,0,B]],N,F)
 firedRing(b,.0156,.073,.001,second?rust:shade,N,CELADON,.5)
 for(let i=0;i<8;i++){
    const a=tau*(i+.5)/8
    lotusSlip(b,(w,v,t)=>{
       const q=a+.311*w,r=.059+v*.043
       const y=.0147+.0021*v+.0069*v**3+.00087*t
       return [r*sin(q),y,r*cos(q)]
    },5,[B,second?0xc59566:leaf,ice])
 }
 b.frame(0,.014,0,0,()=>{
    const rim=[[.0047,0,ink],[.0044,.0236,deep],[.0003,.0248,bisque],[0,.0298,bisque],
    [.001,.0312,kiln],[.004,.0317,A],[.006,.0319,B],[.009,.031,deep],[.012,.0322,A],[.014,.0349,shade],
    [.018,.0391,A,.00044],[.024,.043,shade,.00076],[.032,.0478,A,.00121],[.042,.0526,B,.00168],
    [.054,.0571,second?0xe6ba81:celadon,.0019],[.066,.061,snow,.00193],[.08,.0644,ice,.00155],
    [.088,.0664,pearl,.0009],[.094,.0684,snow,.0003],[.0986,.0701,snow],
    [.1,.0706,gilt],[.1016,.0704,sun],[.1024,.0689,snow],[.102,.0672,pale],
    ...inner.slice().reverse().map(([h,r])=>[h,r,h>.054?0xf5ebce:h>.035?pearl:B])]
    spun(b,rim,N,F)
    for(let h of [.007,.084])firedRing(b,h,h<.01?.03155:.06578,.00074,h<.01?gilt:A,N)
    // Fine repeating strokes beneath the lip.
    for(let i=0;i<8;i++){
       const a=tau*i/8
       b.frame(0,0,0,a,()=>{
          b.egg(A,0,.075,.06425,.0023,.0041,.0015,CELADON,6,-.242,0,.132)
       })
    }
 })
}

export function teaBoard(b){
 tray(b)
 teaOfferings(b)
 boshan(b)
 b.frame(guest.x,trayY,guest.z,.244,()=>bowl(b,true))
 b.frame(receiving.x,trayY,receiving.z,0,()=>bowl(b,false))
}
