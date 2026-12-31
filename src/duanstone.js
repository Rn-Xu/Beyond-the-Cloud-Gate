// A hollow inkstone. The shelf for rubbing the ink stick slopes down
// toward the well. Dark jade mountains at the other end hold a wet brush.
import {T,tau,PI,half,sin,cos,smooth,lerp,pow,abs,tint,col,surface,WOOD,WHITE} from './base'
import {weld,pair} from './craft'
import {honed} from './shapedwood'
import {closedWheel,spun,shade,leaf,celadon,gilt,sun,CELADON,COPPER,FIBRE,ink,deep,rust,umber} from './springclay'
import {brush} from './wolfhair'
const aubergine=0x423c40,dark=0x23202a,deepPlum=0x342b31,lavender=0x615452,lit=0x79675a
const stone=78,liquid=79
function cloudy(b,x,y,z,a,k){
 const lower=0x51454a,upper=0x8c7c69
 b.frame(x,y,z,a,()=>{
   const l=[[.011,0,.014],[.006,.001,.007],[.011,.003,-.002],[.019,.005,-.001],[.023,.003,.009],[.016,.002,.016],
     [.009,.002,.018],[-.003,.003,.014],[-.008,.003,.005],[-.011,.002,-.009],[-.017,.001,-.017],[-.022,-.001,-.011]]
   b.tube(k===0?lavender:lower,l,.0035,19,7,.0018,stone)
   b.tube(upper,l.slice(2,8).map(([x,y,z])=>[x+.00027,y+.0031,z]),.0008,12,5,.00048,stone)
 },k===0?1:.72)
}
export function duanStone(b){
 const N=b.compact?36:60
 const profile=[[.006,0,0,0,dark],[.003,.089,.124,0,dark],[.002,.102,.13,0,deepPlum],[0,.105,.132,0,deepPlum],
   [0,.11,.135,0,aubergine],[.002,.113,.138,0,lavender],[.006,.114,.14,0,dark],
   [.012,.115,.141,0,aubergine],[.019,.119,.144,0,lavender],[.025,.119,.145,0,aubergine],
   [.031,.118,.144,0,dark],[.035,.119,.145,0,deepPlum],[.04,.121,.146,0,lavender],
   [.045,.121,.146,0,lit],[.05,.118,.143,0,lavender],[.051,.114,.139,0,aubergine],
   [.05,.111,.136,0,lavender],[.05,.101,.119,.007,lavender],[.051,.096,.108,.014,deepPlum],
   [.053,.093,.101,.019,lavender],[.052,.091,.099,.019,lit],[.05,.089,.097,.019,lavender],
   [.044,.088,.094,.019,dark],[.036,.087,.092,.019,deepPlum],[.031,.08,.085,.019,dark],
   [.028,.068,.079,.019,deepPlum],[.027,0,0,.019,dark]]
 const coords=(u,x,z,shift)=>{
    const a=u*tau,c=cos(a),s=sin(a),t=1.+.031*sin(3*a)+.011*cos(7*a+.213)+.19*c
    return [x*s*t,shift+z*c*(1.-.028*cos(3*a))]
 }
 const body=surface(N,profile.length-1,(u,v,i,j)=>{
    const [h,w,L,r,c]=profile[j],[x,z]=coords(u,w,L,r)
    const edge=smooth(h,.013,.042)
    const rub=smooth(-z,.03,.088)
    return [x,h+edge*.004*abs(sin(u*tau*2))-rub*.003*edge,z,x*4.,z*3.+h,tint(c,1.+.073*sin(17*u+21*v))]
 })
 closedWheel(b,body,N,profile,stone)
 // The waterline meets the inner profile at its actual intersection.
 // Only one end is wet. A wide dry shoulder remains below the carving.
 const level=.0399
 const wet=surface(N,9,(u,v,i,j)=>{
   let a=.44,point
   for(let k=0;k<12;k++){
     const [x,z]=point=coords(u,.087+.001*a,.092+.002*a,.019)
     const h=.036+.008*a
     const err=level-(h+smooth(h,.013,.042)*(.004*abs(sin(u*tau*2))-.003*smooth(-z,.03,.088)))
     a+=err*103
   }
   const r=.001+v*.999
   return [point[0]*r,level+.000147*pow(v,8),.019+(point[1]-.019)*r,u,v,j<7?0x0f131a:j<9?0x171923:0x2a2730]
 },true)
 delete wet.gridSize
 b.add(weld(wet,N),WHITE,liquid)
 for(let i of pair){
    cloudy(b,i*.049,.0517,-.095,i*1.225,0)
    cloudy(b,i*.074,.052,-.061,i*.683,1)
    const a=0x81725e
    b.tube(a,[[i*.041,.055,-.102],[i*.026,.0537,-.111],[i*.012,.052,-.108],[i*.006,.05,-.099]],.0019,12,6,.0007,stone)
 }
 b.egg(lavender,0,.05,-.104,.0147,.0047,.014,stone,14)
 b.egg(0xae7752,0,.054,-.104,.0088,.00202,.0087,stone,13)
 // A small patch of the yellow 'eye' found in the grey-purple slate.
 b.egg(0xc7ac7d,0,.0559,-.104,.0041,.00061,.0042,stone,12)
 b.egg(aubergine,.0013,.0564,-.104,.0021,.00081,.0023,stone,10)
}
const y=.0429
export const brushAt={x:-.444,y,z:.263}
export function restingBrush(b){
 const before=b.matrix
 b.frame(brushAt.x,brushAt.y,brushAt.z,0,()=>{
    b.matrix.multiply(new T.Matrix4().makeRotationZ(half))
    brush(b,5,.439)
 })
}
export function peaks(b){
 // Brush axis runs east to west. The double mountain in each stand has a
 // 24 mm notch. Its polished saddle is just below the cane.
 for(let [x,h] of [[-.745,b.compact?.033993:.03357],[-.604,b.compact?.034206:.033812]]){
   b.frame(x,0,brushAt.z,0,()=>{
     honed(b,0x634032,0,0,0,.049,.009,.115,.01,.0026)
     honed(b,deep,0,.009,0,.034,.011,.096,.009,.003,CELADON)
     honed(b,0x81b4a1,0,.02,0,.025,h-.02,.051,.009,.003,CELADON)
     for(let d of pair){
        b.frame(0,0,.031*d,0,()=>{
           const peak=d===1?.069:.061
           spun(b,[[.017,0,ink],[.017,.013,ink],[.021,.0152,shade],[.027,.0158,shade],[.037,.0143,leaf],
              [.046,.0103,shade],[peak-.009,.0078,celadon],[peak-.003,.00363,0xcde0c4],[peak,0,0xe3ecc5]],12)
        })
     }
   })
 }
}
