// 步斗台 · 紫檀描金须弥座与缠枝月牙托。The fluted foot is
// carried by the stone paving, the gimbal turns in two real bushings.
import {T,PI,half,tau,sin,cos,min,max,sqrt,abs,pow,smooth,lerp,vec,tint,group,surface,Batch,WHITE} from './base'
import {weld,pair,leafRelief,flourish,turn} from './craft'
import {pa,ramp} from './carving'
export const brass={
 ebony:0x291d28,deep:0x33202a,copper:0x884428,clay:0x8a3823,leaf:0xc78643,
 raised:0xe5b76e,fine:0xffdc9a,glaze:0x225859,pale:0x8ad1b1,
 shadow:0x101d33,river:0x123c51,light:0x327976,jasper:0xb34125,cream:0xf9d9ae
}
export const centerH=1.934
const {ebony,deep,copper,clay,leaf,raised,fine,glaze,pale,shadow,river,light,jasper,cream}=brass
const stock=[
 [0,.666,ebony],[.015,.676,copper],[.027,.682,raised],[.064,.671,leaf],
 [.078,.643,deep],[.096,.625,clay],[.12,.622,ebony],[.141,.616,copper],
 [.144,.604,fine],[.163,.58,raised],[.169,.556,deep],[.202,.551,ebony],
 [.281,.507,river],[.308,.49,deep],[.319,.506,leaf],[.343,.512,raised],
 [.35,.493,ebony],[.374,.428,copper],[.387,.415,leaf],[.401,.402,ebony],
 [.43,.388,river],[.531,.343,light],[.611,.344,glaze],[.656,.36,shadow],
 [.676,.39,leaf],[.694,.406,raised],[.711,.391,deep],[.735,.393,copper],
 [.782,.451,clay],[.821,.511,copper],[.844,.535,raised],[.861,.533,deep],
 [.879,.513,copper],[.896,.527,fine],[.917,.52,leaf],[.938,.49,deep],
 [.94,.427,river],[.935,.386,glaze],[.922,.342,shadow],[.919,.281,copper],
 [.923,.228,raised],[.916,.187,deep],[.919,.001,ebony]]
