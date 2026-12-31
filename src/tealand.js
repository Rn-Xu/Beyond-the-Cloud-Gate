// The three-dimensional image in the tea. One unit is 10 cm. The roots
// converge inside the bowl, then diverge into swept, mossy strata.
import {T,PI,half,tau,sin,cos,abs,pow,sqrt,exp,lerp,clamp,smooth,min,max,rng,vec,col,tint,surface,Batch,WHITE} from './base'
import {pair,weld} from './craft'
const stone=0x376773,dusk=0x253849,sea=0x609a92,foam=0xbce6d1
const gold=0xe4ad58,ash=0xbf8860,palm=0x2b574f,bark=0x774437,elm=0x205053,soft=0xeacfa4,red=0xbb482f
function spire(b,seed,x,z,H,W,D,dx,dz,terrace=false){
 const rand=rng(814*seed+11),N=b.compact?22:32,M=b.compact?22:34
 // Streaks follow the vertical folds of a single continuous surface.
 const f=rand(0,3.2),p=rand(-1,1)
 const g=surface(N,M,(u,v,i,j)=>{
    const q=sin(v*PI),ledge=.078*sin(31*v+seed)+.046*sin(76*v+f)
    const a=tau*u+q*.239+q*q*.251*p+.076*sin(v*5.271+seed)
    const face=sin(6*a+.237*v)+.382*cos(9*a+f+v)+.341*sin(3*a-1.6*v+f)
    const flute=.16*face+.06*sin(17*a+f+v*2)
    const k=1+(ledge+flute)*(.51+.49*q)
    const crest=terrace?.91+.09*v:(.886-.301*v)*(1-smooth(v,.784,1.)*.885)
    const footprint=terrace?.37+.41*smooth(v,0,.38)+.219*q:.256+.79*smooth(v,.0,.42)+.12*q
    const r=crest*footprint*k
    const root=smooth(v,0,.493)
    const X=x*root+dx*v+.049*sin(v*7.42+seed)*q
    const Z=z*root+dz*v+.032*cos(v*8.03+seed)*q
    const h=H*v-.034*(1-v)+q*(.053*sin(3.67*a+f)*cos(a*.33)+.021*face)*sin(PI*u)**2
    let c=col(0x1c3c47).lerp(col(stone),smooth(v,.031,.421))
    c.lerp(col(sea),smooth(v,.518,.923))
    c.lerp(col(foam),smooth(v,.926,1.0)*.913)
    const value=.836+.286*face+.189*sin(a-1.918)+.108*cos(13*a+seed)+.133*sin(47*v+a*2)+.046*cos(157*a+41*v)
    return [X+W*r*sin(a),h,Z+D*r*cos(a),u,v,c.multiplyScalar(value)]
 })
 b.add(weld(g,N),WHITE)
 const tx=x+dx,tz=z+dz
 const y=H+.006
 b.egg(terrace?palm:foam,tx,H-.016,tz,W*(terrace?.798:.223),.048,D*(terrace?.858:.271),0,10)
 return {x:tx,y,z:tz}
}
function needles(b,x,y,z,r,random,leaf){
 const N=b.compact?12:18
 const g=surface(N,5,(u,v,i,j)=>{
    const q=tau*u,wing=.93+.163*sin(6*q+2*x)+.079*cos(q*9+z)
    const a=q+.11*v,d=wing*[.069,.723,1,.888,.612,.086][j]
    const h=r*([-.193,-.111,.027,.119,.183,.303][j]+.098*sin(q*4+x)*d)
    return [x+d*r*sin(a),y+h,z+d*r*.794*cos(a),u,v,tint(leaf,.51+.581*v+.299*cos(q-.512)+.162*sin(q*7))]
 })
 b.add(weld(g,N),WHITE)
}
function pine(b,x,y,z,L,reach,seed,flower=false){
 const random=rng(7849+seed)
 const c=flower?0xc77f6b:elm,l=flower?0xffc1ab:0x4b9068
 const at=(f,k)=>[x+reach*(f+.227*sin(7*f)-.008),y+L*f,z+L*.133*sin(5.28*f)]
 b.tube(bark,[-.063,0,.24,.41,.56,.69,.846,1].map(v=>at(v)),.047*L,14,6,.018*L)
 for(let i=0;i<5;i++){
    const t=.317+i*.138
    const [a,k,q]=at(t),f=(i%2?-.093:.328)*(reach<0?-1:1)
    const dx=L*(f+random(-.139,.214)),dz=L*random(-.218,.219)
    const r=L*(.41-.136*t)*random(.813,1.129)
    const h=k+L*random(.051,.218),u=a+dx,v=q+dz
    b.tube(bark,[[a,k,q],[a+dx*.738,k+.024,q+.63*dz],[u,h,v]],L*.024,6,5,L*.011)
    needles(b,u,h,v,r,random,i%2?c:l)
    for(let v=0;v<(b.compact?3:5);v++){
       const f=v*tau/5+.36*i,R=r*random(.39,.725)
       b.egg(tint(i%2?c:l,random(.694,1.394)),u+R*sin(f),h+.129*r,q+dz+.871*R*cos(f),r*.453,r*random(.126,.243),.417*r,0,6)
   }
   if(!b.compact||i%2===0)needles(b,u+.181*r,h+r*.204,v-.104*r,r*.572,random,i%3?l:c)
 }
}
function pavilion(b,x,y,z){
 const N=b.compact?7:11
 b.frame(x,y,z,.311,()=>{
   b.cyl(dusk,0,0,0,.334,.049,.311,0,8)
   b.cyl(0xc7d4bb,0,.024,0,.353,.024,.351,0,8)
   b.cyl(red,0,.065,0,.284,.071,.284,0,8)
   b.cyl(0xffd98a,0,.17,0,.169,.214,.169,0,8)
   for(let i=0;i<8;i++){
      const a=tau*i/8
      b.frame(0,0,0,a,()=>{
         b.cyl(red,0,.204,.229,.018,.354,.017,0,7)
         b.cyl(gold,0,.337,.229,.025,.032,.024,0,7)
         b.box(red,0,.196,.161,.013,.191,.012)
         b.box(0x682c28,0,.107,.242,.183,.021,.021)
         b.rod(ash,[-.006,.313,.214],[0,.303,.322],.021,.016,0,6)
      })
   }
   for(let stage=0;stage<2;stage++){
     const top=stage===1,Y=.338+stage*.151,R=top?.286:.397
     if(!top)b.cyl(red,0,Y+.094,0,.187,.162,.218,0,8)
     else b.cyl(gold,0,Y+.096,0,.103,.19,.112,0,8)
     for(let k=0;k<8;k++){
       const point=(s,v,d=0)=>{
          const a=(k+s)*PI*.25
          const f=.903+.097*(2*s-1)**2
          const r=R*f*lerp(top?.124:.476,1.,v)
          const h=Y+(1.-v)**2*(top?.235:.116)+.054*v*v*(2*s-1)**4-.035*v
          return [sin(a)*r,h+d,cos(a)*r]
       }
       const grid=surface(N,6,(s,v)=>[...point(s,v),s,v,tint(0x185359,.846+.321*s+.26*v)],true)
       b.add(grid,WHITE)
       b.tube(gold,[0,.25,.5,.75,1].map(t=>point(t,1,.001)),.0091,6,4,.0091)
       b.tube(gold,[.0,.23,.66,1].map(t=>point(0,t,.007)),.0094,5,5,.011)
       if(!top){
          const [x,y,z]=point(0,1)
          b.cyl(0xd84c28,x,y-.054,z,.017,.047,.018,0,7)
          b.rod(0xffb347,[x,y,z],[x,y-.091,z],.006,.003,0,5)
       }
     }
   }
   b.cyl(gold,0,.763,0,.009,.211,.047,0,11)
   b.egg(0xf8c451,0,.784,0,.036,.034,.036,0,10)
 })
}
function river(b){
 // The stairs are stone corbels keyed into the rock. The inner end of
 // each radial block sinks into the solid core. One continuous stringer
 // and an outer guard follow those same radial positions.
 const n=31,rail=[],under=[]
 const path=t=>{
    const a=-3.662+3.926*t+.169*sin(t*tau)
    const r=.442+.098*sin(t*PI)+.084*sin(t*PI*2)-.163*smooth(t,.827,1.)
    const center=-.009-.17*sin(PI*t)
    const y=.057+1.544*t
    const P=(d,h=0)=>[center+sin(a)*d,y+h,-.09+cos(a)*d]
    return {a,r,y,center,P}
 }
 for(let i=0;i<=n;i++){
    const t=i/n,{a,r,y,center,P}=path(t)
    const back=.039
    const front=r+.046
    const spread=.103-.026*sin(PI*t)
    b.frame(center,y,-.09,a,()=>{
       const block=surface(3,4,(u,v,i,j)=>{
          const h=[-.089,-.074,-.063,-.005,0][j]
          const end=front+[0,.024,.023,.027,.021][j]
          const c=[0x40635a,0x567d6e,0x618978,0xadbea2,0xe7dcbb][j]
          const x=(i<2?-1:1)*spread*.5,d=i===0||i===3?back:end
          return [x*(i===0||i===3?.363:1),h,d,u,v,c]
       })
       b.add(block,WHITE)
       const roof=surface(1,1,(u,v)=>[(u-.5)*spread*(.363+.637*v),0,lerp(back,front+.021,v),u,v,i%2?0xd0cbaa:0xbecab0],true)
       b.add(roof,WHITE)
       if(i%2===0||i===n){
          b.cyl(0x863728,0,.051,front,.013,.164,.011,0,6)
          b.cyl(gold,0,.116,front,.015,.032,.017,0,6)
          b.egg(soft,0,.135,front,.016,.023,.016,0,6)
       }
    })
    under.push(P(r-.023,-.094))
    rail.push(P(front,.109))
 }
 b.tube(0x3c6359,under,.046,43,6,.042)
 b.tube(red,rail,.0114,49,5,.0108)
 // Three small ledges retain the stream on the right-hand side.
 b.egg(0x6f9784,.237,1.511,.161,.131,.052,.132,0,11)
 b.egg(0x517270,.319,.862,.299,.155,.071,.172,0,11)
 b.egg(0x75a593,.371,.219,.279,.141,.061,.131,0,11)
}
export function teaMountain(compact,flower=false){
 const b=new Batch()
 b.compact=compact
 spire(b,7,-.222,-.126,1.61,.38,.41,.139,.107,true)
 spire(b,6,.081,-.141,1.606,.284,.414,-.015,-.018,true)
 spire(b,8,.347,-.128,1.124,.344,.32,.021,-.045)
 spire(b,14,-.282,-.203,.977,.281,.317,-.266,-.029)
 spire(b,17,.248,.126,.593,.256,.269,.028,.048)
 spire(b,4,-.388,.185,.522,.367,.324,-.021,-.002)
 // The stone ledge and pavilion share a single support.
 b.egg(stone,-.012,1.516,-.088,.384,.116,.342,0,16)
 b.egg(0x51937c,-.017,1.592,-.082,.413,.063,.407,0,16)
 river(b)
 pine(b,.232,.861,-.132,.59,.424,8,flower)
 pine(b,-.284,1.194,-.112,.603,-.47,4)
 pine(b,-.343,.439,.174,.32,-.265,24,flower)
 pine(b,.202,.411,.091,.33,.214,3)
 pavilion(b,-.034,1.649,-.111)
 // A narrow foot clears the rolled ceramic rim for all intermediate
 // scales. Outside the cup the body fans out over the top terrace.
 const P=b.a
 for(let i=0;i<P.length;i+=3){
   const h=P[i+1],r=Math.hypot(P[i],P[i+2])
   const start=.404+1.831*max(.0,h-.193)
   if(r<=start)continue
   const radius=start+.127*Math.tanh((r-start)/.127),k=radius/r
   P[i]*=k;P[i+2]*=k
 }
 const g=b.geo();delete g.parametric
 g.computeVertexNormals()
 return g
}
