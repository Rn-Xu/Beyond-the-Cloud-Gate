// The first row lies at the back of the mouth. Consecutive loops pass
// through the palate, the inside edge, the vermilion cut and the lip,
// then widen around the cheeks and continue to the nape in a single mesh.
import {PI,tau,half,sin,cos,abs,exp,sqrt,min,max,lerp,smooth,tint,col,surface,WHITE} from './base'
import {pair,weld,bronze,gilt,wire} from './craft'
import {ramp,sweep,X,Y,side,pa} from './carving'

const W=.409,H=.372,oo=.242,bone=0xf7d7a0,sienna=0x87512a
const sq=x=>x*x
const arch=(s,c)=>-.173+.0785*c+.096*s*s-.009*c**3
export function porcelain(x,y){
   const u=abs(x),l=1-sq(x/W)-sq(y/H)
   if(l<1e-10)return 0
   const brow=exp(-sq((u-.161)/.114)-sq((y-.229)/.087))
   const muzzle=exp(-((u/.247)**4)-(((y+.058)/.131)**4))
   const chin=exp(-((u/.218)**4)-sq((y+.251)/.122))
   const cheek=exp(-sq((u-.254)/.091)-sq((y+.042)/.111))
   const base=sqrt(l)
   const pad=exp(-sq((u-.117)/.086)-sq((y+.046)/.066))
   const nose=exp(-sq(u/.093)-sq((y-.054)/.099))
   const fold=exp(-sq(x/.015)-sq((y+.07)/.041))
   const socket=exp(-sq((u-.169)/.086)-sq((y-.112)/.084))
   const form=.358*base+smooth(l,0,.432)*(.113*muzzle+.06*pad+.179*chin+.061*cheek+.042*nose-.017*fold-.045*socket+.052*brow)
   const r2=sq((u-eyesAt)/.107)+sq((y-eyesY-.073*(u-eyesAt))/.098)
   return lerp(form,bed(x,y,r2),1-smooth(r2,.803,2.38))
}
// The mouth is mildly asymmetric, like two sides of a hand-cut smile.
function mouth(a){
   const s=sin(a),c=cos(a)
   const x=s*oo,y=arch(s,c)+.004*s
   return [x,y,porcelain(x,y)]
}
export function maskSkin(c,rich){
   const n=rich?128:56,cheek=rich?44:22,back=rich?16:7
   const inlay=ramp([c.core,c.mid,c.mid,c.light,c.edge]),glaze=ramp([c.core,c.mid,c.light,c.edge])
   const inside=[
      [0,0,.168,0x210f15],[.262,.219,.177,0x210e17],[.488,.511,.192,0x331417],[.634,.73,.24,0x421619],
      [.797,.849,.28,0x6a1e19],[.892,.897,.378,0x44191c],[.949,.922,.645,0x5e201e],[.978,.963,.904,0x7e3020],
      [.991,.977,.978,0x862b1a],[.997,.991,1.023,0x9d4525],[1,1,1.031,c.core]
   ]
   const k=inside.length-1,rows=k+cheek+back
   const g=surface(n,rows,(u,v,i,j)=>{
      const a=u*tau,s=sin(a),l=cos(a)
      if(j<=k){
         const [rx,ry,z,C]=inside[j],[x,y,Z]=mouth(a)
         const az=j<=3?z:lerp(.183,Z,z)
         return [x*rx,lerp(-.158,y,ry),az,u,v,C]
      }
      if(j<=k+cheek){
         const t=(j-k)/cheek,r=sin(t*half)
         const [A,B]=mouth(a)
         const x=lerp(A,W*s,r),y=lerp(B,H*l,r)
         const z=porcelain(x,y)+(.018-.004*l)*exp(-sq((t-.033)*28))
         const q=abs(x),warm=exp(-sq((q-.115)/.14)-sq((y+.046)/.084))
         const eye=exp(-sq((q-.17)/.119)-sq((y-.104)/.098))
         const val=.582+.167*y+.24*warm-.487*eye-.237*r*r+.03*sin(a*3)
         const light=glaze(val)
         if(t<.108)light.lerp(inlay(.269+.514*abs(l)),1-smooth(t,.024,.106))
         if(y<-.174)light.multiplyScalar(.88)
         return [x,y,z,u,v,light]
      }
      const a2=(j-k-cheek)*half/back,r=cos(a2)
      return [W*s*r,H*l*r,-.327*sin(a2),u,v,glaze(.345-.297*sin(a2))]
   })
   return weld(g,n)
}
function incisors(b,rich){
   // Rounded rectangles follow the palatal curve. Each root grows
   // backwards into the same upper rim with an unbroken tangent.
   for(let d of pair){
      for(let i=0;i<2;i++){
         const x=(.026+.052*i)*d,l=x/oo
         const y=arch(l,sqrt(1-l*l))+.004*l,z=porcelain(x,y)
         const n=rich?18:8,profile=[[0,.5,.5],[-.014,1,.82],[-.034,1,1],[-.047,.93,1],[-.053,.696,.893],[-.055,.273,.39],[-.0555,0,0]]
         b.add(weld(surface(n,6,(u,v,j,k)=>{
            const a=u*tau,[dy,w,h]=profile[k]
            const A=sin(a),B=cos(a),round=t=>Math.sign(t)*Math.pow(abs(t),.477)
            const shift=round(A)*w*.024
            return [x+shift,y+.021+dy*(i?.822:1)+d*.151*shift,z-.022+.017*round(B)*h+v*.012,
               u,v,tint(k<2?sienna:k>4?0xe1ba83:bone,.862+.138*B)]
         },true),n),WHITE)
      }
      const x=.151*d,t=x/oo,y=arch(t,sqrt(1-t*t))+.004*t,z=porcelain(x,y)
      sweep(b,[[x,y+.019,z-.062],[x+.006*d,y-.009,z-.012],[x+.006*d,y-.045,z+.001],
         [x-.001*d,y-.082,z+.01],[x-.019*d,y-.109,z+.017],[x-.036*d,y-.117,z+.016]],
         [.019,.027,.024,.017,.009,.0007],[0x744120,0xc7995a,0xf0d294,0xffe5bc,0xf0c991],.833,rich?16:8,rich?21:9,X)
   }
   const n=rich?47:18
   b.add(weld(surface(n,rich?18:9,(u,v)=>{
      const a=u*tau,h=sin(v*PI)
      const x=.117*h*sin(a),z=.334+.102*cos(a)*h
      const y=-.233+.024*cos(v*PI)+.012*sq(x/.113)-.004*exp(-sq(x/.008))
      return [x,y,z,u,v,tint(0xab3420,.583+.265*cos(a)+.21*cos(v*PI))]
   },true),n),WHITE)
}
const eyesAt=.172,eyesY=.107
// A pitched bed mortised into the cheek keeps the lower rim from
// clipping the muzzle when the gaze turns down.
function bed(x,y,r2){
   return .356-.414*(abs(x)-eyesAt)-.605*(y-eyesY)-.018*r2
}
function eyeBase(d,a,r,high){
   const k=cos(a),j=sin(a)
   const dx=.107*r*j,dy=.098*r*k+dx*.073
   const x=d*(eyesAt+dx),y=eyesY+dy
   return [x,y,bed(x,y,r*r)+high]
}
const copper=0xb97335,depth=0x1c1618
function band(b,k,fn){
   const i=b.n;fn()
   b.code.fill(k,i,b.n)
}
function lionEye(b,c,d,rich){
   const n=rich?88:30
   const bead=ramp([0x07121a,0x07111b,0x081622,0x0a1a28,0x0b1924,0x0b1924,0x12212a,
      0x372322,0x75441e,0xa45a1c,0xd99536,0xf9c866,0xc47b28,0x8e511e,0x784118,0x331d19,0x21181c,depth])
   // The carved glass has a dark black pupil, a radial jasper iris and
   // a single surface reflection. No white spheres on top of the eye.
   const m=rich?29:13
   b.add(weld(surface(n,m,(u,v)=>{
      const a=u*tau,r=.845*v
      const x=sin(a)*v,y=cos(a)*v
      const s=v*(1-.041*y)+.052*x-.043*y
      const fibres=.12*cos(31*a+.417*sin(v*22))+.181*cos(a*20+v*3.3)+.082*cos(a*13+v*7.4)
      const tint=(.921-.278*y+fibres*smooth(v,.46,.72))
      const Q=bead(s,tint)
      const pearl=exp(-sq((d*x+.367)/.125)-sq((y-.392)/.121))
      const mote=exp(-sq((d*x+.543)/.052)-sq((y-.166)/.057))
      Q.lerp(col(0xfff6df),min(.969,1.839*pearl+1.271*mote))
      return [...eyeBase(d,a,r,.032+.053*cos(1.477*v)),d*x,y,Q]
   },d<0),n),WHITE,5)
   const edges=[
      [.803,.016,depth],[.846,.039,depth],[.877,.043,bronze],[.887,.043,wire],
      [.899,.031,c.core],[.924,.033,c.core],[.949,.044,copper],[.997,.047,gilt],
      [1.043,.045,copper],[1.071,.03,c.core],[1.131,.037,c.mid],
      [1.176,.029,c.light],[1.247,.018,c.mid],[1.318,-.009,c.core],[1.328,-.059,c.core]
   ]
   b.add(weld(surface(n,edges.length-1,(u,v,i,k)=>{
      const a=tau*u,[r,h,clr]=edges[k]
      const lower=max(0,-cos(a)),upper=max(0,cos(a))
      const rise=(upper*.023+.009*lower)*smooth(r,.896,1.144)
      return [...eyeBase(d,a,r,h+rise),u,v,tint(clr,1-.314*upper+.149*lower)]
   },d<0),n),WHITE)
   // A curved ridge at the upper edge casts a shadow over the top of
   // the iris. It is thinner at the tear duct and the outer canthus.
   const arc=(offset,r,a)=>Array.from({length:19},(_,k)=>{
      const theta=lerp(-1.398,1.786,k/18)
      const l=max(0,cos(theta-.173))
      return eyeBase(d,theta,r+a*l,.042+offset+.017*l)
   })
   sweep(b,arc(0,1.062,.003),[.001,.012,.019,.021,.016,.009,.001],[c.core,c.mid,c.light,c.mid],1.17,rich?10:6,rich?27:12,Y)
   if(rich){
      band(b,1,()=>b.tube(copper,arc(.016,1.163,.006),.0047,33,6,.0023))
   }
}
function nose(b,c,rich){
   const n=rich?72:32,m=rich?34:15
   const dark=ramp([0x111318,0x19202a,0x244d50,0x326668])
   b.add(weld(surface(n,m,(u,v)=>{
      const a=u*tau,h=sin(PI*v),q=cos(PI*v),l=sin(a),p=cos(a)
      const x=.101*l*h*(1+.258*q)
      const y=.006+.058*q+.009*l*l*h+.013*exp(-sq(x/.021))*max(0,q)
      const t=abs(x)
      const aperture=exp(-sq((t-.058)/.023)-sq((y-.003+(t-.058)*.417)/.0114))*smooth(p,.1,.751)
      const flute=.012*exp(-sq(x/.009))*max(0,-q)
      const z=.489+.076*p*h+.014*(1-q)*h-.035*aperture-flute
      return [x,y,z,u,v,dark((.483+.36*q+.09*p)*(1-aperture))]
   },true),n),WHITE)
   if(rich){
      band(b,1,()=>sweep(b,[[-.095,.038,.527],[-.066,.059,.527],[-.039,.068,.519],[0,.077,.516],[.036,.069,.519],[.071,.056,.53],[.095,.036,.524]],
         [.002,.006,.007,.009,.007,.006,.002],[bronze,copper,gilt,copper,bronze],.872,8,34,Y))
      for(let d of pair){
         const phil=Array.from({length:11},(_,i)=>{
            const v=i/10,y=-.034-v*.049,x=d*(.004+.017*v*v)
            return [x,y,porcelain(x,y)-.002]
         })
         b.tube(c.core,phil,.0037,14,6,.0044)
      }
   }
}
// Sample the actual front skin triangles, including the small rise at
// the lip. The same anchor works on the light mesh used at long range.
function touch(g){
   const p=g.attributes.position.array,ix=g.index.array
   return (x,y)=>{
      let z=-1
      for(let i=0;i<ix.length;i+=3){
         const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3
         const dx=p[b]-p[a],dy=p[b+1]-p[a+1],ex=p[c]-p[a],ey=p[c+1]-p[a+1]
         const det=dx*ey-dy*ex
         if(det<=1e-11)continue
         const u=((x-p[a])*ey-(y-p[a+1])*ex)/det
         if(u<-.00001||u>1.00001)continue
         const v=(dx*(y-p[a+1])-dy*(x-p[a]))/det
         if(v<-.00001||u+v>1.00001)continue
         z=max(z,p[a+2]*(1-u-v)+p[b+2]*u+p[c+2]*v)
      }
      return z<0?porcelain(x,y):z
   }
}
function relief(b,c,d,rich,contact){
   const brow=side([[.029,.139,.366],[.058,.211,.329],[.128,.259,.283],[.207,.269,.236],
      [.286,.238,.194],[.334,.188,.175],[.322,.152,.2]],d)
   sweep(b,brow,[.012,.038,.056,.057,.052,.042,.011],[c.core,c.light,c.edge,c.light,c.mid,c.light],.843,rich?14:8,rich?38:18,Y,.131*d,1)
   if(!rich)return
   const crest=brow.map(([x,y,z],k)=>[x,y+.013,z+[.006,.03,.044,.046,.039,.027,-.005][k]])
   band(b,1,()=>sweep(b,crest,[.002,.006,.008,.008,.005,.003],[bronze,wire,gilt,copper],.68,7,31,Y))
   const lower=side([[.211,-.059,.44],[.276,-.087,.447],[.344,-.102,.407],[.424,-.084,.363],
       [.452,-.047,.328],[.447,-.019,.317],[.427,.001,.305],[.403,-.001,.319],[.399,-.024,.334]],d)
   const upper=side([[.202,-.027,.451],[.248,-.023,.438],[.301,-.009,.407],[.355,.025,.381],
      [.37,.056,.365],[.349,.077,.352],[.321,.066,.358],[.315,.053,.365]],d)
   for(const strand of [upper,lower]){
      const [x,y]=strand[0]
      strand[0][2]=contact(x,y)-.007
      strand[1][2]=max(strand[1][2],contact(...strand[1])+.009)
   }
   band(b,1,()=>{
      sweep(b,lower,[.007,.015,.022,.019,.015,.01,.009,.002],[bronze,copper,gilt,wire,copper],.747,12,48,[0,0,1],.112)
      sweep(b,upper,[.003,.013,.016,.013,.009,.005,.002],[copper,gilt,wire,copper],.628,10,42,[0,0,1],.086)
   })
   for(let [p,q,r] of [[.094,-.041,.007],[.125,-.046,.006],[.15,-.037,.006],[.113,-.068,.006],[.145,-.066,.006],[.173,-.058,.0049]]){
      const x=p*d
      b.egg(c.core,x,q,contact(x,q)+.0002,r,r*.828,r*.92,0,8,0,.415*d,.136*d)
   }
   const fold=side([[.209,-.064,.45],[.237,-.093,.408],[.282,-.107,.341],[.336,-.122,.279],
      [.364,-.168,.203],[.345,-.207,.134],[.314,-.222,.104]],d)
   sweep(b,fold,[.007,.019,.028,.041,.038,.021,.004],[c.mid,c.light,c.light,c.edge,c.mid,c.hair],.775,12,31,Y,.16,1)
   band(b,1,()=>b.tube(copper,fold.slice(0,5).map(([x,y,z],i)=>[x,y-.017,z+.009]),.006,27,6,.003))
}
export function kilnMask(b,c,d,rich){
   const face=maskSkin(c,rich),contact=touch(face)
   b.add(face,WHITE)
   band(b,3,()=>incisors(b,rich))
   for(let side of pair){
      lionEye(b,c,side,rich)
      relief(b,c,side,rich,contact)
   }
   nose(b,c,rich)
}
