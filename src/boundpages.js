// Linen-wrapped covers, folded sheets and a four-hole sewn binding. Stack
// height includes the raised cord, so a second volume does not bury it.
import {PI,tau,half,cos,sin,abs,lerp,tint,col,min,max,surface,WHITE} from './base'
import {honed} from './shapedwood'
import {pair} from './craft'
const colors=[0x254460,0x2d5555,0x6c3631,0x945637,0x35334a,0x96754b,0x384866,0x594758,
   0x334e4c,0x783d33,0x364354,0x54706c,0x82332a,0x22455d,0x755534,0x324247]
const paper=[0xf5d99f,0xe8c98c,0xf3d5a2,0xe4c692,0xe8c493]
const SLIP=80,LINEN=81,PAGE=82
export function pressLabel(b,k,pt,c=WHITE){
 const id=(k%16+16)%16,left=(id%8)/8,bottom=(id<8?.5:0)
 b.add(surface(1,1,(u,v)=>{
    const p=pt(u,v)
    return [p[0],p[1],p[2],left+.0062+.1126*u,bottom+.0043+.4914*v]
 }),c,SLIP)
}
const cord=0xf2d59d,waxed=0xd6ac72,spool=0x714831
export function journal(b,W=.231,D=.253,H=.046,k=0){
 const h=H-.0026,L=D*.5,Z=W*.5,r=.00126,F=Z-.023
 const olive=colors[k%16],lining=0x112833
 honed(b,lining,0,0,0,W,.0034,D,.0051,.00121,LINEN,3)
 // Slight displacement of the folded edges catches sunlight.
 for(let i=0;i<6;i++){
   const t=(h-.0076)/6
   honed(b,paper[(k+i)%5],.00041*sin(i*2.831),.0034+t*i,.00051*sin(3.091*i),
       W-.006-.00041*cos(7*i),t,D-.007,.004,.00041,PAGE,2)
 }
 honed(b,olive,0,h-.00425,0,W,.00425,D,.0051,.00121,LINEN,3)
 honed(b,olive,Z-.008,.0021,0,.0158,h-.00202,D-.00043,.002,.00056,LINEN,2)
 honed(b,0x162e39,F-.0046,h,-.00038,.00112,.0003,D-.012,.00039,.00009,LINEN,2)
 const x=-Z+.044,A=.0371,L0=.1484,o=-L+.108
 honed(b,0xc29567,x,h,o,A+.0039,.00053,L0+.004,.0017,.00015,LINEN,2)
 pressLabel(b,k,(u,v)=>[x+(u-.5)*A,h+.00071,o+(.5-v)*L0])
 for(let d of pair){
    honed(b,0x893621,Z-.012,h,d*(L-.0128),.024,.00072,.0255,.0022,.0002,LINEN,2)
    b.box(waxed,Z-.001,H*.5,d*(L-.0118),.003,H-.004,.0028)
 }
 const z=i=>(i/3-.5)*(D-.037)
 for(let i=0;i<4;i++){
    const q=z(i),Y=h+.00129
    b.egg(lining,F,h+.0001,q,.00364,.00042,.00366,0,9)
    b.egg(spool,F,Y-.00042,q,.00258,.0011,.0026,0,8)
    b.rod(cord,[F,Y,q],[Z,Y,q],r,r,75,8)
    b.rod(cord,[Z+.00024,Y,q],[Z+.00024,.0014,q],r,r,75,8)
    if(i<3)b.rod(cord,[F,Y,q],[F,Y,z(i+1)],r,r,75,8)
    else b.tube(waxed,[[F,Y,q],[F+.002,Y,q-.003],[F+.007,Y,q-.002],[F+.005,Y,q+.002],[F+.002,Y,q],[F+.006,Y,q+.007]],.0013,12,6,.00092,75)
 }
}
// Shelf copies expose the bound side. The page block is lighter and set
// back from it. Fine cords are batched with the volumes in the near cell.
export function longEdge(b,W,D,H,k,showTitle=false){
 const id=(k%16+16)%16,C=colors[id],c=paper[id%5]
 const x=W*.5,z=D*.5,h=H*.5,edge=min(.0048,H*.107),D0=z-.015
 b.box(c,0,h,-.0019,W-.009,H-2*edge,D-.009,PAGE)
 for(let s of pair)b.box(C,0,h+s*(h-edge*.5-.0004),0,W,edge-.00025,D,LINEN)
 b.box(tint(C,1.094),0,h,D0,W,H-.0014,.033,LINEN)
 const D1=z+.0027
 const A=min(H*.66,.039)
 for(let i=0;i<4;i++){
    const v=(i/3-.5)*(W-.053)
    b.box(i%2?waxed:cord,v,h,D1-.001,.00391,H-.001,.00327,75)
    b.box(spool,v,h*.44,D1,.0049,.0081,.00261)
 }
 // Long narrow paper title slip on the spine. The label is laid horizontally
 // by rotating the same four-character strip used on the front board.
 const Q=min(W*.26,A*3.742),S=min(A,Q*.273)
 const o=(id%2?-1:1)*W*.290
 if(showTitle||id%3!==1){
    b.box(0xd3ae75,o,h,z+.0021,Q+.003,S+.003,.0014)
    pressLabel(b,id,(u,v)=>[o+(.5-v)*Q,h+(u-.5)*S,z+.0031])
 }
 if(showTitle){
    const Y=H-.000121
    b.box(cord,0,Y-.00088,D0,W-.052,.00177,.0035)
    for(let i=0;i<4;i++)b.box(cord,(i/3-.5)*(W-.053),Y-.00083,z-.0063,.0039,.00166,.021)
    const label=min(.156,W*.38)
    pressLabel(b,id,(u,v)=>[(v-.5)*label+x-.034-label*.5,Y,-D*.256+(u-.5)*label*.249])
 }
}
