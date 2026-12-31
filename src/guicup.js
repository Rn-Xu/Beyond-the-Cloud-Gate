// 负春 · 桂月承露盘. The body, the turned foot and the pierced handles
// are built in the same metres as the altar. The porcelain liner has a
// level recessed well for the three cakes.
import {T,PI,tau,half,sin,cos,pow,abs,sqrt,min,max,smooth,lerp,vec,col,tint,rng,WHITE,Batch,surface} from './base'
import {grid} from './distance'
import {pair,weld} from './craft'
import {pa,ramp,sweep} from './carving'
const Z=[0,0,1]
const bronze=0x784128,old=0x4c2924,madder=0x7d2823,foil=0xc78439,gilt=0xeab965
const wire=0xffd69a,rose=0xd86a47,jade=0x236457,verdigris=0x429386,pearl=0xffe9b7,black=0x172937
const blue=0x195576,cream=0xeedcb2
const P=(a,h,r)=>[r*sin(a),h,r*cos(a)]
const glass=ramp([0x135458,0x167970,0x62aa8c,0x97c091,0x3d9181,0x185863])
const stem=[
 [0,.441,old],[.018,.451,bronze],[.029,.447,gilt],[.048,.416,foil],[.056,.412,old],
 [.094,.375,jade],[.113,.357,black],[.126,.342,foil],[.149,.354,bronze],[.162,.327,old],
 [.187,.295,black],[.214,.276,blue],[.274,.233,jade],[.334,.227,black],[.376,.242,blue],
 [.412,.258,black],[.422,.292,foil],[.438,.299,gilt],[.454,.286,old],
 [.463,.302,jade],[.484,.343,verdigris],[.513,.377,foil],[.538,.409,black]]
const rim=[[.512,.369,old],[.551,.424,bronze],[.616,.488,black],[.681,.538,jade],
 [.728,.564,jade],[.778,.578,bronze],[.798,.587,foil],[.803,.598,gilt],[.816,.611,foil],
 [.823,.607,old],[.842,.601,bronze],[.848,.607,foil],[.866,.613,wire],[.872,.609,gilt],
 [.874,.597,foil],[.871,.586,bronze],[.845,.567,old],[.821,.559,jade],[.787,.521,black],[.751,.477,old],[.742,.402,old]]
