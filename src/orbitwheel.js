// Two separate bands with independent polar axles. The meridian and
// equatorial ring can rotate without cutting into the eight-rayed heart.
import {T,PI,tau,half,abs,sin,cos,pow,sqrt,min,max,smooth,lerp,vec,col,tint,surface,Batch,WHITE} from './base'
import {pair,weld,leafRelief} from './craft'
import {brass} from './meridianbase'
const {ebony,deep,copper,clay,leaf,raised,fine,glaze,pale,shadow,river,light,jasper,cream}=brass
const P=(a,r,z)=>[sin(a)*r,cos(a)*r,z]
const plane=(a,r)=>(x,y,z)=>[cos(a)*x+sin(a)*(r+y),cos(a)*(r+y)-sin(a)*x,z]
function finish(b){
 const g=b.geo()
 delete g.parametric;delete g.partStarts
 return g
}
function band(b,low,r,scale,base){
 const n=low?68:168
 const section=[[-.038,-.043,copper],[-.043,-.028,leaf],[-.044,.022,deep],[-.039,.047,raised],
    [-.031,.054,fine],[-.024,.051,copper],[-.019,.044,deep],[.021,.044,base],
    [.027,.048,copper],[.034,.053,raised],[.041,.046,leaf],[.043,.036,deep],
    [.043,-.022,base],[.04,-.04,leaf],[.029,-.052,raised],[.021,-.046,copper],
    [-.02,-.046,base],[-.028,-.051,raised],[-.038,-.043,copper]]
 b.add(weld(surface(n,section.length-1,(u,v,i,j)=>{
    const a=tau*u,[x,h,c]=section[j]
    return [...P(a,r+scale*x,h*scale),u,v,tint(c,.953+.077*cos(a*5+x*.04)+.041*sin(a*23))]
 }),n),WHITE)
}
export function longitude(low=false){
 const b=new Batch(),r=.854
 band(b,low,r,1,river)
 for(let i=0;i<120;i++){
    const a=i*tau/120
    if(low&&i%2)continue
    const key=i%10===0,quarter=i%5===0
    const z=key?.052:.046
    if(key){
       for(let d of pair){
          const map=(u,v,h)=>plane(a,r)(u,v,.046+h)
          leafRelief(b,map,[0,0],[.112*d,.006],.012,[raised,copper,fine],-.008*d,7,.007)
       }
       b.egg(i%20?jasper:pale,...P(a,r,.05),.018,.022,.012,0,low?6:12,0,0,-a)
    }else{
       b.box(quarter?cream:raised,...P(a,r+.004,z),quarter?.008:.004,quarter?.029:.019,.005,0,0,0,-a)
    }
    if(!low&&quarter)b.box(leaf,...P(a,r,-.046),.008,.03,.006,0,0,0,-a)
 }
 for(let d of pair){
    b.rod(leaf,[d*.878,0,0],[d*.906,0,0],.052,.045,0,14)
    b.rod(leaf,[0,d*.746,0],[0,d*.827,0],.022,.029,0,14)
    b.rod(raised,[0,d*.774,0],[0,d*.793,0],.043,.043,0,14)
 }
 return finish(b)
}
export function latitude(low=false){
 const b=new Batch(),r=.706
 band(b,low,r,.866,clay)
 for(let i=0;i<24;i++){
    const a=i*tau/24
    const p=plane(a,r)
    const face=(u,v,h)=>p(u,v,.039+h)
    const c=i%3===0
    if(!low||c)for(let d of pair)leafRelief(b,face,[-.073,0],[.071,0],.004,[c?fine:leaf,copper,raised],.011*d,low?5:10,.0067)
    b.egg(c?fine:leaf,...P(a,r,.04),.0098,.011,.0074,0,7)
    if(!c)continue
    for(let d of pair){
       const at=(u,v,h)=>p(u,v,.026+h)
       leafRelief(b,at,[-.062*d,-.026],[-.019*d,-.059],.014,[river,leaf,fine],.009*d,7,.013)
    }
    b.egg(glaze,...P(a,r-.047,.027),.021,.023,.018,0,low?6:11)
    b.ring(raised,...P(a,r-.046,.027),.023,.0047,0,0,0,low?11:18,5)
 }
 // A socket on the Y axis receives the north and south spindle.
 for(let d of pair){
    b.rod(copper,[0,d*.731,0],[0,d*.759,0],.033,.032,0,low?8:15)
    b.rod(leaf,[0,d*.604,0],[0,d*.695,0],.012,.016,0,low?8:13)
    b.rod(fine,[0,d*.632,0],[0,d*.657,0],.023,.021,0,low?8:12)
 }
 return finish(b)
}
function rays(b,low){
 // Cast blades with a folded ridge, dark fillet and burnished edges.
 for(let k=0;k<8;k++){
    const a=tau*k/8,cardinal=k%2===0,ns=k%4===0
    const len=ns?.607:cardinal?.558:.448
    const step=low?10:24,W=cardinal?.102:.079
    const face=plane(a,0)
    const at=(x,v,h=0)=>{
       const y=lerp(.269,len,v)
       const width=.0018+W*(1-v)*(.856-.335*sin(v*PI)+.135*cos(v*5.232))
       const z=.008+.079*(1-v)**1.348+.014*sin(PI*v)
       return face(x*width,y,h+z*(1-.742*abs(x)))
    }
    const hues=[deep,raised,fine,copper,glaze,light,pale,cream,leaf,jasper,clay,copper,leaf,fine,copper]
    if(!cardinal)hues.splice(4,7,river,light,glaze,fine,light,river,glaze)
    const rows=[-1,-.963,-.891,-.731,-.687,-.474,-.153,0,.143,.461,.681,.759,.889,.956,1]
    for(let d of pair){
       b.add(surface(rows.length-1,step,(u,v,j)=>{
          const [x,y,z]=at(rows[j],v)
          const c=tint(hues[j],.684+.379*sin(PI*v*.81)+.213*v*v)
          return [x,y,z*d,u,v,c]
       },d<0),WHITE)
       b.add(surface(1,step,(u,v)=>{
          const [x,y,z]=at(d,v)
          return [x,y,z*(1-2*u),u,v,tint(leaf,.452+.419*v)]
       },d<0),WHITE)
    }
    const at2=(u,v,h)=>at(u,v,h+.003)
    if(!low){
       for(let side of pair)leafRelief(b,at2,[side*.077,.076],[side*.837,.888],.039,[leaf,copper,fine],.16*side,15,.0028)
       for(let i=0;i<(cardinal?4:2);i++){
          const t=.119+i*.114,r=.009-.00143*i
          b.egg(i?raised:cream,...at(0,t,.002),r,r*1.36,r,0,7,0,0,-a)
       }
    }
    for(let d of pair){
       const row=[[.037,.319],[.05,.343],[.074,.368],[.111,.378],[.134,.354],[.131,.332],[.114,.321],[.103,.332]]
       const arc=row.map(([x,y])=>face(x*d,y,.037))
       b.tube(raised,arc,.009,low?8:17,low?5:7,.0043)
       if(!low)b.tube(copper,row.map(([x,y])=>face(x*d,y,-.037)),.007,14,6,.0033)
    }
    b.egg(k%2?jasper:pale,...P(a,len-.01,0),.0083,.0251,.0083,0,9,0,0,-a)
    if(ns){
       const s=k? -1:1
       b.rod(raised,[0,s*.557,0],[0,s*.615,0],.012,.009,0,10)
    }
 }
}
export function compassRose(low=false){
 const b=new Batch()
 rays(b,low)
 band(b,low,.264,1.155,shadow)
 for(let d of pair){
    b.ring(leaf,0,0,.063*d,.241,.012,0,0,0,low?36:84,low?6:10)
    b.ring(fine,0,0,.072*d,.217,.0067,0,0,0,low?36:84,6)
    for(let i=0;i<24;i++){
       const a=i*tau/24
       const c=i%3===0
       b.egg(c?pale:raised,...P(a,.261,.054*d),c?.013:.006,c?.017:.011,c?.011:.006,0,low?6:10,0,0,-a)
       if(!low)for(let s of pair){
          const map=(u,v,h)=>plane(a,.259)(u,v,(.057+h)*d)
          leafRelief(b,map,[s*.006,-.003],[s*.031,.019],.0049,[leaf,deep,raised],s*.003,6,.004)
       }
    }
 }
 return finish(b)
}
