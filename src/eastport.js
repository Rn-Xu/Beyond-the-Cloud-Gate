import {PI,tau,half,abs,sin,cos,min,max,clamp,tint,vec,WOOD,PAVE,STONE,DOOR,GOLD,WHITE,group,surface,Batch} from './base'
import {wire,bronze,gilt,pair,teal,malachite,fine,jewel,flourish,leafRelief,turn,lotusBoss} from './craft'
import {ledge,lantern} from './timber'
import {boards,rail} from './joinery'
import {plaque} from './insignia'
import {point} from './interest'
const navy=0x123a46,black=0x331d23,bark=0x73321c,scarlet=0xb54720,honey=0xfabb53
export const pierZ=-.438
function tie(s,x,y,z,d){
 const {b}=s
 turn(b,x,y,z,[[0,.219,black],[.069,.226,bronze],[.157,.126,bark],[.35,.115,bark],[.417,.169,teal],[.44,.187,gilt],[.47,.126,navy],[.487,.024,wire]],10)
 fine(b,f=>{
   const path=Array.from({length:42},(_,j)=>{
      const a=j/41*tau*3.85
      return [x+.156*sin(a),y+.119+j*.0043,z+.156*cos(a)]
   })
   f.tube(0xbb8533,path,.027,43,6)
   f.tube(0xebc077,[[x+.107,y+.275,z],[x+.274,y+.174,z+.062*d],[x+.298,y+.037,z+.082*d],[x-.13,y+.043,z+.186*d]],.028,10,6)
   for(let i=0;i<3;i++)f.ring(0x9b692f,x-.071,y+.049+.055*i,z-.369*d,.214,.031,half,0,0,23,5)
 })
}

function pavilion(s,x,y,z){
 const {b}=s
 for(let d of pair){
    const Z=z+1.316*d
    b.cyl(0x9f3524,x,1.635+y,Z,.152,3.278,.132,WOOD,14,1.91)
    turn(b,x,y,Z,[[0,.277,navy],[.061,.247,bronze],[.133,.236,gilt],[.284,.221,teal],
        [.312,.227,gilt],[.339,.174,black],[.617,.165,black],[.647,.151,honey]],10)
    for(let h of [.98,2.134,2.46,2.957]){
       b.cyl(navy,x,y+h,Z,.171,.102,.169,0,10)
       b.cyl(honey,x,y+h+.051,Z,.177,.017,.173,0,10)
    }
    b.box(bark,x,y+2.76,Z,.695,.151,.526,WOOD)
    b.box(teal,x,y+2.663,Z,.512,.067,.426)
    b.box(gilt,x,y+2.625,Z,.529,.032,.447)
    for(const a of pair){
       const m=(u,v,h)=>[x+a*(.034+h),y+2.086+v*.635,Z-d*(.128+u*.736)]
       b.rod(black,m(0,0,0),m(.735,.991,0),.069,.062,WOOD,7)
       fine(b,f=>{
          leafRelief(f,m,[.1,.134],[.936,.919],.167,[teal,navy,gilt],-.018,9,.041)
          flourish(f,(u,v,h)=>m(.243+.72*u,.834-.85*v,.077+h),.017)
       })
    }
    lantern(s,x-.331,y+2.135,Z+d*.438,.789,true,y+2.875)
 }
 b.box(bark,x,y+2.886,z,.343,.282,4.073,WOOD)
 b.box(teal,x,y+3.137,z,.377,.174,4.32)
 for(let d of pair){
    b.box(gilt,x,y+3.137+.079*d,z,.399,.021,4.361)
    b.tube(scarlet,[[x,y+3.272,z],[x,y+3.279,z+d*1.141],[x,y+3.36,z+d*1.812],[x,y+3.761,z+d*2.264]],.109,16,8,.069,WOOD)
    b.tube(gilt,[[x,y+3.36,z],[x,y+3.37,z+d*1.142],[x,y+3.437,z+d*1.806],[x,y+3.832,z+d*2.296]],.038,14,5,.018)
    for(let i=0;i<3;i++)b.egg(gilt,x,y+3.352+i*.113,z+d*(1.316+.341*i),.088,.132,.114,0,8)
 }
 plaque(s,x-.22,y+2.831,z,'栖鸾埠',1.607,.602,-half)
 plaque(s,x+.22,y+2.831,z,'浮生院',1.607,.602,half)
}

