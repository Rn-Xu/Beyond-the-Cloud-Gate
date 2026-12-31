// Three cut mountain ridges and their folded edges. The colour is in the
// panels themselves. An observer at the side can see the layers separate.
import {PI,tau,sin,cos,max,min,abs,lerp,smooth,rng,col,tint,surface,WHITE} from './base'
const SILK=84
const palette=[
 [0x582f3b,0xc47262,0xf2b08a,0x653b45,0xb98071,0x422b3c,0x592935],
 [0x113c42,0x498579,0x9cd3ab,0x27505a,0x63a08e,0x153d45,0x11363c],
 [0x673328,0xbc733e,0xf2bb73,0x86492a,0xc1834a,0x4f3435,0x613026],
 [0x213752,0x577fa4,0xc8dfed,0x395779,0x7399bd,0x213652,0x1a3044]
]
const outline=0xc99856,pale=0xe5c287
function mountainWidths(k,index,u){
 const i=index,p=(u+.037*i)*PI
 const d=u-.82-.026*cos(i*2+k*2)
 const spur=Math.exp(-101*d*d),fold=sin(17.13*p+.328*k+i*7.781)
 const lead=.088*sin(8.64*p+i*2.49+1.72*k)+.058*cos(3.83*p+.916*k-.122)+
           .037*fold+.017*sin(32.43*p+.771*i+k)+.011*cos(68*p+.47*k)
 const corner=Math.exp(-89*(u-.031)**2)
 return [1.433,1.138,.806][i]+[.503,.287,.194][i]*spur+.235*corner+
        [.347,.257,.179][i]*Math.pow(abs(cos((4.41+i*.853)*p+i*2.6+.58*k)),.51)+lead
}
function ridge(b,L,k,i,tones){
 const n=b.compact?83:159,m=b.compact?6:11,r=rng(342+k*237+i*31)
 const contour=Array.from({length:n+1},(_,j)=>mountainWidths(k,i,j/n))
 const width=L-.094,Z=.097+.016*i
 const high=col(tones[2]),bottom=col(tones[i===0?1:i===1?3:5]),top=col(tones[[1,4,3][i]])
 const tone=top.clone().lerp(high,[.46,.278,.145][i])
 const shape=(u,j,v)=>{
    const x=(u-.5)*width,h=contour[j]
    const crag=.146*cos(61*u+3.09*v+k)+.118*sin(128*u+4.92*v+i)+.081*cos(326*u-3.736*v-k)
    const y=lerp(.356,h,v)
    const plane=.004*(.82+.15*cos(29*u+v*3.291)+crag)*(.23+.72*smooth(v,.12,.87))
    const shadow=1-.173*(1-smooth(y,.35,.887))
    const C=bottom.clone().lerp(tone,.64*pow(v,1.65)+.21)
    C.multiplyScalar((.919+.215*crag+.036*cos(67*u-8.44*v))*shadow)
    C.lerp(high,.063*pow(max(0,cos(90*u+3*v+.41*k)),6)*v)
    return [x,y,Z+plane,2*u,y,C]
 }
 const pts=surface(n,m,(u,v,j)=>shape(u,j,v))
 b.add(pts,WHITE,SILK)
 // Return the front over a sloping arris. Narrow shell-inlaid edge,
 // with a few lighter facets along each peak.
 const cap=surface(n,3,(u,v,j,h)=>{
    const [x,y,z]=shape(u,j,1)
    const line=h===0?.0:h===1?.0039:h===2?.0061:.0056
    const dep=h===0?0:h===1?-.0004:h===2?-.0031:-.0122
    return [x,y+line,z+dep,u,y,tint([tones[4],outline,pale,tones[6]][h],.846+.14*cos(58*u))]
 })
 b.add(cap,WHITE,73)
 // Feathered grooves cut down the face of selected spurs, not a uniform
 // contour drawn over the whole screen.
 for(let j=2;j<n-3;j++){
    const q=contour[j]
    if(q<=contour[j-1]||q<contour[j+1]||r()<.123)continue
    const x=j/n,sign=r()<.5?-1:1,drop=r(.081,.224)
    for(let d=0;d<2;d++){
       const u=sign*(.002+.003*d)
       const inc=surface(1,5,(p,v)=>{
          const dx=.008*sin(2.43*v+2*d)*v*sign
          const X=x+dx+u*(.21+.86*v)+.00109*p*(1.12-.984*v)
          return [(X-.5)*width,q-.011-drop*v*(d?.723:1),Z+.00531-v*.0012,X,q,col(tones[4]).lerp(high,.148*(1-v))]
       })
       b.add(inc,WHITE,SILK)
    }
 }
}
const pow=Math.pow
function pine(b,x,y,z,h,c,k,r){
 const tip=x+r(-.34,.34)*h
 const points=[[x,y,z],[x+.144*h,y+.331*h,z+.0014],[tip-.089*h,y+.677*h,z+.0012],[tip,y+h,z+.0002]]
 b.tube(c,points,h*.0322,b.compact?4:8,4,h*.0067,73)
 for(let j=0;j<5;j++){
    const side=j%2?-1:1
    const yy=y+h*(.369+j*.148),xx=lerp(x,tip,j/5)+h*side*r(.086,.238)
    const breadth=h*(.242-.022*j)
    b.tube(c,[[lerp(x,tip,j/5),yy-.073*h,z],[xx-.088*h*side,yy-.053*h,z+.001],[xx+.016*h*side,yy,z+.0016]],h*.0171,4,4,h*.0063,73)
    const canopy=surface(b.compact?6:11,2,(u,v)=>{
       const a=sin(u*PI),layer=(.124+.871*a)*(.875+.104*cos(7*PI*u+k))
       return [xx+(u-.5)*breadth*2,yy+h*(v-.43)*.151*layer,z+.0063-.0032*cos(tau*v)*a,u,yy,col(c).lerp(col(outline),.28*v)]
    })
    b.add(canopy,WHITE,SILK)
 }
}
export function lacquerHills(b,L,k){
 const C=palette[k],r=rng(658782+k*47)
 for(let j=0;j<3;j++)ridge(b,L,k,j,C)
 const exterior=x=>(x-.5)*(L-.094)
 for(let u of [.077,.101,.288,.348,.613,.844,.943]){
    const n=b.compact?83:159,j=Math.round(u*n)
    const h=mountainWidths(k,2,j/n)
    pine(b,exterior(j/n),h-.036,.1292,r(.153,.277),C[6],k,r)
 }
}
