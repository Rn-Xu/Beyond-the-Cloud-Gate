// Fitted market aprons, hexagonal pavers and garden work on the back
// of the tortoise. All furniture is outside the main walking lanes.
import {T,PI,tau,half,sin,cos,abs,hypot,min,max,sqrt,clamp,smooth,lerp,surface,vec,col,tint,rng,group,mesh,flat,lit,Batch,GLAZE,WOOD,STONE,WHITE,PAVE,MOSS} from './base'
import {pair,turn,wire,gilt,bronze,malachite,teal,cream,weld,leafRelief,flourish,lotusBoss,jewel} from './craft'
import {sweep,Y,X,ramp,plume} from './carving'
const ochre=0xaf6326,brick=0x993128,umber=0x592521,jade=0x39856f,navy=0x133447,celadon=0xaccf98,reed=0xb6a557
function tiles(s){
 const {b,pad}=s,R=.614,dz=R*1.5,dx=R*sqrt(3)
 const rand=rng(171233)
 for(let j=-14;j<=14;j++){
    const z=j*dz
    const a=sqrt(max(0,1-(z/13.272)**2))*11.683
    let left=222,right=-222
    for(let i=-12;i<=12;i++){
       const x=(i+.5*(j%2))*dx
       if(abs(x)>a)continue
       left=min(x,left);right=max(x,right)
       if(abs(x)<4.126&&abs(z)<11.119||abs(x)>4.868&&abs(x)<10.11&&z> -3.48&&z<4.228)continue
       const k=(abs(i)+3*j)%3
       const c=tint(k?0x9caca5:0xa5b4a1,rand(.817,1.076))
       b.cyl(c,x,.001,z,R-.008,.079,R-.021,STONE,6,.54,.51)
       if(rand()>.81)b.cyl(0xaa7942,x,.043,z,.046,.007,.029,0,6)
       if(abs(x)>a-dx*1.52){
          b.ring(0xc99556,x,.038,z,R-.061,.013,half,0,PI/6,6,4)
          b.ring(0x94815f,x,.039,z,R-.114,.008,half,0,PI/6,6,4)
       }
    }
    if(right>=left)pad((right+left)*.5,.041,z,(right-left+dx-.008)*.5,dz*.498)
 }
 // Round off the outer edge with an inset gilt key, interrupted at the two entrances.
 for(let d of pair){
    const ellipse=(u,z=0,h=.013)=>[d*(12.235+z)*cos(u),h,(14.591+z)*sin(u)]
    for(let k=0;k<2;k++){
       const ps=Array.from({length:61},(_,i)=>ellipse((i/60-.5)*2.614,k*.116,.014))
       b.tube(k?gilt:teal,ps,k?.016:.042,65,6)
    }
    for(let k=-6;k<=6;k++){
       const [x,y,z]=ellipse(k*.182,.114)
       b.cyl(teal,x,.021,z,.25,.045,.24,0,8)
       b.cyl(gilt,x,.044,z,.173,.019,.152,0,8)
       b.cyl(0x55968a,x,.057,z,.105,.016,.09,0,6)
    }
 }
}
function frames(s,d){
 const {b}=s
 const X=d*7.406,Z=.318,y=.209
 for(let side of pair){
    const base=Z+side*4.637
    b.box(malachite,X,.104,base,6.66,.168,.092)
    b.box(gilt,X,.169,base,6.665,.03,.117)
    b.box(ochre,X,.06,base,6.702,.041,.167)
    for(let k=0;k<5;k++){
       const x=X+(k-2)*1.539
       b.box(0x9e7436,x,.139,base,.156,.141,.148)
       jewel(b,x,.145,base+.079*side,.048,teal,side>0?0:PI)
    }
    const x=X+3.312*side
    b.box(0x66321f,x,.104,Z,.082,.179,9.242)
    b.box(gilt,x,.17,Z,.094,.027,9.233)
    b.box(0x987342,x,.06,Z,.135,.067,9.372)
    for(let k=-3;k<=3;k++)b.box(teal,x,.107,Z+1.411*k,.132,.134,.123)
 }
 // Panelled belly-band beneath the eaves, including corner brackets.
 b.detail.frame(X+d*3.023,d>0?.411:.064,Z,half*d,f=>{
    for(let i=-3;i<=3;i++){
       const x=i*1.111
       f.frame(x,0,0,0,()=>{
          f.box(umber,0,3.425,0,1.074,.291,.116,WOOD)
          f.box(gilt,0,3.54,.058,1.079,.026,.02)
          f.box(gilt,0,3.307,.058,1.079,.026,.02)
          for(let r of pair)flourish(f,(u,v,h)=>[r*(u*.442+.062),3.383+.246*v,.089+h],.014,gilt)
          jewel(f,0,3.426,.082,.093,teal)
       })
    }
 })
}
function urn(b,K,c){
 const base=K===0?navy:0x1f5d56
 turn(b,0,0,0,[[.011,.352,bronze],[.041,.389,gilt],[.068,.327,base],[.109,.329,c],[.166,.415,base],[.434,.512,c],[.539,.516,base],[.571,.491,gilt],[.594,.447,teal],[.641,.481,bronze],[.687,.489,gilt],[.706,.448,wire],[.693,.394,base],[.587,.39,base],[.583,.005,0x3e3924]],24)
 b.cyl(0x514032,0,.577,0,.398,.048,.398,MOSS,23)
 for(let k=0;k<12;k++){
    const a=k*tau/12
    b.frame(0,0,0,a,()=>{
       b.egg(k%2===0?gilt:wire,0,.513,.516,.028,.028,.021,0,7)
       const map=(u,v,h)=>[u,.11+v*.386,.376+v*.119+.057*sin(v*PI)+h]
       leafRelief(b,map,[0,.109],[0,.914],.082,[c,malachite,gilt],0,8,.031)
    })
 }
}
function reedFan(b,rand,h,n){
 for(let k=0;k<n;k++){
    const H=h*rand(.643,1.178),Y=.586,u=rand(-.224,.223),v=rand(-.207,.209),bend=rand(-.214,.212)
    const P=t=>[u*(1+1.159*t),Y+H*t,v*(1+.617*t)+bend*t*t]
    for(let j=0;j<5;j++){
       const t=j/5,U=P(t),a=P(t+.2),D=P(t+.014),r=.024*(1-t*.5)
       b.rod(k%2?0x4b713b:0x728846,U,a,r,r*.95,0,7)
       b.rod(reed,U,D,r*1.299,r*1.174,0,7)
       if(j<2)continue
       const angle=rand(0,tau)
       b.frame(...U,angle,()=>{
          const len=rand(.215,.457)
          b.rod(0x4c7941,[0,0,0],[len,.221,0],.012,.004,0,5)
          for(let m=0;m<3;m++){
             const d=m%2===0?1:-1,w=rand(.177,.351)
             const P=(u,v,r)=>[len*(m+1)/4+w*u,.218*(m+1)/4+.117*sin(PI*u)-.181*u*u+.341*v,d*(u*w*.653+v)+r]
             leafRelief(b,P,[0,0],[1,0],.124,[0x6ba442,0x19563f,0xa1c154],.185,6,.012)
          }
       })
    }
 }
}
function osmanthus(b,f,rand,d){
 const color=[0x50241c,0x834427,0xb36f3a,0x61301c]
 const twig=(P,r)=>sweep(b,P,r,color,.913,8,13,X,.163)
 twig([[0,.573,0],[d*.096,.846,-.118],[-d*.091,1.148,.032],[-d*.124,1.398,-.082],[d*.092,1.851,.066],[0,2.316,0]],[.104,.082,.091,.052,.031,.006])
 for(let k=0;k<8;k++){
    const a=k*2.401
    const r=.53-.298*k/8,h=1.566+.118*k
    const x=sin(a)*r,z=cos(a)*r
    const Y=h-.416
    twig([[-.064*d,Y,0],[x*.424,Y+.049,z*.571],[x*.792,Y+.23,z*.794],[x,h,z]],[.038,.026,.014,.006])
    for(let m=0;m<5;m++){
       const bend=a+m*tau/5,L=rand(.148,.371),X=x+sin(bend)*L,Z=z+cos(bend)*L,A=h+rand(-.102,.214)
       b.rod(0x6c3a28,[x*.843,h-.081,z*.884],[X,A,Z],.015,.006,0,5)
       const sprig=(u,v,H=0)=>[X+sin(bend)*u+cos(bend)*v,A+.28*u+.042*sin(9*u)+H,Z+cos(bend)*u-sin(bend)*v]
       for(let l=0;l<8;l++){
          const t=l*tau/8,L=rand(.173,.33)
          leafRelief(f,sprig,[.003,.002],[L*sin(t),L*cos(t)],L*.276,[l%3===0?0x40804d:0x91ae47,0x255943,l%2?0x69983f:0xc1d875],.016,5,.037)
       }
       for(let k=0;k<3;k++){
          const v=rand(-.118,.116),u=rand(.046,.186)
          const [xx,yy,zz]=sprig(u,v,.024)
          for(let l=0;l<4;l++){
             const ang=l*half
             f.egg(l%2?0xffc04e:0xffdb76,xx+.024*sin(ang),yy-.019,zz+.024*cos(ang),.02,.029,.024,0,5)
          }
          f.egg(0xc35413,xx,yy-.042,zz,.021,.019,.021,0,5)
       }
    }
 }
}
function greenery(s){
 const {b,solid}=s,rand=rng(7109)
 for(let d of pair){
    for(let [x,z,k] of [[5.632,6.067,0],[d>0?5.863:5.051,-5.819,1],[11.761,2.811,1],[11.341,-3.159,1]]){
       const X=x*d,y=s.support(X,z,.182)??.006
       b.frame(X,y,z,d*.412,()=>{
          b.contact(0,.003,0,2.076,1.975,.381)
          urn(b,k,k?0x258a83:0x204c6d)
          if(k)b.detail.frame(X,y,z,d*.412,f=>reedFan(f,rand,k===1?1.715:2.012,5))
          else b.detail.frame(X,y,z,d*.412,f=>osmanthus(b,f,rand,d))
       })
       solid(X,y,z,.465,.711,.465,true)
    }
 }
}
export function fairground(s){
 tiles(s)
 for(let d of pair)frames(s,d)
 greenery(s)
}
