// White magnolia and maidenhair. The fans and petals below are folded
// sheets with a cleft / rolled edge. There are no camera-facing cards.
import {T,PI,tau,half,sin,cos,abs,hypot,pow,max,min,sqrt,col,lerp,tint,rng,vec,surface,WHITE,WOOD,BARK} from './base'
import {stem} from './bough'
import {gilt,wire,leafRelief} from './craft'

function twig(p,a,t,h=0,skew=0){
   return [p[0]+t*sin(a)+skew*cos(a),p[1]+h,p[2]+t*cos(a)-skew*sin(a)]
}
function fan(f,p,a,r,dy,tone){
   // A short petiole widens into a wedge with two unequal lobes.
   const h=sin(a*4.619)*.223
   const g=surface(6,2,(u,v,i,j)=>{
      const w=u*2-1,mid=abs(w),angle=a+w*(v===0?.137:.736)
      const c=abs(w)*.711
      const d=r*(v===0?.032:v*(i===3?.842:1-.048*mid))
      const curl=(i%2?.028:-.047)*v
      const z=dy*v+r*(curl+.136*mid*v*v+.082*sin(u*4.77)*v+h*v+.131*sin(PI*v))
      return [...twig(p,angle,d,z),u,v,tint(tone,(.56+v*.54)*(i%2?1.073:.897))]
   },true)
   f.add(g,WHITE)
}
function flower(f,p,a,r,detail){
   // Nine tepals in three alternating whorls opening from a pink heel.
   const tilt=.387*sin(a*5.61)
   const color=col(0xfff3cb)
   for(let i=0;i<(detail?9:6);i++){
      const u=a+i*tau/3+.793*Math.floor(i/3),layer=Math.floor(i/3)
      const q=surface(2,detail?5:3,(s,t)=>{
         const y=t*r*(.723+layer*.232)
         const d=r*(.046+t*(1-layer*.304)*.869+.171*sin(PI*t))
         const w=2*s-1,lift=pow(sin(t*PI),.566)
         const side=w*r*(.347-.071*layer)*(.161+lift)
         const pt=twig(p,u,d-.099*r*w*w*lift,y+.097*r*w*w*lift,side)
         pt[0]+=tilt*y;pt[2]+=y*.139*cos(a)
         const k=col(0xcb5572).lerp(color,min(1,.169+.916*sqrt(t)))
         return [...pt,s,t,k.multiplyScalar(.976-.079*abs(w))]
      })
      f.add(q,WHITE)
   }
   f.egg(0xf5b840,p[0]+tilt*r*.677,p[1]+r*.666,p[2]+r*.069,r*.154,r*.326,r*.144,0,6)
}
function shade(f,p,a,h,r){
   leafRelief(f,(u,v,k)=>twig(p,a,r*v,h*v+k+.053*sin(PI*v),u),[0,0],[0,1],r*.218,[0x3c833b,0x124530,0x94b85a],0,5,.022)
}
function brushTree({b,f},autumn){
   const random=rng(autumn?937:5961),pollen=rng(617)
   const H=autumn?4.324:3.53
   const point=t=>[(autumn?.101:.142)*sin(t*10.34)+.241*t,t*H,.104*sin(t*11.3)+.151*t]
   const tone=autumn?0x966e41:0x815442
   const trunk=stem(b,[-.091,.051,.123,.215,.36,.43,.55,.64,.811,.926,1.038].map(point),.216,.022,tone,28,12,72,1)
   for(let j=0;j<7;j++){
      const a=tau*j/7,length=random(.511,.876)
      const root=trunk.near(point(.114))
      const end=twig([0,0,0],a,length,-.194)
      stem(b,[root,point(.045),twig([0,0,0],a,length*.49,.039,.102),twig([0,0,0],a,length*.813,-.017),end],.103,.019,tone,7,6,27+j,.616)
   }
   const gold=[0xe59b10,0xffca18,0xffde31,0xe59617,0xffec68,0xefb118,0xd49f14,0xfbe754]
   const count=autumn?12:10
   for(let j=0;j<count;j++){
       const a=j*2.402+.719,h=j/(count-1),s=.362+.574*h
       const origin=trunk.near(point(s))
       const L=(autumn?1.737:1.69)*random(.763,1.041)*(1-.651*h**4)
       const rise=(autumn?1.42:1.173)*random(.776,1.144)
       const P=t=>twig(origin,a,L*t,rise*(t+.147*sin(t*7)),sin(8.19*t)*.104)
       const arm=stem(b,[origin,P(.211),P(.42),P(.68),P(.883),P(1)],.074-.032*h,.014,tone,12,7,27+j,.42)
       for(let k=0;k<6;k++){
          const u=.241+.152*k,p=arm.along(u),w=a+random(.467,1.193)*(k%2?1:-1)
          const h2=random(.32,.637),r=random(.342,.633)
          const q=twig(p,w,r,h2)
          const twig0=stem(f,[p,twig(p,w,r*.337,h2*.465,.043),twig(p,w,r*.791,h2*.627,-.017),q],.029,.006,tone,6,5,j*31+k,.21)
          for(let t=0;t<4;t++){
             const p1=twig0.along(.278+.24*t),dir=w+(t%2?1:-1)*pollen(.643,1.713)
             const tip=twig(p1,dir,t===3?.012:pollen(.079,.211),t===3?.016:pollen(.118,.272))
             if(t<3)f.rod(tone,p1,tip,.012,.005,BARK,5)
             if(autumn){
                const steps=f.compact?7:11
                const start=pollen(0,tau)
                for(let i=0;i<steps;i++){
                   const a=start+i*2.41
                   const shade=gold[Math.floor(pollen(0,gold.length))]
                   fan(f,tip,a,pollen(.146,.348),pollen(-.17,.235),shade)
                }
             }else{
                if(t===3||pollen()<.426)flower(f,tip,dir,pollen(.102,.178),t===3&&!f.compact)
                else{
                   f.egg(0xffe4bf,...tip,.043,.096,.046,0,6,.267,dir,.281)
                   f.egg(0xc9766c,tip[0],tip[1]-.056,tip[2],.036,.066,.037,0,6,.187,dir,.278)
                }
                for(let m=0;m<3;m++)shade(f,p1,dir+2.22*m,pollen(-.082,.148),pollen(.098,.232))
             }
          }
       }
   }
   // Vermilion cords and a pair of tiny blank wood slips.
   for(let j of [0,1]){
      const p=trunk.along(.533+.129*j)
      const x=p[0],y=p[1],z=p[2],a=j?-.814:.938
      f.ring(0xc43b1f,x,y,z,j?.109:.137,.017,half,0,.073,18,6)
      const q=twig(p,a,j?.112:.14)
      f.tube(0xe33a28,[q,twig(q,a,.064,-.097,.021),twig(q,a,.021,-.408,.046)],.008,9,5,.009)
      f.frame(...twig(q,a,.021,-.454,.046),a,f=>{
         f.box(0xffb554,0,-.046,0,.129,.242,.03,WOOD)
         f.egg(gilt,0,.026,.016,.022,.026,.009,0,8)
         f.box(0x963f25,0,-.054,.017,.047,.047,.008,0,0,0,.785)
      })
   }
}
export const ginkgo=kit=>brushTree(kit,true)
export const magnolia=kit=>brushTree(kit,false)
