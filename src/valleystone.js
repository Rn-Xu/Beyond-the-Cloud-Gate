import {T,PI,tau,half,abs,sqrt,hypot,cos,sin,exp,clamp,smooth,lerp,min,max,vec,col,tint,rng,group,Batch,surface,mesh,shader,WHITE,MOSS,STONE,WOOD} from './base'
import {weld,gilt,pair,wire,bronze,teal,turn} from './craft'
import {reedBridge} from './reedbridge'
import {turfEdge} from './heath'
import {cliff,baseRock,grass} from './nature'
import {movingWater} from './splashink'
import {sweep,X,Y} from './carving'
import {lantern} from './lantern'

export const hollow={id:-8,x:91.972,y:11.652,z:35.341,r:17.41,rz:14.84,zh:'鹿鸣涧',en:'Stagwood'}
export const linden={x:-4.213,z:-6.179,y:.069},spring={x:7.984,z:-4.473,y:-.128},joinZ=-1.13
export const area=(x,z)=>hypot((x-linden.x)/1.047,(z-linden.z))
export const lake=(x,z)=>hypot((x-spring.x)*.988,(z-spring.z)*1.156)
export function meadow(x,z){
 const ground=.097*sin(x*.926+.317*z)+.133*sin(z*.673-x*.205)+.126*cos(.21*x+.443*z)
 const rise=(.48+.52*sin(.557*x+z*.26))*smooth(hypot(x,z),6,15)
 const d=lake(x,z)
 const wash=sin(x*1.226+z*.676)*.077+.083*sin(z*2.111-x)
 const tarn=lerp(-1.222+.091*sin(.411*x+z*1.971),.107+wash*.491,smooth(d+.22*sin(.91*x-.43*z),1.406,5.263))
 const wet=lerp(tarn,.131+ground+.413*rise,smooth(d,4.842,6.086))
 const h=lerp(wet,linden.y,1-smooth(area(x,z),4.121,5.549))
 return lerp(h,.094,smooth(x,13.286,15.443)*(1-smooth(abs(z-joinZ),1.16,3.437)))
}
export function walkmesh(s,b,title){
 const {w,p,data}=s
 const o=b.draw(p,w.pal.arch,true);b.release()
 o.userData.walkSite=data.id;o.name=title
 w.masonry.push(o)
 o.updateWorldMatrix(true,false);o.geometry.computeBoundingBox()
 const bounds=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)
 w.stageCells.push({o,bounds,reflect:false})
 return o
}
function overhang(a){
 const rough=.012*cos(a*18)+.016*sin(a*5-.283)+.012*sin(a*27+.172)+.007*cos(a*16)
 const tend=.034*sin(a*3-.481)-.038*cos(a*8)+.039*cos(a-.189)
 return 1+rough+tend
}
export function perimeter(a,r=1){
 const k=overhang(a)*r
 return [sin(a)*k*hollow.r,cos(a)*k*hollow.rz]
}
// Exact interpolation over the triangles that form the bank. In a sector
// a point is a blend of two rim radii. Each pair of rings is split at
// the b–c diagonal, matching surface() even where the bank bends sharply.
function heightmap(n,m,mesh){
 const buf=mesh.attributes.position
 const radii=Array.from({length:n+1},(_,i)=>perimeter(tau*i/n))
 const H=Array.from({length:m+1},(_,k)=>Float64Array.from({length:n+1},(_,i)=>buf.getY((n+1)*k+i)))
 return function height(x,z){
    const a=Math.atan2(x/hollow.r,z/hollow.rz)
    const i=min(n-1,Math.floor((a<0?a+tau:a)*n/tau)),[ax,az]=radii[i],[bx,bz]=radii[i+1]
    const det=m/(ax*bz-az*bx),u=(x*bz-z*bx)*det,v=(z*ax-x*az)*det
    const h=clamp(u+v,0,m),j=min(m-1,Math.floor(h)),t=h-j
    const p=H[j],q=H[j+1]
    if(j&&v<j*(1-t))return (1-t-v/j)*p[i]+t*q[i]+(v/j)*p[i+1]
    const c=u/(j+1)
    return (1-t)*p[i+1]+c*q[i]+(t-c)*q[i+1]
 }
}
function plateau(s){
 const {b}=s,n=144,m=54
 const bank=new Batch()
 const trunk=col(0xadd08f),gold=col(0xffe47e),earth=col(0xc6b999),dry=col(0xd4ac74),sand=col(0xa4d6c4)
 const paint=(x,y,z)=>{
    const amber=.44+.171*sin(x+z*1.246)+.182*cos(z*1.714-x*.193)
    const tint=trunk.clone().lerp(gold,amber)
    tint.lerp(earth,.77*(1-smooth(abs(z-joinZ+.85*sin(.714*x)),.771,2.91))*smooth(x,6.26,13))
    tint.lerp(dry,.57*(1-smooth(area(x,z),3.71,6.56)))
    tint.lerp(sand,1-smooth(lake(x,z),3.74,4.594))
    const shade=(1-.29*(1-smooth(area(x,z),2.731,6.711)))*(.897+.079*cos(x*.744-z*1.87)+.066*sin(z*.34))
    return tint.multiplyScalar(shade)
 }
 const land=surface(n,m,(u,v,i,j)=>{
    const a=tau*(i%n)/n
    const [x,z]=perimeter(a,v)
    const y=meadow(x,z)
    return [x,y,z,x/3.28,z/3.28,paint(x,y,z)]
 },true)
 s.elevation=heightmap(n,m,land)
 bank.add(weld(land,n),WHITE,21)
 walkmesh(s,bank,'鹿鸣涧 · 草坡与泉床')
 turfEdge(s,land,n,walkmesh,joinZ)
 baseRock(b,0,-2.127,0,16.83,14.641,52,14101,0,28,1.124)
 const rand=rng(7104)
 for(let i=0;i<58;i++){
    const a=tau*(i+rand(-.339,.339))/58,[x,z]=perimeter(a,rand(.897,1.071))
    const h=rand(5,21),rx=rand(.91,2.3)
    cliff(b,x,-rand(1.53,3.671),z,rx,h,rx*.836,40037+i,i%2===1?3:2,7,0xd2cfc4)
 }
}
export const deck=(t)=>.246-.042*t-.713*sin(clamp((t-.149)/.851)*PI)
export const span0=15.921,span1=23.651
function pool(s){
 const {x,y,z}=spring,{p,w,b}=s
 const depths=[],g=surface(55,44,(u,v)=>{
    const X=(u-.5)*10.782,Z=(.5-v)*9.354
    depths.push(y-meadow(x+X,z+Z))
    return [X,0,Z]
 })
 g.setAttribute('shore',new T.Float32BufferAttribute(depths,1))
 const splashes=Array.from({length:6},()=>new T.Vector4(0,0,-50,0))
 let cursor=0
 const m=movingWater(w,g,splashes)
 p.add(m);m.position.set(x,y,z)
 const gate={x:x+hollow.x,y:y+hollow.y,z:z+hollow.z,id:hollow.id,bottom:hollow.y-1.69,
    inside:pos=>lake(pos.x-hollow.x,pos.z-hollow.z)<5.051,
    ripple:(X,Z,t,v)=>splashes[cursor++%6].set(X-gate.x,Z-gate.z,t,v)}
 w.lakes.push(gate)
 const seed=rng(25168)
 for(let i=0;i<223;i++){
    const a=seed(0,tau),d=seed(1.7,4.255),X=x+d*sin(a),Z=z+d*cos(a)*.848
    const r=seed(.047,.154),h=meadow(X,Z)
    b.detail.egg(i%3?0x829c86:0xa89a6f,X,h+.016,Z,r,r*.581,r*.776,STONE,6,0,a)
 }
 s.spring={water:m,splashes,gate}
 w.actors.push(({pos})=>{m.visible=pos.distanceToSquared(p.position)<95*95})
}
export function valleyStone(s){
 plateau(s)
 reedBridge(s,deck,span0,span1,joinZ,walkmesh)
 pool(s)
}
