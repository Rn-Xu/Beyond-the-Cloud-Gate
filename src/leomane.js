// Longitudinally sampled relief over a closed ovoid. Only the relief
// function rotates. Rotating the vertices themselves used to fold the
// spiral across the preceding ring, particularly at compact distances.
import {gridNormals,PI,tau,half,cos,sin,min,max,abs,exp,smooth,sqrt,lerp,col,tint,surface,WHITE} from './base'
import {pair,weld,wire,gilt,teal,bronze,leafRelief} from './craft'
import {ramp,pa} from './carving'

const amber=0xcb843a,old=0x80452b
const sq=x=>x*x
export function cloudCurl(b,x,y,z,r,a,c,rich=true,bias=0,stretch=1,turn=1){
   const n=rich?32:16,m=n
   const hue=ramp([c.core,c.hair,c.mid,c.light,c.edge])
   const ca=cos(bias),sa=sin(bias)
   b.frame(x,y,z,a,()=>{
      const g=surface(n,m,(u,v,i,j)=>{
         // Concentrate the stations on the viewer-facing half. The two
         // poles have one position, one normal and one incident fan each.
         const t=v+.104*sin(PI*v)
         const h=j===m?0:sin(PI*t),f=-cos(PI*t)
         const theta=(i===n?0:tau*u)+.24*sin(bias)
         const q=tau*u-turn*(6.496*smooth(t,.461,1)-.79)
         const power=smooth(t,.438,.61)*(1-smooth(t,.87,.989))
         const ridge=((1+cos(q))*.5)**6
         const groove=((1+cos(q-1.146*turn))*.5)**9
         const bead=smooth(t,.878,.998)
         const k=.969+.077*sin(3*theta+bias)*h+.056*cos(theta)*h
         const emboss=1+power*(.147*ridge-.081*groove+.009*cos(q*3))+.122*bead
         const X=r*sin(theta)*h*k*emboss,Y=r*cos(theta)*h*k*1.091*emboss
         const Z=r*stretch*.864*f*emboss
         const C=hue(.258+.153*f+.082*h+power*(.447*ridge-.327*groove+.028*cos(q*4))+.191*bead)
         C.lerp(col(amber),.223*(1-smooth(abs(t-.941),.001,.024)))
         return [X*ca+Y*sa,Y*ca-X*sa,Z,u,t,C]
      },true)
      const cap=(n+1)*m,idx=g.index.array
      let k=0
      for(let j=0;j<m;j++)for(let i=0;i<n;i++){
         const prev=(n+1)*j+i,next=prev+n+1
         if(j){idx[k++]=prev;idx[k++]=j===m-1?cap:next;idx[k++]=prev+1}
         if(j<m-1){idx[k++]=j?prev+1:0;idx[k++]=next;idx[k++]=next+1}
      }
      g.index.array=idx.slice(0,k);g.index.count=k
      gridNormals(g)
      weld(g,n)
      for(const pole of [0,cap])for(let i=0;i<=n;i++){
         g.attributes.normal.setXYZ(pole+i,0,0,pole?1:-1)
      }
      b.add(g,WHITE,turn===1?6:7)
   })
}
function ear(b,c,d,rich){
   const n=rich?72:24
   // Rounded underside, ridge, a single stripe of gilding, inner chisel
   // channel and a concha carved into the clay in a continuous section.
   const bands=[
      [0,-.075,c.hair],[.43,-.069,c.hair],[.73,-.059,c.mid],[.927,-.03,c.mid],
      [1,0,c.hair],[.993,.033,c.mid],[.951,.064,c.light],[.908,.078,c.light],
      [.871,.083,c.edge],[.842,.084,amber],[.818,.082,gilt],[.801,.081,old],
      [.762,.072,c.hair],[.738,.058,c.core],[.671,.039,c.hair],
      [.589,.028,c.mid],[.537,.026,c.core],[.43,.015,c.core],[.266,.013,c.hair],[0,.036,c.hair]]
   const g=surface(n,bands.length-1,(u,v,i,j)=>{
      const [k,h,color]=bands[j],angle=u*tau
      const I=sin(angle),J=cos(angle)
      const x=.115*I*k*(1+.163*J*k),y=.159*J*k+.018*(I*k)**2
      const channel=exp(-sq((I*k+.228)/.236)-sq((J*k-.073)/.472))*smooth(v,.66,.77)
      const cut=.014*sin(3*angle+.23)*k*k
      const X=.408+.872*x+.489*y,Y=.279+.872*y-.489*x
      const Z=.082+h-.302*x+.19*y+cut+.039*channel
      return [d*X,Y,Z,u,v,tint(color,.897+.161*J*k+.394*channel)]
   },d>0)
   b.add(weld(g,n),WHITE)
}
function crest(b,c,d,rich){
   const cy=.312,cz=.225,ay=.715,az=sqrt(1-ay*ay)
   const at=(x,y,z=0)=>[x,cy+y*az+z*ay,cz-y*ay+z*az]
   const r=rich?38:16
   b.rod(c.hair,at(0,0,-.046),at(0,0,.009),.113,.105,0,r)
   b.rod(old,at(0,0,.006),at(0,0,.023),.104,.097,1,r)
   b.rod(c.core,at(0,0,.02),at(0,0,.036),.094,.083,0,r)
   b.ring(gilt,...at(0,0,.031),.086,.006,-Math.asin(ay),0,0,r,7)
   const place=(x,y,h)=>at(x,y,h+.035)
   if(d>0){
      for(let i=0;i<9;i++){
         const a=tau*i/9
         leafRelief(b,place,[.037*sin(a),.037*cos(a)],[.078*sin(a+.174),.078*cos(a+.174)],.011,[gilt,bronze,wire],-.003,6,.012)
      }
      b.egg(0xffa53c,...at(0,0,.036),.033,.033,.033,4,rich?22:11)
   }else{
      const s=surface(7,rich?31:14,(u,v)=>{
         const angle=PI*(v*1.273-.625),weight=sin(PI*v)
         const R=.065-.036*u*weight
         return [...at(-R*cos(angle),R*sin(angle),.036+.016*sin(u*PI)*weight),
            u,v,tint(wire,.538+.462*sin(u*PI))]
      })
      b.add(s,WHITE,1)
      b.egg(0x64d4cc,...at(.031,.001,.035),.021,.021,.021,4,rich?18:8)
      if(rich)for(let i=-1;i<=1;i++)b.egg(gilt,...at(.034+.018*i,-.033-.007*cos(i*PI),.037),.004,.004,.004,1,7)
   }
}
export function coiledMane(b,c,d,rich){
   // Follow the outside of the skull and let the locks turn from the
   // temples toward the nape. Stagger the second ring behind the ears.
   for(let i=0;i<11;i++){
      const a=i*tau/11+.033
      const r=.129+.014*cos(a*3-.73*d)
      const l=sin(a)
      cloudCurl(b,.367*l,.314*cos(a)+.014,-.077,r,1.189*l,c,rich,a,1.271,l<0?-1:1)
   }
   for(let i=0;i<8;i++){
      const a=i*tau/8+.149
      cloudCurl(b,.237*sin(a),.201*cos(a)+.012,-.268,.147+.01*cos(a*2.67),PI-.594*sin(a),c,rich,-a,1.033,-1)
   }
   cloudCurl(b,0,.01,-.329,.178,PI,c,rich,.224,1.013)
   for(let side of pair){
      for(let [x,y,z,r,rot] of [[.373,.104,.119,.108,.616],[.389,-.043,.13,.12,.785],[.336,-.18,.13,.127,.96],[.145,.328,.076,.103,.306]]){
         cloudCurl(b,side*x,y,z,r,side*rot,c,rich,side*rot,1.036,side)
      }
      ear(b,c,side,rich)
   }
   crest(b,c,d,rich)
}
