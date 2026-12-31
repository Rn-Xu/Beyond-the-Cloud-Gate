import {T,PI,tau,half,sin,cos,abs,max,lerp,surface,Batch,col,WHITE,smooth} from './base'
import {turn,teal,bronze,leafRelief,wire,cream,pair,malachite,gilt} from './craft'
import {ramp} from './carving'
import {chase} from './petalwork'
const deep=0x113544,base=0x294243,moss=0x225e59,jade=0x3b937d,foam=0xa7d9bb,light=0xf3da99
const ink=0x112839,ochre=0xbe894c,peach=0xd59673,caramel=0x9e6233,brown=0x623c28,dusk=0x577b81
const inner=ramp([0x713e33,0x975143,0xcd7d63,0xf5b794,0xffedbb])
const outer=ramp([0x142d37,0x175051,0x27827c,0x65bbb5,0xb4e8cc])
export const padRadius=2.347

// The two skirts overlap in plan only. The upper tier is shorter, flatter,
// and threaded through every other opening. Its tip stays below shoe level.
export function lipPoint(layer,k,u,t,side=1){
 const a0=(k+.5*layer)*tau/14,f=sin(t*PI),x=2*u-1
 const w=(.041+.889*f**.68)*PI/14
 const a=a0+w*(x+.033*sin(3*a0+.4*t))
 const r=(layer?1.777:1.427)+(layer?1.249:2.077)*t
 const wall=.0245*f*(1-x*x)*side
 const y=(layer?-.613+.458*t:-.962+.463*t)-(.128+.092*layer)*f
    +.081*x*x*f+.021*cos(x*9+.22)*f+.043*cos(a0*3)*t*t+wall
 return [sin(a)*r,y,cos(a)*r]
}
function skirt(b,level){
 const nt=[22,12,7][level],nu=[14,8,4][level]
 for(let layer=0;layer<2;layer++)for(let k=0;k<14;k++){
    const start=b.faces
    const P=(u,t,side=1)=>lipPoint(layer,k,u,t,side)
    for(let h of level===0?[1,-1]:[1]){
       const g=surface(nu,nt,(u,t)=>{
          const shade=(layer?inner:outer)(t*.946+.027-.115*abs(u-.5),(.84+.116*cos(5*PI*u+1.52))*(h<0?.786:1.016))
          return [...P(u,t,h),u,t,shade]
       },h>0)
       b.add(g,WHITE,layer+1)
       if(h>0&&level<2)chase(g,b,true,layer,level)
    }
    if(level<2)for(let u of [0,1])b.tube(layer?light:ochre,Array.from({length:nt+1},(_,j)=>P(u,j/nt)),.011,nt,4,.005,3)
    if(__DEBUG__)b.parts.push({start,end:b.faces,layer,k})
 }
}
// Annular tiles share their borders. The bearing area is built into
// the profile itself, without stacked coincident disks.
function belly(b,quality,profile){
 const silk=ramp([0x8a512a,0xeda74e,0xffdf93,0xd19139,0x553122])
 const enamel=ramp([0x1c3233,0x246261,0x64baa0,0x2c7169,0x173e40])
 const stone=ramp([0x145352,0x22696d,0x4eac9c,0x8ecdb4,0xbad7be])
 const n=quality?12:24
 function point(a,r,h){
    let i=9
    while(profile[i][1]<r)i++
    const [y0,r0]=profile[i-1],[y1,r1]=profile[i]
    const y=lerp(y0,y1,(r-r0)/(r1-r0))
    return [sin(a)*r,y-h,cos(a)*r]
 }
 for(let i=0;i<14;i++)b.frame(0,0,0,i*tau/14,()=>{
    function arc(s,width,paint,height,main){
       const g=surface(quality?4:6,n,(u,v)=>{
          const wav=sin(PI*v),x=2*u-1,k=wav**.68
          const a=(s*(.016+.142*wav)+x*width*k)
          const h=height*k*(1-x*x)-.004
          const radius=main?.432+1.045*v:.639+.711*v
          return [...point(a,radius,h),u,v,paint(u,.616+.354*wav)]
       })
       b.add(g,WHITE,main?3:0)
    }
    arc(1,.036,silk,.024,true)
    arc(-1,.048,enamel,.022,true)
    arc(0,.094,stone,.029,false)
 })
 if(!quality){
    for(const [r,y,t,c] of [[.17,-1.68,.013,light],[.231,-1.48,.019,caramel],[.346,-1.425,.014,light],[.461,-1.374,.018,ochre]])
       b.ring(c,0,y,0,r,t,half,0,0,70,6)
    for(let i=0;i<14;i++)b.frame(0,0,0,(i+.5)*tau/14,()=>{
       b.egg(ochre,0,-1.397,.399,.044,.033,.038,0,10)
       b.egg(i%2?jade:foam,0,-1.41,.419,.029,.024,.022,3,9)
    })
 }
}
function seat(b,level,solid=false){
 const n=[98,70,42][level]
 const profile=[[-1.906,0,brown],[-1.823,.129,ochre],[-1.726,.177,light],[-1.657,.158,brown],[-1.626,.188,deep],
    [-1.534,.208,teal],[-1.464,.236,jade],[-1.425,.326,ochre],[-1.414,.378,light],
    [-1.367,.456,caramel],[-1.296,.683,deep],[-1.18,1.051,moss],[-1.042,1.353,moss],[-.937,1.483,jade],
    [-.828,1.635,deep],[-.613,1.813,teal],[-.496,1.916,moss],[-.394,2.017,bronze],
    [-.286,2.136,light],[-.234,2.172,brown],[-.222,2.217,teal],[-.178,2.268,deep],
    [-.149,2.318,ochre],[-.121,padRadius,light],[-.084,padRadius,caramel],[-.068,2.327,brown],
    [-.041,2.34,light],[-.017,2.332,ochre],[0,2.309,dusk],
    [0,2.29,deep],[0,2.193,malachite],[0,2.073,ink],[0,2.061,caramel],[.004,2.045,light],
    [0,2.026,bronze],[0,1.98,deep],[0,1.966,brown],[0,1.934,light],
    [0,1.912,malachite],[0,1.845,deep],[0,1.57,0x194854],[0,1.204,0x163846],[0,.78,ink],[0,.54,deep],
    [0,.504,bronze],[.006,.486,light],[0,.461,caramel],[0,.439,ink],[0,.416,deep],[0,.226,moss],[0,0,jade]]
 const simple=level<2?profile:profile.filter((_,i)=>[0,2,4,6,8,12,13,15,17,18,20,22,23,24,27,28,29,31,33,35,37,38,41,43,45,47,49,50].includes(i))
 if(solid){
    const lip=profile.slice(0,29).map(([h,r,c])=>[r>=.36&&r<1.64?h-.024:h,r,c])
    turn(b,0,0,0,lip.concat([[.004,2.21,deep],[.008,.51,deep],[.024,0,deep]]),56)
    return
 }
 turn(b,0,0,0,simple,n)
 if(level<2)belly(b,level,profile)
 for(let i=0;i<7;i++){
    const a=tau*i/7
    b.frame(0,0,0,a,()=>{
       // Set the bead inside a stepped bezel, with just the top exposed.
       const r=.304
       if(level<2){
          turn(b,0,0,r,[[-.003,.082,brown],[.008,.079,ochre],[.014,.07,light],[.01,.06,deep]],level?10:18)
          leafRelief(b,(x,z,y)=>[x,.003+y,z],[0,.042],[0,.191],.041,[ochre,peach,light],.011,level?5:10,.01)
       }
       b.egg(0x6ca9a1,0,-.003,r,.064,.027,.064,5+i,level?8:14)
    })
 }
}