// A shell is also the recall horn. Its lips follow the tangent to a
// logarithmic spiral. Aboard or ashore it calls the boat to the same berth.
function conch(s,x,y,z){
 const {b,w,p}=s
 turn(b,x,y,z,[[0,.31,black],[.055,.293,gilt],[.127,.284,teal],[.169,.214,bronze],[.235,.18,navy],
    [.686,.127,bark],[.749,.175,gilt],[.803,.212,teal],[.856,.21,navy],[.889,.309,bronze],[.927,.333,gilt],[.973,.317,navy],[.985,.001,black]],12)
 for(let d of pair)b.tube(gilt,[[x+.23*d,y+.947,z],[x+.332*d,y+1.113,z],[x+.269*d,y+1.244,z]],.028,8,6,.036)
 fine(b,f=>{
    const F=(u,v,r=0)=>{
       const a=PI*(-3.417+4.286*u),R=.026+.311*u**3
       const off=.032+u*.038+.097*u**4+r
       const m=cos(tau*v),n=sin(tau*v)
       return [x+cos(a)*(R+off*m),y+1.279+sin(a)*(R+off*m),z+off*n]
    }
    f.add(surface(87,19,(u,v,i,j)=>{
       const c=i%11===0?0xeea352:j%4===0?0xe3bca3:0xffefd6
       return [...F(u,v),u,v,tint(c,.851+.117*sin(u*47))]
    }),WHITE)
    for(let u of [.719,.816,.906,.953,.999]){
       const path=Array.from({length:19},(_,j)=>F(u,j/18,.006))
       f.tube(u===.999?wire:gilt,path,.013,22,5,.013)
    }
    for(const d of pair)lotusBoss(f,x,y+1.256,z+d*.114,.096,d>0?0:PI)
 })
 point(s,'return-boat',[x,y+1.314,z],'吹螺召舟','Call the ship',r=>w.ship.call?.(),{tolerance:.48,range:2.55,aim:.572})
}
export function eastPort(s){
 const {b}=s,z=pierZ,y=.164,x0=11.396,x1=19.821,D=x1-x0
 ledge(s,x0-.146,.092,z,1.349,3.899,.256)
 boards(s,x0+D*.5,y,z,D,2.962,true)
 pavilion(s,13.057,y,z)
 for(let d of pair){
    const Z=z+1.423*d
    rail(s,13.287,y,Z,5.316,0,4)
    b.box(black,(x0+x1)*.5,y-.263,Z,D,.348,.196,WOOD)
    b.box(teal,(x0+x1)*.5,y-.349,Z+.057*d,D,.079,.182)
    b.box(gilt,(x0+x1)*.5,y-.416,Z+.113*d,D,.031,.089)
    b.box(gilt,(x0+x1)*.5,y+.001,Z-.194*d,D,.011,.024)
    b.rod(bark,[x0+.37,y-3.829,Z],[x1-.262,y-.28,Z],.183,.114,WOOD,9)
    b.rod(gilt,[x0+.37,y-3.985,Z],[x1-.161,y-.413,Z],.061,.042,0,6)
    for(let i=1;i<=4;i++){
       const u=i/5
       b.cyl(black,x0+u*D,y-.169-1.727*(1-u),Z,.089,3.454*(1-u),.089,WOOD,7)
    }
    tie(s,19.343,y,Z,d)
 }
 conch(s,15.991,y,z-1.071)
 // Small cane boundary stakes remain outside the walking line.
 for(let i=0;i<6;i++){
    const u=i/5,X=9.896+.539*sin(u*PI),Z=2.216-u*3.999
    b.cyl(i%2?0xb3b39e:0x929d8e,X,-.031,Z,.632,.114,.617,STONE,8)
    s.pad(X,.029,Z,.567,.574,true)
 }
}
