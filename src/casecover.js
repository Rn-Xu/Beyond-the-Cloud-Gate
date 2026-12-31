import {T,tau,PI,half,sin,cos,sqrt,abs,lerp,min,max,pow,smooth,vec,col,tint,surface,WHITE,WOOD} from './base'
import {pair,weld} from './craft'
import {CELADON,COPPER,FIBRE,leaf,deep,shade,ice,ink,rust,umber,claret} from './springclay'
import {honed,axle} from './shapedwood'
import {hingeY,hingeZ,gold,lace,frame,wood,mid} from './giltcase'
import {returnFlight} from './casepainting'
const oil=71,bronze=0x714027,shadow=0x39251f,red=0xb65227,verdant=0x22504f
const C=-hingeZ,OUT=[.389,.247],IN=[.345,.204]
function shell(x,a,off=0,inside=false){
 const shape=inside?IN:OUT,q=inside?-off:off
 return [x,(shape[1]+q)*sin(a),-hingeZ-(shape[0]+q)*cos(a)]
}
function mapArc(x,t,d,inside){
 // Horizontal strokes on the finished vault follow equal increments of
 // arc angle. When open, the former front lip becomes the top edge.
 const a=half+(inside?1:-1)*t*3.977
 return shell(x,a,d,inside)
}
function arcBand(b,A,B,C,D,d,color,k,inside=false,W=1,N=38,surfaceTint=false){
 const g=surface(W,N,(u,v)=>{
    const a=lerp(C,D,v),x=lerp(A,B,u)
    let r=typeof d==='number'?d:d(u,v)
    const c=typeof color==='function'?color(u,v):color
    return [...shell(x,a,r,inside),x*1.08,a*.27,surfaceTint?tint(c,1-.091*cos(9*a)):c]
 },!inside)
 delete g.gridSize
 b.add(g,WHITE,k)
}
function endBoard(b,d){
 const N=b.compact?32:52
 const section=[[.536,.0001,0x1f403e],[.536,.98,verdant],[.539,1,wood],[.581,1,wood],
    [.586,.994,bronze],[.592,.987,lace],[.595,.971,gold],[.596,.95,shadow],
    [.596,.91,mid],[.597,.872,bronze],[.596,.853,gold],[.594,.847,wood],[.591,.831,shadow],
    [.591,.809,0x225656],[.594,.778,verdant],[.594,.007,0x173237]]
 const wall=surface(N,section.length-1,(u,v,i,j)=>{
    const [x,r,c]=section[j]
    const a=u*PI
    return [d*x,.247*r*sin(a),C-.389*r*cos(a),u,v,c]
 },d<0)
 delete wall.gridSize;b.add(wall,WHITE,FIBRE)
 // Individual returns close the gap under the end cap.
 honed(b,mid,d*.564,0,C,.059,.021,.776,.0044,.0023)
 const border=[.17,.328,.574,.806]
 for(let [j,a] of border.entries()){
    const angle=a*PI
    b.egg(j%2?gold:lace,.595*d,.155*sin(angle),C-.26*cos(angle),.0046,.009,.009,COPPER,10)
 }
 b.frame(d*.593,.086,C,d*half,()=>{
   axle(b,[[-.003,.046,bronze],[.003,.051,gold],[.005,.05,brass],[.008,.047,bronze],
     [.008,.039,bronze],[.009,.036,deep],[.013,.026,shade],[.017,.021,leaf],[.018,.01,ice],[.019,0,ice]],22,CELADON)
 })
}
const brass=0x9f6437
function cover(b){
 const N=b.compact?36:61
 arcBand(b,-.539,.539,0,PI,0,0x974327,WOOD,false,5,N,true)
 arcBand(b,-.536,.536,0,PI,0,0x29444a,FIBRE,true,4,N,true)
 for(let d of pair){
    // Two solid front and rear returns. The arch is hollow beyond them.
    honed(b,shadow,0,-.003,C+d*.367,1.118,.006,.044,.003,.0014,FIBRE,2)
    endBoard(b,d)
    const X=d*.442
    arcBand(b,X-.042,X+.042,0,PI,(u,v)=>.0021+.0011*sin(PI*u),bronze,COPPER,false,4,N)
    arcBand(b,X-.03,X+.03,0,PI,(u,v)=>.0033+.0008*sin(PI*u),0xaa743a,COPPER,false,4,N)
    for(let s of pair){
       arcBand(b,X+.035*s-.002,X+.035*s+.002,0,PI,.0038,lace,COPPER,false,1,N)
       arcBand(b,X+.019*s-.0011,X+.019*s+.0011,0,PI,.00427,bronze,FIBRE,false,1,N)
       arcBand(b,X+.028*s-.002,X+.028*s+.002,.031,PI-.031,.00144,gold,COPPER,true,1,N)
    }
    for(let i=0;i<11;i++){
       const a=(i+.5)*PI/11
       b.egg(brass,...shell(X,a,.0042),.0127,.0119,.0118,COPPER,11)
       b.egg(0xe0b477,...shell(X,a,.0098),.0083,.0081,.0085,COPPER,10)
    }
 }
 for(let j=1;j<9;j++){
    const a=PI*j/9
    arcBand(b,-.553,.553,a-.0043,a+.0043,.00048,0x753720,FIBRE,false,1,1)
 }
 for(let x of [-.426,0,.426]){
    b.frame(x,0,0,0,()=>{
       axle(b,[[-.041,.0087,shadow],[-.041,.0158,bronze],[-.039,.017,gold],[-.034,.017,lace],
          [-.032,.016,bronze],[.032,.016,brass],[.034,.017,gold],[.039,.017,lace],[.041,.0158,bronze],
          [.041,.0087,shadow],[-.041,.0087,shadow]],24,COPPER,'x')
       honed(b,brass,0,0,.03,.073,.012,.036,.005,.0019,COPPER,2)
       honed(b,gold,0,.012,.032,.067,.021,.015,.004,.0017,COPPER,2)
    })
    arcBand(b,x-.038,x+.038,0,.434,.0023,brass,COPPER,false,1,14)
    b.egg(lace,...shell(x,.272,.0056),.0078,.0083,.0083,COPPER,11)
 }
}
function cartouche(b,inside){
 const delta=inside?.298:.258
 const N=b.compact?42:64
 const fn=(x,t,r)=>mapArc(x,t,r+.00137,inside)
 const width=(s,w=.358)=>w-.033*smooth(abs(s),delta-.053,delta)+.0088*cos(12*s+.22)
 const panel=surface(2,N,(u,v)=>{
    const t=(2*v-1)*delta
    return [...fn((2*u-1)*width(t),t,0),u,v,tint(inside?0x1d484b:0x2f3937,.957+.128*sin(v*4.31))]
 },!inside)
 delete panel.gridSize;b.add(panel,WHITE,FIBRE)
 for(let side of pair){
    for(let [size,h,c] of [[0,.00214,gold],[.0084,.00113,0x896948]]){
       const P=Array.from({length:35},(_,i)=>{
          const t=(2*i/34-1)*(delta-size)
          return fn((width(t)-size)*side,t,h)
       })
       b.tube(c,P,h,38,6,h,COPPER)
       const t=(delta-size)*side
       b.rod(c,fn(-width(t)+size,t,h),fn(width(t)-size,t,h),h,h,COPPER,6)
    }
 }
 returnFlight(b,fn,inside)
}
export function casketLid(b){
 cover(b)
 cartouche(b,false);cartouche(b,true)
}

