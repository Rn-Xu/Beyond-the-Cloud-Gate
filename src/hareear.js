import {T,PI,tau,half,sin,cos,abs,exp,max,min,clamp,lerp,smooth,sqrt,pow,col,vec,group,Batch,WHITE,surface} from './base'
import {weld,pair} from './craft'
import {ramp,pa,side,X,Y} from './carving'
import {volute} from './aovolute'
import {G} from './hareface'

// Cartilage, concha and rolled helix all belong to one continuous section.
// The moving part starts above the brass cuff. It folds forward over a
// slightly shorter right ear, while the other side almost stands upright.
export function riceEar(head,d,kit,compact){
 const ear=group(head,d*.151,.284,-.079)
 ear.name=d>0?'团雪 · 垂耳':'团雪 · 立耳'
 const n=compact?48:76,m=compact?34:49
 const pigment=ramp([0xb86941,0xf8c58d,0xffebc8,0xfff2d6,0xfff9df,0xffeaba,0xdc9263])
 const core=ramp([0xa33d38,0xdc7160,0xfb9a86,0xffc4a8,0xffe1c3])
 const bent=d>0
 const state=(a,t,f=0,h=0)=>{
    const v=t,twist=(bent?.27:-.12)*t+d*.061
    const q=sin(a),c=cos(a),tip=sqrt(max(.000003,1-v*v))
    const width=tip*(.057+.13*sin(PI*v*.824)+.017*v)
    const wrap=smooth(v,.133,.389)*(1-smooth(v,.742,.977))
    const dist=abs(Math.atan2(q,c))
    const inner=wrap*G(dist,.845)
    const roll=G(dist-.983,.283)*wrap
    const r=width*(1+.027*cos(a*3+6*v)+.034*roll)
    const flange=(.018+.0086*G(v-.477,.134))*roll
    const groove=.067*inner+.009*G(dist-.56,.18)*wrap
    const px=q*(r+h),pz=c*(.695*r+h+flange-groove)+.006*cos(v*PI)*wrap
    const t1=G(v-1,.293),curl=(bent?1:.29)+f*.33
    const x0=d*(.172*v+.046*v*v+.058*t1*curl)
    const y0=.812*v-.044*v*v-.089*t1*curl
    const z0=-.126*v+.216*t1*curl
    const k=(bent?1.041:.438)*t1+.242*t1*f
    const p=px*cos(twist)+pz*sin(twist),depth=pz*cos(twist)-px*sin(twist)
    return [x0+p,y0-depth*sin(k)-.16*d*p,z0+depth*cos(k)]
 }
 function surfaceAt(f){
    const b=new Batch()
    b.add(weld(surface(n,m,(u,v,i,j)=>{
       const t=sin(v*half),a=(u-.5)*tau,q=abs(a)
       const s=smooth(t,.162,.299)*(1-smooth(t,.798,.922))
       const w=.78*pow(max(0,sin(PI*clamp((t-.142)/.784))),.431)
       const inner=s*(1-smooth(q,w-.098,w+.131))
       const c=pigment(t,.941+.07*cos(2*a))
       c.lerp(core(.677*t+.142*cos(2*a)+.19*smooth(q,.3,.89),.942+.067*sin(a*7.36+8.12*t)),.996*inner)
       c.lerp(col(0xffe4bd),.677*G(q-.997,.241)*s)
       c.lerp(col(0xefab87),.561*G(q-2.341,.811)*G(t-.767,.217))
       if(bent)c.lerp(col(0x9e6844),.496*G(t-.377,.036))
       return [...state(a,t,f),u,v,c]
    }),n),WHITE)
    return b.geo()
 }
 const g=surfaceAt(0)
 for(const key of ['position','normal'])g.morphAttributes[key]=[]
 for(const t of [-1,1]){
    const g1=surfaceAt(t)
    for(const key of ['position','normal']){
       g1.attributes[key].name=t<0?'扬耳':'折耳'
       g.morphAttributes[key].push(g1.attributes[key])
    }
 }
 const shell=new T.Mesh(g,kit.ear)
 shell.name='团雪 · 耳廓';ear.add(shell)
 const fur=new Batch(),metal=new Batch()
 for(let i=0;i<3;i++){
    const a=d*(-.431+.376*i)
    const ps=[[a,.128,-.012],[a-.103*d,.181,.009],[a+.031*d,.229,.008],[a+.103*d,.283-.017*i,.0035]]
    volute(fur,ps.map(([a,v,h])=>state(a,v,0,h)),[.015,.017,.010,.0001],[0xc46f44,0xf8d1a1,0xffe3bc,0xfff4d8],{guide:X,crush:.677,grain:.71,flute:.133,n:9,m:11,twist:.454*d})
 }
 fur.draw(ear,kit.down).name='团雪 · 耳绒'
 let drop=null
 if(bent){
    const w=compact?41:63
    const rim=ramp([0x82401f,0xd58435,0xffdb8c,0x9f5129,0x2a6958,0x8fd6ae,0x2c6d64,0x8c411e,0xffdc83,0xb47637,0x63301a])
    metal.add(weld(surface(w,12,(u,v)=>{
       const a=u*tau,t=.378+.057*(v-.5)+.0145*sin(a-.623)
       return [...state(a,t,0,.006+.0045*sin(3*PI*v)**2+.002*sin(PI*v)),u,v,rim(v)]
    }),w),WHITE)
    const [x,y,z]=state(1.41,.389,0,.009)
    metal.egg(0xba6530,x,y,z,.018,.02,.017,0,11)
    metal.ring(0xd99046,x+.015,y-.004,z,.022,.0056,.13,half-.315,0,19,7)
    metal.draw(ear,kit.metal).name='团雪 · 嵌珐琅耳箍'
    drop=group(ear,x+.021,y-.021,z+.009)
    const charm=new Batch()
    charm.ring(0xeab060,0,-.025,0,.027,.005,.091,.193,0,24,6)
    charm.egg(0x9f4a22,0,-.054,0,.016,.012,.016,0,12)
    volute(charm,[[0,-.05,0],[0,-.074,0],[0,-.097,0],[0,-.104,0]],[.004,.018,.02,0],[0x204e4c,0x3aa78e,0x8ddec4,0x64a88e],{guide:X,n:compact?14:20,m:17,crush:.817,flute:.036})
    charm.draw(drop,kit.metal).name='团雪 · 青玉滴'
 }
 function bend(f,t,hit,lift){
    shell.morphTargetInfluences[0]=clamp(-f);shell.morphTargetInfluences[1]=clamp(f)
    if(drop){
       drop.rotation.z=.188+.157*sin(3.412*t)+.181*hit+.536*lift
       drop.rotation.x=-ear.rotation.x-.209+.234*sin(2.643*t-1.49)-.475*lift+.31*hit
    }
 }
 return {ear,shell,bend}
}
