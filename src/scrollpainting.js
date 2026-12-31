// The page and both end rollers share a datum. The page is 63.9 cm wide,
// with an undulating edge outside the image and two silk mounting borders.
import {tau,PI,half,cos,sin,pow,abs,min,max,smooth,lerp,tint,surface,WHITE,WOOD} from './base'
import {weld,pair} from './craft'
import {axle} from './shapedwood'
import {CELADON,COPPER,FIBRE,gilt,sun,deep,shade,ice,ink,celadon,leaf,umber} from './springclay'
export const silkCentre={x:.044,z:.057}
const ivory=0xffefcb,pine=0x245851,bone=0xdac091,red=0x983c28,reed=0x86533b
const X=.359,Z=.2432,R=.056,H=R+.0039
export const silkY=(x,z)=>{
 // Two broad wrinkles, near-flat under the seal.
 const m=smooth(abs(x),.109,.315)
 return .00388+.00048*m*sin(21*x+7*z)+.00028*m*sin(51*x-3*z)+.0009*smooth(abs(z),.195,Z)*sin(62*x)
}
export function letterPage(){
 return surface(46,14,(u,v)=>{
    const x=(u-.5)*.639,z=(.5-v)*.456
    return [x,silkY(x,z)+.00011,z]
 })
}
export function roller(b,d){
 const n=b.compact?24:42,cap=b.compact?16:28
 const ivoryD=0xedce94,dark=0x4a3023,porcelain=d===1?deep:0x7b3226
 b.frame(d*X,H,0,0,()=>{
    // A fine warp thread, an embroidered strip and a pair of metal collars.
    const edge=[[.212,R,ivory],[.223,R,ivoryD],[.226,R+.0002,porcelain],[.229,R+.0004,porcelain],
       [.230,R+.0007,sun],[.231,R+.0009,bone],[.232,R+.001,pine],[.238,R+.001,pine],
       [.239,R+.0008,gilt],[.241,R,porcelain],[.2431,R-.001,pine],[.2432,0,porcelain]]
    const back=edge.slice().reverse().map(([s,r,c])=>[-s,r,c])
    axle(b,[...back,[-.187,R,ivory],[-.116,R,0xffebc4],[.063,R,ivory],[.174,R,0xffe7b9],...edge],n,FIBRE)
    for(let side of pair)b.frame(0,0,0,side<0?PI:0,()=>{
       const shaft=[[.2433,.0134,umber],[.2437,.0171,reed],[.245,.0185,0x663622],
           [.247,.0188,umber],[.248,.0233,gilt],[.25,.0241,sun],[.252,.0233,gilt],
           [.254,.0225,ink],[.255,.0205,pine],[.26,.018,shade],[.27,.0168,deep],[.275,.0172,shade],
           [.276,.019,celadon],[.278,.0197,deep],[.279,.02,gilt],[.28,.0199,reed],[.282,.0203,porcelain],
           [.286,.022,porcelain],[.291,.0234,porcelain],[.294,.0236,gilt],[.295,.0226,0xc7814a],
           [.296,.02,dark],[.296,.0171,gilt],[.2968,.0168,sun],[.297,.014,deep],
           [.298,.011,shade],[.2995,.008,celadon],[.2999,0,ice]]
       axle(b,shaft,cap,CELADON)
       // The spiral on the end is continuous, with paper exposed between
       // the turns. There is a separate wound scroll on each side.
       const vane=[[.2432,.014,reed],[.2436,.017,reed],[.244,.0214,ivoryD],[.2436,.0494,ivoryD],[.2432,.0531,reed]]
       axle(b,vane.reverse(),n,FIBRE)
       const loops=b.compact?3:5
       const spiral=surface(n*loops,3,(u,v)=>{
          const a=tau*loops*u,r=.021+u*.0276+.00189*v
          return [sin(a)*r,cos(a)*r,.24396+.00051*sin(PI*v),u,v,v<.22?0xab7046:v>.73?0xbc8656:ivory]
       })
       b.add(spiral,WHITE,FIBRE)
       for(let i=0;i<8;i++){
          const a=tau*i/8
          b.egg(i%2?gilt:sun,.0183*sin(a),.0183*cos(a),.2962,.00134,.00134,.00081,COPPER,6)
       }
    })
 })
}
export function silkRoll(b){
 for(let d of pair)roller(b,d)
 // Curved brocade backing, with the image carried on its own surface.
 const N=b.compact?30:48
 const P=[[-.243,0x83452d],[-.2423,0xcf9c65],[-.2405,0xa8844b],[-.2389,pine],
   [-.234,shade],[-.2329,0xe1ba78],[-.231,0xb58557],[-.2291,ivory],[-.20,ivory],[-.129,0xe7c491],[0,ivory]]
 const cover=P.concat(P.slice(0,-1).reverse().map(([h,c])=>[-h,c]))
 b.add(surface(N,cover.length-1,(u,v,i,j)=>{
   const x=(2*u-1)*X,[z,c]=cover[j]
   return [x,silkY(x,z)-.00081,z,u*.734,v,c]
 },true),WHITE,FIBRE)
 for(let d of pair){
   b.add(surface(N,3,(u,v,i,j)=>{
     const x=(2*u-1)*X,z=.243*d,lo=.000021
     const y=lerp(lo,silkY(x,z)-.00081,v)
     return [x,y,z,u,y,j===0?umber:j===1?0xb17e48:j===2?0xe7c68c:0xf6d59b]
   },d<0),WHITE,FIBRE)
 }
}
