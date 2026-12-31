// 月见草 · three inflorescences on a single rhizome. The soil surface,
// socket, young leaves and old scapes never follow the harvested dew.
import {PI,tau,half,abs,cos,sin,sqrt,max,min,smooth,lerp,col,tint,vec,surface,WHITE,rng} from './base'
import {fine,turn,weld} from './craft'
import {sweep,ramp,pa,X} from './carving'

const shell=[
 [-.023,.207,0x3f3831],[.018,.226,0x755444],[.032,.225,0x976848],[.039,.219,0x563727],
 [.043,.21,0x2d4448],[.057,.22,0x4d8c95],[.079,.237,0x224f58],[.104,.266,0x30656d],
 [.155,.308,0x519397],[.232,.342,0x71abb1],[.296,.346,0x84babc],[.308,.345,0x335d67],
 [.316,.353,0x78a5a7],[.321,.361,0x927249],[.333,.366,0xc7aa7c],[.342,.359,0xecd6ac],
 [.343,.337,0xdad7b8],[.331,.327,0x628992],[.305,.325,0x324a45],[.311,.214,0x523529],
 [.314,.003,0x32291a],[.313,0,0x342819]]
const lip=(a,v,k)=>k<5||k>18?0:.018*cos(12*a)*smooth(k,4,12)
export function moonClay(b,x,y,z,seed){
 b.contact?.(x,y+.001,z,1.255,1.181,.748)
 b.contact?.(x+.023,y+.0013,z,.822,.815,.691)
 turn(b,x,y,z,shell,72,lip)
 fine(b,d=>d.frame(x,y,z,0,()=>{
    // Raised slip, pulled from a point to the rim. The two inlays
    // share the porcelain curve so there are no floating leaves.
    const curve=[.237,.266,.308,.342,.346],height=[.079,.104,.155,.232,.296]
    for(let i=0;i<12;i++){
      const angle=i*tau/12
      for(let s of [0,1]){
        const c=ramp(s?[0x315963,0x427179,0x47828f,0xc8d9c6]:[0x2c5e65,0x7ebac0,0x9bc2b2,0xdacf98])
        d.add(surface(6,9,(u,v)=>{
          const q=u*2-1,t=v*(s?.59:.973)+(s?.243:.026)
          const a=angle+q*(s?.088:.198)*sin(PI*v)**.73
          const k=6+4*t,j=Math.floor(k),f=k-j
          const R=lerp(curve[j-6],curve[j-5],f)*(1+lip(a,0,k))+(s?.0052+.003*(1-q*q):.006*(1-q*q))*sin(PI*t)+(s?.0036:.0012)
          return [R*sin(a),lerp(height[j-6],height[j-5],f),R*cos(a),u,v,c(v,.753+.321*(1-abs(q)))]
        }),WHITE)
      }
    }
    const r=rng(seed)
    const ground=(a,v)=>.318+.006*sin(27*v+2.3*cos(4*a))+.008*smooth(v,.1,.4)*(1-smooth(v,.53,.833))*sin(a*7)+.002*sin(26*a)
    d.add(weld(surface(58,12,(u,v,i,j)=>{
       const a=u*tau,h=lerp(.016,.321,v),p=a+sin(PI*v)*.042*sin(63*a+14*v)
       const y=ground(p,v)-.011*smooth(v,.91,1)-.014*(1-smooth(v,0,.164))
       const shade=(.71+.24*sin(p*11+3.92*v)+.113*sin(p*19+42*v))*(.43+smooth(v,.167,.979))
       return [h*sin(p),y,h*cos(p),u,v,tint(0x685543,shade*r(.517,1.2))]
    },true),58),WHITE)
    for(let i=0;i<174;i++){
       const a=r(0,tau),v=sqrt(r(.04,.906)),k=.314*v,h=r(.005,.021)
       const c=i%4===2?0x838643:i%7===1?0xbca887:i%2?0x402d25:0x665447
       d.egg(tint(c,r(.51,1.232)*(.56+.462*v)),k*sin(a),ground(a,v)-.0039,k*cos(a),h,h*r(.51,.94),h*r(.699,1.263),0,5,.153,a)
    }
    for(let i=0;i<19;i++){
       const a=(i%5)*1.653+r(-.294,.294),v=r(.492,.925),h=r(.018,.057)
       const x=.296*v*sin(a),z=.296*v*cos(a),y=ground(a,v)-.012
       const shaft=a+.794
       for(let j=0;j<4;j++){
         const f=shaft+j*1.537,H=h*r(.671,1.145),hue=ramp(j%2?[0x48632c,0x758644,0xbbbe68]:[0x414922,0x7b8239,0xb7b14e])
         d.add(surface(4,5,(u,t)=>{
            const q=u*2-1,L=t*t*H*.646,W=.018*q*(t*.244+sin(PI*t)**.69)*t**.49
            return [x+L*sin(f)+W*cos(f),y+H*sin(t*1.951)+.003*q*q*t,z+L*cos(f)-W*sin(f),u,t,hue(t,.831+.242*abs(q))]
         },true),WHITE)
       }
    }
 }))
}
const tone=[
 [0x253729,0x386344,0x508561,0xb3bb6b],
 [0x212f21,0x3a623e,0x78a560,0xbac768],
 [0x102c29,0x265454,0x598d78,0x99c094],
 [0x33272c,0x2c5d40,0x639857,0xb4bc72]]
