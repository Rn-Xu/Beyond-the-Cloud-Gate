import {T,PI,tau,sin,cos,abs,smooth,lerp,vec,col,tint,group,surface,Batch,WHITE} from './base'
import {sweep,plume,side,X,Y,glaze,ice,ivory,ink,jade,deep} from './carving'

const filigree=[0x8a4720,0xf9b657,0xffe5a2,0xc37e26,0xffdc84]
const enamel=[0x163c51,0x0c686d,0x10a29d,0xa4f1ce]
export function phoenix(b,l){
 const gold=0xd3913a,edge=0xffdf90
 for(let d of [-1,1]){
   let p=pts=>side(pts,d)
   const wing=[[.012,0,.021],[.233,0,.043],[.529,0,.034],[.709,0,-.031],[.93,0,-.186],[1.18,0,-.534]]
   sweep(b,p(wing),[.239,.243,.201,.189,.132,.002],filigree,.493,10,22,[0,0,1])
   const trim=[[.082,.09,.143],[.308,.122,.19],[.571,.103,.167],[.809,.082,.036],[1.013,.061,-.211],[1.166,.012,-.513]]
   sweep(b,p(trim),[.019,.038,.037,.027,.019,.002],[0xb76319,ivory,ice,edge],1,6,18)
   sweep(b,p([[.118,.063,.01],[.411,.108,.129],[.671,.119,.033],[.933,.071,-.143],[1.169,.009,-.519]]),[.046,.125,.11,.086,.001],enamel,.43,9,14,[0,0,1])
   // Inset feathers follow the tapered cross guard.
   for(let j=0;j<3;j++){
    let x=.11+.196*j,z=-.079+.019*j
    const ribs=p([[x,.091,z],[x+.137,.126,z-.084],[x+.268,.142,z-.187],[x+.345,.102,z-.376],[x+.39,.047,z-.582+j*.031]])
    plume(b,ribs,.106,j%2?enamel:filigree,X,.022,14,.403,9)
    sweep(b,ribs.map(([x,y,z])=>[x+.032*d,y+.045,z]),[.029,.019,.016,.013,.001],[0xd18a35,0xffd189,ice],.94,6,12)
   }
   // A small knotted scroll on the spine side of the guard.
   sweep(b,p([[.1,.01,.419],[.186,.04,.269],[.306,.053,.181],[.486,.053,.214],[.522,.058,.318],[.421,.095,.378],[.371,.093,.302]]),[.012,.067,.058,.046,.041,.033,.018],filigree,.833,7,18)
   b.egg(0x3ab7ac,.432*d,.081,.279,.07,.052,.056,0,9)
   for(let i=0;i<8;i++){
     const a=i*PI/8+.152
     let x=.32*sin(a)*d,z=.328*cos(a)
     b.egg(i%2?0xe6bd6b:edge,x,.162,z,.029,.031,.049,0,7,0,a*d)
   }
 }
 b.egg(0x704527,0,0,0,.367,.174,.396,0,19)
 b.egg(0x116069,0,.07,0,.309,.119,.332,0,20)
 b.ring(0xf1be63,0,.153,0,.287,.026,PI/2,0,0,32,7)
   b.rod(0xf4be54,[0,0,1.411],[0,0,1.503],.137,.124,0,16)
   b.rod(0x914416,[0,0,.309],[0,0,.381],.171,.163,0,16)
   b.rod(0xfccb7b,[0,0,.362],[0,0,.412],.171,.164,0,16)

}
export function echoMesh(w,N){
 if(!w.echoShape){
  const b=new Batch()
  const facets=[-1,-.761,-.277,-.179,-.112,0,.112,.179,.277,.761,1]
  for(let d of [-1,1]){
   b.add(surface(facets.length-1,7,(u,v,i)=>{
     let x=facets[i],h=abs(x),width=.091*(1-.51*v)*(1-.992*smooth(v,.72,1)),y=.023*(1-h**1.53)*(1-v**5)
     const c=h>.8?0xfff8df:h>.7?0xd0edef:h>.21?x<0?0x518fa3:0x7cbacd:h>.147?0xe3b46a:h>.055?0x116578:0x89fffd
     return [x*width,d*y,-1.579*v,u,v,tint(c,h<=.1?1.286:1.034)]
   },d<0),WHITE)
   const pts=side([[0,0,.013],[.111,0,.021],[.22,0,-.013],[.317,0,-.153]],d)
   sweep(b,pts,[.058,.046,.033,.002],[0x6f3c25,0x227583,0xf5cf7a],.554,5,6,[0,0,1])
   sweep(b,side([[.036,.026,.046],[.142,.027,-.047],[.198,.02,-.161]],d),[.026,.031,.002],[0x764b29,0xdeb96a,ice],.48,5,5,X)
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

