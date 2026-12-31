// 团雪. The same section constructs brow, sockets, pads, philtrum, head cloth
// and closed lids. A radial offset is measured from this skin, in metres.
import {T,PI,tau,sin,cos,abs,exp,pow,max,min,lerp,sqrt,smooth,clamp,hypot,col,vec,Batch,WHITE,surface} from './base'
import {weld,pair} from './craft'
import {ramp,pa,side,Y,X} from './carving'
import {volute} from './aovolute'
export const G=(x,r)=>exp(-(x*x)/(r*r))
export const angle=.479,width=.193
export const horizon=x=>.014+.006*x+.002*x*x
export function harePoint(a,y,h=0){
 const s=sin(a),c=cos(a)
 const r=sqrt(max(0,1-(y/.402)**2))**.897
 const t=abs(a),u=(t-angle)/width
 const d=hypot(u,(y-horizon(u))/.095)
 const cheek=G(y+.119,.119)
 const breadth=.46+.042*cheek+.012*G(y+.238,.126)
 const chin=.089*G(t,.367)*G(y+.083,.134)
 const pads=.032*G(t-.154,.151)*G(y+.102,.058)
 const groove=.0087*G(t,.025)*G(y+.092,.033)
 const socket=-.019*G(d,.969)+.0055*G(d-1.266,.239)
 const bulge=.025*G(t-.837,.364)*G(y+.125,.089)
 const shift=socket+bulge+h
 return [s*(r*breadth+shift),y,c*(r*.401+chin+pads-groove+shift)-.019*G(y-.221,.201)]
}
const silver=ramp([0xb98360,0xe7b98e,0xffe6c0,0xfff0d4,0xfff8e4,0xffffef])
export function headDown(head,kit,compact){
 const b=new Batch(),n=compact?96:156,m=compact?71:103
 // Reserve most of the angular samples for the cheeks and eyes.
 b.add(weld(surface(n,m,(u,v)=>{
    const x=(u-.5)*tau,a=x-.547*sin(x),y=.402*sin((v-.5)*PI)
    const t=abs(a),q=(t-angle)/width,r=hypot(q,(y-horizon(q))/.11)
    const c=silver(.239+.471*v+.152*cos(a)+.095*G(y,.231))
    c.lerp(col(0xffebca),G(y+.122,.153)*G(t-.152,.159))
    c.lerp(col(0xe4977e),.721*G(r-.28,.854))
    c.lerp(col(0xa45640),.29*G(r-.87,.19))
    c.lerp(col(0xff8874),.709*G(t-.674,.202)*G(y+.102,.054))
    c.lerp(col(0xf39961),.262*G(t-.214,.074)*G(y+.088,.038))
    const shadow=(.326+.67*cos(a)**2)*G(y-(.204+.031*sin(a*2+.023)),.039)
    c.lerp(col(0xbb6d44),.59*shadow)
    c.lerp(col(0xb27760),.314*G(t-1.62,.38)*G(y+.035,.168))
    return [...harePoint(a,y),u,v,c]
 }),n),WHITE)
 const skull=b.draw(head,kit.fur);skull.name='团雪 · 绒颊'
 const face=new Batch(),clump=new Batch(),rough=new Batch(),thread=new Batch()
 // The two nostril wings share one saddle. Roll the bottom into the cleft.
 const nx=compact?24:42,ny=compact?12:19
 face.add(weld(surface(nx,ny,(u,v)=>{
    const t=(v-.5)*PI,r=cos(t)**.972,s=sin(t),a=tau*u
    const q=sin(a),w=.044*r*(.94+.319*s)
    const x=q*w,y=-.053+.029*s+.0068*q*q*r-.0023*G(q,.216)
    const z=harePoint(0,y)[2]+.0068+cos(a)*(.022+.002*s)*r-.0039*G(q,.132)*G(s+.22,.421)
    const c=col(0x712338).lerp(col(0xfb9d88),smooth(s,-.87,.55))
    c.lerp(col(0xffc2a7),.767*G(s-.527,.271)*G(q+.23,.364))
    return [x,y,z,u,v,c]
 }),nx),WHITE)
 const line=(b,a,r,colors,opts)=>volute(b,a.map(([u,y,h])=>harePoint(u,y,h)),r,colors,{crush:.805,n:compact?7:10,m:compact?12:21,...opts})
 line(face,[[0,-.069,.003],[0,-.084,.0054],[0,-.109,.006],[0,-.118,.004]],[.003,.0031,.0024,.0031],[0x532123,0x7c2e2f,0x4c1b26],{guide:X})
 for(const d of pair){
    volute(face,side([[.021,-.066,.498],[.027,-.06,.502],[.033,-.054,.502],[.036,-.049,.494]],d),[0,.0036,.0034,0],[0xa6464c,0x6e202b,0xd96d69],{n:8,m:10,crush:.74})
    line(rough,side([[.301,.136,.001],[.384,.153,.003],[.481,.1591,.004],[.546,.140,.002],[.571,.137,.001]],d),[.0006,.008,.0113,.005,0],[0x9c5b39,0x61301e,0x733828,0xb66f46],{crush:.52,tilt:.25*d})
    for(let i=0;i<4;i++){
       let a=.578+i*.06
       line(rough,side([[a,-.123,.0006],[a+.022,-.108,.0012],[a+.038,-.094,.0005]],d),[0,.0033,0],[0xf1ad7e,0xe4735d,0xffad81],{n:6,m:6})
    }
    for(let i=0;i<3;i++){
       let a=.181+.047*i,y=-.098+.012*i
       const p=harePoint(a*d,y,.003)
       face.egg(0xb1644f,...p,.0031,.0031,.0028,0,8)
       const x=(.534-.021*i),wave=.015*cos(i*3.251+d)
       volute(thread,[p,...side([[.211,y-.013,.436],[.329,y-.039+.014*i,.392],[.446,-.174+i*.044+wave,.346],[x,-.206+.066*i+wave,.302-.036*i]],d)],[.00159,.00145,.0012,.00078,.0001],[0x834c36,0xb37948,0xe1a976,0xfae5b9],{crush:.93,n:compact?4:6,m:compact?11:19})
       // A rounded base disappears into the cheek. The tips open like a fan.
       const r=i*.056,dy=-.212+r,dir=i*.23+.32
       const coat=side([[.376,dy,.114],[.441,dy+.01,.131],[.498,dy+.031,.146],[.529-i*.004,dy+.061+dir*.018,.12],[.541-i*.008,dy+.095+.025*i,.098]],d)
       const v=volute(clump,coat,[.055,.063,.048,.023,.0003],[0xc08657,0xe3b082,0xffe2bf,0xffedce,0xfff1d8],{n:compact?15:21,m:compact?16:23,crush:[1.3,1.46,1.01,.771],flute:.082,grain:.474,seed:i+28,twist:d*.342})
       if(!compact)for(let j=0;j<2;j++){
          const u=.153+.189*j+(d<0?.5:0)
          volute(clump,[v(u,.26,-.006),v(u,.441,.001),v(u,.618,.001),v(u,.753,.003),v(u,.893,.005)],[.009,.012,.009,.005,0],[0xd9ac7b,0xfde0b3,0xffeac7],{n:8,m:14,crush:.68,guide:X,grain:.412})
       }
    }
 }
 face.draw(head,kit.nose).name='团雪 · 兔鼻'
 thread.draw(head,kit.thread).name='团雪 · 髭'
 clump.draw(head,kit.down).name='团雪 · 软鬓'
 rough.draw(head,kit.brow).name='团雪 · 眉梢'
 return skull
}
// A second articulated surface. Dropping only the lower lip preserves the
// philtrum, even in the middle of a syllable.
const top=a=>-.116-.0161*sin(abs(a)*PI)+.0018*a*a
export function harvestSmile(head,kit,compact){
 function form(f){
    const b=new Batch(),nx=compact?38:64,ny=compact?15:22
    const mouth=(x,v,up=0)=>{
       const width=pow(max(0,1-x*x),3.721)
       const lower=(.041+.046*f)*width
       const a=.191*x,y=top(x)-lower*(1-v)
       return harePoint(a,y,.0033+.0022*width+.0023*sin(v*PI)+up)
    }
    b.add(surface(nx,ny,(u,v)=>{
       const x=u*2-1,c=col(0x4f1827).lerp(col(0x26121b),smooth(v,.311,.927))
       c.lerp(col(0x962f38),.472*G(v-.27,.223)*G(x,.723))
       return [...mouth(x,v),u,v,c]
    }),WHITE)
    b.add(surface(nx,9,(u,v)=>{
       const x=(2*u-1)*.526,y=.394*max(0,1-(x/.703)**2)**.887*v-.046*v*G(x,.097)
       const c=col(0xaf4448).lerp(col(0xff9488),G(v-.64,.495)).lerp(col(0xe0746a),G(x,.073))
       return [...mouth(x,y,smooth(v,.017,.362)*.0015),u,v,c]
    }),WHITE)
    const row=(q,v)=>Array.from({length:q+1},(_,i)=>mouth(2*i/q-1,v,.0009))
    // Each dark seam is rolled into fur rather than lying in screen space.
    for(let v of [0,1]){
       volute(b,row(26,v),v?[.0001,.0022,.0027,.00245,.0023,.00245,.0027,.0022,.0001]:[.0007,.0021,.0032,.0034,.0032,.0021,.0007],v?[0x5e241d,0x41141d,0x56221e]:[0xd07b54,0x8f3728,0xcb7356],{crush:1,n:compact?6:9,m:nx,guide:Y})
    }
    // A pair of milk teeth catch the light just under the central notch.
    for(let d of pair)b.add(surface(10,8,(u,v)=>{
       const t=.009+.166*u,x=t*d
       const w=.116+.0161*sin(abs(x)*PI)-.0018*x*x
       const end=.136+.0014*cos(PI*(2*u-1))+.0025*f
       const y=-lerp(end,w,v)
       const scaled=clamp(1+(y+w)/((.041+.046*f)*(1-x*x)**3.721))
       const p=mouth(x,scaled,.00299+.00146*sin(PI*u)*sin(PI*v))
       const c=col(0xfff8dd).lerp(col(0xb47050),.748*v*v+.096*cos(2*u*PI))
       return [...p,u,v,c]
    },d<0),WHITE)
    return b.geo()
 }
 const g=form(0),steps=4
 for(let k of ['position','normal'])g.morphAttributes[k]=[]
 for(let j=1;j<=steps;j++){
    const a=form(j/steps)
    for(let k of ['position','normal']){
       a.attributes[k].name='开口 '+j
       g.morphAttributes[k].push(a.attributes[k])
    }
 }
 const lip=new T.Mesh(g,kit.mouth);lip.name='团雪 · 咬字';head.add(lip)
 return lip
}
