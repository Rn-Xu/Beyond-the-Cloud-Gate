// 司辰。An inlaid astrolabe follows the curvature of the brow. Trailing
// sun threads are rooted at the corners of the mouth, clear of both fins.
import {PI,half,tau,sin,cos,max,min,sqrt,abs,pow,smooth,clamp,col,tint,vec,surface,WHITE} from './base'
import {pair,weld,leafRelief} from './craft'
import {ramp,sweep} from './carving'
import {silkWhiskers} from './kunfilaments'
import {g,surfacePoint as P,seam} from './kunhull'
import {trail,pearl} from './kunrill'

const umber=0x442629,bronze=0x815036,old=0x935c31,gold=0xd19c55,cream=0xffe2a8,pale=0xeeeecc
const deep=0x182641,lapis=0x1a3153,blue=0x17596b,teal=0x308584,reed=0x76c2b0,jade=0x22877f
const shell=0x98f0d6,midnight=0x172038,shade=0x122535,aqua=0x48ced0
const center=3.381
export function faceAt(x,y,h){
 const z=center+.851*y
 return P(z,x/(1.402-.26*y-.125*y*y),h)
}
function seal(m,l,small){
 const n=small?44:86,gem=small?32:64
 function mount(b,profile,flower=0,steps=n){
    const q=surface(steps,profile.length-1,(u,v,i,k)=>{
       const t=tau*(i%steps)/steps
       const [radius,h,c]=profile[k]
       const r=radius*(1+flower*cos(t*8)*(.218+.782*(1-v)))
       const x=sin(t)*r,y=cos(t)*r
       const tone=tint(c,.857+.105*sin(5*t)+.065*sin(19*t+.087*v)+.057*cos(t*8))
       return [...faceAt(x,y,h),u,v,tone]
    })
    b.add(weld(q,steps),WHITE)
 }
 mount(m,[[.416,-.009,shade],[.396,.024,old],[.384,.033,gold],[.369,.036,cream],[.355,.035,bronze],
    [.341,.031,blue],[.321,.029,deep],[.279,.033,lapis],[.265,.051,blue],[.224,.037,teal]],.066)
 mount(m,[[.292,.031,bronze],[.277,.048,gold],[.272,.061,cream],[.261,.064,old],
    [.246,.052,jade],[.233,.054,blue],[.219,.072,bronze],[.211,.081,cream],[.209,.071,bronze],
    [.19,.064,midnight],[.176,.064,blue],[.108,.086,teal],[.044,.106,shade],[.008,.136,lapis]])
 mount(m,[[.175,.061,deep],[.165,.089,blue],[.143,.107,jade],[.114,.121,teal],[.074,.136,reed],[.008,.142,shell]],0,gem)
 const compass=(k,r)=>[r*sin(k),r*cos(k)]
 const edge=(x,y,h)=>faceAt(x,y,.036+h)
 for(let j=0;j<16;j++){
    const a=j*PI/8
    const p=compass(a,.294),q=compass(a,j%2?.332:.376)
    leafRelief(m,edge,p,q,j%2?.017:.023,j%2?[bronze,gold,cream]:[jade,teal,shell],-.005,5,.018)
    if(j%2===0){
       const k=faceAt(...compass(a,.236),.068)
       m.egg(j%4?gold:pale,...k,.012,.014,.015,0,6)
    }
 }
 // Needle with a concave lip. It is raised on the glass rather than
 // textured into it, so the eight points are visible from on board.
 const inner=(x,y,h)=>faceAt(x,y,.145-.061*(x*x+y*y)/.0256+h)
 for(let i=0;i<8;i++){
    const a=i*PI/4
    leafRelief(i%2?m:l,inner,compass(a,.002),compass(a,i%2?.085:.149),
        i%2?.011:.019,i%2?[teal,reed,pale]:[shell,cream,pale],0,6,.009)
 }
 l.egg(pale,...faceAt(0,0,.147),.021,.016,.021,0,11)
}
export function faceSeal(part,small,ports){
 const b=part('skin',0,'潮卷'),m=part('metal',0,'司辰金盘'),l=part('star',0,'子午星')
 seal(m,l,small)
 for(let d of pair){
    const n=small?24:39
    const roll=[[4.293,.104],[4.212,.169],[4.055,.287],[3.848,.334],[3.578,.342],[3.371,.336],[3.112,.343],[2.828,.286],[2.575,.071]]
    trail(b,d,roll,[.001,.041,.081,.091,.084,.113,.096,.064,.002],.055,0,n,small?6:9,.001)
    trail(m,d,roll,[.001,.026,.021,.028,.029,.046,.028,.018,.001],.029,2,n,small?6:9,(v,x)=>.051*sin(PI*v)**.652-.007*x*x)
    trail(b,d,[[4.157,.291],[4.02,.39],[3.833,.458],[3.608,.518],[3.398,.539],[3.127,.528],[2.766,.422],[2.598,.31]],
       [.002,.022,.047,.064,.084,.064,.036,.002],.044,1,n,small?5:9)
    trail(b,d,[[4.059,.596],[3.89,.572],[3.647,.66],[3.253,.729],[3.04,.653],[2.737,.585],[2.331,.527],[2.193,.375]],
       [.002,.037,.071,.037,.037,.036,.013,.001],.041,3,n,small?6:8)
    const branch=[[4.219,.705],[4.091,.842],[3.972,.99],[3.811,1.031],[3.673,1.024],[3.514,.937],[3.361,.803]]
    trail(b,d,branch,[.002,.021,.047,.073,.066,.033,.001],.031,4,n,7)
    trail(m,d,branch,[.001,.006,.014,.026,.017,.007,.001],.019,2,n,5,(v,x)=>.029*sin(PI*v)**.652-.007*x*x)
    for(let j=0;j<5;j++){
       const z=4.103-.079*j,a=.663+.041*sin(1.506*j),r=.024+.012*sin(.729*j)
       pearl(b,d,z,a,r,r*1.236,.02,blue,reed,9,4)
       if(j%2===0)pearl(l,d,z,a,.578*r,.621*r,.019,gold,cream,8,3,.006)
    }
    silkWhiskers(part,d,small,ports)
 }
}
