// Tailored ruff, hand-wrapped braid, pendulous bronze court bell.
// All measures are in metres. Bind-space knots share the animal's nape.
import {T,tau,PI,half,sin,cos,abs,lerp,smooth,clamp,pow,col,vec,lit,group,surface,Batch,WHITE} from './base'
import {sweep,side,X,Y,pa,ramp} from './carving'
import {turn,weld,gilt,bronze,wire,teal,malachite,cream,umber} from './craft'
import {bellPair} from './eightbell'
import {foxtuft,silk,frost,peach,almond} from './baifur'
const patina=0x512d27,red=[0x59101f,0x9d1922,0xc72b24,0xe4432e,0xa91b2a,0x652031]
const straw=[0x793725,0xd38938,0xffbc5f,0xffdf83,0xa3642e]
const braid=[0x651221,0x921121,0xb82422,0xda4832,0xbe1f20,0x821724]
const Z=[0,0,1]

function part(b){
 // Tuck the ruff under the braid. The upper edge shapes the guard
 // hairs into a crown. At the chest reserve space for the swinging bell.
 for(let i=0;i<b.n;i++){
    const j=i*3
    let x=b.pos[j],y=b.pos[j+1],z=b.pos[j+2]
    const h=(y-.624+.40*(z-.318))/1.1596
    const radial=Math.hypot(x,z-.318-.399*h)||.001
    const cap=.168-.212*h
    const r=1-(1-smooth(abs(h),.042,.108))*(1-clamp(cap/radial))
    x*=r
    z=.318+.399*h+(z-.318-.399*h)*r
    y=.624+h-.40*(z-.318-.399*h)
    z-=(1-smooth(abs(x),.077,.112))*Math.max(0,z-.46)*(1-smooth(y,.51,.576))
    b.pos[j]=x;b.pos[j+1]=y;b.pos[j+2]=z
    const ao=.719+.281*smooth(abs(h),.036,.112)
    for(let k=0;k<3;k++)b.rgb[j+k]*=ao
 }
}
function ruff(parent,kit,small){
 const b=new Batch()
 for(let d of [-1,1]){
    for(let i=0;i<6;i++){
       const a=.341+.414*i,s=sin(a),c=cos(a),j=i/5
       // Part at the sternum and lay flatter over the shoulder.
       const fall=.055*cos(3.56*i+d*.43)+.183*j
       const u=.031*sin(3.91*i+.27*d)
       const path=[[.114*s,.636,.303+.141*c],[.179*s,.562+.091*j,.269+.201*c],
          [.207*s,.493+.099*j,.255+.223*c],
          [.236*s,.414+.153*j+fall*.31,.234+.247*c-.048*j],
          [.206*s+u,.315+fall,.206+.242*c-.051*j]]
       foxtuft(b,small,d,path,.058+.014*cos(i*2.274),[silk,peach,almond,frost][i%4],[c,0,-s],-.419+.844*j,i*1.327,.554)
       if(!small||i<4){
          const a0=a-.114,ss=sin(a0),cc=cos(a0)
          foxtuft(b,small,d,[[.137*ss,.583,.274+.143*cc],[.178*ss,.558+.106*j,.273+.205*cc],
          [.228*ss,.477+.11*j,.261+.238*cc-.043*j],[.238*ss,.406+.21*j+u,.241+.247*cc-.069*j],
          [.235*ss+u,.327+.189*j+u,.213+.261*cc-.132*j]],.0336,i%2?frost:silk,[cc,0,-ss],.53-.793*j,3.224+i,.484)
       }
    }
    foxtuft(b,small,d,[[.091,.643,.311],[.152,.644,.254],[.203,.601,.184],[.222,.566,.118],[.202,.52,.008]],.049,almond,[.142,0,-1],.449,d*.616,.532)
    foxtuft(b,small,d,[[.051,.697,.233],[.103,.712,.161],[.153,.713,.073],[.161,.674,-.034],[.152,.629,-.089]],.053,frost,[1,0,.271],.629,d*.425,.517)
 }
 foxtuft(b,small,1,[[0,.607,.386],[0,.553,.451],[.003,.458,.458],[-.012,.345,.435],[.017,.254,.385]],.069,peach,X,.525,1.021,.464)
 foxtuft(b,small,1,[[0,.679,.284],[-.017,.734,.199],[.019,.752,.126],[.001,.734,.052],[.028,.693,-.046]],.086,almond,X,-.43,1.962,.573)
 part(b)
 b.draw(parent,kit.plumes).name='月白 · 颈绒'
}
// Cross-section of the folded edge and corded selvedge, seen from
// the outside of the throat. The back of the tie lies higher.
function band(s,metal,small){
 const n=small?54:96
 const profile=[
    [-.026,-.019,0x530f1d],[-.029,-.008,0x781823],[-.029,.004,0x742126],
    [-.026,.008,0xca4a2d],[-.022,.01,0xa0291f],[-.018,.009,0x751a21],
    [-.014,.011,0xc02a20],[-.002,.014,0xbe181f],[.011,.012,0xe83e28],
    [.017,.008,0x8a1522],[.022,.01,0xe03529],[.027,.006,0xc62922],
    [.028,-.003,0x9e1c2a],[.026,-.019,0x670f17],[-.026,-.019,0x530f1d]]
 function around(a,h,e){
   const p=sin(a),q=cos(a)
   return [p*(.193+e-.31*h),.624+h-(.074+e*.416)*q,.318+.399*h+(.185+e)*q]
 }
 s.add(weld(surface(n,profile.length-1,(u,v,i,j)=>{
    let [h,e,c]=profile[j],a=tau*(i%n)/n
    return [...around(a,h,e),u,v,col(c).multiplyScalar(.793+.141*cos(a*47.+h*72)+.113*sin(a*31-h*172))]
 }),n),WHITE)
 for(const d of [-1,1]){
    const h=d*.0217
    const g=surface(n,7,(u,v,i,j)=>{
       const a=tau*(i%n)/n,b=tau*(j%7)/7
       const k=.00227*(1+.171*cos(36*a)*d)
       return [...around(a,h+k*cos(b),.01+k*sin(b)),u,v,col(wire).lerp(col(bronze),.477-.423*sin(b)+.076*cos(27*a))]
    },true)
    metal.add(weld(g,n),WHITE)
    const loop=side([[0,.552,.517],[.038,.567,.506],[.097,.571,.479],[.102,.543,.482],[.057,.538,.499],[.02,.56,.52],[0,.551,.517]],d)
    sweep(s,loop,[.005,.011,.011,.009,.011,.01,.005],red,.68,9,small?22:36,Y,.721*d)
    foxtuft(s,small,d,[[.001,.55,.517],[.044,.535,.504],[.082,.483,.495],[.085,.438,.487],[.109,.388,.455]],.016,braid,X,.406,2.226,.231)
    for(let i=0;i<(small?8:15);i++){
       const a=d*(.373+.147*i)
       const [x,y,z]=around(a,.0002,.0142)
       metal.egg(i%4===0?wire:gilt,x,y,z,.0021,.0048,.00171,0,6,0,a,.421*d)
    }
 }
 for(let k=0;k<4;k++){
    const d=k%2?1:-1,h=k>1?1:-1
    sweep(s,side([[.002,.551,.511],[.017,.55+.019*h,.524],[.026,.551+.016*h,.533],[.022,.55+.007*h,.535],[.002,.551,.521]],d),
      [.003,.006,.007,.005,.003],red,.904,8,small?9:14,X,.862*d)
 }
 s.egg(0xab2025,0,.55,.526,.021,.016,.013,0,15)
 metal.ring(bronze,0,.55,.538,.012,.0029,0,0,0,24,7)
 metal.egg(0x28907c,0,.55,.539,.0102,.0102,.0059,0,17)
 metal.ring(0xb87335,0,.535,.528,.0104,.00263,0,half,0,18,6)
}