// A recessed fan of enamel combed like a single curling brushstroke.
function mirror(b,level){
 const rim=ramp([0x163c49,0x286560,0x609c7e,0x1d5e59,0x134754])
 const gold=ramp([0x463329,0x9b6232,0xe3ac64,0xf2cb89,0xedba6e])
 const n=[18,10,5][level],m=[8,4,2][level]
 const A=tau/14
 const angle=(v,t)=>A*(v+.097+.53*t+.131*sin(PI*t))
 for(let k=0;k<14;k++)b.frame(0,0,0,k*A,()=>{
    const P=(u,t,h=0)=>{
       const x=u*2-1,l=sin(PI*t),w=.026+.403*l**.684
       const r=.548+1.296*t,a=angle(x*w,t)
       return [r*sin(a),.003+h+.013*(1-x*x)*l,r*cos(a)]
    }
    b.add(surface(m,n,(u,t)=>{
       const y=.28+.659*t-.232*abs(2*u-1)
       const c=k%2?rim(y+.01,.795+.207*cos(PI*u*2)):gold(y,.62+.263*cos(PI*u*2))
       return [...P(u,t),u,t,c]
    },true),WHITE)
    if(level<2){
       for(let x of [0,1]){
          b.tube(k%2?brassEdge:peach,Array.from({length:n+1},(_,j)=>P(x,j/n,.002)),.0064,n,4,.004)
       }
       if(!level){
          const f=(u,t,h)=>P(.5+u,t,.002+h)
          leafRelief(b,f,[0,.104],[0,.921],.071,k%2?[jade,moss,foam]:[caramel,brown,light],.022,14,.006)
          for(let s of pair)for(let i=0;i<4;i++){
             const t=.197+i*.135
             const v=[[.056,t],[.179,t+.043],[.358,t+.088],[.451,t+.131]]
             b.tube(k%2?0x499886:0xf1c883,v.map(([u,l])=>P(.5+s*u,l,.002)),.004,5,3,.001)
          }
          const f2=(u,t,h)=>{
             const a=angle(u+.5,t),r=.548+1.306*t
             return [r*sin(a),.002+h,r*cos(a)]
          }
          leafRelief(b,f2,[0,.578],[.026,1.019],.056,[jade,deep,foam],.007,10,.013)
       }
    }
    if(level<2){
       // No cuts through the lip; the bezels sit in the dark outside band.
       const top=(x,z,h)=>[x,.003+h,z]
       const W=2.181
       for(let i=0;i<3;i++)b.frame(0,0,0,i*A/3,()=>{
          if(!level){
             leafRelief(b,top,[-.138,W],[.138,W],.046,[bronze,ochre,light],.006,10,.015)
             b.egg(foam,0,-.006,W,.033,.023,.027,3,8)
          }else leafRelief(b,top,[-.127,W],[.125,W],.044,[bronze,ochre,light],.006,5,.012)
       })
    }
 })
}
const brassEdge=0xd6a861
export function petalMirror(level){
 const b=new Batch()
 if(__DEBUG__)b.parts=[]
 skirt(b,level)
 seat(b,level)
 mirror(b,level)
 const g=b.geo()
 if(__DEBUG__)g.userData.parts=b.parts
 return g
}

// This is shared by the seven copies. Keep the open spaces between the
// tips and the underside of the bell. A single broad cylinder blocks both.
export function backing(){
 const b=new Batch()
 for(let layer=0;layer<2;layer++)for(let k=0;k<14;k++)for(let side of [-1,1]){
    b.add(surface(8,11,(u,t)=>lipPoint(layer,k,u,t,side),side>0),WHITE)
 }
 seat(b,2,true)
 return b.geo()
}
