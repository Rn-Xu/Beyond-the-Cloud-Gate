// Fixed bays have a waist-high sill, a carved square base and a circular
// lattice. Only the leaves on the tracks carry door knockers.
import {PI,tau,half,sin,cos,sqrt,abs,min,max,col,tint,WOOD,GOLD,WHITE,GLAZE,surface} from './base'
import {turn,malachite,teal,gilt,bronze,wire,cream,fine,pair,leafRelief,flourish,lotusBoss} from './craft'
import {door} from './joinery'
import {showWindow} from './windowshow'
const verm=0x9f3a24,red=0x7a281e,rust=0x85341f,shade=0x542520,dark=0x3b1e1c,ochre=0xa95b2b
export function windowBay(s,x,y,z,width,H,angle=0,glazed=false,stage=false){
 const {b,solid}=s
 const A=width/2,y0=1.042,Y=(H-.417-y0)*.5,C=y0+Y,R=min(A*.794,Y*.87)
 solid(x,y,z,angle?.059:A,H-.288,angle?A:.059)
 b.frame(x,y,z,angle,()=>{
    b.box(verm,0,y0*.5,0,width,y0,.102,WOOD)
    for(let d of pair){
       b.box(red,d*(A-.036),H*.471,0,.092,H*.931,.169,WOOD)
       b.box(ochre,0,.452,d*.051,width-.168,.644,.021,WOOD)
       b.box(0x6f2520,0,.451,d*.061,width-.241,.516,.014,WOOD)
       b.box(gilt,0,.871,d*.074,width,.044,.013)
       b.box(malachite,0,.172,d*.072,width-.136,.044,.017)
       b.box(gilt,d*(A-.113),C,.036,.027,2*Y,.113)
       if(A>.53)fine(b,f=>{
          const map=(u,v,h)=>[u,.452+v,(.093+h)*d]
          for(let side of pair)flourish(f,(u,v,h)=>map(side*(.121+u*(A-.269)),.467*v-.021,h),.013,0xc98446,gilt)
          lotusBoss(f,0,.468,d*.089,.158,d===1?0:PI,8)
       })
    }
    for(let [h,H,c,t] of [[.108,.177,red,.198],[.994,.127,rust,.273],[1.071,.032,gilt,.224],[C+Y-.021,.175,verm,.151]])b.box(c,0,h,0,width,H,t,WOOD)
    if(R<.26){
       b.box(0x9b3821,0,C,0,width,2*Y,.096,WOOD)
       return
    }
    // Map each radius to the rectangular frame in the same plane.
    for(let d of pair){
       b.add(surface(48,1,(u,v)=>{
          const a=tau*u,s=sin(a),c=cos(a)
          const t=min(A/max(.0001,abs(s)),Y/max(.0001,abs(c)))
          const r=R+(t-R)*v
          return [r*s,C+r*c,d*.049,.5+r*s,.6+r*c,tint(v?0xa9361f:0x5f2420,.952+.084*cos(a*4))]
       },d<0),WHITE,WOOD)
       b.ring(0x59231c,0,C,d*.054,R+.012,.062,0,0,0,40,7)
       b.ring(gilt,0,C,d*.109,R-.009,.014,0,0,0,40,5)
       b.ring(teal,0,C,d*.077,R+.087,.019,0,0,0,40,5)
       if(glazed&&!angle&&!stage)b.rod(0xf4b557,[0,C,.007*d],[0,C,.021*d],R-.012,R-.012,0,36)
       for(let k=0;k<2;k++){
          const K=(k?1:-1),a=K*Y
          fine(b,f=>{
             const map=(u,v,h)=>[u,C+a-.148*K-.458*v*K,(.076+h)*d]
             if(Y-R>.24)for(let e of pair)flourish(f,(u,v,h)=>map(e*(A*.872-u*.636*A),.734*v,h),.012,bronze,wire)
          })
       }
    }
    if(stage){showWindow(s,x,y+C,z,R);return}
    const k=max(2,Math.round(R/.187)),inc=R/(k+.663)
    for(let i=-k;i<=k;i++){
       const u=i*inc,h=sqrt(R*R-u*u)
       b.box(0x633123,u,C,0,.033,h*2,.104,WOOD)
       for(let e of pair){
          const t=e*h*.611
          b.box(ochre,u,C+t,.018,inc*.951,.036,.106)
          b.box(gilt,u,C+t,0,.044,.043,.12,0,0,0,PI/4)
       }
    }
    b.box(red,0,C,0,2*R,.059,.123,WOOD)
    b.box(gilt,0,C,0,2*R,.017,.136)
    b.ring(red,0,C,0,.422*R,.034,0,0,0,24,6)
    for(let e of pair)b.ring(gilt,0,C,.042*e,.415*R,.007,0,0,0,24,4)
 })
}
export function sideGate(s,d,x,y,z,W,H){
 const center=d>0?8.608:-6.627,w=d>0?1.528:1.714
 const bounds=[[x-W*.5,center-w*.5],[center+w*.5,x+W*.5]]
 for(let [lo,hi] of bounds){
    const a=hi-lo,N=Math.ceil(a/2.55)
    for(let j=0;j<N;j++)windowBay(s,lo+a*(j+.5)/N,y,z,a/N,H,0,j>0)
 }
 const first=s.w.movingParts.length
 door(s,center,y,z,w,H,2.869)
 const valves=s.w.movingParts.slice(first)
 ;(s.w.shopGates??=[]).push({d,x:center,z,width:w,doors:valves})
}
