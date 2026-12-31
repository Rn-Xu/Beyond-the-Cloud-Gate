// Logarithmic whorls, fluted ivory ribs and a turned-back lip. The
// embossed strands follow the shell's growth coordinates in three axes.
import {T,PI,tau,half,abs,cos,sin,max,min,sqrt,lerp,smooth,vec,col,tint,surface,group,WHITE,Batch} from './base'
import {wire,gilt,pair,weld,lotusBoss,leafRelief,flourish} from './craft'
import {sweep,plume,side,ramp,pa,X,Y} from './carving'
const turquoise=0x089c9c,lapis=0x165378,pearl=0xffebbd,blue=0x183657,teal=0x137a7b,
  sky=0x71e4cc,pale=0xd8ffdf,fire=0xe68830,bronze=0xa9632f
const phase=1.711,coil=tau*2.196
function shellPoint(u,v,offset=0){
 const a=phase-(1-u)*coil,q=v*tau
 const flare=smooth(u,.935,1)
 const r=1.044*Math.exp(.197*(a-phase))
 const ridge=.034*(.5+.5*cos(328*u-1.12*cos(q*5)+.87*sin(q*6)))**3.7
 const height=.721+.078*flare+.026*cos(q*13-.32*sin(u*17.7))+ridge
 const radius=r+(height*r+offset)*cos(q)
 const lip=flare*(1-abs(cos(q))**3)
 // The later turn narrows on its inner flank. This lets the previous
 // whorl emerge through it on the sides instead of closing the spiral.
 const sideWidth=(.429+.563*sqrt(r)+.108*flare)*(.847+.491*cos(q))+ridge
 const x=(sideWidth+offset)*sin(q)
 const y=1.544+radius*cos(a)-.438*lip
 const z=-.908+radius*sin(a)*.83+.174*lip+.052*flare
 return [x,y,z]
}
function mantle(b){
 const color=ramp([0x0f2338,blue,lapis,teal,turquoise,sky,pale,pearl])
 b.add(weld(surface(72,245,(v,u)=>{
   const a=phase-(1-u)*coil,q=v*tau
   const band=sin(u*226+cos(q*3+u*11.76)*1.93+.831*cos(q*8+11*u))
   const iridescence=.094*cos(q*13-.32*sin(u*17.7))+.061*cos(31*q+u*3.5)
   const stripe=sin(u*106+1.64*sin(q*4.63)+.5*sin(q*15))
   const n=.426+.073*cos(7*q+u*2)+.141*band+.084*stripe+iridescence
   const c=color(n,.681+.369*smooth(u,.381,.883)).lerp(col(pearl),.731*smooth(u,.959,.996))
   return [...shellPoint(u,v),u,v,c]
 }),72),WHITE)
 for(let sign of pair){
    for(let [i,v] of [.121,.186,.226].entries()){
        const n=i===1?192:128,U=i===1?.008:.244
        const path=Array.from({length:n},(_,j)=>shellPoint(lerp(U,1,j/(n-1)),v*sign,.019))
        sweep(b,path,[.004,.01,.013,i===1?.026:.016],[bronze,wire,gilt,pearl],.91,5,n)
    }
    for(let i=0;i<29;i++){
       const u=.381+i*.021
       const r=.018+.021*smooth(u,.491,.964)
       b.egg(i%4?wire:pale,...shellPoint(u,sign*.207,.011),r,r,r,0,6)
    }
    for(let j=0;j<8;j++){
       const u=.656+.04*j
       const map=(a,q,h=0)=>shellPoint(u+.037*a,(.126+q*.071)*sign,.018+h*.073)
       leafRelief(b,map,[0,.381],[.873,.451],.421,[wire,bronze,pearl],-.29,8,.04)
    }
    // Short varices grow outwards, then hook back over the earlier turn.
    for(let j=0;j<8;j++){
       const u=.718+.033*j,v=sign*.083
       const pts=[shellPoint(u,v),shellPoint(u+.001,v,.103),shellPoint(u-.004,v,.179),shellPoint(u-.011,v,.238)]
       sweep(b,pts,[.097,.071,.032,.002],[teal,sky,pearl,wire],.849,9,9,X)
    }
 }
 // Caps are recessed, with a nacre lining instead of an open seam.
 for(let a of [0,1]){
    const p=vec(...shellPoint(a,.25)),q=vec(...shellPoint(a,-.25))
    const axis=p.lerp(q,.5)
    b.add(weld(surface(65,5,(u,v)=>{
       const k=vec(...shellPoint(a,u)).lerp(axis,v)
       k.z-=a?v*.129:0
       return [k.x,k.y,k.z,u,v,tint(blue,.964-.52*v)]
    }),65),WHITE)
 }
 for(let [i,u] of [.969,.996,.9998].entries()){
    let points=Array.from({length:81},(_,j)=>shellPoint(u,j/80,.021))
    b.tube([gold,bronze,wire][i],points,i===0?.013:.028,128,7)
 }
 // The bridle is sewn to the lower lip and hips. The top of the saddle
 // has four bronze sockets for the lantern pavilion.
 for(const d of pair){
    const path=side([[.0,.655,-.951],[.329,.654,-.982],[.556,.731,-.847],[.83,.868,-.569],[1.01,.978,-.321],[.867,.914,.068],[.698,.911,.367],[.547,.953,.47]],d)
    sweep(b,path,[.093,.124,.112,.097,.073,.061],[lapis,teal,blue],.535,9,23,Y)
    for(let s of pair)b.tube(wire,path.map(([x,y,z],i)=>[x+(i?.016*d:0),y+.079*s,z]),.017,20,5,.011)
    const attach=side([[.973,.936,-.362],[1.058,1.392,-.277],[.932,2.001,-.301],[.748,2.379,-.427],[.512,2.789,-.543]],d)
    sweep(b,attach,[.078,.117,.094,.098,.076],[blue,teal,lapis,teal],.482,8,19,[0,0,1])
    for(const h of pair)b.tube(gilt,attach.map(([x,y,z])=>[x+d*.018,y,z+.083*h]),.021,21,5,.016)
    for(let k=0;k<9;k++){
       const P=attach[0].map((_,i)=>pa(attach.map(row=>row[i]),(k+.166)/9))
       b.egg(k%2?wire:pearl,P[0]+.047*d,P[1],P[2],.021,.027,.026,0,6)
    }
    lotusBoss(b,d*1.075,1.018,-.317,.168,d*half,7)
    b.egg(bronze,1.038*d,1.919,-.314,.061,.088,.089,0,11)
    b.egg(teal,1.079*d,1.92,-.313,.043,.069,.066,0,10)
 }
}
const gold=0xe5a435
export function spiral(p,m){
 const b=new Batch()
 mantle(b)
 const o=b.draw(p,m)
 o.name='螺君 · 螺钿背甲'
 return o
}