export function scapes(seed){
 const d=seed===3571?1:-1
 return [
   // x y z scale lean to sky (pitch & roll), phyllotaxis
   [d*.038,d>0?1.066:.994,-.076,1,.437,-.137*d,d*1.615],
   [-d*.209,d>0?.848:.814,.029,.752,.396,.524*d,.712],
   [d*.202,d>0?.762:.845,.17,.709,.849,-.416*d,2.52],
   [d*.246,.956,-.122,.439,-.211,-.832*d,2.814],
   [-d*.114,.724,.212,.458,.859,-.353,.184]
 ]
}
export function rhizome(b,seed,small=false){
 const r=rng(seed),d=seed===3571?1:-1
 for(let i=0;i<25;i++){
    const a=tau*i*.38196+r(-.112,.112),k=i/25,D=lerp(.482,.149,k)*r(.827,1.106)
    const H=r(.194,.346)+.226*k,del=r(-.419,.426),down=r(.113,.271)*(1-k),w=r(.028,.061)*(1-.35*k)
    const grad=ramp(tone[i%4]),twist=r(-1.336,1.05),P=r(0,5),rid=r(.013,.026)
    const axis=(u,v)=>{
      const q=u*2-1,f=sin(v*PI)**.697,turn=a+del*v,cross=twist*v+.251*sin(P+4.32*v)
      const length=.091-.071*k+D*(v*.324+.676*v**1.77),Y=.305+H*sin(v*(1.931-.543*k))-down*v**2+.014*v*sin(P+5*v)
      const width=w*(.136*(1-v)+f),valley=rid*f*(1.134*abs(q)**1.47+.231*cos(q*PI*3)+.193*sin(11.31*v+P)*q)
      const x=width*q*cos(cross)-valley*sin(cross),h=width*q*sin(cross)+valley*cos(cross)
      const R=length+h*(v*.88-.69)
      return [R*sin(turn)+x*cos(turn),Y+h*(.317+.683*v),R*cos(turn)-x*sin(turn),u,v,
      grad(v,.775+.183*cos(q*PI*4)+.374*abs(q)**8+.223*(1-q*q)+.052*cos(v*3.452+P))]
    }
    b.add(surface(small?4:8,small?7:14,axis,true),WHITE)
    if(!small&&i<13){
      // A little rain caught by a leaf, sitting just above the vein.
      const [x,y,z]=axis(.592,r(.425,.845)),rad=r(.0041,.0093)
      b.egg(i%3===1?0xaedaca:0x81b3a2,x,y+.001,z,rad,rad*.826,rad,0,6)
      b.egg(0xf5fcea,x-.27*rad,y+rad*.72,z+.29*rad,.231*rad,.214*rad,.243*rad,0,5)
    }
 }
 const list=scapes(seed)
 list.forEach(([x,y,z,k],j)=>{
    const dx=.045*d*sin(15.46*j+2),dz=.064*d*cos(11.51*j+1)
    const at=t=>[x*(.19+.81*t)+dx*sin(t*PI),.31+(y-.31)*t,z*(.214+.786*t)+dz*sin(t*PI)]
    const pts=Array.from({length:7},(_,i)=>at(i/6))
    sweep(b,pts,[.015,.012,.009,.0078,.012].map(q=>q*(.616+.384*k)),[0x433f1c,0x376344,0x66904d,0x6f9242,0x51723f],1,small?5:7,small?7:14,X)
    for(let i=0;i<3;i++){
       const ang=1.21*j+i*2.4,v=.35+i*.17,start=at(v),tip=at(v+.19)
       const R=.072*k,rad=(.012+.008*k)*(1-i*.187)
       const pos=(u,t)=>{
          const q=u*2-1,C=ang+.711*t,l=R*t**1.57,A=rad*q*sin(PI*t)**.8
          return [lerp(start[0],tip[0],t)+l*sin(C)+A*cos(C),lerp(start[1],tip[1],t)+.036*sin(PI*t)+.009*(1-q*q)*sin(PI*t),lerp(start[2],tip[2],t)+l*cos(C)-A*sin(C),u,t,tint(i%2?0x6d9c53:0x7da667,.43+.36*t+.321*abs(q))]
       }
       b.add(surface(4,small?5:8,pos,true),WHITE)
    }
 })
 return list
}
