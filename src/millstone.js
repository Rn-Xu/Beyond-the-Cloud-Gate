// The petals are pressed into the turning, including the two raised
// edges, midrib and shadow where two lobes meet. The glaze continues
// through the rolled lip and the whole working surface to the bottom.
import {PI,tau,half,sin,cos,min,max,abs,exp,sqrt,floor,clamp,smooth,surface,tint,WHITE} from './base'
import {closedWheel} from './springclay'
import {pa,ramp} from './carving'
const sq=t=>t*t
const glaze=ramp([0x112a2c,0x234b46,0x38746b,0x578f7c,0x8bb299,0xbdd1ad,0xeff0ce])
const foot=[[0,0,0x32231a],[0,.266,0x634131],[.006,.305,0x855239],[.016,.317,0x442e22],[.027,.319,0x293e39],
   [.034,.3161,0x35504b],[.039,.314,0x253731],[.044,.316,0x486758],[.056,.306,0x81987a],
   [.062,.3,0x59826a],[.068,.292,0x2e4a42],[.073,.291,0x132f31]]
const inner=[[.334,.416,0x1e3932],[.338,.424,0x6a836e],[.347,.426,0x52816c],[.352,.422,0x2d594e],
    [.358,.42,0x30443e],[.361,.421,0x305f4f],[.367,.425,0x486f5d],[.376,.426,0x6d947a],[.381,.42,0x457967],[.39,.428,0x85ab8b],
    [.403,.432,0x91bba0],[.418,.426,0xb4cfac],[.433,.412,0xbbd3ab],[.44,.393,0xd4d7a6],[.442,.372,0xc8d3a6],
    [.44,.356,0xb5c8a5],[.433,.339,0x82a88f],[.419,.327,0x799d8d],[.397,.321,0x82a894],
    [.362,.316,0x6b897c],[.301,.301,0x637d6c],[.226,.284,0x587461],[.181,.265,0x405851],[.151,.228,0x344c43],
    [.135,.189,0x263930],[.123,.128,0x152720],[.123,0,0x17241f]]
const yLine=[.073,.096,.13,.163,.196,.229,.27,.306,.334]
const rLine=[.291,.299,.311,.331,.353,.372,.392,.408,.416]
const stations=[0,.139,.333,.512,.648,.765,.876,.964,1.058,1.099,1]
const lightStations=[0,.327,.636,.819,.973,1.079,1]
// Redistribute the same row around the outline of each petal. Uniform
// angles turn the taper near the crown into a staircase in grazing light.
function sampleAngle(a,v,small){
    const q=a*18/tau,k=floor(q+.5),d=k%2,t=clamp((v-(d?.128:.013))/(d?.722:.97))
    const b=sin(PI*t)
    const w=.417*b**.563+.045
    const idx=small?lightStations:stations
    const f=q-k,n=idx.length-1,u=Math.round(abs(f)*n*2)
    if(u===n||t<=0||t>=1)return a
    const crest=.012*sin(tau*t)*b
    const x=small?min(w*idx[u],.493):(u<9?w*idx[u]:.25+.529*w)
    const weight=smooth(b,.019,.251)
    return (k+f+weight*(Math.sign(f)*x-f+crest*(u===0?0:1-u/n)))*tau/18
}
function wall(v,a){
    const i=a*18/tau,k=floor(i+.5),d=(k%2)
    const t=clamp((v-(d?.128:.013))/(d?.722:.97)),b=sin(PI*t)
    const aim=i-k-.012*sin(tau*t)*b
    const rim=.417*(b**.563)+.045
    const q=aim/rim
    const spread=max(0,1-q*q)
    const tip=smooth(t,0,.115)*(1-smooth(t,.893,1))
    const base=max(0,b)**.706
    const bowl=spread**1.346*base
    const vein=base*exp(-sq(q/.157))
    const lip=tip*exp(-sq((abs(q)-.756)/.129))
    const valley=tip*exp(-sq((abs(q)-.971)/.139))
    const flute=.00067*cos(a*36+.143*sin(t*6))*sin(PI*v)
    const rise=(d?.016:.023)*bowl+.0031*vein+.0031*lip-.0019*valley+flute
    const edge=.109+.225*v-.034*cos(q*5)*base*spread
    const pigment=glaze(edge+.331*bowl+.151*vein+.273*lip-.142*valley+.052*tip*(1-d),.959+.046*cos(3*a+.781*t))
    return [pa(yLine,v),pa(rLine,v)+rise,pigment]
}
export function mortarShell(b,m,small){
   const count=18*(small?12:20),steps=small?24:43
   const rows=foot.concat(Array.from({length:steps-1},(_,i)=>(i+1)/steps),inner)
   const stone=surface(count,rows.length-1,(u,v,i,j)=>{
      const a=typeof rows[j]==='number'?sampleAngle(u*tau,rows[j],small):u*tau
      const [y,r,c]=typeof rows[j]==='number'?wall(rows[j],a):rows[j]
      const stain=.966+.02*cos(19*a+y*5)+.025*sin(5*a+y*11)+.022*cos(13*a-y*33)
      return [r*sin(a),y,r*cos(a),u,y,tint(c,r<.116?.996:stain)]
   })
   closedWheel(b,stone,count,rows,0)
   // Strips follow the centreline of the mould at exactly the ring
   // heights, so neither end of an inlay is ever hanging off a lobe.
   for(let k=0;k<18;k+=2){
      const a=tau*k/18,low=Math.ceil(steps*.173),high=floor(steps*.877)
      m.add(surface(4,high-low,(u,v,i,j)=>{
         const t=(low+j)/steps
         const [y,r]=wall(t,a)
         const s=sin(v*PI)
         const w=(u-.5)*(.0017+.006*s**.731)
         const h=r-.00121+.00328*(1-sq(u*2-1))*s
         const c=i===2?0xf1d385:i%2?0xcd923d:0x764923
         return [h*sin(a)+w*cos(a),y,h*cos(a)-w*sin(a),u,v,tint(c,.791+.21*s)]
      }),WHITE)
   }
   for(const y of [.039,.358])m.ring(y>.1?0xca874d:0x986332,0,y,0,y>.1?.42:.314,.0036,half,0,0,small?72:108,6)
}
