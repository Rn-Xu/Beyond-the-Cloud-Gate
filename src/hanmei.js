// 案头疏影 · All cuttings and blossom bases are in metres, measured up
// from the writing table. No billboard petals. Each flowering shoot
// grows from a joint of a parent, including the branch behind the neck.
import {T,tau,PI,half,cos,sin,sqrt,abs,clamp,lerp,smooth,rng,vec,tint,col,surface,WHITE} from './base'
import {pair,weld} from './craft'
import {spun,COPPER,CELADON,FIBRE} from './springclay'

const old=0x362528,husk=0x643230,twig=0x88523a,sepia=0x743538,mist=0xcee6d5,glaze=0x7db6aa,green=0x376666,ink=0x304e65
const H=.571
function pot(b){
 const sections=[
  [.044,0,0x392625],[.044,.132,0x815540],[.036,.162,0x96734c],[.005,.166,0x775736],
  [0,.171,0xa6704a],[0,.199,0xc69965],[.009,.204,0x976e4b],[.019,.205,green],[.031,.218,glaze],
  [.046,.216,mist],[.053,.205,0x588e83],[.06,.206,green],[.076,.214,glaze],
  [.104,.243,glaze,.003],[.139,.282,0x94c5b4,.006],[.171,.311,0x8cbbaa,.007],
  [.216,.34,0x90b8ad,.005],[.258,.351,mist,.003],[.286,.354,glaze],
  [.293,.355,ink],[.301,.355,ink],[.307,.355,mist],[.345,.353,0xc3ddc9],
  [.402,.341,mist],[.445,.324,0xc4e2c8],[.488,.291,0xb7dace],[.522,.257,0x84bdae],
  [.531,.247,ink],[.541,.235,ink],[.551,.224,0x9dc5b3],[.592,.177,glaze],
  [.646,.136,0x8cbcaf],[.689,.12,green],[.702,.122,ink],[.717,.116,0x95c1ab],
  [.777,.11,glaze],[.846,.113,0xa6d0b7],[.891,.127,glaze],[.938,.173,mist],
  [.953,.196,0xb5d6bd],[.966,.197,ink],[.977,.193,0x3d534b],[.989,.188,0xdea753],
  [1,.183,0xe2bf83],[1.003,.166,0xf4dbc2],[.993,.153,0xb7ceb8],[.957,.145,green],
  [.902,.106,0x435f58],[.858,.092,0x163535],[.806,.087,0x193431],[.715,.089,0x142728],[.66,.105,0x112322],
  [.545,.198,0x121b1f],[.492,.241,0x241f25],[.426,.31,0x1d2120],[.34,.328,0x2c2221],[.223,.299,0x18211f],
  [.136,.23,0x131d23],[.087,.147,0x241f25],[.083,0,0x182524]
 ]
 b.contact?.(0,.0008,0,.53,.521,.68)
 const outer=sections.slice(8,31)
 b.frame(0,0,0,0,()=>{
   spun(b,sections,b.compact?36:60,a=>cos(12*a),CELADON)
   const shape=(a,y,h=0)=>{
       let j=outer.findIndex(P=>P[0]>=y);j=clamp(j,1,outer.length-1)
       const p=outer[j-1],q=outer[j]
       const r=lerp(p[1],q[1],(y-p[0])/(q[0]-p[0]))+h
       return [r*sin(a),y,r*cos(a)]
   }
   // A continuous raised cobalt vine around the shoulder. Leaves taper
   // individually. The breathing room between bands is deliberate.
   for(let i=0;i<8;i++){
      const point=(t,y=0,h=.0036)=>{
          const a=(t+i)*tau/8
          return shape(a,.417+.05*sin(4*a)+y,h)
      }
      b.tube(ink,Array.from({length:9},(_,i)=>point(i/8,0,.00135)),.0047,9,5,.0047,CELADON)
      for(let k of pair){
         const g=surface(4,b.compact?5:8,(u,v)=>{
            const y=k*(.046+.029*cos(i*PI+k))*(v+.43*(2*u-1)*sin(PI*v))
            const pt=point(.36+v*.404+.027*(2*u-1),y-((2*u-1)*.026+.0017)*(.071+sin(v*PI)),.001+.002*sin(PI*u))
            return [...pt,u,v,col(ink).lerp(col(0x7c9c98),.208+.31*u)]
         })
         b.add(g,WHITE,CELADON)
      }
   }
   for(let d of pair){
      const arm=[[.113,.846],[.192,.826],[.235,.87],[.285,.887],[.314,.835],[.298,.774],[.225,.706],[.187,.649],[.18,.591]]
      b.tube(0xa7c5ad,arm.map(([x,y])=>[d*x,y,0]),.027,22,9,.027,CELADON)
      b.tube(ink,arm.map(([x,y])=>[d*x,y,.025]),.005,22,6,.003,CELADON)
      b.egg(0xbf925e,d*.193,.831,0,.029,.035,.032,COPPER,10)
   }
 },H)
}
const axis=vec(0,1,0),along=vec(0,0,1)
function frame(P,normal){
 const C=vec(...P),n=vec(...normal).normalize()
 const r=vec().crossVectors(abs(n.y)>.953?along:axis,n).normalize()
 const up=vec().crossVectors(n,r)
 return (x,y,z)=>C.clone().addScaledVector(r,x).addScaledVector(up,y).addScaledVector(n,z).toArray()
}
function flower(b,rng,point,N,R,palette,index,record){
 const at=frame(point,N),twist=rng(0,tau),pale=palette===1
 const berry=col(pale?0xb64462:0x911d46),snow=col(pale?0xffeee1:palette===2?0xffcad5:0xff9093)
 const tone=col(pale?0xf09cad:0xe65e7c)
 const rim=rng(.126,.265)
 const polar=(t,r,h)=>at(R*r*cos(t),R*r*sin(t),R*h)
 const mark=(kind,i)=>record?.(kind,index,i,b.faces,point,R)
 mark('sepal',0)
 b.egg(sepia,...at(0,0,-.081*R),R*.243,R*.245,R*.192,FIBRE,7)
 b.egg(0xcd7439,...at(0,0,.101*R),R*.18,R*.17,R*.142,FIBRE,7)
 for(let k=0;k<5;k++){
    mark('petal',k)
    const A=twist+k*tau/5,amplitude=rng(.913,1.072),lift=rng(-.119,.119),glint=rng(.901,1.134)
    const petal=surface(b.compact?6:12,b.compact?4:7,(u,v)=>{
       const s=2*u-1,edge=abs(s),sweep=.59*(.69+.31*sin(v*2.12))
       const a=A+s*sweep+.045*v
       const fold=.119*s*s+.161*edge**6+.047*max0(1-edge*3.4)**2
       const r=.093+amplitude*(.932*v-v*v*fold)
       const h=v*(.073+lift+v*rim+.112*s*s+.035*sin(6*u+k)+.013*sin(11*u+index+v))+.018
       const c=tone.clone().lerp(snow,smooth(v,.06,.933)).lerp(berry,.844*(1-v)**2)
       c.multiplyScalar((glint+.084*cos(s*10*v)+.073*edge+.033*cos(27*s*v))*(.913+.117*v))
       return [...polar(a,r,h),u,v,c]
    })
    delete petal.gridSize
    b.add(petal,WHITE,FIBRE)
 }
 mark('crown',0)
 const m=b.compact?6:10
 for(let k=0;k<10;k++){
    const a=twist+tau*k/m,s=rng(.183,.307),h=rng(.246,.41)
    if(k>=m)continue
    const p=polar(a,s,h)
    b.rod(0xffd287,polar(a,.065,.104),p,.017*R,.011*R,FIBRE,4)
    b.egg(k%3?0xffc155:0xf7943c,...p,.043*R,.038*R,.035*R,FIBRE,5)
 }
 b.rod(0xe2b955,at(0,0,0),at(0,0,.456*R),.029*R,.021*R,FIBRE,5)
 b.egg(0xf9da71,...at(0,0,.462*R),.064*R,.051*R,.057*R,FIBRE,6)
}
const max0=v=>v<0?0:v
// A single fluted shell from calyx to tip. Its axis follows the bearing
// shoot and the folds curl round as they rise towards the closed crown.
function furled(b,p,q,m){
 const d=vec(...q).sub(vec(...p)).normalize().lerp(axis,.274).normalize()
 const rot=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(axis,d))
 b.frame(...q,0,()=>{
    b.matrix.multiply(rot)
    spun(b,[[-.011,0,0x53232d],[-.006,.008,0x752733,.00041],
      [-.002,.013,0x943b45,.00089],[.003,.0167,0x9b1941,.00129],[.011,.0187,0xd7446a,.00137],
      [.021,.0179,0xf77a84,.00173],[.028,.0141,0xffa590,.00174],[.0334,.0096,0xffc8b9,.00135],
      [.0363,.0053,0xffa296,.00073],[.035,0,0xb24958]],b.compact?10:20,
      (a,h)=>cos(5*a-58*h),FIBRE)
 },m)
}
function young(b,p,q,size,tilt){
 const x=vec(...p),d=vec(...q).sub(x),side=vec(cos(tilt),.183,sin(tilt))
 side.addScaledVector(d,-d.dot(side)/d.lengthSq()).normalize()
 const z=vec().crossVectors(side,d).normalize()
 const surfaceAt=(u,v,h=0)=>{
   const t=2*u-1,k=.032+sin(v*PI)**.826
   return x.clone().addScaledVector(d,v).addScaledVector(side,size*k*t).addScaledVector(z,h+size*(.553-.39*abs(t))*k).toArray()
 }
 const blade=surface(4,b.compact?6:10,(u,v)=>{
    const c=col(0x234b3d).lerp(col(0xa2ad66),.937*v**2)
    return [...surfaceAt(u,v),u,v,c.multiplyScalar(.74+u*.48)]
 })
 delete blade.gridSize
 b.add(blade,WHITE,FIBRE)
 b.tube(0xb2b36c,Array.from({length:7},(_,i)=>surfaceAt(.5,i/6,.00021)),.00086,8,4,.00021,FIBRE)
}
function wood(b,points,r,R,index){
 const c=new T.CatmullRomCurve3(points.map(p=>vec(...p)))
 const N=(points.length-1)*(b.compact?3:6),M=R>.003?8:6
 const g=surface(M,N,(u,t)=>{
    const a=tau*u,P=c.getPoint(t),dir=c.getTangent(t),d=vec().crossVectors(along,dir).normalize(),q=vec().crossVectors(dir,d)
    const radius=lerp(r,R,t)**1.006*(1+.101*sin(a*3+13*t)+.162*Math.pow(abs(cos(t*PI*(points.length-1))),9))
    P.addScaledVector(d,radius*cos(a)).addScaledVector(q,radius*sin(a))
    const C=col(old).lerp(col(twig),.22+.631*t+.11*sin(a*3+4*t+index))
    return [...P.toArray(),u,t,C]
 })
 delete g.gridSize;b.add(weld(g,M),WHITE,FIBRE)
}
export function plumBough(b,record=null){
 const rand=rng(7522)
 record?.('vase',-1,0,b.faces)
 pot(b)
 const a=[[-.015,.452,-.011],[-.017,.607,-.014],[-.079,.732,-.024],[-.053,.838,-.049],[-.193,1.025,-.079],[-.214,1.155,-.098],[-.384,1.271,-.036],[-.443,1.403,-.087]]
 const b1=[[.016,.453,.01],[.02,.588,.011],[.112,.68,.028],[.193,.817,.053],[.312,.895,.102],[.398,1.068,.079],[.548,1.18,.045]]
 const c=[a[2],[-.216,.808,.107],[-.366,.803,.142],[-.476,.873,.161],[-.702,.879,.133]]
 const d=[a[4],[-.064,1.117,-.172],[.023,1.236,-.157],[.197,1.374,-.224]]
 const e=[b1[2],[.094,.781,.158],[.12,.836,.229],[.248,.923,.292]]
 const f=[a[5],[-.318,1.132,.006],[-.549,1.148,.078]]
 record?.('stems',-1,0,b.faces)
 for(let [k,stalk]of [a,b1,c,d,e,f].entries())wood(b,stalk,[.0155,.013,.009,.0085,.0056,.0049][k],k<2?.0031:.0018,k)
 const bloom=(p,o,N,r,k,name)=>{
    const P=p.map((v,i)=>v+o[i])
    const inward=vec(...N).normalize().multiplyScalar(-.08*r)
    record?.('pedicel',name,0,b.faces)
    b.rod(husk,p,vec(...P).add(inward).toArray(),.0031,.00161,FIBRE,6)
    flower(b,rand,P,N,r,k,name,record)
 }
 bloom(a[3],[.049,.055,.059],[.25,.474,1],.065,0,0)
 bloom(a[4],[-.021,.019,.095],[-.454,.29,1],.049,1,1)
 bloom(a[6],[.028,.053,.051],[.82,.112,1],.05,2,2)
 bloom(d[2],[.042,-.017,.071],[.427,-.221,1],.065,1,3)
 bloom(c[1],[-.032,.068,.035],[.365,.615,1],.063,2,4)
 bloom(c[3],[.042,.094,.026],[.149,.061,1],.055,0,5)
 bloom(c[3],[-.079,-.016,.042],[-1,.12,.596],.042,1,6)
 bloom(f[2],[.032,.062,.035],[-.439,.36,1],.049,1,7)
 bloom(b1[3],[.023,.094,.026],[.12,.58,1],.067,1,8)
 bloom(b1[5],[.076,.02,.034],[.16,.02,1],.061,0,9)
 bloom(b1[5],[-.057,.036,.025],[-.79,.357,1],.051,2,10)
 bloom(e[2],[-.043,-.042,.031],[-.265,-.208,1],.053,0,11)
 bloom(e[3],[.028,.014,.052],[.704,.37,1],.046,2,12)
 let bud=0
 for(let p of [a[7],a[5],c[2],c[4],d[1],d[3],f[1],b1[4],b1[6],e[1]]){
    record?.('bud',bud++,0,b.faces)
    const m=rand(.64,1),q=[p[0]+rand(-.049,.05),p[1]+rand(.032,.067),p[2]+rand(-.031,.057)]
    b.rod(husk,p,q,.00261,.00196,FIBRE,5)
    furled(b,p,q,m)
 }
 const at=(arr,i)=>new T.CatmullRomCurve3(arr.map(v=>vec(...v))).getPoint(i/(arr.length-1)).toArray()
 let lf=0
 const blade=(p,x,y,z)=>{record?.('leaf',lf++,0,b.faces);young(b,p,[p[0]+x,p[1]+y,p[2]+z],rand(.014,.026),rand(-.7,1.96))}
 blade(a[3],-.095,.07,.023);blade(at(c,1.731),-.083,.122,-.048)
 blade(c[3],-.13,.092,-.049);blade(at(d,1.34),.079,-.045,-.036)
 blade(at(a,5.273),-.037,.149,.043);blade(a[6],-.121,-.015,-.006)
 blade(b1[3],.069,.065,-.036);blade(b1[4],.086,-.038,.09)
 blade(b1[5],.04,.145,-.047);blade(e[2],.057,-.038,.099)
 record?.('end',-1,0,b.faces)
}
