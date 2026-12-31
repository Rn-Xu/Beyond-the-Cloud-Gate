// A continuous annular skin turns into both lips at the bow and the
// narrow tail stock at the stern. All fin, scale and gill roots use this
// surface. One unit is one metre for an adult courtyard carp.
import {T,PI,tau,sin,cos,abs,pow,min,max,sqrt,lerp,smooth,clamp,col,vec,rng,tint,surface,WHITE,Batch} from './base'
import {pa,ramp} from './carving'
import {weld,pair} from './craft'
import {veilFins} from './brocadefin'
import {koiGaze} from './brocadegaze'
const width=[.0167,.023,.033,.0402,.049,.0575,.0638,.0686,.071,.0707,.0681,.0627,.0566,.049,.0417,.0346,.0275,.021,.016,.0127,.0099,.006,.0011]
const rise=[.0054,.011,.0215,.0324,.0429,.0517,.0604,.068,.0732,.0751,.0745,.0697,.0634,.0541,.0449,.0378,.0315,.0252,.0211,.0199,.021,.0186,.0082]
const centre=[-.021,-.0181,-.0103,-.0048,-.0012,.0018,.0028,.0041,.005,.005,.0042,.003,.0018,.0002,-.0008,-.0009,-.001,.0,.0013,.0028,.0043,.005,.0063]
const cap=[.251,.2461,.234,.218,.196,.171,.149,.122,.094,.062,.031,-.002,-.034,-.065,-.093,-.119,-.144,-.167,-.19,-.209,-.224,-.238,-.246]
export function koiProfile(v,a,lift=0){
 const s=sin(a),c=cos(a),w=pa(width,v),h=pa(rise,v)
 const jaw=(1-smooth(v,.06,.27)),cheek=1+.044*jaw*cos(2*a)
 const spine=.0031*smooth(c,.812,.998)*sin(PI*v)
 const x=s*(w*cheek+lift)*(1-.063*c)
 const y=pa(centre,v)+c*(h+spine+lift)+jaw*.0021*s*s
 const z=pa(cap,v)-jaw*(.0091*s*s-.0021*c)
 return [x,y,z]
}
const cinnabar=0xb2210b,umber=0x57231e,lacquer=0x983727,yolk=0xffb539,milk=0xffe4b7
const patterns=[
 [0xf2e5cd,0xd82712,0xf76a14], // Kohaku
 [0xf18911,0xeb550f,0xffce54], // Yamabuki
 [0xf4e1bb,0xe33b17,0x252333], // tricolour
 [0x233548,0x6b9da6,0xb7442a],
 [0xd9530d,0xffb637,0xead5a1]
]
function livery(id,v,a){
 const d=cos(a),s=sin(a),k=id*2.311
 const [snow,blood,storm]=patterns[id]
 const mask=sin(20*v+k+.476*s+.737*cos(4.068*a+7*v))+.39*cos(11*v-3*a-k)+.184*sin(38*v+4.51*a)
 const blot=cos(k+33.8*v-.95*sin(5*a))+.48*sin(a*4+v*24-k)
 const underside=smooth(-d,-.094,.963)
 const pigment=col(snow).lerp(col(blood),smooth(mask,-.132,.184))
 if(id===2||id===3)pigment.lerp(col(storm),smooth(blot,.656,.987))
 if(id===1||id===4)pigment.lerp(col(storm),smooth(.572*mask+.239*blot,.27,.961))
 pigment.lerp(col(id===3?0xabc8c4:milk),underside*.864)
 const brow=1-smooth(v,.026,.289)
 pigment.lerp(col(id===1||id===4?0xffb54d:id===3?0x365c65:0xf7ae6c),brow*.721)
 const blaze=smooth(d,.599,.967)*(1-smooth(abs(v-.156),.031,.112))
 if(id===0||id===2)pigment.lerp(col(0xb91811),blaze)
 if(id===3||id===4)pigment.lerp(col(id===4?0xffe2a9:0xf8e9c2),.846*blaze)
 return pigment.multiplyScalar(.736+.162*d+.071*sin(4.5*a+31*v)+.022*cos(a*7.1-24*v))
}
function shingles(b,id,quality){
 if(quality>=2)return
 const n=id===4?17:14,columns=id===4?15:13,ds=.597/n
 const verts=quality?4:id===4?9:7,slices=quality?2:id===4?6:5
 const rng0=rng(4718+id)
 for(let i=0;i<n;i++){
    const v=.279+i*ds,m=columns-(i%2===1?1:0),fade=1-.493*smooth(v,.639,.874)
    const sk=.336*fade
    for(let k=0;k<m;k++){
       const a=(k-(m-1)*.5)*sk+.051*sin(i*1.093+k*.91)
       const length=ds*rng0(1.257,1.396),sweep=rng0(.00174,.00268)*fade
       const shade=rng0(.87,1.078)
       b.add(surface(verts,slices,(u,t)=>{
          const x=u*2-1,j=v+length*t*(1-.429*x*x)
          const theta=a+sk*x*(.382+.133*t)+.059*x*t*t+.031*sin(i*.57+k*.91)*t
          const rim=pow(t,6),s=smooth(t,.0,.392)
          const lift=-.00072+(sweep+.00072)*s*(.791+.209*t)*(.698+.302*(1-x*x))+.00024*rim
          const base=livery(id,j,theta)
          const pearl=id===3?0x9fbfb1:id===4?0xffeda5:0xffe1b8
          base.multiplyScalar(shade*(.821+.228*t-.066*x*x)).lerp(col(pearl),(.093+.138*(id===4))*rim)
          return [...koiProfile(j,theta,lift),u,t,base]
       }),WHITE,2)
    }
 }
}
function gill(b,id,d,q){
 const count=q===2?6:q?12:22
 // Two raised lips wrap into the dark slit, over the unbroken cheek.
 const edge=(x,y,offset=0)=>{
    const a=.377+2.166*y
    return koiProfile(.203+.055*sin(PI*y)+.019*x+.009*cos(y*5),d*a,
        offset+.0035*sin(PI*y)*(.415+.585*sin(PI*x)))
 }
 b.add(surface(q?4:9,count,(x,y)=>{
    let C=livery(id,.221,.38+2.117*y)
    C.lerp(col(x>.94?umber:x>.78?milk:id===3?0x45646a:0xc14419),x>.94?.713:x>.78?.68:.173)
    return [...edge(x,y,.00024),x,y,C]
 },d>0),WHITE,3)
 if(q===2)return
 const list=Array.from({length:11},(_,i)=>edge(.976,(i+.08)/10.19,.00026))
 b.tube(id===3?0x162839:0x85351e,list,.00131,count,q?4:6,.00064,3)
 const edgeLight=Array.from({length:10},(_,i)=>edge(.803,.046+i*.101,.00049))
 b.tube(id===3?0xb3cfac:0xffcc8e,edgeLight,.00081,count,q?4:6,.00021,3)
}
function mouth(b,id,q){
 const rim=ramp([0x331725,0x711e1c,0xc45426,0xffcc79,0xf5a24b,id===3?0x384451:0xe9813f])
 const k=q===2?13:q?22:40,n=q===2?5:q?8:15
 // A recessed palate with a rolled lip, closed at the inner end.
 b.add(weld(surface(k,n,(u,v)=>{
    const a=u*tau,phi=[.026,.474,.671,.793,.94,1.17,1.107,1.052,1]
    const p=koiProfile((1-v)*.005,a),r=pa(phi,v)
    const h=-.021
    return [p[0]*r,h+(p[1]-h)*r*(1+.154*sin(v*PI)),p[2]+pa([-.007,-.004,.002,.004,.004,.003,.001,.0002,0],v),u,v,rim(v)]
 },true),k),WHITE,4)
 b.egg(0x301724,0,-.021,.245,.014,.005,.002,4,8)
 for(let d of pair){
    const p=koiProfile(.034,d*1.742)
    const fin=id===4
    const pts=[p,[.033*d,-.018,.249],[.047*d,-.031,.258],[.068*d,-.038,.245],[.081*d,-.026,.219]]
    if(fin)pts.push([.113*d,-.029,.18],[.134*d,-.015,.131],[.153*d,.002,.087],[.174*d,.006,.076],[.189*d,.017,.084])
    b.tube(fin?0xfcca59:id===3?0xd4c296:0xf0b778,pts,.00246,q===2?8:q?15:fin?41:28,q?4:8,.00028,4)
    if(q!==2){
       const nostril=koiProfile(.102,d*.791,.0009)
       b.egg(id===3?0x32444e:0xfbba65,...nostril,.0043,.0034,.0041,4,q?7:12,.486,0,-d*.721)
       b.egg(0x7e402b,nostril[0]+d*.0013,nostril[1]+.002,nostril[2]+.0013,.0023,.0018,.0024,4,q?6:10,.486,0,-d*.721)
    }
 }
}
export function scaledCarp(id,q=0){
 const b=new Batch(),n=q===2?16:q?31:id===4?66:52,m=q===2?23:q?39:id===4?94:73
 b.add(weld(surface(n,m,(u,v)=>{
    const a=tau*u
    return [...koiProfile(v,a),u,v,livery(id,v,a)]
 }),n),WHITE,1)
 mouth(b,id,q)
 for(let d of pair){
    gill(b,id,d,q)
    koiGaze(b,id,d,q,koiProfile)
 }
 shingles(b,id,q)
 veilFins(b,id,q,koiProfile)
 const g=b.geo()
 delete g.parametric;delete g.partStarts
 g.boundingSphere.radius+=id===4?.21:.138
 return g
}
