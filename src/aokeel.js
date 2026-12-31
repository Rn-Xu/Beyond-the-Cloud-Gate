// 龙尾鳌. The statically supported caudal spine is sheathed in segmented
// ridges. Only the reed-like lateral fringes move in the current.
import {PI,tau,abs,min,max,sin,cos,pow,clamp,lerp,smooth,vec,col,WHITE,Batch,surface} from './base'
import {weld,pair} from './craft'
import {pa,ramp,X,Y} from './carving'
import {volute} from './aovolute'
import {aoEnamel} from './aolacquer'
const axis=[.007,.113,.355,.859,1.642,2.009,1.87,1.234,.152,-.811,-1.163]
const height=[-5.654,-5.949,-6.309,-6.844,-7.194,-7.516,-7.387,-7.092,-6.619,-5.892,-4.667]
const girth=[2.616,3.294,3.541,3.19,2.776,2.243,1.846,1.393,.869,.449,.002]
const depth=[1.443,1.983,2.231,2.396,2.298,1.936,1.587,1.271,.876,.459,.002]
const tide=ramp([0x193745,0x154b50,0x1e5c63,0x25525e,0x1e5354,0x528c77])
const belly=ramp([0x1a3744,0x2b6057,0x759174,0xad996f,0xceac76,0x967a58])
const scales=[0x14525e,0x216258,0x307569,0x23726d,0x216a61]
const veins=[0x224343,0x133c43,0x34775f,0x689774,0xb2b375,0xce9750]
const leaves=[0x192f44,0x1b4e58,0x217263,0x3c8f79,0x7eb49a,0xb5bf76]
const brush=[0x142b3b,0x16445a,0x1b5164,0x276773,0x41937e,0x9bc693]
const fringe=[0x1f4243,0x406567,0x618873,0xc19956,0xe0bd70,0xf6cd81]
const mist=[0x16353d,0x255e64,0x4c8570,0x96ad7a,0x9fd2af,0xe8d9a3]
const ivory=[0x1c333b,0x243c3c,0x595438,0xb38b52,0xdeb776,0xfcdc9a]
const tail=(a,t,h=0)=>{
 const p=pa(girth,t),q=pa(depth,t)
 let x=sin(a),y=cos(a)
 let fold=.039*sin(t*77+a)*sin(PI*t)
 return [pa(axis,t)+x*(p+h+fold),pa(height,t)+y*(q+h+fold),13.618+t*20.142]
}
function shell(b,n,m){
 b.add(weld(surface(n,m,(u,t)=>{
    const a=(u-.5)*tau,y=cos(a)
    const C=tide(t).lerp(belly(t),smooth(-y,.187,.923))
    C.multiplyScalar(.87+.036*sin(a*12+t*19)+.043*cos(t*91))
    return [...tail(a,t),u,t,C]
 },true),n),WHITE)
}
function ridge(b,t,dark,i,small){
 const n=small?11:18,m=small?7:10
 const span=.072
 const a0=dark?1.61:.729
 b.add(surface(n,m,(u,v)=>{
    const s=2*u-1
    const a=s*a0+(dark?PI:0)
    const p=t+span*(v+.182-.236*s*s)
    const f=sin(PI*u)*sin(PI*v)
    const r=1-smooth(p,.63,.927)
    const dye=dark?belly(p):col(scales[Math.min(4,Math.floor(i*.57))])
    dye.multiplyScalar(.73+.533*pow(max(0,f),.537)+.113*sin(v*PI*5))
    dye.lerp(dark?col(0x715033):col(0x162b41),.687*(1-smooth(f,.02,.293)))
    const h=(r*.164+.109)*f-.033
    return [...tail(a,p,h),u,v,dye]
 },true),WHITE)
}
function flanks(b,k,d,small){
 const n=small?8:12,m=small?6:9
 const t0=.327+.072*k
 b.add(surface(n,m,(u,t)=>{
    const x=2*u-1
    const a=d*(1.116+.481*x-.149*t)
    const v=t0+.084*(t-.264*x*x)+.01*x
    let f=sin(PI*t)*sin(PI*u)
    const c=col(scales[k%5]).lerp(col(0x7ab482),.446*f)
    c.multiplyScalar(.732+.483*f)
    return [...tail(a,v,.154*f-.044),u,t,c]
 },d>0),WHITE)
}

