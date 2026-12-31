// Octagonal palanquin lamp on the back of the hermit crab. A rotating
// celestial pearl is visible behind sliding brass shutters on all sides.
import {T,PI,tau,half,abs,min,max,pow,sin,cos,vec,group,surface,lit,flat,tint,col,smooth,lerp,Batch,WHITE} from './base'
import {wire,gilt,turn,pair,flourish,lotusBoss,leafRelief,jewel} from './craft'
import {sweep,side,Y} from './carving'
const bronze=0xb56921,rust=0x893325,red=0xd74824,emerald=0x105859,teal=0x199284,
    blue=0x153965,lake=0x1e6175,ink=0x11233d,milk=0xfff0c3,warm=0xffb643
const m=PI/4,n=8
function roof(b,l,y,R,scale=1){
 const base=(i,u,v,h=0)=>{
   const a=m*i,d=2*u-1,p=abs(d)
   const r=R*(1-.919*v)
   const x=d*r*.414214,z=r
   const H=scale*(.348*v*(.621+.379*v)+(.137*(1-v)+.064*(1-v)**2)*p**4)
   return [sin(a)*z+cos(a)*x,y+H+h,cos(a)*z-sin(a)*x]
 }
 for(let i=0;i<n;i++){
   const F=(u,v,h)=>base(i,u,v,h)
   b.add(surface(11,8,(u,v,k)=>{
      const h=k%2?.008:-.011
      return [...F(u,v,h),u,v,tint(k%2?lake:blue,1-.183*v)]
   },true),WHITE)
   for(let k=0;k<6;k++){
      const u=(k+.467)/6
      b.tube(i%2===0?0x266877:0x2b7682,Array.from({length:6},(_,j)=>F(u,j*.199,.009)),.014,7,5,.004)
      b.egg(gilt,...F(u,-.002),.021,.021,.022,0,6)
   }
   // The underside is closed around the supporting bracket ring.
   b.add(surface(10,4,(u,v)=>[...F(u,v,-.056),u,v,tint(v>.28?rust:bronze,.836)]),WHITE)
   b.add(surface(10,1,(u,v)=>[...F(u,.001,-.057+v*.061),u,v,v?wire:rust]),WHITE)
   for(let h of [-.043,.006])b.tube(h>0?gilt:wire,Array.from({length:13},(_,j)=>F(j/12,0,h)),.012,12,5)
   const tip=F(0,-.081,.086),ribs=Array.from({length:7},(_,j)=>F(0,j/6,.029))
   sweep(b,[tip,...ribs],[.002,.027,.021,.019,.016,.014,.01,.013],[milk,gilt,bronze,wire],.876,7,14)
   for(let k=0;k<3;k++){
      const a=F(0,.098+k*.141,.061)
      b.egg(k?gilt:wire,...a,.022,.029,.022,0,6)
   }
   // Suspended clappers on the long tips only.
   if(R>.45){
     const [x,Y,z]=F(.002,0,-.063)
     b.rod(bronze,[x,Y,z],[x,Y-.167,z],.009,.009,0,5)
     turn(b,x,Y-.168,z,[[-.111,.059,gilt],[-.097,.061,wire],[-.073,.049,rust],[-.013,.041,gilt],[.011,.019,wire]],9)
     l.egg(warm,x,Y-.129,z,.019,.028,.019,0,7)
     for(let d of pair)b.egg(d>0?rust:red,x+.008*d,Y-.196,z,.011,.058,.012,0,6,0,0,-.096*d)
   }
 }
}
function shutters(parent,mat){
 const pieces=[]
 for(let i=0;i<8;i++){
    const frame=group(parent);frame.rotation.y=i*m
    for(const sign of pair){
      const hinge=group(frame,.151*sign,.191,.392)
      const b=new Batch()
      for(let x of [-.132,-.009])b.box(bronze,x*sign,0,0,.017,.388,.026)
      for(let y of [-.198,-.133,.134,.198])b.box(gilt,-.071*sign,y,0,.148,.017,.026)
      for(let s of pair)for(let v of pair){
         const a=[-.071*sign,.131*v,.004],B=[(-.071+.053*s)*sign,0,.004]
         b.rod(wire,a,B,.009,.009,0,5)
      }
      b.box(0xa53e20,-.071*sign,0,.006,.044,.044,.028,0,0,0,PI/4)
      b.egg(wire,-.071*sign,0,.032,.014,.014,.014,0,6)
      b.draw(hinge,mat);pieces.push([sign,hinge])
    }
 }
 return pieces
}
export function palace(p,mat){
 const root=group(p,0,2.918,-.838),b=new Batch(),l=new Batch()
 root.name='螺君 · 八宝灯楼'
 turn(b,0,0,0,[[-.221,.35,teal],[-.157,.461,emerald],[-.118,.471,gilt],[-.076,.542,rust],[-.041,.553,bronze],[-.017,.633,wire],[.034,.659,red],[.048,.638,bronze],[.067,.571,teal],[.069,.012,blue]],8)
 turn(b,0,0,0,[[.084,.516,wire],[.106,.48,bronze],[.129,.453,red],[.172,.451,emerald],[.185,.442,gilt],[.186,.012,milk]],8)
 for(let i=0;i<8;i++){
    const a=m*(i+.5)
    b.frame(0,0,0,a,()=>{
      turn(b,0,0,.421,[[.174,.043,bronze],[.194,.059,gilt],[.248,.043,rust],[.269,.033,red],[.577,.033,rust],[.594,.044,gilt],[.657,.064,wire]],9)
      b.box(red,0,.648,.427,.142,.036,.114)
      b.box(gilt,0,.684,.462,.187,.039,.148)
      b.box(emerald,0,.717,.427,.201,.034,.141)
      for(const d of pair){
         const start=[0,.538,.429],end=[.129*d,.698,.557]
         b.rod(0xb8441e,start,end,.018,.026,0,6)
      }
      b.rod(gilt,[0,.723,.372],[0,.839,.571],.022,.024,0,7)
      turn(b,0,0,.539,[[.033,.023,gilt],[.12,.027,rust],[.133,.036,wire],[.16,.012,bronze]],8)
      b.egg(wire,0,.162,.539,.023,.028,.023,0,7)
      b.box(rust,0,-.137,.405,.117,.133,.102)
    })
    b.frame(0,0,0,i*m,()=>{
       b.box(rust,0,.694,.402,.353,.068,.05)
       b.box(gilt,0,.642,.412,.343,.028,.041)
       b.box(emerald,0,.625,.418,.342,.019,.035)
       b.box(gilt,0,.169,.399,.36,.03,.04)
       b.box(emerald,0,.11,.539,.379,.014,.014)
       b.box(emerald,0,.132,.539,.379,.009,.009)
       for(let k=-1;k<=1;k++)b.box(wire,k*.086,.079,.532,.009,.066,.013)
       for(let d of pair)flourish(b,(u,v,h)=>[d*(.048+u*.172),.688+.12*v,.439+h],.006)
    })
 }
 for(let d of pair)for(let h of pair){
    const x=d*.456,z=.346*h
    turn(b,x,0,z,[[-.482,.061,bronze],[-.356,.081,gilt],[-.248,.069,emerald],[-.147,.089,gilt],[-.079,.111,bronze],[-.05,.117,wire]],8)
    b.rod(gilt,[d*.451,-.311,h*.399],[d*.561,-.111,h*.154],.018,.034,0,7)
 }
 turn(b,0,0,0,[[.619,.47,blue],[.722,.494,rust],[.803,.346,bronze]],8)
 roof(b,l,.733,.731)
 turn(b,0,0,0,[[.976,.179,bronze],[1.038,.143,wire],[1.084,.118,red],[1.121,.131,gilt],[1.162,.071,milk],[1.267,.044,bronze],[1.308,.002,gilt]],12)
 for(let k=0;k<8;k++)b.frame(0,1.142,0,tau*k/8,()=>{
    b.egg(k%2?teal:wire,0,.049,.063,.041,.087,.044,0,7,.371)
 })
 l.egg(warm,0,1.271,0,.064,.087,.066,0,12)
 b.draw(root,mat)
 const flame=flat(WHITE,{vertexColors:true,side:T.DoubleSide}),ember=group(root,0,.401,0),c=new Batch(),d=new Batch()
 l.egg(warm,0,.379,0,.061,.119,.06,0,11)
 l.draw(root,flame)
 d.egg(0xffcd54,0,0,0,.183,.156,.181,0,20)
 d.egg(0xfff9c6,0,.089,0,.156,.129,.157,0,17)
 for(let i=0;i<3;i++){
    c.ring(i?gilt:wire,0,0,0,.211+.034*i,.011,half+i*.283,i*.782,i*.431,32,6)
    d.egg(i===2?milk:0xff7134,.196*cos(i*2.1),.032,.201*sin(i*2.1),.042,.039,.043,0,9)
 }
 c.draw(ember,mat);d.draw(ember,flame)
 const shuttersAt=shutters(group(root,0,.208,0),mat)
 return {root,flame,ember,shuttersAt,pose(t,f){
    const open=smooth(f,.018,.986)
    flame.color.setRGB(.791+open*1.739,.49+open*.941,.077+open*.934)
    ember.rotation.y=.674*t+open*2.144
    ember.position.y=.394+.018*sin(1.918*t)
    ember.scale.setScalar(.841+.116*open+.046*sin(3*t))
    for(const [sign,o] of shuttersAt)o.rotation.y=sign*open*1.141
 }}
}
