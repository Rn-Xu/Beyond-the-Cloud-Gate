// A jasper seal with a crouching hare for a handle. The vent between the
// two folded ears and the nape is cut through. All travel is desk-local.
import {T,tau,PI,half,cos,sin,abs,smooth,min,max,lerp,surface,mesh,group,vec,tint,Batch,WHITE,WOOD} from './base'
import {pair,weld} from './craft'
import {carved,honed} from './shapedwood'
import {silkCentre,silkY} from './scrollpainting'
import {CELADON,COPPER,FIBRE,spun,ink,gilt,sun,deep,ice,leaf,shade,rust,umber,claret} from './springclay'
const jade=0xa4c7a1,cloud=0xe4e6bd,oil=0x4b8c71,old=0x924931,lake=0xa6261c,vermilion=0xde4825,coral=0xf56a41
const X=.639*(592/1024-.5),Z=.456*(545/740-.5)
const home={x:-.552,y:.0122,z:.087,a:-.172}
const dish={x:-.779,y:.0347,z:.087,a:.116}
const mark={x:silkCentre.x+X,y:silkY(X,Z)+.000128,z:silkCentre.z+Z,a:.069}
export const sealPrint=1.591,sealRest=2.834
export function sealPath(t,out={}){
  const first=smooth(t,.13,.56),second=smooth(t,.884,1.476),third=smooth(t,1.91,2.641)
  const curve=(k,dev=0)=>lerp(lerp(lerp(home[k],dish[k],first),mark[k],second),home[k],third)+dev
  out.x=curve('x')
  out.z=curve('z',-.008*sin(PI*first)+.053*sin(PI*second)-.037*sin(PI*third))
  out.a=curve('a',.123*sin(t*8.79)*sin(PI*second)-.243*sin(PI*third))
  const p0=smooth(t,.035,.296)*(1-smooth(t,.412,.669))
  const p1=smooth(t,.779,1.052)*(1-smooth(t,1.417,sealPrint))
  const p2=smooth(t,1.829,2.09)*(1-smooth(t,2.56,sealRest))
  out.y=curve('y')+.0812*p0+.173*p1+.144*p2
  out.r=.073*sin(PI*first)-.183*sin(PI*second)+.107*sin(PI*third)
  return out
}
export function redVessel(b){
 b.frame(dish.x,0,dish.z,.116,()=>{
   const n=b.compact?28:48
   spun(b,[[.004,0,ink],[0,.0374,umber],[0,.044,rust],[.003,.045,shade],[.006,.053,ice],
    [.01,.059,leaf],[.014,.063,shade],[.017,.064,gilt],[.019,.0645,deep],[.025,.0664,leaf],
    [.031,.0677,ice],[.035,.0676,gilt],[.0365,.066,sun],[.0358,.0622,ice],[.033,.0619,shade],
    [.029,.0613,ink],[.019,.0574,claret],[.011,.05,old],[.009,0,lake]],n)
   const paste=surface(n,9,(u,v)=>{
      const a=u*tau,r=.0611*(.001+.999*v),m=smooth(v,.515,.946)
      const h=dish.y+(.0016*sin(a*7+v*8)+.00114*sin(a*13-v*17)-.0031)*m
      return [r*sin(a),h,r*cos(a),u,v,tint(v>.89?lake:v>.55?vermilion:0xd3371a,1.-.11*cos(v*14)*sin(9*a)*m)]
   },true)
   b.add(weld(paste,n),WHITE,FIBRE)
   for(let i=0;i<9;i++){
      const a=tau*i/9
      b.frame(0,0,0,a,()=>b.egg(sun,0,.0228,.065,.002,.0021,.00082,COPPER,6,-.294))
   }
 })
 b.frame(home.x,0,home.z,home.a,()=>{
    honed(b,0x7f4128,0,0,0,.092,.0122,.088,.013,.004)
    for(let i of pair){
       honed(b,0x8e4430,.035*i,.0121,0,.006,.0055,.071,.0025,.0019)
       honed(b,0x8e4430,0,.0121,.035*i,.066,.0055,.006,.0025,.0018)
    }
 })
}
export function hareSeal(b){
 const n=b.compact?3:5
 const P=[[0,0,0,0,lake],[0,.0197,.0197,.0013,vermilion],
    [.00041,.0204,.0204,.0019,lake],[.002,.021,.021,.0025,old],[.005,.0212,.0212,.00261,oil],
    [.012,.0212,.0212,.00261,jade],[.044,.0212,.0212,.00261,cloud],[.047,.0212,.0212,.0026,jade],
    [.048,.021,.021,.0025,oil],[.049,.021,.021,.0025,oil],[.0495,.0214,.0214,.0026,sun],
    [.051,.0214,.0214,.0026,gilt],[.0514,.021,.021,.0025,oil],[.052,.021,.021,.0025,oil],
    [.054,.0213,.0213,.0025,jade],[.056,.0204,.0204,.0028,cloud],[.057,.018,.018,.0026,jade],[.057,0,0,0,oil]]
 carved(b,P,CELADON,n)
 const def=(Y,X,Z,a,v,q)=>b.egg(a,X,Y,Z,v[0],v[1],v[2],CELADON,b.compact?10:16,...q)
 def(.065,0,-.003,jade,[.0146,.013,.0181],[.321,0,0])
 def(.073,0,.009,cloud,[.0113,.0101,.0116],[.201,.035,0])
 def(.0716,0,.0185,jade,[.0067,.005,.0058],[.133,0,0])
 def(.066,0,-.0194,cloud,[.006,.006,.0055],[.583,0,0])
 for(let d of pair){
    def(.0629,d*.0101,-.007,jade,[.00756,.0086,.0118],[.071,.19*d,.11*d])
    def(.0593,d*.0097,.0097,ice,[.00423,.0039,.0087],[.113,.137*d,-.143*d])
    def(.084,d*.0058,-.0006,jade,[.0039,.0035,.0142],[.484,.096*d,-.43*d])
    def(.0858,d*.00581,.0013,cloud,[.00236,.0018,.0106],[.462,.096*d,-.43*d])
    b.egg(deep,d*.00855,.0742,.0164,.00176,.00173,.00198,CELADON,8)
 }
 b.egg(0x9e443c,0,.0733,.0239,.00194,.0015,.00113,CELADON,8)
 // A translucent vein in the stone and two strokes cut in the face.
 for(let s of pair){
    const strip=surface(3,19,(u,v)=>{
       const x=(2*v-1)*.018
       return [s*x,.013+.011*(v+.2*sin(v*8))+.0008*u,.02123*s,u,v,s>0?0xe1d9a7:0x6a9673]
    },true)
    b.add(strip,WHITE,FIBRE)
 }
}
export function movingSeal(w,parent,desk){
  const b=new Batch();b.compact=w.compact;hareSeal(b)
  const holder=group(parent)
  holder.matrixAutoUpdate=false
  holder.matrix.copy(desk)
  holder.name='钤印 · 月中兔'
  const stone=b.draw(holder,w.pal.arch),q={}
  const update=(age)=>{
     sealPath(age,q)
     stone.position.set(q.x,q.y,q.z)
     stone.rotation.set(0,q.a,q.r)
  }
  update(sealRest)
  return {stone,holder,update}
}
