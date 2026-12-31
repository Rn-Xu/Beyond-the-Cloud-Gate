// The upper beak, waterline, jaw, nostrils and eye sockets are folds of
// one chart. v=0 is one welded pole on the axis, azimuth 0 the brow.
// Measurements in the negative-Z-facing street's local space, in metres.
import {T,PI,tau,half,abs,min,max,sqrt,sin,cos,exp,lerp,smooth,clamp,vec,col,WHITE,STONE,surface} from './base'
import {weld} from './craft'
import {pa,ramp} from './carving'
export const Y0=-3.147,Z0=-25.462
export const local=(p,d=1)=>p.map(([x,y,z])=>[x*d,Y0+y,Z0+z])
const width=[0,1.355,2.352,3.082,3.613,4.152,4.594,4.832,4.532,4.142,3.838,3.526,3.417,3.622,3.878]
const axis=[-6.736,-6.488,-5.982,-5.104,-4.121,-3.015,-1.873,-.291,1.214,2.51,3.842,5.466,7.622,9.792,12.124]
const crown=[-.648,.767,1.594,2.165,2.686,3.141,3.563,3.834,3.615,3.149,2.538,2.12,1.849,1.762,1.694]
const base=[-.648,-1.36,-1.858,-2.128,-2.34,-2.537,-2.779,-2.969,-3.151,-3.315,-3.58,-3.923,-4.532,-4.858,-4.984]
const smile=[-.648,-.507,-.463,-.546,-.462,-.232,.186,.356,.044,-.093,-.46,-.802,-1.329,-1.558,-1.668]
const colors=ramp([0x365f55,0x22545a,0x154d51,0x11414f,0x16343c,0x18323f])
const jaw=ramp([0xe1ba76,0xdda868,0xc5985f,0x977855,0x517769,0x335856,0x254240])
const dark=col(0x0a1b26),tide=col(0x388779),tea=col(0x6d4726),ochre=col(0xe1a654),sand=col(0xd8bc86)
const rs=x=>Math.sign(x)*abs(x)**.918
export const bell=x=>exp(-x*x)
export const eyex=.338,eyeA=1.064,ex=.083,ey=.243,roll=-.076
export const nostril=(x,y,d=1,h=0)=>at(.096+.0151*y+.0026*x,d*(.751+.217*x+.094*y),h)
export function at(v,a,h=0,color=false){
 const A=abs(a),sn=sin(a),cs=cos(a),lip=pa(smile,v),q=14*v,o=clamp(q)
 let z=Z0+(q<1?axis[0]+.248*q*q*(1.48-.48*q):pa(axis,v))
 let r=pa(width,v),t=pa(crown,v)-lip,b=lip-pa(base,v)
 if(q<1){
    r=q*(1.54-.206*q+.021*q*q)
    t=q*(1.495-.274*q+.053*q*q)
    b=q*(.939-.12*q+.034*q*q)
 }
 const top=cs>0,cosine=rs(cs),x=rs(sn)*r,height=cosine*(top?t:b)
 const cover=1-smooth(v,.341,.504),start=smooth(v,.481,.913)
 const mouth=height+.037*bell((v-.284)/.119)*bell(height/.31)
 const fold=mouth/(.093+.0114*cos(14*v))
 const grin=bell(fold),rim=bell((mouth-.146)/.191),chin=bell((mouth+.211)/.188)
 const center=bell(x/.427)*(1-smooth(v,.071,.158)),point=bell(x/.743)*(1-smooth(v,.143,.233))
 const tip=cover*(.113*rim+.082*chin-.107*grin)+point*(.176*bell((mouth-.392)/.478)-.015)
 // Subalar cartilage and a recessed elliptical nostril.
 const ny=(v-.096-.012*(A-.751))/.014, nx=((A-.751)-ny*.094)/.217,rr=sqrt(nx*nx+ny*ny)
 const nost=rr<3?.083*bell((rr-1.213)/.457)-.147*bell(rr/.652):0
 const eyeX=(v-eyex)/ex,eyeY=(eyeA-A-roll*eyeX)/ey,rho=sqrt(eyeX*eyeX+eyeY*eyeY)
 const socket=-.236*bell(rho/1.119)+.149*bell((rho-1.473)/.626)*smooth(eyeY,-1.71,.698)
 const arch=.079*bell(eyeX/1.322)*bell((eyeY-1.54)/.557)
 const gullet=sin(79.53*v+.711*cos(4.163*A))*.067*start*(1-smooth(v,.737,.824))*smooth(A,.807,2.637)
 const g=.223+.777*smooth(v,0,.282)
 const f=sin(.5*PI*smooth(v,.012,.361))
 const forward=-(1-f)*.922+.155*smooth(v,.423,.539)
 const h0=h+socket+arch+gullet+nost
 const dr=h0*g+tip*smooth(v,0,.217)
 const y=Y0+lip+height+cs*dr-.126*center*bell((mouth-.035)/.263)*o
 const p=[x+sn*dr,y,z+forward*h0-tip*(1-smooth(v,.072,.237))-.063*point*rim]
 if(!color)return p
 let c=colors(v)
 c.lerp(tide,.403*bell((A-1.38)/.438)*bell((v-.26)/.226))
 c.lerp(jaw(v),smooth(-mouth,-.04,.262)*(.993-.199*start))
 const k=1-smooth(v,.089,.258)
 c.lerp(tea,.518*cover*rim+.176*k*point)
 c.lerp(ochre,k*(.563*rim+.31*point*bell((mouth-.318)/.39)))
 c.lerp(sand,k*.673*chin+.164*k*rim)
 c.lerp(dark,.961*cover*bell(fold/.857))
 c.multiplyScalar(.894+.038*cos(v*83.2+4.714*A)+.046*sin(v*22.581-5.04*A)+gullet+.066*cs)
 c.lerp(dark,.666*bell(rho/1.286)+.141*bell((rho-1.51)/.243))
 if(rr<3)c.lerp(sand,.595*bell((rr-1.18)/.419)).lerp(dark,.992*(1-smooth(rr,.321,1.033)))
 p.push(a/tau,v,c)
 return p
}
// Concentrate rings around the nares and distinguish the two lip rolls
// at grazing angles without a floating outline.
function zone(u){
 let t=abs(2*u-1),r=1-abs(1-2*t)
 const a=half*r+.253*sin(PI*r)-.063*sin(2*PI*r)
 return (u<.5?-1:1)*(t>.5?PI-a:a)
}
function along(v){
 if(v<.172)return v*.444
 if(v<.318)return .076368+(v-.172)*.277
 if(v<.767)return .11681+(v-.318)*.853
 return .499807+(v-.767)*(.500193/.233)
}
export function shellFace(w,body){
 const n=w.compact?120:180,m=w.compact?96:137
 const g=surface(n,m,(u,t,i,j)=>at(along(t),zone(u),0,true),true)
 const {position,normal,color}=g.attributes
 // Use just one index at the tip, including its normal and pigment.
 const idx=g.index.array
 for(let i=0;i<6*n;i++)if(idx[i]<=n)idx[i]=0
 for(let i=0;i<=n;i++){
    position.setXYZ(i,0,Y0-.648,Z0+axis[0]+.107-.113*bell(.146/.191)-.082*bell(.211/.188)-.176*bell(.392/.478)+.015-.063*bell(.146/.191))
    color.setXYZ(i,.007,.008,.011)
 }
 const I=[]
 for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2]
    if(a!==b&&a!==c&&b!==c)I.push(a,b,c)
 }
 g.setIndex(I)
 g.computeVertexNormals();weld(g,n)
 for(let i=0;i<=n;i++)normal.setXYZ(i,0,0,-1)
 body.add(g,WHITE,STONE)
}