const stand=.79
const ridge=(a,k=0)=>.5+.5*cos(12*a+k)
const divide=(a,v)=>.0018*cos(a*24+v*.543)+.002*cos(12*a+.447)*sin(PI*v)
function thrown(b,array,low,bowl=false){
 const curve=array[0].map((_,k)=>array.map(q=>q[k])),hue=ramp(curve[2]),steps=low?72:168
 const point=(a,t)=>{
    const y=pa(curve[0],t),r=pa(curve[1],t)
    const s=bowl?smooth(y,.624,.784):0
    return P(a,y+s*.014*ridge(a),r+divide(a,t)*(1-s)+s*.018*ridge(a))
 }
 b.add(weld(surface(steps,(array.length-1)*(low?1:3),(u,v)=>{
    const a=u*tau,sweep=.886+.062*cos(a*24-8*v)+.067*cos(5.34*a+v*17)
    return [...point(a,v),u,v,hue(v,sweep)]
 }),steps),WHITE)
 return point
}
function chasedRing(b,low,y,r,h,c,k,s=0){
 const n=low?72:168,m=low?5:10
 if(!k)return b.ring(c,0,y,0,r,h,half,0,0,n,m)
 const g=surface(n,m,(u,v)=>{
    const a=u*tau,x=tau*v
    const t=ridge(a)
    return [...P(a,y+h*sin(x)+.014*t+s*cos(a*24),r+h*cos(x)+.018*t),u,v,tint(c,.958+.042*cos(a*96))]
 })
 b.add(weld(g,n),WHITE)
}
function lotus(b,low,a,bottom=false){
 const toe=bottom?.019:.491,to=bottom?.119:.807
 const main=bottom?[.452,.445,.427,.395,.37,.36]:[.352,.421,.487,.538,.572,.597,.607]
 const at=(v,x,h=0)=>{
    const t=max(.00001,sin(PI*v))
    const arc=pow(t,.634)*(.767+.21*sin(PI*v))+.071
    const angle=a+x*arc*.231
    const bend=(.014-.014*abs(x)**1.427)*t+.0034*cos(PI*2*x)*t
    const r=pa(main,v)+h+bend
    const y=lerp(toe,to,v)+.0061*x*x*t+.006*v*v*v
    return P(angle,y,r)
 }
 const n=low?6:14,m=low?7:20
 b.add(surface(n,m,(u,v)=>{
    const x=u*2-1,c=glass(v,.932+.123*cos(8*x)-.117*abs(x))
    c.lerp(col(foil),.541*smooth(abs(x),.622,1)).multiplyScalar(.774+.19*v)
    return [...at(v,x),u,v,c]
 }),WHITE)
 const track=(x,r,from,to,c)=>{
    const trace=Array.from({length:17},(_,i)=>{
       const t=lerp(from,to,i/16)
       return at(t,typeof x==='function'?x(t):x,.001)
    })
    b.tube(c,trace,r,low?9:23,low?4:6,r*.617)
 }
 for(let d of pair){
    track(.998*d,bottom?.0024:.004,.006,.996,d===1?foil:gilt)
    if(low||bottom)continue
    track(v=>d*(.087+.472*pow(sin(PI*v),.654)),.0022,.102,.924,gilt)
    track(v=>d*(.214+.532*sin(PI*v)),.00146,.309,.873,wire)
 }
 if(!bottom){
    track(0,.0045,.024,.994,wire)
    // Follow the actual curve of the petal rather than embedding a
    // straight jewel at an arbitrary tilt. The bezel meets the central vein.
    const radius=[1,.971,.926,.791,.723,.682,.664,.554,.328,.128,0]
    const relief=[-.001,.003,.006,.007,.006,.0065,.007,.011,.014,.0145,.0145]
    const glaze=ramp([old,bronze,foil,wire,old,madder,0x9b3724,0xe06137,0xd64d2e,0xff9e5a])
    const width=low?12:28
    const eye=weld(surface(width,low?7:17,(u,t)=>{
       const theta=u*tau,r=pa(radius,t)
       const v=.565+.125*r*cos(theta)
       const x=.156*sin(theta)*r*(1-.34*r*cos(theta))
       const c=glaze(t,.939+.24*cos(2.4+theta)*r)
       const glint=pow(max(.0,cos(theta+.973)),23)*smooth(t,.56,.667)*(1-smooth(t,.66,.75))
       c.lerp(col(pearl),glint*.918)
       return [...at(v,x,pa(relief,t)),u,t,c]
    },true),width)
    b.add(eye,WHITE)
 }
}
function brow(b,low,a){
 const P0=(q,v,h=0)=>P(a+q,.195+v*.211,.009+pa([.29,.268,.242,.231,.229,.25,.261],v)+h)
 b.egg(foil,...P0(0,.486),.041,.062,.018,0,low?8:15,-.162,a)
 b.egg(verdigris,...P0(0,.49,.013),.027,.049,.0145,0,low?8:16,-.155,a)
 b.egg(wire,...P0(0,.831,.003),.013,.013,.011,0,8)
 for(let d of pair){
    const p=(x,y,h)=>P0(x*d,y,h)
    const curl=[[.008,.07],[.092,.158],[.209,.329],[.196,.59],[.112,.815],[.167,.928],[.227,.839],[.221,.767]]
    b.tube(gilt,curl.map(([x,y])=>p(x,y,.001)),.0053,low?11:26,low?4:7,.002)
    if(!low){
       const hook=[[.025,.78],[.107,.701],[.212,.594],[.258,.634],[.223,.67]]
       b.tube(foil,hook.map(([x,y])=>p(x,y,.002)),.0032,15,6,.0016)
    }
 }
}
function loop(b,low,d){
 const P=(x,y,z=0)=>[d*x,y,z]
 // Swept ribbon with a flattened core and proud lips along both faces.
 const arch=[[.518,.681],[.592,.68],[.676,.714],[.722,.792],[.724,.856],[.698,.912],[.656,.929],[.614,.906],[.582,.857],[.571,.828]]
 const arm=[[.413,.554],[.497,.572],[.579,.598],[.68,.654],[.709,.742]]
 const curl=[[.598,.683],[.644,.728],[.666,.781],[.653,.826],[.63,.831],[.617,.813],[.632,.804]]
 for(const [seq,k] of [[arch,1],[arm,.774],[curl,.413]]){
    const pts=seq.map(q=>P(...q))
    const r=[.03*k,.035*k,.024*k,.029*k,.031*k,.026*k,.017*k]
    sweep(b,pts,r,[old,foil,gilt,bronze,foil],1.232,low?10:20,low?19:61,Z)
    b.egg(foil,...pts.at(-1),.021*k,.022*k,.018*k,0,low?7:13)
    for(let v of pair){
       b.tube(wire,seq.map(([x,y],i)=>P(x,y,v*pa(r,i/(seq.length-1))*.915)),.0059*k,low?13:35,low?4:6,.0023*k)
    }
 }
 for(let s of pair){
    const heart=P(.598,.687,s*.028)
    b.egg(foil,...P(.676,.917,s*.027),.034,.032,.013,0,low?8:14)
    b.egg(jade,...P(.676,.918,s*.039),.019,.019,.009,0,low?7:12)
    b.egg(foil,...heart,.046,.046,.022,0,low?8:15)
    b.egg(blue,...P(.598,.687,s*.047),.033,.033,.018,0,low?8:12)
    if(!low)for(let i=0;i<9;i++){
       const a=tau*i/9
       b.egg(i%2?wire:verdigris,...P(.598+.036*sin(a),.687+.036*cos(a),s*.049),.0063,.009,.007,0,8,0,0,-d*a)
    }
 }
}
function medium(g){
 const p=g.attributes.position
 const index=Uint32Array.from({length:p.count},(_,i)=>i)
 for(let [a,n,m,type] of g.parametric){
    if(type==='cylinder'||m<=1)continue
    let X=n,Y=m
    if(n===168){
       X=84
       Y=m>40?m/3:7
    }else if(n===28&&m===17){X=16}
    else if(type==='tube'){X=min(5,n);Y=min(m,max(7,Math.ceil(m*.514)))}
    else if(type==='sphere'){X=min(n,max(6,Math.ceil(n*.69)));Y=min(m,max(4,Math.ceil(m*.72)))}
    else if(n===20&&m===61){X=12;Y=30}
    else if(n===14&&m===20){X=10;Y=13}
    if(X!==n||Y!==m)grid(index,a,n,m,X,Y)
 }
 const src=g.index.array,q=new src.constructor(src.length)
 let last=0
 for(let k=0;k<src.length;k+=3){
    const a=index[src[k]],b=index[src[k+1]],c=index[src[k+2]]
    if(a===b||b===c||a===c)continue
    q[last++]=a;q[last++]=b;q[last++]=c
 }
 const out=new T.BufferGeometry()
 for(let [k,a] of Object.entries(g.attributes))out.setAttribute(k,a)
 out.setIndex(new T.BufferAttribute(q.slice(0,last),1))
 out.boundingSphere=g.boundingSphere
 return out
}
export function chalice(low=false){
 const b=new Batch()
 if(!low)b.lod=[]
 thrown(b,stem,low)
 thrown(b,rim,low,true)
 for(let [h,r,y,c,k] of [[.034,.452,.009,gilt],[.141,.354,.008,wire],[.173,.312,.01,foil],[.427,.296,.0075,wire],[.476,.33,.009,wire],[.814,.612,.0094,gilt,1],[.851,.608,.0067,wire,1]]){
    chasedRing(b,low,h,r,y,c,k)
 }
 for(let i=0;i<12;i++){
    const a=i*tau/12
    lotus(b,low,a);lotus(b,low,a,true);brow(b,low,a)
 }
 for(let d of pair)loop(b,low,d)
 if(!low)for(let n=0;n<96;n++){
    const a=n*tau/96
    b.egg(n%4?foil:wire,...P(a,.832+.014*ridge(a),.603+.018*ridge(a)),.0069,.0078,.0057,0,6,0,a)
 }
 const g=b.geo()
 if(!low)g.medium=medium(g)
 delete g.parametric;delete g.partStarts
 return g
}
export function liner(low=false){
 const b=new Batch(),n=low?80:160
 const lip=ramp([0xf1e3bc,0xe1d3ac,0xbacfae,0x7fad96,0x335d5e,foil])
 const at=(a,t)=>{
    const u=smooth(t,.05,.991)
    return P(a,stand+.068*u**1.916+.012*ridge(a)*u,.449+.135*t+.018*ridge(a)*u)
 }
 b.add(weld(surface(n,low?4:11,(u,v)=>{
    const a=u*tau
    return [...at(a,v),u,v,lip(v,.974+.063*sin(a*12)*v)]
 },true),n),WHITE)
 b.add(weld(surface(n,low?7:23,(u,v)=>{
    const a=tau*u
    const tone=.953+.028*cos(7*a)*v+.021*sin(19*a+v*12)*v
    return [...P(a,stand,v*.449),u,v,tint(cream,tone)]
 },true),n),WHITE)
 const g=b.geo()
 delete g.parametric;delete g.partStarts
 return g
}
