import {PI,tau,abs,min,max,pow,sin,cos,lerp,smooth,col,tint,surface,WHITE} from './base'
import {pair} from './craft'
import {pa} from './carving'
// A membrane spans the rays. Every ray starts below the skin surface;
// the fork at a tail end divides into short and long fibres.
export function veilFins(b,id,q,profile){
 const elder=id===4,long=elder?1.327:id===1?1.124:id===2?.897:1
 const scale=elder?1.04:1
 const base=[0xc62913,0xe45710,0x843321,0x273b51,0xc73813][id]
 const top=[0xff7951,0xffbe52,0xe67836,0x638687,0xffa638][id]
 const edge=[0xffe8cc,0xffe4ad,0xffd8ac,0xa6c0b6,0xffe2a3][id]
 const thread=[0xffc393,0xffcb73,0xefa36d,0x78999a,0xffd890][id]
 function fan(key,at,count,reverse,dim=1){
    const m=q===2?count:q?count*2:count*(elder?5:4),n=q===2?4:q?7:elder?19:14
    b.add(surface(m,n,(u,v)=>{
       const ridge=.822+.154*cos(u*count*tau),strand=sin(u*PI)
       const c=col(base).lerp(col(top),smooth(v,.012,.442))
       const silk=.146+.784*smooth(v,.021,.993)*(.585+.345*strand)
       c.lerp(col(edge),silk)
       c.lerp(col(thread),.379*smooth(ridge,.87,.997)+.371*smooth(v,.791,.943))
       c.multiplyScalar((ridge+.143)*(.651+.314*v)*dim)
       return [...at(u,v),u,v,c]
    },reverse),WHITE,key)
    if(q===2)return
    for(let k=0;k<=count;k+=q?2:1){
       const end=k===0||k===count,l=end?1.038:.88
       const u=k/count,span=k%2?.892:.952
       const ray=Array.from({length:12},(_,i)=>at(u,(end?.993:span)*i/11))
       const strength=(end?.00142:.00079)*(key===8?1:.73)
       b.tube(end?thread:edge,ray,strength,q?7:elder?22:15,q?3:5,strength*.162,key)
       if(!q&&!end&&key===8){
          for(let d of pair){
             const fibres=Array.from({length:6},(_,i)=>at(u+.293*i/5*d/count,.664+.288*i/5))
             b.tube(edge,fibres,.00037,8,4,.000087,key)
          }
       }
    }
 }
 // The upper and lower lobes are a single sheet with a continuous
 // root. Their rear outline is asymmetric, with ribbed free edges.
 const contour=[-.084,-.09,-.079,-.059,-.039,-.017,.0,.019,.044,.071,.091,.108,.118]
 const reach=[.202,.206,.188,.164,.146,.125,.119,.142,.165,.189,.21,.227,.234]
 fan(8,(u,v)=>{
    const f=abs(u*2-1),ribs=cos(PI*36*u),length=pa(reach,u)
    const r=.949+.051*sin(6.42*u)+.014*sin(u*tau*5)
    const kink=sin(v*PI*.979)
    const x=.0049*(1-ribs)*v*.5+.0221*sin(v*PI*1.39+u*3.823)*v**1.726-.018*kink*(1-u)-.021*f*v*v
    const y=.004+(u-.5)*.0341*(1-v)+pa(contour,u)*v*(1+.128*kink)+v*.0064*sin(u*13.019+v*3)
    return [x*scale,y*scale,-.215-v*long*r*(length+(.0038*ribs-.0038)*v**5)]
 },18,true)
 fan(9,(u,v)=>{
    const k=.287+u*.446,root=profile(k,0,-.004)
    const height=pa([.003,.052,.066,.059,.043,.037,.032,.032,.024,.014],u)
    const flex=sin(PI*u)
    return [v*(.0024*cos(24*PI*u)-.012*flex)*v,root[1]+height*v*scale,root[2]-v*(.047+.037*flex)*long]
 },12,false,.881)
 for(let d of pair){
    for(let i=0;i<2;i++){
       // The anterior limb fans slightly forward before trailing aft.
       const rays=i?8:11
       fan(10+i,(u,v)=>{
          const w=.215+u*.126+i*.268
          const theta=d*((i?2.291:1.694)+u*.531)
          const p=profile(w,theta,-.0036),t=sin(PI*u),m=sin(PI*v)
          const tip=1-.041*cos(tau*u*rays)+.132*t
          const go=v*tip*long
          const spread=(i?.067:.114)*(1.091-.834*u)*go
          const x=p[0]+d*(spread+m*.006)
          const y=p[1]+(.013*m-.013*v-.013*sin(PI*u+.376)*v+.0038*cos(tau*u*rays)*v*v+(i?.01:.017)*sin(v*tau-2.76*u)*v)
          const z=p[2]-(i?.084:.127)*go*(.724+.431*u)+.014*m
          return [x,y,z]
       },rays,d<0,.936)
    }
 }
 fan(12,(u,v)=>{
    const p=profile(.635+u*.164,PI,-.002),shape=sin(u*PI)
    return [.0061*sin(v*PI)+.0013*v*cos(u*12*PI),p[1]-.028*v*(.41+.591*shape),
       p[2]-.074*long*v*(1-.381*u)]
 },6,true,.88)
}
