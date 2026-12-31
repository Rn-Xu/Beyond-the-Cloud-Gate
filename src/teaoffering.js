// Sundries are shaped to the usable surface. No prop is placed where the
// pot or ladles sweep, or beyond the raised outline of the tea tray.
import {T,PI,tau,half,sin,cos,abs,lerp,clamp,smooth,sqrt,max,min,pow,rng,vec,col,tint,WHITE,WOOD,surface} from './base'
import {pair,weld} from './craft'
import {CELADON,COPPER,TEA,FIBRE,ink,kiln,umber,rust,leaf,snow,celadon,ice,lime,shade,deep,gilt,sun,claret,spun,firedRing,lotusSlip} from './springclay'
import {scoopAt} from './springtray'
const red=0x9e3637,fired=0x6d3533,rind=0xdeac67,cut=0xffdf9c,ochre=0x8d5a32,recess=0x4b3827
function chahe(b){
 const random=rng(52938)
 const m=b.compact?12:24,n=b.compact?10:16
 // Split bamboo measure. The two lips are rolled over the return.
 const shape=(s,t)=>{
    const a=PI*(s-.5),x=.331*t-.1655
    const w=.0448-.007*smooth(t,.64,.92),rim=.0021*(1-smooth(t,.853,1.))
    const rise=.001+.014*smooth(t,.782,1.)+.004*smooth(-t,-.161,-.001)
    return [x,rise+w*.64*(1.-cos(a)),w*sin(a)]
 }
 const g=surface(m,n,(s,t)=>{
    const [x,y,z]=shape(s,t),tone=sin(14.3*s+2.045*t)
    return [x,y+.0033,z,t*.348,s*.081,tint(rind,.963+.086*tone+.139*abs(2*s-1))]
 })
 b.add(g,WHITE,FIBRE)
 b.add(surface(m,n,(s,t)=>[...shape(s,t),t*.349,s*.08,0xbd7843],true),WHITE,FIBRE)
 for(let d of [0,1]){
   b.add(surface(1,n,(a,t)=>{
      const [x,y,z]=shape(d,t)
      return [x,y+a*.0033,z,t,.012,cut]
   },d>0),WHITE,FIBRE)
   b.add(surface(m,1,(s,a)=>{
       const [x,y,z]=shape(s,d)
       return [x,y+a*.0033,z,s,.03,cut]
   },d>0),WHITE,FIBRE)
 }
 for(let j=0;j<4;j++){
    const t=.802+j*.013
    b.add(surface(m,1,(s,v)=>{
       const [x,y,z]=shape(s,t+.011*v)
       return [x,y+.004,z,s,.011,j===1?red:ochre]
    }),WHITE,FIBRE)
 }
 // Sample the same sectional strips as the trough, including its
 // curvature at each point of the leaf. Constrain both tips to the bowl.
 function bed(x,z){
    const t=clamp((x+.1655)/.331),w=.0448-.007*smooth(t,.64,.92)
    const u=clamp(.5+Math.asin(clamp(z/w,-1,1))/PI)
    const i=min(m-1,Math.floor(u*m)),j=min(n-1,Math.floor(t*n))
    const sample=k=>{
       let a=shape(i/m,k/n),b=shape((i+1)/m,k/n)
       return lerp(a[1],b[1],clamp((z-a[2])/(b[2]-a[2])))
    }
    return .0035+lerp(sample(j),sample(j+1),t*n-j)
 }
 const heap=(x,z)=>.012*max(.0,1.-(z/.036)**2)*smooth(x,-.137,-.091)*(1-smooth(x,.047,.092))
 const base=b.n
 b.add(surface(22,11,(u,v)=>{
    const x=u*.223-.134,z=(v-.5)*.063*(.077+.923*sin(PI*u)**.483)
    return [x,bed(x,z)+heap(x,z)*random(.638,.963),z,u,v,0x3d4a22]
 },true),WHITE)
 for(let i=0;i<(b.compact?19:32);i++){
    const x=random(-.118,.058),z=random(-.022,.022),yaw=random(-.93,.93)
    const L=random(.025,.047),h=random(.002,.008),k=random(.59,1.29)
    b.add(surface(5,7,(u,v)=>{
       const w=(u-.5)*.0128*(.086+sin(PI*v))+.0037*sin(v*PI)
       const X=x+(v-.5)*L*cos(yaw)+w*sin(yaw)
       const Z=clamp(z+w*cos(yaw)-(v-.5)*L*sin(yaw),-.032,.032)
       const H=bed(X,Z)+heap(X,Z)*.684+sin(PI*v)*(h+.0037*u+.003*cos(6.28*u))
       return [X,H,Z,u,v,tint(i%2?0x71923b:0x496032,(.91+.19*u+.371*v)*k)]
    },true),WHITE)
 }
 if(__DEBUG__){
    const g=b.matrix.clone().invert(),p=vec()
    let lowest=1,edge=1
    for(let i=base;i<b.n;i++){
       p.fromArray(b.a,i*3).applyMatrix4(g)
       lowest=min(lowest,p.y-bed(p.x,p.z))
       edge=min(edge,.037-abs(p.z))
    }
    b.scoop={vertices:b.n-base,lowest,edge}
 }
}
// A wrapped paper lid and red cord tied around the neck of the storage jar.
function caddy(b){
 const n=b.compact?24:40,slip=0x275758,azure=0x183649,sea=0x1f444c
 const wall=[[.004,0,kiln],[.001,.056,rust],[0,.067,kiln],[.005,.07,rust],[.008,.072,slip],[.012,.071,azure],
    [.019,.079,slip],[.026,.084,sea],[.036,.0865,slip],[.089,.088,azure],[.139,.0865,sea],[.153,.084,slip],
    [.159,.08,slip],[.166,.069,azure],[.17,.064,ink],[.178,.063,shade],[.178,0,ink]]
 spun(b,wall,n)
 for(let y of [.029,.035,.134,.14])firedRing(b,y,.086,y>.135?.00112:.00132,y<.031||y>.136?gilt:ochre,n)
 // Hand-painted flower sprays climbing the curved porcelain. Soft sandy
 // pigments rather than metal on the petal tips.
 for(let side of pair)b.frame(0,0,0,side===1?0:PI,()=>{
   const map=(a,y,h=.00073)=>{
      const r=.0884+h-.00175*abs(y-.092)/.073
      return [sin(a)*r,y,cos(a)*r]
   }
   b.tube(0xc19a55,[map(-1.328,.039),map(-.871,.052),map(-.294,.089),map(.2,.083),map(.43,.124)],.0018,15,5,.00065)
   for(let i=0;i<4;i++){
      const [q,y]=[[-.747,.064],[-.247,.092],[.164,.085],[.519,.117]][i]
      for(let j=0;j<5;j++){
          const a=tau*j/5+.631*i
          lotusSlip(b,(w,v,t)=>{
             const z=.0053*w,h=.0147*v
             return map(q+(sin(a)*h+z*cos(a))/.089,y+cos(a)*h-z*sin(a),.00161+.00132*t)
          },4,[claret,i%2?snow:0xeba486,snow])
      }
      b.egg(sun,...map(q,y,.0018),.004,.004,.004,0,7)
   }
 })
 const paper=0xf1d799,wallpaper=[[.155,.081,ochre],[.158,.0875,rind],[.171,.084,rind],[.181,.081,paper],[.19,.079,paper],[.193,.076,cut],[.195,.061,cut],[.196,.034,paper],[.196,0,rind]]
 const g=surface(n*2,wallpaper.length-1,(u,v,i,j)=>{
    const a=tau*u,[y,r,c]=wallpaper[j]
    const scallop=sin(11*a+.233)+.347*sin(19*a)
    const R=r+.0029*scallop*(1.-v)
    return [sin(a)*R,y+.007*scallop*(1-smooth(v,.0,.38)),cos(a)*R,u,v,tint(c,1-.123*.5*(1+sin(a*17+.223)))]
 })
 b.add(weld(g,n*2),WHITE,FIBRE)
 for(let y of [.171,.174,.1775])firedRing(b,y,.0861,.00276,y===.174?fired:red,n,FIBRE)
 for(let d of pair){
   const P=(x,y,z)=>[x*d,y,z]
   b.tube(red,[P(0,.173,.089),P(.033,.19,.094),P(.061,.187,.083),P(.048,.17,.089),P(0,.173,.089)],.0031,17,5,.00254,FIBRE)
   b.tube(0xab3732,[P(0,.173,.089),P(.021,.145,.093),P(.035,.138,.094),P(.049,.098-d*.017,.082)],.0031,11,5,.00286,FIBRE)
   b.egg(gilt,...P(.049,.098-d*.017,.082),.0057,.0077,.006,COPPER,8)
 }
 b.egg(fired,0,.172,.091,.0102,.0086,.0078,0,9)
}

export function teaOfferings(b){
 b.frame(scoopAt.x,scoopAt.y,scoopAt.z,-.087,()=>chahe(b))
 b.frame(-.782,0,-.17,.117,()=>caddy(b))
}
