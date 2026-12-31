// 潮纹。Hand-placed contour cuts, follicles, scutes and flecks use the
// same longitudinal/meridional coordinates as the animal's skin.
import {PI,tau,half,sin,cos,sqrt,pow,hypot,max,min,abs,clamp,lerp,smooth,rng,col,tint,vec,WHITE,surface} from './base'
import {pair,weld} from './craft'
import {pa,ramp} from './carving'
import {surfacePoint as P,g,rib,seam,Aeye,Zeye} from './kunhull'

const pale=0x9ad7cb,tea=0x227783,sea=0x12617c,ink=0x0d2c50,blue=0x143758,reed=0x72bcb0
const gold=0xd59b53,salt=0xf8db9e,rust=0x9a4f29
const colors=[
 [0x09213b,0x162f52,0x215872,0x508d96,0xa5c9b0,0x54988f,0x0d495a],
 [0x0a2139,0x225665,0x559981,0xc49953,0xdee8b3,0x4c857f,0x132c43],
 [0x0a1323,0x4c2d27,0x9a5c36,0xe9b365,0xffedbe,0xda9c54,0x905231],
 [0x091939,0x1b415d,0x1f5172,0x25547e,0x4f8e96,0x257b87,0x133f61],
 [0x073049,0x2a696c,0x4d9c93,0x79bdb2,0xc0ead1,0x5fa79e,0x134757]
].map(ramp)
export function trail(b,d,anchors,width,height,index=0,n=27,m=7,base=.002,flare=0){
 const Z=anchors.map(q=>q[0]),A=anchors.map(q=>q[1]),f=Array.isArray(width)?(t=>pa(width,t)):(t=>width*sin(PI*t)**.671)
 const dye=typeof index==='function'?index:colors[index]
 let z,a,r,lx,ly,vw,M
 const surf=surface(m,n,(u,v,i,j)=>{
    if(!i){
       z=pa(Z,v);a=pa(A,v);r=rib(z);M=max(.419,r[1])
       const dz=pa(Z,v+.0002)-pa(Z,v-.0002)
       const da=(pa(A,v+.0002)-pa(A,v-.0002))*M
       const len=hypot(dz,da)||1
       lx=-da/len;ly=dz/(M*len)
       vw=max(.0004,f(v))
    }
    let x=u*2-1,delta=x*vw
    const shell=pow(max(0,1-x*x),.641)
    const taper=smooth(min(v,1-v),.001,.148)
    const level=typeof base==='function'?base(v,x):base
    const k=level+height*shell*(.044+.956*sin(v*PI)**.652)-.0061*x**6-.004*(1-taper)
    let c=dye(u,.683+.437*sin(v*PI)+flare*g(v-.372,.277))
    return [...P(z+delta*lx,d*(a+delta*ly),k),u,v,c]
 },d>0)
 b.add(surf,WHITE,-1)
}
// Small enamelled scales taper under the skin rather than hovering
// as particles. The vents near the eye are oval and set in recesses.
export function pearl(b,d,z,a,x,y,h,c1,c2=0xe9f7c8,sides=10,rows=4,lift=.001,turn=.0){
 const glow=col(c2),base=col(c1),r=rib(z),size=max(.368,r[1])
 const C=cos(turn),S=sin(turn)
 const mat=surface(sides,rows,(u,v,i)=>{
    const t=tau*(i%sides)/sides,dx=cos(t)*x*v,dy=sin(t)*y*v
    const c=base.clone().lerp(glow,(1-v*v)*.821)
    c.multiplyScalar(.852+.213*(1-v)+.126*v*sin(t))
    const l=lift+h*(1-v*v)-.0036*v**6
    return [...P(z+C*dx-S*dy,d*(a+(S*dx+C*dy)/size),l),u,v,c]
 },d<0)
 const ix=mat.index.array,tri=[]
 for(let j=0;j<ix.length;j+=3)if(j>=sides*6||j%6===3)tri.push(ix[j],ix[j+1],ix[j+2])
 mat.setIndex(tri)
 const p=vec(),v=vec(),n=mat.attributes.normal
 for(let j=0;j<sides;j++)p.add(v.fromBufferAttribute(n,j+sides+1))
 p.normalize()
 for(let j=0;j<=sides;j++)n.setXYZ(j,p.x,p.y,p.z)
 b.add(weld(mat,sides),WHITE,-2)
}
export function ripples(part,small){
 const s=part('skin',0,'眉漪'),m=part('metal',0,'眉峰嵌金'),l=part('star',0,'玉露')
 for(let d of pair){
    const n=small?22:39,steps=small?6:10
    const brow=[[3.568,1.277],[3.482,1.126],[3.203,.898],[2.939,.859],[2.676,.915],[2.413,.916],[2.21,.833],[1.891,.681]]
    trail(s,d,brow,[.002,.048,.089,.096,.079,.068,.041,.001],.061,3,n+8,steps,.003)
    trail(m,d,brow,[.0002,.021,.036,.032,.022,.017,.013,.0002],.021,2,n+8,steps,(v,x)=>.0551*sin(v*PI)**.652-.0064*x*x)
    trail(s,d,[[3.362,.901],[3.179,.789],[2.912,.745],[2.693,.701],[2.548,.618],[2.29,.584]],.039,.026,4,n,steps,.001)
    trail(s,d,[[3.493,1.503],[3.185,1.647],[2.951,1.639],[2.692,1.57],[2.501,1.438],[2.415,1.339],[2.311,1.298],[2.044,1.26]],.042,.026,0,n+9,steps)
    trail(s,d,[[2.699,1.187],[2.541,1.152],[2.213,1.136],[1.801,1.021],[1.569,.885]],.056,.038,1,n,steps)
    trail(s,d,[[2.691,1.301],[2.521,1.248],[2.299,1.192],[2.053,1.173],[1.929,1.121]],.028,.021,4,n,steps)
    trail(s,d,[[2.745,1.548],[2.509,1.522],[2.269,1.459],[2.134,1.344],[1.873,1.293],[1.694,1.061]],.046,.034,0,n,steps)
    trail(s,d,[[3.361,1.599],[3.071,1.714],[2.813,1.698],[2.363,1.558]],.018,.017,4,n,6)
    // The four concentric arcs behind the eye resolve into a chain of
    // teardrop-shaped highlights rather than another strip of gold.
    for(let j=0;j<5;j++){
       const z=2.643-.139*j,a=1.377-.029*j-.009*j*j,r=.064-.0082*j
       pearl(s,d,z,a,r*1.26,r,.029,ink,0x358999,14,5)
       pearl(l,d,z,a,r*.612,r*.656,.026,j?0x5fadac:gold,j?0x93cdb7:salt,10,4,.0114)
    }
    for(let i=0;i<3;i++){
       const z=3.622-.151*i,a=1.196-.174*i,r=.017+i*.004
       pearl(s,d,z,a,r,r,.012,ink,pale,10,3)
    }
    const rand=rng(d<0?163216:3497)
    for(let i=0;i<(small?37:88);i++){
       const z=rand(2.429,3.968),a=rand(.579,1.576),r=rand(.004,.023)
       if(g(z-Zeye,.538)*g(a-Aeye,.422)>.214)continue
       pearl(i%7?s:l,d,z,a,r,r*rand(.572,1.4),.008,tea,i%4?reed:salt,7,2,.002)
    }
 }
}
