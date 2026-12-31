import {T,PI,tau,sin,cos,abs,smooth,lerp,vec,col,tint,group,surface,Batch,WHITE} from './base'
import {sweep,plume,side,X,Y,glaze,ice,ivory,ink,jade,deep} from './carving'
import {pair,teal,wire,gilt,bronze,malachite,leafRelief,flourish} from './craft'

const filigree=[0x8a4720,0xf9b657,0xffe5a2,0xc37e26,0xffdc84]
const enamel=[0x163c51,0x0c686d,0x10a29d,0xa4f1ce]
export function phoenix(b,l){
 for(let d of pair){
   const p=pts=>side(pts,d)
   const wing=[[.013,0,.017],[.244,0,.044],[.485,0,.032],[.699,0,-.024],[.917,0,-.169],[1.178,0,-.542]]
   sweep(b,p(wing),[.236,.241,.213,.18,.128,.002],filigree,.478,14,32,[0,0,1])
   // Relief on both cheeks: layered kingfisher feathers, a curled ruyi at
   // the shoulder and a glass bead nested in each arm of the guard.
   for(let face of pair){
      const flip=pts=>p(pts.map(([x,y,z])=>[x,y*face,z]))
      const trim=flip([[.081,.09,.143],[.308,.122,.19],[.571,.104,.167],[.811,.082,.031],[1.023,.061,-.21],[1.176,.007,-.54]])
      sweep(b,trim,[.021,.033,.038,.024,.019,.001],[bronze,ivory,ice,gilt],1,7,22)
      const shoulder=flip([[.117,.079,.013],[.41,.114,.119],[.673,.112,.034],[.914,.082,-.137],[1.173,.006,-.539]])
      sweep(b,shoulder,[.045,.121,.103,.084,.002],enamel,.379,12,24,[0,0,1])
      for(let j=0;j<4;j++){
         const x=.103+.148*j,z=-.054+.009*j
         const ribs=flip([[x,.117,z],[x+.167,.148,z-.061],[x+.294,.14,z-.196],[x+.385,.103,z-.381],[x+.459,.052,z-.578+j*.017]])
         const high=ribs.map(([X,y,z],i)=>[X,y+face*[.013,.035,.042,.024,.001][i],z])
         plume(b,ribs,.088,j===2?filigree:enamel,X,.03,21,.374,12)
         sweep(b,high,[.021,.016,.009,.008,.001],[bronze,wire,ice],.799,6,19)
         for(let r of pair){
           const vs=high.slice(1,4).map(p=>p.slice())
           vs[1][0]+=d*.043*r
           vs[1][2]-=.023*r
           b.tube(r<0?0xd69d52:0xffdf89,vs,.0078,9,4,.002)
         }
      }
      const q=flip([[.097,.012,.389],[.176,.048,.283],[.293,.063,.201],[.466,.078,.23],[.512,.071,.341],[.437,.092,.399],[.356,.084,.328],[.41,.073,.274]])
      sweep(b,q,[.014,.051,.054,.051,.039,.03,.022,.004],filigree,.816,8,25)
      b.egg(0x198783,.423*d,.092*face,.303,.055,.024,.045,0,12)
      l.egg(0xafffe5,.43*d,.113*face,.308,.012,.008,.011,0,8)
      b.tube(wire,flip([[.282,.148,.054],[.493,.151,.116],[.692,.132,.057],[.923,.084,-.127],[1.154,.018,-.51]]),.013,18,6,.002)
      for(let j=0;j<5;j++){
         const x=.49+j*.092,g=.098-.531*(x-.442)**2
         b.egg(j%2?0xe5b46a:0x8beae0,x*d,face*(.152-.121*(x-.49)),g-.052,.012,.014,.022,0,7,0,-d*.62)
      }
   }
 }
 b.egg(0x643722,0,0,0,.361,.168,.382,0,27)
 for(const face of pair){
   b.egg(0x134b50,0,.073*face,0,.312,.118,.336,0,26)
   b.ring(0x986928,0,.129*face,0,.269,.042,PI/2,0,0,40,7)
   b.ring(0xf5d295,0,.153*face,0,.303,.014,PI/2,0,0,44,6)
   for(let i=0;i<12;i++){
     const a=tau*i/12
     leafRelief(b,(u,v,h)=>{
       const angle=a+.23*u
       const r=.208+v*.121
       return [r*sin(angle),face*(.171+.013*sin(v*PI)+h),r*cos(angle)]
     },[0,0],[0,1],.862,[gilt,bronze,wire],.084,7,.018)
     b.egg(i%3?0xb38441:0xfeeca7,.265*sin(a),face*.197,.265*cos(a),.011,.012,.012,0,7)
   }
 }
}
export function echoMesh(w,N){
 if(!w.echoShape){
  const b=new Batch()
  const facets=[-1,-.761,-.277,-.179,-.112,0,.112,.179,.277,.761,1]
  for(let d of [-1,1]){
   b.add(surface(facets.length-1,12,(u,v,i)=>{
     let x=facets[i],h=abs(x),width=.091*(1-.51*v)*(1-.992*smooth(v,.72,1)),y=.023*(1-h**1.53)*(1-v**5)
     const c=h>.8?0xfff8df:h>.7?0xd0edef:h>.21?x<0?0x518fa3:0x7cbacd:h>.147?0xe3b46a:h>.055?0x116578:0x89fffd
     return [x*width,d*y,-1.579*v,u,v,tint(c,h<=.1?1.286:1.034)]
   },d<0),WHITE)
   const pts=side([[0,0,.013],[.111,0,.021],[.22,0,-.013],[.317,0,-.153]],d)
   sweep(b,pts,[.058,.046,.033,.002],[0x6f3c25,0x227583,0xf5cf7a],.554,5,6,[0,0,1])
   for(const face of pair){
     for(let i=0;i<2;i++){
        const u=.036+.058*i
        sweep(b,side([[u,.026*face,.046],[u+.108,.033*face,-.043],[u+.158,.018*face,-.169]],d),[.022,.03,.002],i?enamel:filigree,.51,6,7,X)
     }
     b.tube(0xffca76,side([[.009,face*.022,-.096],[.043,face*.019,-.24],[.022,face*.021,-.419],[.011,face*.021,-.79]],d),.0055,7,4,.001)
   }
  }
  b.rod(0x113447,[0,0,.01],[0,0,.455],.045,.038,0,7)
  for(let i=0;i<5;i++){
   let z=.083+.093*i
   b.rod(i%2?0xc08132:0xffd272,[0,0,z],[0,0,z+.027],.049,.048,0,7)
  }
  b.egg(0xb5722f,0,0,0,.079,.056,.104,0,8)
  for(let d of [-1,1]){
   sweep(b,side([[0,.042,.019],[.112,.044,.074],[.25,.022,.035],[.357,.013,-.122]],d),[.018,.022,.021,.001],[0xae642c,0xf2cf78,ice],.98,5,8)
   sweep(b,side([[0,-.034,.018],[.111,-.041,.056],[.219,-.031,-.037],[.316,-.014,-.144]],d),[.019,.025,.018,.001],[0xbe8746,0xfce09c,0xffecbc],.913,5,8)
  }
  b.egg(0x2ee4e0,0,0,0,.063,.074,.067,0,8)
  b.egg(0xffbf5b,0,0,.481,.068,.06,.066,0,7)
  b.ring(0xffcb76,0,0,.535,.044,.014,PI/2,0,0,8,4)
  w.echoShape=b.geo()
  w.echoFinish=glaze(w,4)
 }
 const o=new T.InstancedMesh(w.echoShape,w.echoFinish,N)
 w.scene.add(o);o.frustumCulled=false
 return o
}

