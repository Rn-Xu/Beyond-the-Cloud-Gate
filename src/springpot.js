// Lotus tea service. The spout is turned back inside the nozzle so the
// throat remains a real cavity as the ewer tips over the viewer.
import {T,PI,tau,half,sin,cos,abs,sqrt,pow,min,max,lerp,smooth,clamp,col,vec,tint,surface,WHITE} from './base'
import {pair,weld} from './craft'
import {CELADON,COPPER,FIBRE,ink,kiln,umber,rust,leaf,snow,celadon,ice,lime,shade,deep,gilt,sun,claret,spun,firedRing,lotusSlip,bentTube,wreath} from './springclay'

export const nozzle={x:-.249,y:.184,phi:2.806,r:.0141}
const white=0xfff0cb,lichen=0x68978a,moss=0x45745e
const wall=[
 [.0073,0,deep],[.0064,.047,kiln],[.004,.052,0x91644b],[.0005,.0538,rust],[0,.06,kiln],
 [.0016,.0627,0x976947],[.0061,.0631,shade],[.0135,.0638,deep],[.0158,.0661,shade],
 [.0176,.0712,deep],[.021,.0808,0x477669,.0004],[.027,.091,0x619887,.0008],
 [.035,.1015,leaf,.0012],[.046,.1121,leaf,.00141],[.059,.121,0x6cb6a1,.00181],
 [.074,.1271,0x77baa4,.00216],[.088,.1299,0x87c5ae,.00173],
 [.103,.1296,celadon,.00107],[.118,.1267,celadon,.00041],[.133,.1198,0xa2d6bb],
 [.144,.1105,0xa9d5bb],[.151,.1017,lime],[.156,.0918,0x8db9a4],
 [.159,.0819,lichen],[.161,.0793,shade],[.164,.0794,deep],[.1651,.0816,celadon],
 [.1665,.0831,lime],[.169,.0835,lime],[.171,.0826,ice],[.1721,.08,lichen],
 [.1721,.0763,kiln],[.171,.0742,kiln],[.161,.074,deep],[.153,.0734,ink],[.152,.0723,ink],
 [.152,.0637,ink],[.121,.0637,ink],[.119,0,0x0c201f]
]
const ribs=(a,h)=>.74*cos(a*12+h*2.711)+.147*cos(a*24+h*5.422)-.04*cos(a*36+h*8.133)
function wallRadius(h,a){
 let i=10
 while(i<wall.length-1&&wall[i][0]<h)i++
 const [y0,r0,,u=0]=wall[i-1],[y1,r1,,v=0]=wall[i]
 const k=clamp((h-y0)/(y1-y0))
 return lerp(r0,r1,k)+ribs(a,h)*lerp(u,v,k)
}
// Rising reeds pressed into the lower body. Each leaf is fitted to the
// two successive meridians of the fired clay.
function creases(b){
 for(let i=0;i<12;i++){
   if(i===3||i===9)continue
   const old=i%2===0
   lotusSlip(b,(q,v,t)=>{
      const h=.021+.075*v+.007*v*old
      const a=i*tau/12+q*.214-h*.229
      const r=wallRadius(h,a)+.00035+t*.00274
      return [sin(a)*r,h,cos(a)*r]
   },b.compact?6:9,[shade,old?0x83c4ac:0x71b19d,0xb2d1ac])
 }
}
function swan(b){
 const {x,y,phi}=nozzle
 // A curled upper lip and a throat 28 mm across. A dark turn deep inside
 // the bend stops the viewer seeing a flat disc at the open end.
 const spout=[
    [-.096,.083,.048,.048,deep,2.807],
    [-.118,.09,.046,.044,shade,2.814],
    [-.133,.095,.037,.0353,leaf,2.795],
    [-.146,.101,.0324,.0315,celadon,2.735],
    [-.156,.106,.0299,.029,celadon],
    [-.164,.111,.026,.0253,lichen],
    [-.171,.118,.0229,.0218,leaf],
    [-.178,.127,.0207,.0202,leaf],
    [-.185,.139,.0196,.0185,leaf],
    [-.193,.152,.0187,.0185,celadon],
    [-.201,.161,.0182,.0178,celadon],
    [-.211,.168,.0174,.0178,celadon],
    [-.223,.174,.0176,.0176,ice],
    [-.232,.178,.0182,.018,leaf,phi],[-.236,.1794,.0181,.018,deep,phi],
    [-.241,.1812,.0187,.0181,gilt,phi],[-.245,.1826,.0199,.0191,0xd1a165,phi],
    [-.248,.1837,.0196,.0192,sun,phi],
    [x,y,.0184,.0182,white,phi],[x-.0001,y,.0156,.0154,ice,phi],[x,y,nozzle.r,.0139,lichen,phi],
    [-.243,.1819,.0134,.0133,shade,phi],[-.226,.1752,.0128,.0127,deep,2.723],
    [-.213,.1693,.012,.0126,ink,2.571],[-.202,.1605,.0119,.0121,0x172527,2.28],
    [-.192,.148,.0118,.0113,0x09111a,2.118],[-.182,.132,.0114,.011,0x03080d,2.085],
    [-.179,.126,.001,.0009,0x03080d,2.115]
 ]
 bentTube(b,spout,b.compact?16:28)
 // A clay collar is pulled out of the same clay at the shoulder.
 const collar=[
   [-.129,.0935,.0395,.0378,lichen,2.782],
   [-.132,.0951,.039,.037,leaf,2.782],
   [-.134,.0957,.0388,.0365,lime,2.782],
   [-.136,.0966,.0384,.0363,lime,2.782],
   [-.138,.0975,.0368,.0348,celadon,2.782],
   [-.139,.098,.0353,.033,shade,2.782]
 ]
 bentTube(b,collar,b.compact?16:28)
}
// Raised sockets are lofted from the actual belly to the handle rather
// than leaving the projecting ends of its swept tube exposed.
function socket(b,upper){
 const n=b.compact?24:40,base=upper?.128:.058
 const ring=[
   [0,-.00087,1.027,shade],[.043,.0011,1.029,celadon],[.091,.002,1.006,ice],
   [.196,.002,.907,leaf],[.311,.0014,.762,shade],[.452,.001,.659,deep],
   [.489,0,.698,gilt],[.519,0,.71,sun],[.554,0,.674,gilt],
   [.617,0,.631,kiln],[.841,0,.596,rust],[.924,0,.581,gilt],[.972,0,.599,sun],[1,0,.483,rust]
 ]
 const g=surface(n,ring.length-1,(u,v,i,j)=>{
   const a=u*tau,[t,inset,f,c]=ring[j]
   const y=base+cos(a)*(upper?.0258:.0262)
   const z=sin(a)*(upper?.0311:.0312)
   const r=wallRadius(y,Math.acos(z/.117))-.00017
   const start=sqrt(r*r-z*z),rise=upper?.033:-.001
   const shoulder=lerp(start,upper?.151:.162,t)
   const h=base+rise*(t+.151*sin(t*PI))
   const bend=upper?-.23*t:.072*t
   return [lerp(shoulder,lerp(upper?.109:.119,upper?.151:.162,t),t)+bend*cos(a)*f*.026+inset,
     h+f*cos(a)*.026,f*sin(a)*(.0311-.0046*t),u,.054*v,c]
 })
 b.add(weld(g,n),WHITE,CELADON)
}
function handle(b){
 const arch=[
    [.087,.127,0],[.116,.143,0],[.151,.161,0],[.185,.163,0],
    [.205,.143,0],[.21,.11,0],[.203,.079,0],[.18,.06,0],
    [.141,.057,0],[.099,.066,0]
 ]
 const path=new T.CatmullRomCurve3(arch.map(a=>vec(...a)))
 const n=b.compact?27:43,P=[]
 for(let i=0;i<=n;i++){
   const u=i/n,p=path.getPoint(u),t=path.getTangent(u)
   const open=smooth(u,.014,.29)*(1-smooth(u,.789,.96))
   const r=.0134+.00065*(1-open)
   const color=col(u>.257&&u<.803?0x583526:0x936441).lerp(col(0xe9c589),.128*cos(3*t.x)+.107)
   P.push([p.x,p.y,r,r*(1.162-.162*open),color,Math.atan2(t.y,t.x)])
 }
 bentTube(b,P,b.compact?10:14,COPPER)
 for(let [t0,t1] of [[.238,.327],[.728,.809]]){
    const profile=[[0,1,ink],[.08,1.225,deep],[.16,1.277,gilt],[.31,1.233,sun],[.39,1.15,kiln],[.65,1.168,rust],[.739,1.2,gilt],[.84,1.254,sun],[.955,1.251,gilt],[1,1.021,umber]]
    bentTube(b,profile.map(([t,a,c])=>{
       const u=lerp(t0,t1,t),p=path.getPoint(u),D=path.getTangent(u)
       return [p.x,p.y,.0137*a,.0138*a,c,Math.atan2(D.y,D.x)]
    }),b.compact?10:16,COPPER)
 }
 wreath(b,arch,18,.01533,.323,.731,b.compact?12:19)
 socket(b,true);socket(b,false)
}
function crown(b,n){
 const lid=[[.156,.068,deep],[.156,.071,shade],[.159,.072,lichen],[.169,.072,shade],
  [.1714,.074,0x543a2c],[.1722,.079,ink],[.1727,.083,shade],[.174,.0851,leaf],[.176,.0854,lime],
  [.1782,.084,ice],[.179,.0827,celadon],[.18,.079,deep],[.1807,.077,leaf],
  [.183,.075,0x6eac97,.0004],[.1877,.0711,celadon,.0009],[.193,.0638,lime,.0013],
  [.198,.0534,ice,.0015],[.201,.0432,lime,.0011],[.203,.032,lichen,.001],
  [.2037,.0239,shade],[.2043,.0143,deep],[.201,.012,ink],[.158,.013,ink],[.156,.068,deep]]
 spun(b,lid,n,ribs)
 firedRing(b,.181,.079,.00157,gilt,b.compact?32:52)
 spun(b,[[.201,.0131,ink],[.204,.018,shade],[.2067,.0185,ice],[.21,.0154,leaf],
    [.215,.0145,shade],[.219,.0166,gilt],[.221,.0168,sun],[.224,.018,shade],[.233,.02,leaf],
    [.242,.018,celadon],[.252,.012,ice],[.26,.006,snow],[.263,0,sun]],b.compact?20:32)
 for(let i=0;i<7;i++){
    const a=tau*i/7
    lotusSlip(b,(s,v,t)=>{
       const q=a+s*.421+.287*v
       const y=.218+v*(.037+.003*sin(7.834*i))
       const l=v<.49?v/.49:1-(v-.49)/.51
       const section=[[.215,.0145],[.219,.0166],[.221,.0168],[.224,.018],[.233,.02],[.242,.018],[.252,.012],[.26,.006]]
       const k=section.findIndex(p=>p[0]>=y),p=section[k-1],g=section[k]
       const under=lerp(p[1],g[1],(y-p[0])/(g[0]-p[0]))
       const r=under-.00032+.00074*l+.00544*t
       return [r*sin(q),y,r*cos(q)]
    },b.compact?8:11,[shade,0x9cc397,ice],-.106)
 }
}
function kilnMark(b){
 // A small mountain seal and two kiln lines under the unglazed foot.
 for(let r of [.0335,.0362])firedRing(b,.00619,r,.00096,rust,b.compact?24:40,CELADON,.53)
 const g=(x,z)=>[x,.00581,z]
 const strokes=[[[-.021,.009],[-.014,.005],[-.009,-.005],[.0007,-.018],[.006,-.004],[.014,.005],[.021,.009]],
 [[-.017,.012],[-.008,.009],[.001,.012],[.012,.009],[.018,.011]]]
 for(let points of strokes)b.tube(0x91492e,points.map(a=>g(...a)),.0017,12,5,.0011)
 b.egg(0xaa5941,.015,.0061,-.009,.004,.00148,.004,0,10)
}
export function springPot(b){
 const n=b.compact?48:84
 spun(b,wall,n,ribs,76)
 firedRing(b,.012,.0637,.0015,gilt,b.compact?32:48)
 firedRing(b,.162,.0798,.00167,gilt,b.compact?40:60)
 kilnMark(b);creases(b);swan(b);handle(b);crown(b,b.compact?48:60)
}
