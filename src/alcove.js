// 架子床. The usable floor rises on two low shoe stools. Side rails are open
// above the headboards. Joinery, brocade and silk can be examined in the round.
import {PI,half,tau,sin,cos,abs,smooth,lerp,vec,col,group,surface,mesh,T,Batch,WOOD,GLAZE,GOLD,WHITE,lit} from './base'
import {gilt,wire,bronze,teal,malachite,pair,turn,flourish,lotusBoss,jewel,fine,leafRelief} from './craft'
import {mattress,counterpane} from './dreamsilk'
import {veils} from './veil'

const wood=0x994732,rub=0xbf6a46,dark=0x622729,indigo=0x144e62,milk=0xffdda4
const W=1.356,D=.966,H=2.794
export const couch={x:-5.552,z:-2.879}

function leg(b,x,z){
 turn(b,x,0,z,[[0,.087,dark],[.018,.092,gilt],[.058,.088,bronze],[.065,.072,dark],[.103,.069,rub],
    [.143,.094,wood],[.153,.093,gilt],[.185,.061,dark],[.267,.059,wood],[.317,.072,rub],
    [.336,.079,gilt],[.379,.084,bronze]],12)
 for(let j=0;j<6;j++){
    let a=tau*j/6
    b.egg(wire,x+.071*sin(a),.091,z+.071*cos(a),.011,.034,.009,0,6,0,a)
 }
}
function join(b,x,z,rich){
 const colors=[[.304,.073,bronze],[.386,.097,rub],[.445,.097,gilt],[.499,.063,dark],[.586,.066,wood],
 [.607,.081,gilt],[.629,.077,indigo],[.706,.056,malachite],[.782,.056,teal],[.81,.075,gilt],[.84,.067,bronze],
 [.874,.048,wood],[1.924,.048,rub],[1.954,.064,bronze],[1.976,.064,gilt],[2.02,.052,teal],[2.19,.057,malachite],
 [2.228,.073,gilt],[2.243,.072,wood],[2.514,.065,rub],[2.57,.096,gilt],[2.61,.104,bronze],[2.738,.099,wood],[2.79,.101,gilt],[2.827,.102,dark]]
 turn(b,x,0,z,colors,12)
 if(!rich)return
 turn(b,x,2.81,z,[[0,.069,wood],[.029,.087,rub],[.048,.089,gilt],[.071,.058,bronze],
  [.085,.046,teal],[.145,.057,teal],[.216,.001,wire]],14)
 for(let i=0;i<5;i++){
    let a=i*tau/5
    b.egg(gilt,x+.042*sin(a),2.932,z+.042*cos(a),.019,.055,.019,0,7,.436,a)
 }
}
function openwork(b,W,y,h,d,prime){
  const count=Math.round(W/(prime?.39:.314))
  for(let s of pair){
    b.box(wood,0,y+s*h*.5,d,W,.046,.062,WOOD)
    b.box(gilt,0,y+s*(h*.5+.024),d+.003,W,.009,.079)
  }
  for(let i=0;i<count;i++){
    const span=(W-.115)/count,x=(i-(count-1)*.5)*span
    if(i)b.box(rub,x-span*.5,y,d,.031,h,.031,WOOD)
    const r=span*.427,s=h*.48
    for(let q of pair){
       for(let a of pair)b.rod(q>0?wood:rub,[x+q*r,y,d],[x,y+a*s,d],.0156,.0156,0,6)
    }
    if(i%2||prime){
      b.ring(gilt,x,y,d+.018,.261*span,.009,0,0,0,18,5)
      if(prime)lotusBoss(b,x,y,d+.024,.104,0,6)
    }else jewel(b,x,y,d,.055,teal)
  }
}
function shoeSteps(b,d){
  const y=.204*d,W=2.024-(d-1)*.15,Z=D+.672-.398*(d-1),D1=.416
  b.box(wood,0,y*.561,Z,W-.105,y*.814,D1-.063,WOOD)
  b.box(gilt,0,y-.06,Z,W-.038,.013,D1-.034)
  b.box(0xcd7041,0,y-.027,Z,W,.047,D1,WOOD,0,0,0,1,.493)
  b.box(indigo,0,y-.004,Z,1.293,.009,.388)
  for(let k of pair){
     b.box(teal,k*.644,y+.001,Z,.046,.004,.377)
     b.box(gilt,k*.612,y+.001,Z,.012,.005,.377)
     b.box(bronze,k*(W*.5-.102),.056,Z,.077,.108,.348)
  }
  b.contact?.(0,.009,Z,W+.343,.65,.712,true)
}
function woodwork(b){
   b.contact?.(0,.008,0,3.391,2.552,.698,true)
   for(let x of pair)for(let z of pair){
     const X=x*W,Z=z*D
     // Collision follows the actual four turned columns.
     join(b,X,Z,true)
     fine(b,f=>{
       leg(f,X,Z)
       f.contact?.(X,.009,Z,.391,.359,.669)
     })
   }
   // Pierced variegated apron.
   for(let i=0;i<2;i++)for(let s of pair){
     const l=i?D:W,q=i?W:D
     b.frame(0,0,0,(i?half:0)+(s===1?0:PI),()=>{
       b.box(wood,0,.414,q,2*l,.116,.084,WOOD)
       b.box(teal,0,.375,q+.044,2*l-.23,.058,.018)
       b.box(gilt,0,.38,q+.052,2*l-.23,.011,.013)
       b.box(rub,0,.277,q,2*l-.103,.087,.059,WOOD)
       b.box(wood,0,H-.213,q,2*l,.084,.099,WOOD)
       b.box(gilt,0,H-.254,q,2*l,.014,.106)
       b.box(indigo,0,H-.184,q+.03,2*l-.15,.029,.074)
       b.box(wood,0,H-.043,q,2*l+.14,.118,.152,WOOD)
       b.box(gilt,0,H+.019,q,2*l+.178,.029,.181)
       if(i||s===-1){
         b.box(wood,0,.684,q,2*l-.102,.44,.073,WOOD)
         b.box(teal,0,.683,q+.041,2*l-.224,.311,.023)
         b.box(indigo,0,.683,q-.04,2*l-.224,.312,.024)
         b.box(rub,0,1.263,q,2*l-.069,.062,.08,WOOD)
         // The rail is permeable to sight, but it is not a passage.
         for(let k of pair)b.rod(wood,[k*(l-.142),.873,q],[k*(l-.142),1.29,q],.021,.02,WOOD)
       }
       fine(b,f=>{
         if(i||s===-1){
            openwork(f,2*l-.11,1.081,.326,q,false)
            for(let side of pair){
             lotusBoss(f,0,.687,q+side*.055,.147,side>0?0:PI,10)
             for(let a of pair){
               flourish(f,(u,v,k)=>[a*(l-.165-u*(l-.287)),.641+.421*v,q+side*(.058+k)],.014)
             }
            }
         }
         for(let a of pair){
           flourish(f,(u,v,h)=>[a*(l-.087-u*.485),2.55-.34*(1-u)+.421*v,q+.021+h],.017)
           flourish(f,(u,v,h)=>[a*(l-.024-u*.447),.153+.14*u+.233*v,q+.012+h],.018)
           f.box(gilt,a*l*.431,2.647,q,.014,.141,.089)
         }
         const n=Math.round(l*7)
         for(let k=0;k<n;k++){
           const a=(k+.5-n*.5)*(2*l-.19)/n
           f.box(k%2?dark:indigo,a,2.651,q,(2*l-.19)/n-.007,.113,.096)
           f.box(k%2?wire:gilt,a,2.651,q+.049,.057,.057,.016,0,0,0,PI*.25)
           if(k%2===0)f.egg(teal,a,2.651,q+.068,.019,.019,.019,GLAZE,7)
           for(let j of pair)f.box(gilt,a+j*.064,2.65,q+.05,.041,.008,.013)
         }
       })
     })
   }
   b.box(rub,0,.426,0,2*W+.044,.104,2*D+.019,WOOD)
   b.box(milk,0,.479,0,2*W+.11,.033,2*D+.064)
   b.box(0x966044,0,H-.033,0,2*W-.065,.096,2*D-.061,WOOD)
   // Linen lining overhead with ribbed rings visible from inside.
   fine(b,f=>{
     counterpane(f)
     f.box(0xe9b074,0,2.708,0,2.569,.018,1.881)
     f.box(0xefa36c,0,2.696,0,2.445,.014,1.739)
     for(let r of [.49,.529,.67])f.ring(r===.529?teal:wire,0,2.683,0,r,.012,half,0,0,56,5)
     for(let k=0;k<12;k++){
       const a=k*tau/12,p=Math.cos(a),q=Math.sin(a)
       leafRelief(f,(x,y,d)=>[p*x+q*y,2.672-d,q*x-p*y],[.041,0],[.431,.045],.083,[gilt,bronze,wire],.023,8,.034)
       f.egg(teal,p*.597,2.675,q*.597,.027,.034,.027,GLAZE,8)
     }
     f.egg(teal,0,2.641,0,.069,.071,.069,GLAZE,12)
   })
   mattress(b)
   shoeSteps(b,1);shoeSteps(b,2)
}
export function alcove(s,top){
  const {x,z}=couch,{w,b,p,pad}=s
  b.frame(x,top,z,0,()=>woodwork(b))
  pad(x,top+.648,z,1.306,.91)
  pad(x,top+.551,z,1.366,1.021)
  for(let i=1;i<=2;i++)pad(x,top+.204*i,z+D+.672-.398*(i-1),1.021-(i-1)*.075,.217)
  const base=group(p,x,top,z)
  const silk=veils(base,w.pal.arch,w.compact)
  let open=0
  function update(pos,dt,jump){
    const X=pos.x-x,Y=pos.y-top,Z=pos.z-p.position.z-z
    const near=abs(X)<9.54&&abs(Z)<8.57&&abs(Y-1.711)<3.57
    base.visible=near||abs(X)+abs(Z)<31.23&&abs(Y)<8
    if(!base.visible)return
    const gap=1-smooth(Math.hypot(Math.max(0,abs(X)-.59),Math.max(0,Z-.749)),.605,1.799)
    const reveal=w.realm?.elapsed('silkwake')<6.529?1:Y>.151&&Y<3.131&&Z>-.987?gap:0
    open=jump?reveal:lerp(open,reveal,1-Math.exp(-11.2*dt))
    if(abs(open-reveal)<.002)open=reveal
    silk.pose(open)
  }
  ;(w.movingParts??=[]).push({update})
  return w.couch={base,silk,update,get open(){return open}}
}
export function canopyBed(){
 const base=group(),m=lit(WHITE,{vertexColors:true,side:T.DoubleSide})
 const b=new Batch()
 woodwork(b);b.draw(base,m)
 const v=veils(base,m,false)
 return {root:base,pose:t=>v.pose(smooth(t,.151,1.611))}
}