function spray(b,thin,d,small){
 const e=d===1?.864:1
 const list=[
   [[1.396+.816*d,-6.986,22.395],[1.106+1.679*d,-6.32,23.251],[.922+2.831*d,-6.247,24.569],[.443+4.793*d,-5.942,26.147],[.351+5.425*d,-4.734,27.425],[.217+5.118*d,-3.333,28.411],[.38+4.692*d,-2.945,28.795]],
   [[.594+.826*d,-6.573,21.815],[1.033+2.091*d,-6.863,22.932],[1.441+3.294*d,-6.932,24.535],[1.014+4.514*d,-6.555,25.853],[.384+5.916*d,-5.627,27.089],[.087+6.381*d,-4.697,28.561],[.01+6.314*d,-4.118,29.515]],
   [[1.301+.712*d,-7.292,21.699],[1.579+1.783*d,-7.814,23.607],[1.878+2.679*d,-7.87,25.332],[1.778+3.576*d,-7.368,27.029],[.837+4.931*d,-6.616,28.728],[.096+5.317*d,-6.644,29.924],[-.424+4.938*d,-6.996,30.93]]
 ]
 for(let [i,line] of list.entries()){
    const w=(.911-.154*i)*e
    volute(b,line,[.287,w*.666,w,w*.908,w*.466,.213,.001],[leaves,brush,veins][i],
       {n:small?10:17,m:small?21:30,crush:.428,guide:Y,flute:.099,grain:1,twist:d*.647,seed:i*3})
    const eave=line.map(([x,y,z],j)=>{
       const k=j/6,t=sin(k*PI)
       return [x+d*(.376*t+.154*k),y+.242*t-.163*k,z-.369*t+.017*k]
    })
    volute(thin,eave,[.081,.183,.129,.034,.001],i===1?mist:fringe,{n:8,m:23,crush:.63,flute:.086,grain:1,twist:-.74*d})
 }
 const arc=[[-.513+.097*d,-6.077,31.031],[-.732+.533*d,-5.971,32.192],[-.876+1.158*d,-5.299,33.109],
 [-.891+1.52*d,-4.083,33.742],[-.821+1.374*d,-3.193,34.856],[-.853+1.181*d,-2.971,35.336]]
 volute(b,arc,[.168,.467,.518,.348,.177,.003],d>0?leaves:brush,
    {n:small?11:16,m:small?21:29,crush:.459,guide:X,twist:.74*d,flute:.132,grain:1})
}
export function tailShell(s,parts){
 const {w}=s,{body:b,metal:m,tiles,fine,parent,extras,trim}=parts
 const small=w.compact,start=b.faces
 shell(b,small?24:36,small?38:56)
 if(__DEBUG__)parts.mark('caudal',b,start)
 for(let i=0;i<8;i++){
    ridge(b,.356+i*.069,false,i,small)
    ridge(b,.241+i*.071,true,i,small)
    for(let d of pair)flanks(b,i,d,small)
 }
 const bone=new Batch(),quill=new Batch(),reeds=new Batch()
 for(let i=0;i<6;i++){
    const v=.486+i*.069,k=i/6
    const H=.913-.468*k,W=.374-.177*k
    const head=tail(0,v,-.17)
    const path=[head,tail(0,v+.005,.174),tail(.027*sin(i),v+.019,H*.716),tail(.014,v+.043,H),tail(0,v+.064,H*.937)]
    volute(bone,path,[W,W*.934,W*.636,W*.261,.001],ivory,
       {n:small?11:16,m:small?12:18,crush:1.236,guide:X,flute:.081,grain:.746,twist:.32})
 }
 for(let d of pair)spray(quill,reeds,d,small)
 volute(quill,[[-.796,-5.891,31.846],[-.982,-5.295,33.42],[-1.232,-4.678,34.561],[-1.313,-3.866,35.231],[-.931,-3.301,36.382],[-.141,-3.449,37.412]],
    [.234,.614,.817,.526,.249,.002],mist,{n:small?14:21,m:small?21:35,crush:.428,guide:X,flute:.14,twist:.617,grain:1})
 const T=bone.draw(parent,aoEnamel(w,'tusk'))
 T.name='玄鳌 · 尾棘';T.userData.walkSite=-4
 w.masonry.push(T);extras.push(T);bone.release()
 const mat=aoEnamel(w,'hair')
 for(let [batch,name] of [[quill,'玄鳌 · 尾翎'],[reeds,'玄鳌 · 翎穗']]){
    const o=batch.draw(parent,mat);batch.release()
    o.name=name;o.userData.flow=.442;o.geometry.boundingSphere.radius+=.453
    extras.push(o);if(batch===reeds)trim.push(o)
 }
}
