// 松间一盏 · A walk-through thatched cottage carried by one ink seal.
// +Z faces the visitor. Both ends open. The round windows have real reveals.
import {T,PI,half,tau,sin,cos,hypot,abs,lerp,min,max,vec,col,rng,tint,surface,GLAZE,WOOD,PAVE,WHITE} from './base'
import {pair,gilt,wire,bronze,teal,turn,fine,jewel,lotusBoss,leafRelief,flourish} from './craft'
import {teaSet,kettle,carpet,vessel,cushion,table,book,scroll} from './studio'
import {thatch} from './hayroof'

const warm=0xffb874,sun=0xf1cf87,seam=0x633219,reed=0xdeb965,
 green=0x718c49,cord=0x874726,rattan=0xe8ad57,rose=0xbf4729,pine=0x336658,
 oak=0x9a4e29,elm=0xd78841,sand=0xc3905a,ivory=0xffebbe
export const level=.312
export const teaAt=[-1.525,level+.624,-.061]
export function bamboo(b,f,x,y,z,h,r=.08,off=0,k=5){
   const N=r>.07?12:8
   b.cyl(off?0x94893d:green,x,y+h*.5,z,r,h,r*.855,0,N)
   for(let i=0;i<k;i++){
      const u=(i+.366+.09*sin(5*i+17*x+3*z))/k
      const d=y+h*u,m=r*(1-.145*u)
      f.cyl(0x485c2c,x,d,z,m*1.031,r*.32,m*1.14,0,N)
      f.cyl(0xd2b656,x,d+r*.223,z,m*1.189,r*.117,m*1.14,0,N)
      f.cyl(off?0xeeae4b:0x9da54e,x,d+r*.395,z,m*1.074,r*.261,m*.979,0,N)
      if(r>.065){
        let a=17.9*i+7*x+39*z
        f.egg(0xe1ce76,x+sin(a)*m,d+r*.606,z+cos(a)*m,.017,.025,.008,0,6,0,a,.29)
      }
   }
   if(r>.062)for(let s of [y+.081,y+h-.091]){
      f.cyl(cord,x,s,z,r*1.114,.134,r*1.115,0,N)
      for(let t of [-.05,-.02,.01,.04])f.cyl(sand,x,s+t,z,r*1.212,.021,r*1.22,0,N)
   }
}
export function reedCottage({b,f,s,l}){
   s.box(0xb3a185,0,-.033,0,4.891,.617,4.547,PAVE,0,0,0,2.41,2.22)
   s.box(oak,0,.252,0,4.933,.081,4.592,WOOD)
   for(let i=0;i<20;i++){
      const z=(i-9.5)*.227
      s.box(i%5===1?0xfcb369:i%3===2?0xf0a65f:0xe69a51,0,.293,z,4.899,.038,.224,WOOD,0,0,0,1.682,.284)
      for(let d of pair)f.cyl(0x5f4337,2.393*d,level,z,.019,.004,.018,0,6)
   }
   for(let d of pair){
      const a=d>0?0:PI
      s.frame(0,0,0,a,s=>{
         s.box(0x9c866e,0,-.077,2.472,2.397,.424,.363,PAVE)
         s.box(0xffe0a2,0,.133,2.48,2.474,.053,.413,PAVE)
      })
      f.frame(0,0,0,a,f=>{
         f.box(0x6d5031,0,.204,2.287,4.843,.076,.054,WOOD)
         for(let u of pair){
            f.box(teal,1.728*u,.147,2.316,.922,.036,.021)
            f.box(gilt,1.734*u,.178,2.312,.938,.013,.014)
            for(let k=0;k<7;k++)f.box(sun,u*(1.312+.138*k),.145,2.33,.038,.038,.018,0,0,0,PI/4)
         }
      })
      b.frame(0,0,d*1.911,a,b=>fine(b,f=>front(b,f,l)))
      b.frame(d*2.122,0,0,d*half,b=>fine(b,f=>moonWindow(b,f)))
      for(let v of pair){
         bamboo(b,f,d*2.12,level,1.91*v,2.587,.123,1,6)
         f.box(0x654021,d*2.123,2.754,v*1.91,.436,.15,.364,WOOD)
         f.box(gilt,d*2.123,2.688,v*1.91,.416,.033,.379)
         // The sconce is held on a dedicated projecting strut.
         b.box(0x744123,d*2.11,2.654,v*2.16,.118,.087,.613,WOOD)
         silkLamp(b,f,l,d*2.094,2.26,v*2.353,.16)
      }
      b.box(0x934117,0,2.774,d*1.848,4.876,.113,.149,WOOD)
      b.box(0x8d4323,d*2.14,2.735,0,.194,.178,4.258,WOOD)
      b.box(oak,d*1.439,2.935,0,.154,.143,4.529,WOOD)
   }
   f.rod(0x5c3720,[-2.176,3.063,0],[2.176,3.063,0],.103,.103,WOOD,13)
   belongings(b,f)
   thatch(s,f)
}
// Wall sconce. Raised cap, vertical ribs, copper coins and split tassels.
export function silkLamp(b,f,l,x,y,z,r=.193){
   const g=r/.193
   b.frame(x,y,z,0,b=>{
     const cuts=[[-.226,.117],[-.191,.154],[-.095,.189],[0,.196],[.095,.189],[.191,.154],[.226,.117]]
     b.rod(cord,[0,.242,0],[0,.513,0],.017,.016,0,7)
     for(let d of pair){
       b.cyl(0x92452a,0,d*.219,0,.137,.055,.137,0,12)
       f.frame(x,y,z,0,f=>{
         f.cyl(gilt,0,d*.253,0,.131,.014,.127,0,14)
         f.cyl(teal,0,d*.274,0,.072,.043,.072,0,14)
         f.ring(wire,0,d*.149,0,.17,.006,half,0,0,27,4)
       },g)
     }
     for(let i=0;i<10;i++){
       const a=tau*i/10
       f.frame(x,y,z,0,f=>f.tube(0x903526,cuts.map(([y,r])=>[sin(a)*r,y,cos(a)*r]),.008,8,5,.008),g)
     }
   },g)
   l.frame(x,y,z,0,l=>{
     turn(l,0,0,0,[[-.217,.114,0xc14f29],[-.174,.151,0xfd923d],[-.127,.173,0xffcd69],
        [-.021,.194,0xffef9b],[.127,.172,0xffc457],[.174,.151,0xf38b32],[.217,.114,0xa83313]],20)
   },g)
   f.frame(x,y,z,0,f=>{
      f.rod(0x97321d,[0,-.537,0],[0,-.273,0],.011,.011,0,5)
      f.ring(gilt,0,-.364,0,.068,.013,0,0,0,16,6)
      f.egg(teal,0,-.364,0,.033,.044,.03,0,10)
      for(let i=0;i<9;i++){
         let a=i*tau/9
         f.rod(i%2?0xbd301c:0xf75427,[0,-.482,0],[.044*sin(a),-.684+.021*cos(a*3),.045*cos(a)],.008,.017,0,5)
      }
      f.egg(gilt,0,-.5,0,.033,.032,.034)
   },g)
}
// Openwork rain hat hung over the reading bench, woven in two directions.
function hat(f){
   const at=(a,t,bias=0)=>{
     const r=.04+t*.322
     return [sin(a)*r,.245*(1-t)**1.37+bias+.019*sin(4*a)*t*t,r*cos(a)]
   }
   f.add(surface(38,6,(u,v)=>[...at(u*tau,1-v),u,v]),sand)
   f.cyl(oak,0,.238,0,.051,.022,.038,0,13)
   for(let i=0;i<26;i++)f.tube(0xffce79,Array.from({length:6},(_,j)=>at(i*tau/26,j/5,.006)),.003,6,4,.005)
   for(let i=0;i<=9;i++)f.tube(i===9?cord:i%2?sun:elm,Array.from({length:34},(_,j)=>at(tau*j/33,.1+i*.1,.009)),i===9?.016:.004,37,5)
   f.tube(rose,[[-.13,.033,.126],[-.079,.012,.441],[.081,.012,.416],[.143,.081,.113]],.008,11,5)
}
function scrollNook(b,f){
   // A low ta with a curving rail, textile seat, two drawers and a bolstered head.
   b.contact?.(0,.003,0,3.127,1.499,.57,true)
   b.box(0x633c22,0,.268,0,2.238,.312,.846,WOOD)
   for(let d of pair){
     b.box(elm,0,.278+.154*d,0,2.362,.094,.929,WOOD)
     f.box(gilt,0,.275+.142*d,.471,2.315,.012,.014)
     for(let a of pair){
        const x=d*1.077,z=a*.389
        b.box(0x6a391c,x,.163,z,.099,.326,.097,WOOD)
        f.box(teal,x,.063,z,.109,.041,.11)
        f.box(gilt,x,.096,z,.115,.014,.116)
        if(a>0)b.cyl(elm,x,.571,z,.046,.244,.048,WOOD,11)
     }
     const u=d*.506
     f.box(oak,u,.278,.432,.979,.184,.034,WOOD)
     f.box(sun,u,.278,.454,.859,.133,.009)
     f.box(pine,u,.278,.463,.833,.105,.011)
     f.egg(0xd89c41,u,.288,.481,.049,.048,.016)
     f.ring(0xffcb71,u,.256,.522,.041,.009,0,0,0,14,5)
     const arc=[1.078*d,.693,.391]
     b.tube(0x743a1d,[arc,[d*1.076,.767,.236],[d*1.076,.765,-.163],[d*1.076,.833,-.395]],.047,9,7,.038,WOOD)
     f.egg(gilt,...arc,.046,.054,.046)
     for(let j=0;j<6;j++)f.cyl(0x975731,d*1.081,.601,-.321+j*.113,.018,.318,.019,0,6)
   }
   b.box(oak,0,.658,-.403,2.19,.418,.082,WOOD)
   b.rod(elm,[-1.139,.869,-.401],[1.139,.869,-.401],.054,.054,WOOD,10)
   f.box(gilt,0,.674,-.353,1.924,.241,.027)
   f.box(pine,0,.674,-.331,1.876,.201,.026)
   for(let d of pair)flourish(f,(u,v,h)=>[d*(.174+.683*u),.649+.276*v,-.309+h],.01,rattan,sun)
   lotusBoss(f,0,.68,-.29,.089)
   const sections=[[-.41,.506],[-.402,.553],[-.319,.592],[0,.607],[.334,.589],[.402,.55],[.406,.498],[.397,.458]]
   f.add(surface(30,7,(u,v,i,j)=>{
     const a=u*2-1,[z,y]=sections[j],shrink=.079*a**12
     return [a*1.003,y-shrink+.011*cos(21*a+v*6)*abs(a)**2,z*(1-.07*a**6),u,v,tint(0x218789,.694+.287*sin(PI*v)+.151*cos(12*u))]
   },true),WHITE)
   for(let i of [0,.25,.5,.75,1]){
     const a=i*1.817-.91
     for(let t of [-.018,.018])f.tube(sun,sections.map(([z,y])=>[a+t,y-.076*a**12+.014,z*(1-.07*a**6)]),.006,10,5)
   }
   f.rod(0xe1a45a,[.739,.671,-.321],[.739,.671,.329],.133,.133,0,22)
   for(let d of pair){
     f.rod(0x883a25,[.739,.671,d*.317],[.739,.671,d*.349],.14,.131,0,19)
     f.rod(0xfbd47a,[.739,.671,d*.346],[.739,.671,d*.359],.115,.096,0,19)
     f.rod(pine,[.739,.671,d*.358],[.739,.671,d*.367],.089,.082,0,17)
   }
   lotusBoss(f,.739,.671,.372,.075)
   f.frame(-.39,.604,.061,-.123,f=>book(f,.447,.296,.041,5))
   f.frame(-.434,.651,.055,.038,f=>book(f,.463,.311,.054,3))
   f.frame(-.466,.761,.072,-.361,f=>scroll(f,.517,.061,rose))
}
function flowers(f){
   vessel(f,0,0xe5913b)
   for(let v=0;v<4;v++){
      const a=v*2.27,h=1.834+sin(15*a)*.254
      const p=(t,s=0)=>[sin(a+s)*t**1.4*.683,.918+h*.536*t,cos(a+s)*t**1.242*.521]
      f.tube(0x345427,[p(0),p(.25),p(.6),p(1)],.019,8,5,.012)
      for(let j=0;j<4;j++){
         const u=.297+j*.195,[x,y,z]=p(u)
         leafRelief(f,(X,Y,h)=>[x+sin(a+1.62)*X,y+Y+h,z+cos(a+1.62)*X],[0,0],[j%2?.318:-.321,.206],.073,[0x487829,0x22582c,0x92a349],-.041,6,.032)
      }
      const [x,y,z]=p(1)
      f.egg(gilt,x,y+.041,z,.065,.056,.068,0,8)
      for(let i=0;i<7;i++){
         const u=i*tau/7
         f.egg(i%2?0xffc4a3:0xff8b89,x+sin(u)*.112,y+.069,z+cos(u)*.112,.071,.025,.101,0,7,-.322,u)
      }
   }
}
function belongings(b,f){
   f.frame(0,level+.004,0,0,f=>carpet(f,1.857,3.529,0x913c2f))
   b.frame(teaAt[0],level,teaAt[2],half,b=>table(b,2.093,.795,.624,1))
   f.frame(...teaAt,half,f=>{
      teaSet(f)
      f.frame(-.684,.006,-.096,0,flowers,.348)
      f.frame(.709,.006,.196,-.034,f=>book(f,.329,.173,.041,1))
      f.frame(.68,.057,.222,.087,f=>book(f,.293,.15,.029,3))
   })
   for(let d of pair){
      f.frame(-.687,level+.018,d*.56,-.011,f=>cushion(f,.299,d===1?0x19756b:0xb63e27))
      b.frame(-1.652,level,1.426*d,0,b=>vessel(b,d===1?1:0,d===1?0x329b91:0xf1a247),.546)
   }
   b.frame(1.552,level,0,-half,b=>fine(b,f=>scrollNook(b,f)))
   // Wall-hung hat: convert local +Y cone axis into the room-facing axis.
   const old=f.matrix
   f.frame(1.964,1.96,1.366,-half,f=>{
      f.matrix=f.matrix.clone().multiply(new T.Matrix4().makeRotationX(half))
      hat(f)
   })
   f.matrix=old
}
function panels(b,f,W,H,y,z,n){
   b.box(0xb6693a,0,y,z,W,H,.107,WOOD,0,0,0,W,H)
   for(let sign of pair){
     for(let d of pair)f.box(teal,0,y+d*(H*.5-.074),z+sign*.064,W,.064,.042)
     const a=W/n
     for(let i=0;i<n;i++){
       const x=a*(i+.5)-W*.5,L=(a-.109)*.5,Q=H*.5-.159
       f.box(0x6b3625,x,y,z+sign*.057,a-.069,H-.22,.019,WOOD)
       f.box(0xe19a54,x,y,z+sign*.069,a-.112,H-.275,.012,WOOD)
       for(let d of pair){
         f.box(sun,x+d*L,y,z+sign*.083,.019,Q*2+.022,.019)
         f.box(rattan,x,y+d*Q,z+sign*.083,2*L,.023,.019)
       }
       f.box(0x453522,x,y,z+sign*.088,.158,.158,.017,0,0,0,PI/4)
       f.box(0xd59438,x,y,z+sign*.097,.119,.119,.011,0,0,0,PI/4)
       f.box(teal,x,y,z+sign*.104,.084,.084,.012,0,0,0,PI/4)
       f.egg(0xffdc87,x,y,z+sign*.118,.027,.027,.016,0,6)
     }
   }
   for(let d of pair)b.box(0x69351e,0,y+d*H*.5,z,W+.019,.078,.191,WOOD)
}
function front(b,f,l){
   b.box(0xab5d2f,0,2.653,0,4.506,.222,.186,WOOD)
   f.box(0x2b544b,0,2.638,.102,4.39,.116,.053)
   for(let d of pair){
      b.box(elm,0,2.653+d*.115,0,4.633,.043,.214,WOOD)
      bamboo(b,f,1.081*d,level,0,2.29,.098)
      b.frame(1.607*d,0,0,0,b=>fine(b,f=>{
          panels(b,f,.951,.719,.733,0,2)
          for(let n of pair)b.box(elm,n*.419,1.842,0,.081,1.426,.122,WOOD)
          for(let i=-2;i<=2;i++)f.box(0x783c21,i*.142,1.827,0,.028,1.438,.063,WOOD)
          for(let i=0;i<=4;i++){
             f.box(0x854a26,0,1.215+.314*i,0,.833,.042,.071,WOOD)
             if(i===4)continue
             for(let x of [-.284,0,.284])f.box(sand,x,1.372+i*.314,0,.162,.162,.026,0,0,0,PI/4)
          }
          for(let a of pair)for(let i of [0,1]){
             f.box(gilt,0,1.163+1.326*i,.059*a,.786,.026,.034)
          }
      }))
      // Wooden ears under the beam, not stretched across the doorway.
      f.frame(d*.991,2.53,.097,d>0?PI:0,f=>{
        f.box(oak,.077,-.055,0,.286,.117,.119,WOOD)
        f.tube(elm,[[0,-.317,0],[.041,-.173,0],[.159,-.093,0],[.396,-.032,0]],.042,10,6,.038,WOOD)
      })
      f.frame(d*1.598,2.63,.148,0,f=>lotusBoss(f,0,0,0,.102))
   }
   // A rolled blind with two silk ties. Loose bottom slats cast narrow stripes.
   f.rod(sand,[-.971,2.482,.124],[.971,2.482,.124],.096,.096,0,16)
   for(let i=0;i<18;i++){
     const a=tau*i/18,y=2.482+sin(a)*.099,z=.124+cos(a)*.099
     f.rod(i%2?0xf6ca6b:0xba7e36,[-.923,y,z],[.923,y,z],.017,.017,0,6)
   }
   for(let i=0;i<5;i++){
      f.box(i%2?reed:0xf7ba65,0,2.398-i*.03,.209,1.857,.026,.021)
   }
   for(let d of pair){
     for(let x of [.838,.873])f.ring(rose,d*x,2.482,.124,.118,.013,0,half,0,19,5)
     for(let x of [.11,.511,.863])f.box(cord,x*d,2.333,.224,.012,.167,.014)
     f.box(cord,d*.863,2.196,.232,.014,.195,.014,0,0,0,d*.127)
     f.egg(0x179983,d*.876,2.108,.231,.031,.042,.031,0,9)
     f.cyl(rose,d*.876,2.01,.231,.039,.137,.018,0,8)
     f.cyl(gilt,d*.876,2.071,.231,.024,.025,.024,0,8)
   }
}
function moonWindow(b,f){
   panels(b,f,3.788,.718,.732,0,7)
   // Build the four spans from the round opening out to a rectangle.
   const R=.665,X=1.873,Y=.749,H=1.855
   for(let d of pair){
      b.add(surface(64,1,(u,v)=>{
         const a=u*tau,x=sin(a),y=cos(a)
         const len=lerp(R,min(X/max(.000001,abs(x)),Y/max(.000001,abs(y))),v)
         return [x*len,H+y*len,d*.056,.384*x*len,.747*y*len]
      },d===-1),0xf7d899)
      b.ring(oak,0,H,.062*d,R,.063,0,0,0,49,7)
      f.ring(sun,0,H,.112*d,R-.007,.017,0,0,0,49,5)
      f.ring(pine,0,H,.059*d,R+.087,.016,0,0,0,48,5)
      for(let a of pair)f.frame(a*1.262,H,d*.063,d>0?0:PI,f=>{
         // Carved bamboo and a distant bird on the lime plaster.
         for(let i of [-1,0,1]){
           const xx=i*.193
           f.tube(pine,[[xx-.184,-.656,0],[xx-.11,-.361,0],[xx+.04,.061,0],[xx+.139,.333,0],[xx+.181,.678,0]],.012,7,5,.007)
           for(let j=0;j<3;j++){
             const x=xx+.142*j-.128,y=-.331+.33*j-.061*i
             for(let v of pair)leafRelief(f,(u,v,h)=>[u,v,h+.004],[x,y],[x+v*(.191+.045*j),y+.179-.107*v],.025,[green,0x215d50,0x56855d],-.046,5,.007)
           }
         }
         for(let e of pair)f.box(oak,.508*e,0,.019,.048,1.488,.049,WOOD)
      })
   }
   b.add(surface(48,1,(u,v)=>[R*sin(tau*u),H+R*cos(tau*u),(v-.5)*.121]),seam)
   // A sparse hexagonal grille. Open panes stay transparent from either side.
   for(let d of pair){
      for(let i=-1;i<=1;i++){
        const x=d*(.432+.083*(1-abs(i))),y=H+i*.254
        f.rod(oak,[x-.076,y-.119,0],[x+.076,y+.119,0],.019,.019,0,6)
        f.rod(oak,[x+.076,y-.119,0],[x-.076,y+.119,0],.019,.019,0,6)
      }
      for(let i of pair){
        f.box(0x783723,d*.451,H+.128*i,0,.207,.038,.061,WOOD)
        f.egg(gilt,d*.451,H+.128*i,.032,.026,.024,.012,0,6)
      }
      f.box(sand,0,H+.523*d,0,.774,.028,.044)
      b.box(oak,0,1.149+1.454*(d+1)*.5,0,3.899,.103,.228,WOOD)
   }
}
