// A linen mattress, a quilt folded back on itself and an embroidered
// bolster. Upholstery is shaped as a continuous loft with rounded seams.
import {T,PI,half,tau,sin,cos,abs,sqrt,max,min,clamp,lerp,smooth,col,tint,vec,surface,Batch,WHITE,WOOD,GLAZE} from './base'
import {turn,weld,pair,leafRelief,fine,flourish} from './craft'
import {X,Y,sweep,pa,ramp} from './carving'
import {addRadial,landing,heart,sap,red,iron,wood,maroon,edge,river} from './heartwood'
import {cloth,damask} from './keeperink'
import {carvingTable} from './keeperdesk'
const ochre=0xbe7544,husk=0xe3af64,fig=0x806241,flax=0xedd7a5,blue=0x45676a,teal=0x285556,rose=0xb34d33
const signed=(x,n)=>Math.sign(x)*abs(x)**n
function cushion(b,x,y,z,L,H,D,c,sides,hue){
 const n=36,k=24
 const clothFace=(t,u)=>{
    const q=PI*(u-.5),a=t*tau,f=signed(cos(q),.41)
    const X=L*signed(sin(q),.44),Y=H*f*signed(cos(a),.56)
    const Z=D*f*signed(sin(a),.46)
    const gather=(1-.141*abs(sin(a))**8)*(.019*sin(u*52+cos(a)*5.19)+.038*sin(u*18.76+a*2.1))*(.323+.73*abs(sin(q)))
    const compression=.037*cos(X*35-Z*4.5)*abs(sin(a))**11
    return [x+X,y+Y*(1+gather-compression),z+Z*(1+.53*gather)]
 }
 const geo=surface(n,k,(t,u)=>{
    const s=cos(t*tau)
    const edge=abs(2*u-1),m=col(c).lerp(col(sides),smooth(edge,.673,.79))
    const v=.717+.162*s+.111*smooth(s,0,.943)+.032*sin(PI*t*24+u*.39)
    return [...clothFace(t,u),u*L*2,t*D*4,tint(m,v)]
 },true)
 b.add(weld(geo,n),WHITE,hue)
 fine(b,f=>{
   for(let d of pair){
      const t=d===1?.25:.75
      const p=Array.from({length:23},(_,k)=>clothFace(t,k/22))
      sweep(f,p,[.004,.008,.007,.004],[0xb27b55,flax,0xae763e],.876,5,24,Y)
      const seam=Array.from({length:27},(_,k)=>clothFace(k/26,.5+d*.311))
      sweep(f,seam,[.006,.006],ochre,.981,5,26,X)
   }
 })
}
function quiltPoint(u,v,lift=0){
 // u follows the body and v crosses the sides of the daybed.
 const x=lerp(-.978,.287,u)+.028*sin(v*5.343)*u+.012*cos(v*22.641)*(1-u)
 const z=pa([-.419,-.37,-.149,.081,.284,.483,.562,.573,.572,.582],v)+.012*sin(6.25*x+v*.68)
 const h=pa([.621,.663,.688,.693,.68,.628,.506,.372,.251,.163],v)
 const fold=.026*sin(x*32.11-2.92*v)+.012*cos(x*47.322+8.782*v)
 const gather=.032*cos((v+x*.032)*29.372)+.012*sin(v*54.22+x*1.353)
 return [x,h+fold*(.41+.61*v)+.618*gather*(1.-v)+lift,z+.53*fold*smooth(v,.51,.79)+.711*lift*smooth(v,.46,.727)]
}
function quilt(b){
 b.add(surface(34,32,(u,v)=>{
    const u0=.13*(1-smooth(u,.73,.824)),t=u0+.051*cos(18*v+u*5.3)
    const shade=col(0x224848).lerp(col(0x46796e),.55+t)
    const c=shade.multiplyScalar(1.-.36*smooth(v,.531,.729))
    return [...quiltPoint(u,v),u*1.492,v*1.781,c]
 }),WHITE,damask)
 b.add(surface(13,32,(u,v)=>{
    const t=.8+.212*u+.026*cos(7*v)
    const lift=.012+.048*sin(PI*u)**.37
    return [...quiltPoint(t,v,lift),t,v*1.492,tint(u<.142?0xa06442:flax,.74+.213*sin(PI*u))]
 }),WHITE,cloth)
 // Bound seams pass over all folds including the free-flowing hem.
 fine(b,f=>{
    const warp=(u,v,h=.009)=>quiltPoint(u,v,h)
    for(let i=0;i<4;i++){
       const k=[.013,.044,.727,.755][i]
       const p=Array.from({length:35},(_,j)=>warp(k,j/34))
       sweep(f,p,[.005,.005],i%2?ochre:flax,.827,5,34,X)
    }
    for(let v of [.018,.031,.941,.971,.989]){
       const p=Array.from({length:30},(_,k)=>warp(k/29,v))
       sweep(f,p,[.006,.008],v>.945?ochre:flax,.824,5,34,Y)
    }
    for(let i=0;i<41;i++){
       const [x,y,z]=quiltPoint(i/40,1)
       const h=.057+.01*cos(11*i)
       f.rod(i%3?0xefce91:0xd29747,[x,y,z],[x+.008*sin(i),y-h,z+.01*cos(18*i)],.007,.004,0,4)
    }
 })
}
function rail(b){
 for(let d of pair){
   const x=d*1.071
   for(let z of [-.453,.451]){
      const y=z<0?1.938:1.103
      b.cyl(0x7d432c,x,(.422+y)/2,z,.048,y-.422,.048,WOOD,10)
      b.cyl(iron,x,y-.062,z,.058,.078,.058,0,9)
      b.egg(edge,x,y,z,.069,.081,.069,0,10)
   }
   b.box(heart,x,.921,-.001,.083,.058,.918,WOOD)
   for(let j=0;j<6;j++)b.box(wood,x,.706,-.391+j*.154,.051,.378,.032,WOOD)
   b.box(heart,x,.737,-.002,.064,.037,.914,WOOD)
   b.rod(0x97532e,[x,1.94,-.469],[x,2.089,.079],.053,.043,WOOD,10)
 }
 b.box(heart,0,.894,-.438,2.186,.081,.082,WOOD)
 b.box(maroon,0,.744,-.461,2.102,.24,.057,WOOD)
 b.rod(heart,[-1.182,2.088,.076],[1.166,2.088,.076],.042,.042,WOOD,10)
 for(let i=0;i<9;i++){
    const x=(i-4)*.221
    b.box(river,x,.733,-.406,.116,.116,.058,0,0,0,.782)
    b.box(ochre,x,.734,-.371,.089,.089,.011,0,0,0,.782)
 }
}
export function keeperRest(s){
 const {b}=s
 addRadial(b,-half,landing,2.468,b=>b.frame(0,0,0,PI,b=>{
    carvingTable(b,2.316,1.036,.447,wood)
    rail(b)
    cushion(b,0,.531,0,1.09,.093,.446,0xe9d2a0,0xd49963,cloth)
    cushion(b,.693,.705,-.016,.232,.119,.369,0xcb764e,0x793124,damask)
    quilt(b)
    fine(b,f=>{
       // Loose side fabric threaded onto nine separate loops.
       for(let k of pair){
         for(let j=0;j<7;j++){
            const x=k*(.604+.061*j)
            f.ring(ochre,x,2.083,.076,.049,.007,0,half,0,11,4)
         }
         const pt=(u,v)=>{
           const x=k*(.601+.383*u+(.387-.209*u)*v+.092*sin(v*4.1))
           const z=.081+(.061-.025*v)*sin(u*26.43+v)+.089*v
           const y=2.038-1.013*v+.015*cos(11.43*u)*v
           return [x,y,z]
         }
         f.add(surface(27,12,(u,v)=>{
            const c=u<.08?flax:v>.946?0xc68d58:0xae593d
            return [...pt(u,v),u*.45,v,tint(c,.683+.176*sin(26.41*u+v))]
         }),WHITE,damask)
         for(let t of [.064,.933]){
            const run=Array.from({length:13},(_,i)=>pt(t,i/12))
            sweep(f,run,[.006,.005],0xcf965b,1,5,14,X)
         }
       }
    })
 }))
}