export function lockTongue(b){
 // The hanging hasp is on the moving half. It swings out in front of
 // the lock plate once the horizontal pin has cleared its two ears.
 const z=C+.425
 b.frame(0,0,z,0,()=>{
    honed(b,bronze,0,-.242,0,.068,.347,.006,.0028,.00112,COPPER,3)
    honed(b,gold,0,-.222,.0032,.051,.312,.0047,.0022,.00112,COPPER,3)
    for(let v of [.048,-.136,-.2]){
       b.egg(0x794d2f,0,v,.005,.016,.016,.0029,COPPER,13)
       b.egg(v===-.2?deep:lace,0,v,.007,.011,.011,.0031,v===-.2?CELADON:COPPER,11)
    }
    // Top anchor embraces the curved fore edge of the lid.
    b.rod(0xb87b42,[-.043,.024,-.024],[.043,.024,-.024],.026,.026,COPPER,16)
    for(let d of pair){
       b.rod(brass,[d*.037,.027,-.043],[d*.037,.027,-.002],.013,.012,COPPER,11)
       b.rod(gold,[0,.381-hingeY+d*.014,.006],[0,.381-hingeY+d*.014,.029],.006,.006,COPPER,10)
    }
    honed(b,brass,0,.381-hingeY-.017,.028,.028,.034,.006,.0022,.0017,COPPER,2)
 })
}
export function boltPin(b){
 // Coordinates relative to x=0 on the static front.
 axle(b,[[-.042,0,shadow],[-.042,.003,brass],[-.038,.0059,gold],[.17,.0059,gold],
     [.18,.0068,bronze],[.184,.012,gold],[.19,.014,lace],[.198,.013,bronze],[.203,.011,deep],
     [.212,.01,shade],[.217,.006,ice],[.217,0,gold]],14,COPPER,'x')
}
export function releaseCatch(age,pose={}){
 pose.slide=.093*smooth(age,.022,.337)
 const k=smooth(age,.368,1.522)
 pose.open=1.443*k+.035*sin((age-1.52)*19.)*k*(1-smooth(age,1.47,1.821))
 return pose
}