function footBand(rig,kit,small){
 const b=new Batch(),n=small?28:48
 for(let d of [-1,1]){
    const c=[
       [.114,.03,patina],[.111,.034,bronze],[.112,.037,gilt],[.114,.038,wire],
       [.116,.038,gilt],[.118,.037,bronze],[.12,.036,patina],[.121,.037,0x8e281e],
       [.126,.038,0xc23926],[.13,.037,0x99251e],[.131,.036,patina],
       [.133,.037,gilt],[.135,.038,wire],[.138,.037,gilt],[.139,.034,bronze],
       [.137,.029,patina],[.114,.03,patina]]
    const g=surface(n,c.length-1,(u,v,i,j)=>{
       const theta=tau*(i%n)/n,[h,r,color]=c[j]
       return [d*.1348+sin(theta)*r*.971,h,.2661-.193*(h-.126)+cos(theta)*r*1.034,u,v,color]
    })
    b.add(weld(g,n),WHITE)
    const a=.606*d
    b.frame(d*.1349+.038*sin(a),.125,.2661+.038*cos(a),a,b=>{
        b.ring(gilt,0,0,.001,.0092,.0019,0,0,0,small?12:20,6)
        b.egg(0x259582,0,0,.002,.0083,.0083,.0032,0,small?8:14)
        b.egg(0xb7d794,-.0024,.0026,.00464,.0013,.0017,.00057,0,6)
    })
 }
 rig.attach(b.geo(),kit.gold,'月白 · 足钏','front')
}
export function yueCharm(rig,kit,small){
 footBand(rig,kit,small)
 const metal=new Batch(),s=new Batch()
 band(s,metal,small)
 const nape=group(rig.ribs,0,0,.318-rig.ribs.bind.z)
 const holder=group(nape,0,-rig.ribs.bind.y,-.318)
 ruff(holder,kit,small)
 s.draw(holder,lit(0xfdf3f1,{side:T.DoubleSide,vertexColors:true,shininess:19,specular:0x472725})).name='月白 · 双联如意结'
 metal.draw(holder,kit.gold).name='月白 · 掐丝'
 const {mount,hang}=bellPair(holder,kit,small)
 mount.position.set(0,.531,.528)
 return (t,yaw,pitch,{run=0,flight=0,step=0,stepPhase=0})=>{
    nape.rotation.y=.082*yaw
    mount.rotation.set(-.162-.06*cos(2.811*t)-flight*(.291+.262*cos(run-.323))-.098*step*sin(2*stepPhase),
     .141*sin(t*1.859)-.243*yaw,
     .094*sin(2.511*t-.662)+.177*flight*sin(run*.487)+.163*step*sin(stepPhase-.52)+.166*yaw,'ZXY')
    hang.rotation.set(.066*sin(t*3.163)+.373*flight*cos(run-.693),0,.178*sin(t*1.937)+.241*step*cos(stepPhase-.241))
 }
}