const feet=(angle,y,r)=>[r*sin(angle),y,r*cos(angle)]
function body(b,low){
 const N=low?56:144
 const p=stock[0].map((_,k)=>stock.map(s=>s[k])),tone=ramp(p[2])
 b.add(weld(surface(N,(p[0].length-1)*(low?1:2),(u,v)=>{
    const a=tau*u,h=pa(p[0],v),r=pa(p[1],v)
    const belly=smooth(h,.406,.462)*(1-smooth(h,.619,.683))
    const curl=pow(.5+.5*cos(16*a-1.14*sin(h*17)),2)
    const g=.944+.053*cos(6*a+2*h)+.027*cos(16*a)+belly*(.244*curl-.153)
    return [...feet(a,h,r+belly*.008*curl),u,v,tone(v,g)]
 }),N),WHITE)
 const rim=low?44:96
 for(let [h,r,s,c] of [[.088,.637,.008,raised],[.123,.621,.011,leaf],[.184,.555,.0071,leaf],[.342,.501,.0084,fine],[.384,.415,.0064,raised],[.68,.396,.008,raised],[.741,.406,.009,leaf],[.882,.519,.008,raised],[.941,.467,.006,raised],[.938,.391,.0084,light]]){
    if(low&&s<.008)continue
    b.ring(c,0,h,0,r,s,half,0,0,rim,low?5:8)
 }
 // Recessed tortoiseshell panels and leaf-shaped armatures.
 for(let i=0;i<16;i++){
    const a=i*tau/16
    const map=(u,v,h)=>feet(a+u*.371,v,.491+.077*(1-smooth(v,.151,.329))+h)
    const rib=(u,v,h)=>feet(a+.196+.224*u,v,.349+.026*((v-.556)/.138)**2+h)
    for(let d of pair){
       leafRelief(b,map,[0,.299],[d*.461,.222],.033,[leaf,copper,raised],d*.026,low?4:8,.012)
       leafRelief(b,rib,[0,.414],[d*.581,.635],.049,[glaze,copper,raised],d*.037,low?4:11,.023)
    }
    const bud=(u,v,h)=>feet(a+.196+u*.27,v,.372+.075*sin((v-.716)*12.631)+h)
    leafRelief(b,bud,[0,.711],[0,.842],.044,[copper,clay,leaf],0,6,.016)
    b.egg(i%2===0?light:leaf,...map(0,.241,.009),.032,.027,.032,0,low?6:10)
    if(low)continue
    const stamp=(u,v,h)=>feet(a+u*.53,v,.492+.074*(1-smooth(v,.161,.326))+h)
    b.egg(i%2?jasper:pale,...rib(0,.564,.004),.018,.021,.018,0,9)
    for(let d of pair){
       const to=(x,y,z)=>stamp(d*(.077+.283*x),.227+y*.207,z+.01)
       flourish(b,to,.0056,leaf,cream)
    }
 }
 if(!low){
    for(let i=0;i<92;i++){
       const a=i*tau/92
       b.egg(i%2?copper:leaf,...feet(a,.871,.527),.011,.011,.011,0,6)
    }
 }
}
function yoke(b,low){
 const map=(a,r,z)=>[r*sin(a),centerH-r*cos(a),z]
 // Extruded moulding. Each rim has its own round shoulder.
 const section=[[.924,-.032,copper],[.926,-.049,raised],[.942,-.064,leaf],[.959,-.051,deep],
 [1.036,-.05,river],[1.045,-.061,leaf],[1.068,-.057,raised],[1.078,-.041,copper],
 [1.079,.04,ebony],[1.066,.057,leaf],[1.046,.061,raised],[1.035,.05,deep],
 [1,.056,glaze],[.964,.05,river],[.951,.06,copper],[.934,.06,raised],
 [.925,.041,leaf],[.924,-.032,copper]]
 b.add(surface(low?48:137,section.length-1,(u,v,k,n)=>{
    const a=(u-.5)*3.167,[r,z,c]=section[n]
    return [...map(a,r,z),u,v,tint(c,.964+.054*cos(15*a))]
 }),WHITE)
 for(let side of pair){
    b.rod(copper,[side*.884,centerH,0],[side*1.128,centerH,0],.057,.059,0,low?9:19)
    for(let [a,c,r,h] of [[.933,raised,.103,.017],[.994,river,.133,.095],[1.051,leaf,.128,.03],[1.078,deep,.118,.027],[1.1,raised,.102,.019]]){
       b.rod(c,[side*(a-h*.5),centerH,0],[side*(a+h*.5),centerH,0],r,r*.984,0,low?12:26)
    }
    b.egg(pale,side*1.113,centerH,0,.048,.063,.063,0,low?8:15)
    const plate=(u,v,h)=>[side*(.985+u),centerH+v,.085+h]
    for(let i=0;i<9;i++){
       const a=tau*i/9
       leafRelief(b,plate,[sin(a)*.013,cos(a)*.013],[sin(a)*.121,cos(a)*.121],.032,[copper,leaf,raised],0,low?4:8,.018)
    }
    b.ring(raised,side*.985,centerH,.111,.049,.0091,0,0,0,low?12:24,6)
    b.egg(jasper,side*.985,centerH,.116,.043,.043,.033,0,low?8:16)
    for(let k=0;k<6;k++){
       const a=side*(.249+k*.212)
       const local=(u,v,h)=>map(a+side*u*.194,.999+v,.055+h)
       for(let t of pair)leafRelief(b,local,[-.49,0],[.49,t*.023],.0125,[leaf,copper,raised],t*.012,low?5:10,.012)
       b.egg(k%2?fine:jasper,...local(0,0,.004),.012,.012,.012,0,7)
    }
    // A separate leaf grows out from the socket, and circles back to
    // the bearing. Both the negative space and the underside are visible.
    const arm=[[.293,.938],[.444,.987],[.535,1.004],[.675,1.078],[.816,1.164],[.963,1.257],[1.072,1.383],[1.096,1.507],[1.051,1.586],[.996,1.553],[.989,1.496],[1.029,1.477]]
    const P=(x,y,z=0)=>[x*side,y,z]
    b.tube(leaf,arm.map(([x,y])=>P(x,y)),.041,low?21:48,low?7:12,.012)
    b.tube(copper,arm.slice(0,9).map(([x,y],i)=>P(x+.013,y-.026,.012)),.024,low?14:31,low?6:9,.0064)
    for(let j=0;j<4;j++){
       const a=.517+.128*j,c=arm[2+j]
       leafRelief(b,P,c,[a+.117,c[1]-.053],.032,[river,glaze,raised],.087,low?5:12,.033)
    }
 }
 turn(b,0,0,0,[[.911,.264,deep],[.958,.232,copper],[.993,.204,raised],[1.012,.173,deep],[1.026,.098,leaf],[1.027,.002,copper]],low?24:52)
}
export function celestialFoot(low=false){
 const b=new Batch()
 body(b,low);yoke(b,low)
 const g=b.geo()
 delete g.parametric;delete g.partStarts
 return g
}
