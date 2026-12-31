import {PI,tau,sin,cos,smooth,lerp,abs,pow,max,clamp,col,surface,WHITE} from './base'
import {ramp,pa} from './carving'
import {weld} from './craft'

const root=ramp([0x4e1920,0x7b3529,0xbd774a,0xe9bd82,0xf8d89d,0xffe6bd,0xfff2d8])
const ivory=ramp([0x4c1d21,0x9c5334,0xcf9863,0xf2cf9a,0xfae8c0,0xfff0ce,0xfff6dd])

// Each tooth is a bent, slightly flattened spindle embedded in the gum.
// Its sections progress monotonically along the bite axis, so the tip
// cannot fold through the next section on the small return curve.
function tooth(s,d,x,y,z,h,r,dx,dz,up,small,blade=false){
 const n=small?blade?12:9:blade?20:13,steps=small?blade?15:10:blade?23:15
 const direction=up?1:-1
 const g=surface(n,steps,(u,v,i)=>{
    const angle=i===n?0:u*tau,p=cos(angle),t=sin(angle)
    const arc=v*v*(.582+.418*v),bud=smooth(v,0,.154)
    const knob=1+.052*sin(PI*v*2.16)+.039*cos(4*angle+.251*v)
    const width=r*(.43+.57*bud)*pow(1-v,.869)*knob
    const heel=(blade?.162:.105)*sin(v*PI)
    const X=d*(x+dx*(1-(1-v)**1.67)+heel*r)+width*p*(blade?.861:1)
    const Y=y+direction*(v*h-(1-bud)*r*.541)
    const Z=z+dz*arc-r*.276*sin(v*PI)+width*t*(blade?1.168:1.021)
    const fleck=.943+.064*cos(5*angle+v*.911)+.019*sin(9*angle-2*v)
    const c=(blade?ivory:root)(clamp(v**.69*1.212),fleck*(.921+.077*abs(p)))
    c.lerp(col(0xfbf3d8),.179*smooth(v,.672,.99))
    return [X,Y,Z,u,v,c]
 },up)
 // Turn the last ring into a single fan instead of degenerate tip quads.
 const end=(n+1)*steps,index=Array.from(g.index.array.subarray(0,(steps-1)*n*6))
 for(let i=0;i<n;i++){
    const a=end-(n+1)+i
    if(up)index.push(a,end,a+1)
    else index.push(a,a+1,end)
 }
 g.setIndex(index);g.computeVertexNormals()
 for(let i=0;i<=n;i++)g.attributes.normal.setXYZ(end+i,0,direction,0)
 s.add(weld(g,n),WHITE,4.125)
}

export function upperFangs(s,d,small){
 const row=[
  [.771,-.182,-3.89,.24,.082,.074,.036],
  [.801,-.188,-3.555,.562,.145,.218,.146],
  [.852,-.142,-3.204,.264,.082,.092,.083],
  [.843,-.106,-2.942,.216,.072,.086,.062],
  [.902,-.139,-2.632,.352,.106,.122,.103],
  [.94,-.148,-2.29,.253,.077,.082,.072],
  [1.014,-.17,-2.012,.286,.084,.102,.093]]
 for(let i=0;i<row.length;i++)tooth(s,d,...row[i],false,small,i===1)
 for(let j=0;j<3;j++){
    const x=.121+.216*j,y=-.164+.008*j,z=-4.193+.167*x+.114*x*x
    tooth(s,d,x,y,z,.26+.027*sin(4*j)+.032*j,.094-.004*j,.016,.079,false,small)
 }
}
export function lowerFangs(s,d,small){
 const row=[
   [.652,-.745,-3.747,.271,.084,.032,.062],
   [.711,-.809,-3.402,.213,.072,.025,.055],
   [.739,-.846,-3.106,.193,.069,.021,.047],
   [.705,-.801,-2.786,.231,.072,.026,.063],
   [.663,-.746,-2.463,.188,.064,.022,.059],
   [.692,-.716,-2.163,.167,.062,.03,.047]]
 for(const t of row)tooth(s,d,...t,true,small)
}

// The two cheeks, soft palate and throat form one continuous recess
// behind the teeth. Follow the arch of the gum at each depth.
export function palate(s,small){
 const throat=[
   [-4.23,.031,-.153,-.164],[-4.157,.338,-.112,-.226],[-4.024,.714,-.091,-.251],
   [-3.716,.853,-.073,-.271],[-3.342,.844,-.035,-.234],[-2.912,.834,-.018,-.193],
   [-2.559,.843,-.044,-.203],[-2.317,.834,-.081,-.269],[-2.091,.822,-.143,-.449],
   [-1.992,.834,-.119,-.63],[-1.849,.869,-.118,-.821],[-1.487,.986,-.128,-.902],
   [-1.036,1.117,-.087,-.886],[-.751,1.134,-.078,-.796],[-.453,.878,-.035,-.614]]
 const p=throat[0].map((_,i)=>throat.map(t=>t[i]))
 const n=small?28:46,m=small?25:47
 const g=surface(n,m,(u,v,i)=>{
    const a=i===n?0:tau*u,q=cos(a),t=sin(a)
    const x=pa(p[1],v)*q,low=pa(p[3],v),top=pa(p[2],v)
    const curve=.5+.5*Math.sign(t)*abs(t)**.738
    const fold=pow(.5+.5*cos(73*v+.7*t+2*q*q),1.68)
    const extent=smooth(-t,.29,.92)*(1-smooth(v,.441,.793))
    const z=pa(p[0],v)+.054*(1-q*q)*smooth(v,.493,.683)
    const edge=smooth(abs(q),.623,.998)*(1-smooth(v,.536,.76))
    const tone=col(0x270f1d).lerp(col(0x7a2632),.532*edge+.197*fold*extent)
    return [x,lerp(low,top,curve)-.023*fold*extent,z,u,v,tone]
 })
 s.add(weld(g,n),WHITE,5.25)
}

const outline=[[-3.99,0,-.699,-.699],[-3.94,.198,-.642,-.721],[-3.827,.367,-.589,-.756],
 [-3.6,.48,-.574,-.81],[-3.29,.555,-.561,-.846],[-2.866,.578,-.584,-.892],
 [-2.48,.574,-.593,-.902],[-2.029,.591,-.559,-.914],[-1.572,.721,-.492,-.903],
 [-.941,.763,-.417,-.877],[-.394,.591,-.338,-.724],[-.264,.21,-.246,-.612]]
const loft=outline[0].map((_,k)=>outline.map(t=>t[k]))
const color=ramp([0x3d0e21,0x972938,0xb34a47,0xc05350,0xd15e55])
export function tongue(s,small){
 const n=small?28:48,m=small?24:44
 const g=surface(n,m,(u,v,i)=>{
    const a=i===n?0:u*tau,p=cos(a),t=sin(a),top=smooth(t,.21,.95)
    const width=pa(loft[1],v),z=pa(loft[0],v)
    const tip=smooth(v,.001,.119),cleft=Math.exp(-p*p*79)
    const crease=(.011+.018*smooth(v,.129,.536))*cleft
    const cheek=.023*sin(PI*p)**2
    const y=lerp(pa(loft[3],v),pa(loft[2],v),.5+.5*t)+(cheek-crease)*top*tip
    const c=color((t+1)*.493,(1-.293*cleft*top)*(.418+.571*(1-smooth(v,.157,.694))))
    c.lerp(col(0x781429),.29*smooth(abs(p),.564,.98))
    return [p*width,y,z+tip*cleft*.008,u,v,c]
 })
 s.add(weld(g,n),WHITE,4.5)
}
