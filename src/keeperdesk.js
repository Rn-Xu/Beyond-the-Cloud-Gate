// A keeper's writing desk. Every page, brush tuft, ink well, ferrule
// and bamboo binding has thickness and is visible from both sides.
import {T,tau,PI,half,sin,cos,abs,sqrt,smooth,lerp,max,min,rng,col,tint,surface,WHITE,WOOD,GLAZE} from './base'
import {pair,turn,fine,flourish,leafRelief} from './craft'
import {sweep,X,Y} from './carving'
import {landing,addRadial,river,wood,maroon,heart,red,edge,iron,sap} from './heartwood'
import {book,scroll,vessel} from './studio'
import {notes,cloth,damask} from './keeperink'
const black=0x3c2a26,chestnut=0x8e4c33,oak=0xdf9965,tea=0xb3764a,jade=0x518784,cream=0xead8b7
export function carvingTable(b,W,D,H,material=oak,base=chestnut){
 const x=W*.5-.137,z=D*.5-.086
 b.contact(0,.005,0,W*1.42,D*1.621,.41,true)
 b.box(heart,0,H-.094,0,W-.033,.054,D-.055,WOOD)
 b.box(base,0,H-.058,0,W+.013,.044,D+.004,WOOD)
 b.box(material,0,H-.017,0,W,.034,D,WOOD,0,0,0,W*.676,D*.377)
 for(let d of pair){
    b.box(base,0,H-.151,d*z,2*x,.132,.049,WOOD)
    b.box(black,0,H-.098,d*z,2*x,.041,.078,WOOD)
    b.box(base,d*x,H-.137,0,.079,.117,2*z,WOOD)
    b.box(heart,d*x,.181,0,.046,.055,2*z,WOOD)
    for(let e of pair){
       let u=x*d,v=z*e
       const line=[[u,H-.043,v],[u,H-.207,v],[u+d*.013,H*.571,v+.018*e],[u-d*.013,.157,v],[u,.094,v],[u+.057*d,.055,v]]
       sweep(b,line,[.071,.059,.044,.041,.061,.076],[0x351f1b,base,heart,base,black],.934,9,17,X,.035)
       b.contact(u+.044*d,.008,v,.513,.409,.72)
       b.box(0x422d21,u+.041*d,.041,v,.147,.082,.123,WOOD)
       b.box(0x94603b,u+.044*d,.019,v,.149,.033,.125)
       fine(b,f=>{
          for(let h of [.146,H-.213]){
             f.egg(copper,u,h,v+.059*e,.022,.026,.014,0,6)
          }
          const map=(a,y,r)=>[d*(x-.019-a*.323),H-.246-.261*y,e*(z+.022+r)]
          flourish(f,map,.012,0xae6840,wood)
          f.box(0x734123,u,H-.136,v+.06*e,.119,.084,.022,0,0,0,.785)
          f.egg(edge,u,H-.136,v+.076*e,.029,.03,.013,0,8)
       })
    }
    for(let h of [-.057,-.103])b.box(copper,0,H+h,d*(D*.5-.009-(h<-.08?.023:0)),W-.057,.007,.022)
    fine(b,f=>{
       f.box(red,0,H-.161,d*(z+.025),x*1.47,.069,.016)
       f.box(0xc79152,0,H-.165,d*(z+.035),x*1.28,.021,.011)
       for(let e of pair)f.box(0x7f4829,e*x*.624,H-.16,d*(z+.04),.064,.064,.018,0,0,0,.785)
    })
 }
}
const copper=0xa17043,slate=0x445456
function openPages(b){
 const W=.697,D=.432
 b.contact(0,.004,0,.932,.66,.671,true)
 b.box(0x345555,0,.013,0,W+.029,.022,D+.026)
 b.box(cream,0,.029,0,W,.022,D)
 b.box(0x95683b,0,.041,0,W-.001,.002,D-.002)
 b.box(0xeacf9b,0,.045,0,W-.004,.006,D-.005)
 const pt=(s,v,h=0)=>{
    const t=abs(s)
    const y=.051+.016*(1-t)+.012*sin(t*PI)-.013*(1-smooth(t,0,.038))+.004*cos(12*t+v*.313)
    return [s*W*.498,y+h,(.5-v)*D*.985]
 }
 for(let d of pair){
    b.add(surface(18,8,(u,v)=>{
       const k=d*u
       return [...pt(k,v),.5+.5*k,v,tint(0xfffae6,.891+.113*smooth(u,0,.08))]
    },d<0),WHITE,notes)
    b.add(surface(1,8,(u,v)=>{
       const [x,y,z]=pt(d,v)
       return [x,y*u+.046*(1-u),z,u,v,0xd8c096]
    },d>0),WHITE)
    for(let m of [0,1])b.add(surface(18,1,(u,v)=>{
       const [x,y,z]=pt(d*u,m)
       return [x,lerp(.046,y,v),z,u,v,tint(cream,.881+.094*v)]
    },(m===0)===(d<0)),WHITE)
 }
 // A marker tucked into the binding and a carved seal.
 b.rod(red,[0,.028,.214],[-.011,.011,.283],.007,.007,0,5)
 b.egg(0x9e3b2b,-.013,.008,.288,.012,.006,.012,0,7)
 b.box(0x933121,.439,.023,.157,.068,.046,.068,0,0,.243)
 b.box(0xc28253,.439,.057,.157,.07,.035,.068,0,0,.243)
 b.box(0xc05b32,.439,.078,.157,.078,.014,.078,0,0,.243)
 b.ring(0xdc8c43,.439,.113,.157,.033,.016,0,.243,0,12,6)
}
function inkpot(b){
 const exterior=0x58746b
 b.contact(0,.005,0,.395,.399,.686)
 turn(b,0,0,0,[[0,.073,iron],[.014,.077,0x612d24],[.024,.078,copper],[.038,.074,river],[.191,.076,exterior],
    [.212,.078,jade],[.222,.082,edge],[.225,.07,copper],[.203,.065,0x23372a],[.067,.061,0x223526],[.06,.001,iron]],20)
 for(let i=0;i<9;i++){
    const a=i*tau/9
    const map=(u,y,q)=>[(.077+q)*sin(a+u),y,(.077+q)*cos(a+u)]
    leafRelief(b,map,[-.27,.057],[.22,.189],.093,[river,0x345055,edge],.087,8,.007)
 }
 for(let i=0;i<7;i++){
    const a=i*tau/7,h=.357+.077*sin(a*7.421)
    const p=(t,l=0)=>[sin(a)*(.026+.059*t),.073+t*h+l,cos(a)*(.026+.059*t)]
    const c=[oak,0x573328,0xc38a51,0x354f54][i%4]
    b.rod(c,p(0),p(.918),.008,.009,0,7)
    b.rod(black,p(.911),p(1),.011,.012,0,8)
    b.rod(edge,p(.939),p(.957),.012,.012,0,8)
    sweep(b,[p(1),p(1.06),p(1.151),p(1.213)],[.009,.013,.008,.001],[cream,0xb9976e,0x644f3b,black],.93,7,8,X)
 }
}
function brushRest(b){
 b.box(0x282b28,0,.02,0,.232,.04,.136)
 b.box(slate,0,.042,0,.217,.013,.128)
 b.egg(0x0f1c1f,.023,.05,0,.073,.003,.049,GLAZE,15)
 b.egg(0x0b1b1e,-.057,.051,-.006,.018,.003,.033,GLAZE,12)
 const frame=[[-.043,.008,.119],[-.026,.056,.119],[0,.033,.119],[.036,.054,.119],[.055,.012,.119]]
 sweep(b,frame,[.019,.014,.014,.014,.018],[black,slate,0x779a91,0x485746],1,8,14,X)
 const a=[.117,.018,.241],q=[-.078,.074,.059]
 b.rod(0x6b2d22,a,q,.008,.01,0,8)
 b.rod(edge,[-.07,.072,.066],[-.091,.079,.048],.011,.011,0,8)
 sweep(b,[[-.091,.079,.048],[-.108,.085,.031],[-.134,.089,.003]],[.009,.013,.001],[cream,0xa47c52,black],1,9,7,Y)
 b.contact(0,.003,0,.34,.228,.516,true)
}
function folders(b){
 for(let i=0;i<3;i++)b.frame(.026*sin(i*9),i*.046,0,.097*cos(i*8),b=>book(b,.383,.283,.046,[0,3,5][i]))
 for(let i=0;i<2;i++)b.frame(.008,.179,.063-i*.112,.034,b=>scroll(b,.319,.037,i?red:river))
}
export function writingCorner(s){
 const {b}=s
 addRadial(b,0,landing,-2.408,b=>{
    carvingTable(b,2.137,.853,.831)
    b.frame(0,.831,0,0,b=>{
       b.box(0x526258,0,.003,.018,1.66,.006,.634,damask)
       for(let d of pair)b.box(tea,d*.783,.007,.018,.021,.003,.634,cloth)
       b.frame(-.074,.006,.054,.069,openPages)
       b.frame(.72,.006,-.114,.021,folders,.86)
       b.frame(-.783,.005,-.22,.137,inkpot)
       b.frame(-.598,.006,-.02,.024,brushRest)
       b.frame(.686,.008,.209,-.083,b=>scroll(b,.346,.029,0x87ad95))
    })
 })
}
