import {PI,tau,half,sin,cos,sqrt,pow,abs,min,max,clamp,smooth,rng,col,tint,vec,surface,WHITE} from './base'
import {pa,sweep,plume,side,ramp,ice,ivory,bronze,gold,sea,deep,ink,Y} from './carving'
import {weld} from './craft'
import {goldenEye} from './amberlens'

const lapis=0x103956,tide=0x157f85,mint=0x6bcac6
const silk=[0x307289,0x95cfd7,0xe4fdf2,0xfff1c7]
const pale=[0x1b737e,0x74c6ca,0xd5faff,0xfffeeb]
const warm=[0x6b351f,0xb46c25,0xffc860,0xffe5a4,0xfbf1c7]
// Fit the iris to the curvature of the luminous inner lid. Both the radial
// fibres and pupil have the exact surface depth at every vertex.
export function fieryEye(s,m,l,xyz,d,small){
 // One continuous bezel follows the sclera. Each golden band and the
 // dark waterline share a ring rather than cutting across the lower lid.
 const bands=[
   [.568,.201,.223,.223,0x180e1a,0x421e14],
   [.582,.233,.236,.222,0x110918,0x2a1722],
   [.604,.254,.246,.246,0x15212b,0xd59439],
   [.635,.289,.273,.26,0x946236,0xf3bd64],
   [.65,.316,.264,.243,0x532c1f,0x825324],
   [.673,.353,.243,.222,0x0b192a,0x0c3645],
   [.705,.385,.244,.214,0x0b263c,0x114456],
   [.747,.428,.214,.221,0x0c3c4b,0x467a71],
   [.78,.472,.174,.223,0x16535b,0x52968a],
   [.798,.518,.142,.201,0x22807b,0x155b66],
   [.826,.556,.105,.137,0x146164,0x1f7177],
   [.846,.596,.097,.087,0x092b44,0x0d3442],
   [.89,.667,-.075,-.096,0x0c5264,0x134c63],
   [.91,.746,-.245,-.291,0x0c4351,0x0a435b]]
 const seg=small?96:192
 // Past the golden waterline the orbit breaks into two staggered
 // rows of folded dermal scales. The bases join the socket continuously.
 const layers=[0,1,2,3,4,4.46,4.92,5.33]
 for(let j=0,n=small?14:23;j<=n;j++)layers.push(5.6+5.742*j/n)
 layers.push(11.723,12.16,12.56,13)
 const prof=[0,1,2,3].map(i=>bands.map(p=>p[i]))
 const frame=surface(seg,layers.length-1,(u,v,i,j)=>{
    const a=i===seg?0:tau*u,t=cos(a),k=sin(a),sky=smooth(k,-.411,.48)
    const q=layers[j],h0=Math.floor(q),h1=min(h0+1,13),g=q/13
    const [w,h,out,under]=prof.map(p=>pa(p,g))
    const x=w*t,y=h*pow(max(0,1-t*t),.885)*(Math.sign(k)-.056*t)
    const z0=out*sky+under*(1-sky)+g*(.106*sin(a*2)-.088*t)
    const c0=col(bands[h0][5]).lerp(col(bands[h0][4]),sky)
    const c1=col(bands[h1][5]).lerp(col(bands[h1][4]),sky)
    const dye=c0.lerp(c1,q-h0).multiplyScalar(.851+.156*k+.131*t*t)
    const v0=clamp((q-5.386)/6.083),cell=v0*2
    const scale=2*(cell>1?cell-1:cell)-1
    const tangent=22*u+.338*cos(a*3.0)+.084*sin(a*8)+.26*scale+(cell>1?.477:0)
    const side=2*(tangent-Math.round(tangent))
    const curve=scale+.714*side*side-.076
    const inner=clamp(1-.771*side*side-.815*curve*curve)
    const cover=smooth(v0,0,.113)*(1-smooth(v0,.816,.99))*smooth(abs(k),.024,.319)
    const edge=cover*Math.exp(-((curve-.596)**2)*21)*clamp((1-abs(side))*3)
    const peak=pow(inner,1.614)*cover
    const relief=.044*peak+.019*edge-.0063*cover
    const line=clamp(1-abs(q-6.36)*2.28)
    dye.lerp(col(0x4dafa2),.369*peak)
    dye.lerp(col(0x072034),.319*cover*(1-peak))
    dye.lerp(col(k>0?0x9ac5a0:0xe3b063),edge*.624)
    dye.lerp(col(0xdc9952),line*smooth(cos(a*5+2.3*k),-.51,.961)*.61)
    dye.multiplyScalar(1+.21*peak-.237*cover*side*side-.136*g)
    return [...xyz(x,y,z0+relief),u,v,dye]
 },d<0)
 ;(s.limbus||=[]).push([s.n,l.n+(seg+1)*(small?20:32),seg+1])
 s.add(weld(frame,seg),WHITE,2.67)
 goldenEye(l,xyz,d,small,seg)
}
// Narrow overlapping cheek plates seat against the exposed lower socket.
// Pigment along the lower rim rolls into the edge of each fin.
export function cheekFins(s,d,small){
 const teal=ramp([0x082435,0x0b5366,0x08727b,0x1a9292,0x41b6aa,0x8acebc])
 for(let j=0;j<4;j++){
    const x=1.022+.159*j,y=-.122-.091*j,z=-2.31+.311*j
    const stroke=side([[x,y,z],[x+.16,y-.046,z+.43],[x+.488,y-.086,z+.996],
      [x+.833,y+.034,z+1.571],[x+1.033,y+.343,z+2.026],[x+1.22,y+.633,z+2.689]],d)
    const r=.136+j*.014
    sweep(s,stroke,[.006,r*.493,r,r*.933,r*.626,r*.268,.001],
      (v,x0,y0)=>{
          const c=teal(.014+.784*v+.042*j,.838+.195*y0*y0+.098*x0)
          const gilt=(.71+.24*cos(j*3))*smooth(-x0,.49,.989)*smooth(v,.023,.331)*(1-smooth(v,.826,.971))
          return c.lerp(col(j%2?0xe6a851:0x8cd7c1),gilt)
      },.614,small?7:10,small?14:23,Y,d*.274)
 }
}
// The flutes belong to the antler wall. Each branch starts within its
// parent and eases into a broad root. No detached gilding on the silhouette.
import {relief} from './relief'
import horn from '../assets/longHorn.skin'
import lite from '../assets/longHornLite.skin'
export function antler(m,d,small){
 ;(m.racks||=[]).push(m.n)
 m.add(relief(small?lite:horn,d),WHITE,3.44)
}
export {earFins} from './auricle'
export function crownJewel(s,m,l,small){
 const n=small?32:60
 function map(x,z,h){
    return [x,1.464+z*.547+h*.837,-1.229+z*.837-h*.547]
 }
 // A lotus setting wraps one luminous, cabochon-cut piece of green jade.
 const bands=[[1.12,-.123,0x062136],[1.103,-.005,0x0f4158],[1,.086,0x09404f],[.935,.105,0x582c17],
    [.873,.137,0xd48832],[.819,.158,0xfbd881],[.748,.157,0xba7331],[.679,.144,0x472124],
    [.614,.172,0x87501f],[.587,.189,0xf5b44d],[.519,.188,0xffdf86],[.472,.143,0x053c46]]
 const g=surface(n,bands.length-1,(u,v,i,j)=>{
   const a=i===n?0:u*tau,[r,h,c]=bands[j]
   const flute=cos(a*6),w=r*(1+.071*flute*(1-v))
   const taper=.92-.183*sin(a)
   return [...map(cos(a)*.373*w*taper,sin(a)*.668*w,h+.018*flute*(1-v)),u,v,tint(c,.893+.135*flute)]
 })
 m.add(weld(g,n),WHITE)
 const facets=[[.562,.149,0x053b50],[.527,.191,0x0d837e],[.454,.223,0x09b7ad],[.328,.263,0x2ce6ca],[.224,.272,0x93f5cf],[0,.282,0x30cdb0]]
 const k=small?14:24
 const gem=surface(k,facets.length-1,(u,v,i,j)=>{
   const a=(i===k?0:u*tau)+.098*(j%2),[r,h,c]=facets[j]
   const w=(.92-.183*sin(a))*cos(a)*r
   const sparkle=.847+.246*cos(3*a+j*1.763)+.131*sin(7*a-j*1.876)-.114*sin(a)
   const colour=tint(c,j===5?1:sparkle)
   return [...map(.373*w,.668*sin(a)*r,h),u,v,colour]
 })
 l.add(weld(gem,k),WHITE)
 l.egg(0xeaffea,...map(-.051,.054,.268),.021,.017,.023,0,12)
 l.egg(0xbafff8,...map(-.023,.117,.244),.011,.012,.014,0,9)
}
