// A perforated timber spandrel (雀替) locks the tie beam into each post.
// Only the two shallow relief faces join the detail layer. The curved
// load-bearing profile, open apertures and collar are solid in flight.
import {T,PI,tau,sin,cos,WOOD} from './base'
import {wire,gilt,bronze,malachite,teal,pair,leafRelief,jewel,lotusBoss,turn,fine} from './craft'

const base=0x562218,cedar=0x9d3424,edge=0xc07132,stalk=0xa87238,ash=0x4d6b63,green=0x296359
function contour(seq,hole=false){
   const s=hole?new T.Path():new T.Shape()
   s.moveTo(...seq[0])
   for(const a of seq.slice(1)){
      if(a.length===2)s.lineTo(...a)
      else if(a.length===4)s.quadraticCurveTo(...a)
      else s.bezierCurveTo(...a)
   }
   s.closePath()
   return s
}
const bracket=[
 [-.057,.03],[1.69,.03],[1.69,-.042],[1.621,-.05],
 [1.59,-.149,1.506,-.169],[1.427,-.187,1.372,-.16,1.315,-.139],
 [1.183,-.106,1.072,-.278,1.087,-.369],
 [.947,-.458,.756,-.48,.535,-.43],
 [.441,-.412,.399,-.47,.398,-.566],
 [.371,-.612,.314,-.635],
 [.237,-.664,.223,-.764,.199,-.779],
 [.141,-.755,.137,-.682,.067,-.642],
 [-.057,-.642]
]
const open=[
 [[.363,-.17],[.397,-.104,.474,-.074,.551,-.074],[.724,-.074,.818,-.184,.982,-.145],
  [.935,-.201,.75,-.31,.57,-.221],[.484,-.179,.445,-.142,.363,-.17]],
 [[.454,-.235],[.541,-.241,.621,-.319,.721,-.322],[.648,-.381,.563,-.358,.455,-.337],[.406,-.326,.372,-.288,.376,-.249],[.397,-.235,.413,-.231,.454,-.235]],
 [[.81,-.343],[.882,-.319,.923,-.229,.994,-.217],[1.037,-.205,1.049,-.273,1.014,-.306],
  [.984,-.342,.898,-.379,.81,-.343]],
 [[.12,-.358],[.19,-.414,.224,-.427,.283,-.374],[.312,-.419,.279,-.468,.197,-.566],
  [.163,-.511,.101,-.421,.12,-.358]]
]
function cut(c,size,material,arr,holes,depth,bevel){
   const sh=contour(arr)
   sh.holes=holes.map(h=>contour(h,true))
   const g=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelSegments:c.compact?1:2,steps:1,
      bevelThickness:bevel,bevelSize:bevel*.8,curveSegments:c.compact?4:7})
   const p=g.attributes.position
   // Keep the grain aligned with the spanning beam at both ends.
   for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      g.attributes.uv.setXY(i,x*.816+y*.084,y*.887+z*1.337)
   }
   c.add(g.translate(0,0,-.5*depth),material,size)
   g.dispose()
}
function curls(b,d){
   const h=.132
   const face=(x,y,z=0)=>[x,y,d*(h+z)]
   const twist=(line,r,c=gilt,tip=r*.48)=>b.tube(c,line.map(p=>face(...p)),r,line.length*3,6,tip)
   const flower=(a,z,t,n)=>{
      const rise=.0167
      b.rod(0x5b301d,face(a,z,-.004),face(a,z,rise),t*.877,t*.839,0,18)
      b.rod(malachite,face(a,z,rise-.003),face(a,z,rise+.003),t*.852,t*.811,0,18)
      b.ring(stalk,...face(a,z,rise),t*.838,.004,0,0,0,18,6)
      lotusBoss(b,a,z,(h+rise+.0007)*d,t*.806,d>0?0:PI,n)
   }
   // Two different levels of relief. The outer lip remains timber.
   b.rod(malachite,face(.188,-.211,-.018),face(.188,-.211,.011),.149,.142,0,32)
   b.ring(bronze,...face(.188,-.211,.011),.13,.012,0,0,0,30,7)
   b.ring(wire,...face(.188,-.211,.017),.115,.0049,0,0,0,28,5)
   b.frame(...face(.188,-.211,.008),d>0?0:PI,()=>{
      for(let i=0;i<7;i++){
         const a=i*tau/7
         leafRelief(b,(u,v,h)=>[u,v,h],[.024*cos(a),.024*sin(a)],[.104*cos(a+.446),.104*sin(a+.446)],.029,[stalk,bronze,wire],-.005,7,.027)
      }
      jewel(b,0,0,.013,.041,green)
   })
   twist([[1.642,-.013],[1.338,-.048],[1.131,-.063],[.974,-.108],[.803,-.106],[.65,-.062],[.518,-.038],[.396,-.064],[.311,-.098]],.009,edge)
   twist([[.36,-.197],[.492,-.207],[.631,-.263],[.796,-.277],[.982,-.194],[1.119,-.123]],.0129,gilt)
   twist([[1.037,-.351],[.898,-.405],[.737,-.427],[.525,-.394],[.389,-.393],[.321,-.447],[.303,-.521],[.212,-.621],[.195,-.692]],.015,edge,.009)
   twist([[.193,-.624],[.096,-.507],[.082,-.417],[.06,-.348]],.011,teal)
   leafRelief(b,face,[.267,-.567],[.348,-.449],.024,[teal,ash,wire],-.009,7,.021)
   leafRelief(b,face,[1.316,-.064],[1.547,-.119],.016,[green,malachite,ash],.018,12,.019)
   leafRelief(b,face,[1.158,-.119],[1.286,-.069],.016,[teal,malachite,ash],.014,11,.017)
   leafRelief(b,face,[.57,-.253],[.826,-.285],.017,[edge,bronze,wire],.023,10,.019)
   flower(1.113,-.144,.067,5)
   flower(.724,-.338,.046,5)
   for(const [x,y,r]of [[.197,-.702,.023],[.343,-.19,.018],[1.57,-.082,.017]])jewel(b,...face(x,y,.006),r,malachite,d>0?0:PI)
}
function fret(s,d,z){
   const {b}=s
   // The tenons disappear into the top and bottom rails. A pierced
   // inner frame outlines a lozenge on both faces of the beam.
   b.frame(d*1.872,3.555,z,0,()=>{
      const w=1.426,h=.618
      for(let u of pair){
         b.box(base,u*(w/2-.041),0,0,.081,h+.052,.183,WOOD)
         b.box(malachite,0,u*(h*.5-.03),0,w-.087,.063,.186)
         for(let q of pair)b.box(edge,0,u*(h*.5-.062),q*.092,w-.147,.014,.015)
      }
      // A recessed lacquer backing behind the relief screens the bright moon.
      b.box(0x552017,0,0,0,w-.081,h-.063,.063,WOOD)
      for(let q of pair)b.frame(0,0,.031*q,q>0?0:PI,()=>{
         b.box(green,0,0,.029,w-.168,.486,.067)
         b.box(base,0,0,.076,.295,.295,.054,WOOD,0,0,PI/4)
         b.box(bronze,0,0,.106,.263,.263,.025,0,0,0,PI/4)
         b.box(malachite,0,0,.119,.221,.221,.024,0,0,0,PI/4)
         for(let e of pair){
            b.box(edge,.539*e,0,.067,.026,.479,.034)
            for(let k of pair){
               b.box(cedar,e*.344,.183*k,.072,.314,.046,.045,WOOD)
               b.box(base,e*.471,.124*k,.085,.033,.12,.054,WOOD)
               b.box(gilt,e*.411,.072*k,.075,.119,.024,.029)
               b.box(cedar,e*.321,.092*k,.077,.036,.091,.032,WOOD)
               b.box(edge,e*.152,k*.109,.103,.037,.266,.029,0,0,0,e*k*.782)
            }
            b.box(base,.364*e,0,.072,.35,.032,.041,WOOD)
            fine(b,f=>{
               jewel(f,e*.564,0,.087,.047,teal)
               for(let k of pair){
                  leafRelief(f,(x,y,t)=>[e*x,k*y,.086+t],[.218,.018],[.402,.142],.036,[edge,bronze,wire],-.027,7,.021)
               }
            })
         }
         fine(b,f=>lotusBoss(f,0,0,.128,.127,0,8))
      })
   })
}
export function carveGate(s,z,h){
   const {b}=s
   for(const d of pair){
      const x=d*2.649
      turn(b,x,2.281,z,[[0,.235,base],[0,.272,base],[.026,.309,bronze],[.048,.311,gilt],[.061,.298,cedar],[.171,.292,base],[.183,.294,edge],[.203,.27,cedar],[.203,.231,base]],24)
      b.frame(d*2.452,h-1.419,z,d<0?0:PI,()=>{
         cut(b,WOOD,cedar,bracket,open,.248,.012)
         fine(b,f=>{
            for(let q of pair)curls(f,q)
         })
      })
      fret(s,d,z)
      if(d<0)for(let q of pair){
         b.box(edge,0,h-.474,z+q*.268,5.697,.027,.027)
         const face=z+q*.242
         b.box(bronze,0,h-1.332,face,5.186,.023,.02)
         b.box(malachite,0,h-1.234,face,5.094,.147,.013)
         b.box(edge,0,h-1.155,face,5.133,.014,.02)
         for(const e of pair){
            fine(b,f=>f.frame(e*1.851,h-1.231,face+q*.007,q<0?PI:0,()=>{
               for(let i=-2;i<=2;i++){
                  f.box(stalk,i*.227,0,.004,.068,.068,.015,0,0,0,PI/4)
                  f.box(base,i*.227,0,.013,.039,.039,.011,0,0,0,PI/4)
                  if(i!==2)for(let u of pair)f.box(ash,i*.227+.112,.028*u,.006,.16,.012,.015)
               }
            }))
         }
      }
   }
}
