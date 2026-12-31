// 负春 · 云肩。The back of the head is an actual walking surface.
// Use the same chart for the keratin lobes, the chased veins and the
// scalloped ferrule. The two lower steps of the ferrule are recessed.
import {T,PI,tau,sin,cos,abs,max,min,pow,col,surface,smooth,WHITE} from './base'
import {weld,pair} from './craft'
import {pa,ramp} from './carving'
import {tracery} from './planetwire'

const russet=ramp([0x192932,0x2d2922,0x7b532d,0xbf8c4b,0x593a25,0x19413f,0x25877c,0x126157,0x99512c,0xe6b75f,0xffdf94,0x865121,0x212224])
const verdant=ramp([0x0f2c36,0x18464a,0x448271,0x72ad83,0x38695f,0x144241,0x0b292d])
const chased=ramp([0x422821,0x724122,0xc39558,0xf2cf89,0x965732,0x593822,0x142e2e])
const under=ramp([0x132427,0x1a3c3b,0x205f5c,0x317567,0x4e9172,0x83bb91])
const yellow=col(0xeabc6f),pale=col(0xafddb4),pea=col(0x2d9286)
const lobe=x=>pow(max(0,sin(PI*x)),.641)
const stations=[0,1,-2,2,-1]
const ringRadius=[1.561,1.537,1.448,1.409,1.37,1.31,1.259,1.177,1.124,1.058,1.011,.957,.875]
const ringHeight=[.018,.146,.201,.222,.205,.213,.219,.212,.219,.249,.263,.249,.179]
// Do not leave the centre of a cabochon open. A single tangential
// normal and a triangle fan replace the repeated points at the pole.
function cabochon(g,n){
   const P=g.attributes.position,V=g.attributes.normal,C=g.attributes.color
   const on=new T.Vector3(),N=new T.Vector3()
   for(let j=0;j<n;j++)N.add(on.fromBufferAttribute(V,j+n+1))
   N.normalize()
   for(let j=0;j<=n;j++){
      V.setXYZ(j,N.x,N.y,N.z)
      P.setXYZ(j,P.getX(0),P.getY(0),P.getZ(0))
      C.setXYZ(j,C.getX(0),C.getY(0),C.getZ(0))
   }
   const I=g.index.array,Q=new I.constructor(I.length-3*n)
   for(let i=0;i<n;i++){Q[i*3]=0;Q[i*3+1]=n+2+i;Q[i*3+2]=n+1+i}
   Q.set(I.subarray(n*6),3*n)
   g.setIndex(new T.BufferAttribute(Q,1))
   return weld(g,n)
}
export function tablet(parts,shape,i,small,glass,colours){
   const N=stations[i],F=N*.347,goal=.741-.084*abs(N)
   const extent=goal+.108
   const wave=t=>F*(.515+.485*smooth(t,0,.671))+.037*N*sin(PI*t)
   const span=t=>.021+.152*pow(max(0,sin(PI*t)),.565)
   const height=(x,t)=>{
      const k=sin(PI*t)*cos(.5*PI*x)
      return .103-.147*(1-smooth(k,.001,.169))+.139*pow(max(0,k),.641)
   }
   const plate=(x,t,h=0)=>shape(wave(t)+span(t)*x,.022+extent*t,height(x,t)+h)
   const hue=col(colours[i])
   const fade=col(i===1||i===3?0x624a31:0x273635)
   // A soft groove below the setting and a darker shoulder at each
   // rolled edge give depth even in the shadow of the horns.
   const U=small?16:24,V=small?29:44
   const shield=surface(U,V,(u,t)=>{
       const x=u*2-1,k=sin(PI*t)*sin(PI*u)
       const a=(wave(t)+span(t)*x-F)/.081,b=(.022+extent*t-goal)/.051
       const shade=.571+.429*smooth(a*a+b*b,1.32,3.49)
       const bright=.85+.074*cos(4*t+9*x)+.053*cos(8*t+22*x)
       const c=under(.096+.831*k,bright*shade)
       c.lerp(fade,.786*(1-smooth(1-abs(x),.042,.239)))
       c.lerp(hue,.047*k*k)
       return [...plate(x,t),u,t,c]
   },true)
   parts.body.add(shield,WHITE)
   // A narrow stem splits into three pairs of upturned leaves. The
   // engraved shoulder is carried on the same normals as its parent.
   for(let d of pair){
      for(let j=0;j<3;j++){
         const z=.113+.168*j+.006*N*d,L=.276-.014*j
         const roll=(v)=>.094+.548*v+.127*sin(PI*v)
         parts.tiles.add(surface(6,small?8:15,(u,v)=>{
            const p=2*u-1,f=lobe(v),k=f*(1-p*p)
            const x=roll(v)+p*(.011+.206*f)
            const t=z+v*L-(p*.021+.035)*f
            const c=verdant(u,.633+.326*f)
            c.lerp(pea,.283*k)
            if(j===1)c.lerp(pale,.087*k)
            const h=.037*k-.012*p*p-.012*(1-f)**3
            return [...plate(d*x,t,h),u,v,c]
         },d>0),WHITE)
         // Raised spine. Both tips die inside the carved leaf.
         if(!small||j===1)parts.fine.add(surface(4,12,(u,v)=>{
            const a=.071+v*.865,p=2*u-1,f=lobe(a)
            const x=roll(a)+.032*p*lobe(v)
            const t=z+a*L-.035*f
            return [...plate(d*x,t,.037*f+.009*lobe(v)-.012*p*p-.006*(1-lobe(v))),u,v,chased(u,.49+.322*lobe(v))]
         },d>0),WHITE)
      }
   }
   // A taper and a spherical root replace the cut end of each light.
   // The stem now finishes inside the socket, with no air gap.
   const trace=(x,t,h=0)=>{
      const a=.073+.766*t
      const width=(.076+.064*cos(PI*(a-.08))**2+.034*cos(7*PI*a))*smooth(t,0,.119)
      const x0=(.004+width)*x
      const rise=.012+.044*pow(sin(PI*t),.52)
      return plate(x0,a,h+rise*(1-.823*x*x)-.017*x**6-.023*(1-smooth(t,0,.107)))
   }
   glass.add(surface(8,small?25:37,(u,t)=>{
      const x=2*u-1
      const c=hue.clone().multiplyScalar(.374-.252*x*x).lerp(pale,.076*(1-abs(x)))
      return [...trace(x,t),abs(x),8+i+.91*t,c]
   },true),WHITE)
   for(let d of pair)parts.fine.add(surface(4,small?24:38,(u,t)=>{
      const p=2*u-1
      return [...trace(d*(.943+.18*p),t,.005+.013*(1-p*p)),u,t,chased(u,.68+.134*sin(t*24.7))]
   },d>0),WHITE)
   // A turned shoulder, a recessed enamel channel and eight inlaid
   // petals. This is a fitted ridge, not a stack of intersecting rings.
   const radial=(a,r,h)=>shape(F+.081*r*cos(a),goal+.051*r*sin(a),h)
   const rim=(a,r)=>r*(1+(.027+.012*cos(8*a))*cos(8*a)*smooth(r,.936,1.377))
   const metal=(a,r,h)=>radial(a,rim(a,r),h)
   const n=small?32:56
   parts.metal.add(weld(surface(n,12,(u,t,j,k)=>{
      const a=u*tau,v=sin(8*a+.34*N),p=cos(a*24)
      const c=russet(t,.901+.093*v+.056*p)
      if(k===6)c.lerp(yellow,.315*max(0,p)**4)
      return [...metal(a,ringRadius[k],ringHeight[k]+.006*v*smooth(k,1,6)*(1-smooth(k,8,10))),u,t,c]
   }),n),WHITE)
   for(let k=0;k<8;k++){
      const angle=tau*k/8
      const clasp=k%2===0
      const R=clasp?[1.476,1.357,1.18,1.042,.93,.831]:[1.386,1.288,1.207,1.146,1.092]
      const H=clasp?[.174,.227,.25,.279,.29,.225]:[.189,.232,.246,.232,.203]
      parts.fine.add(surface(6,clasp?9:6,(u,v)=>{
         const x=2*u-1,t=lobe(v),r=pa(R,v),h=pa(H,v)
         const a=angle+x*(.011+(clasp?.087:.186)*t)
         const c=clasp?chased(u,.734+.327*t):verdant(u,.771+.359*t)
         return [...metal(a,r,h+.012*t-.04*x*x),u,v,c]
      }),WHITE)
   }
   // Convex stone with colour grading below the polish. The high order
   // term only affects the perimeter, avoiding a pinwheel at the pole.
   const segments=small?28:48,rows=small?11:17
   const g=surface(segments,rows,(u,t)=>{
      const a=tau*u,r=.994*sin(t*PI*.5),x=cos(a)*r,y=sin(a)*r
      const h=.158+.185*max(0,cos(t*PI*.5))**.86
      const f=.424+.152*y-.093*x+.164*pow(r,3)*sin(3*a+.81*i)+.051*cos(8*x+sin(7*y+i))
      const c=hue.clone().multiplyScalar(f*(1-.621*r*r))
      c.lerp(pale,.16*max(0,.597-x)*max(0,.783-y)*(1-.772*r))
      return [...radial(a,r,h),x,24+i*2+.813*y,c]
   })
   glass.add(cabochon(g,segments),WHITE)
   tracery(parts.fine,i,(x,y,relief)=>{
      const h=.158+.185*max(0,1-(x*x+y*y)/(.994*.994))**.43
      return shape(F+.081*x,goal-.051*y,h+.011*relief)
   },small)
   return radial(0,0,.377)
}
