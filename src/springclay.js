// All heights and radii are in metres. The unglazed ring foot, rim and
// return to the interior belong to one section rather than nested solids.
import {T,PI,tau,half,sin,cos,abs,max,min,pow,sqrt,clamp,smooth,lerp,floor,vec,col,tint,WHITE,surface} from './base'
import {pair,weld} from './craft'
export const CELADON=72,COPPER=73,TEA=74,FIBRE=75
export const ink=0x214040,kiln=0x885338,umber=0x442725,rust=0x855538,
 leaf=0x5da894,snow=0xf6e7c8,celadon=0x85c1af,ice=0xcfe2ce,lime=0xa9d9bd,
 shade=0x427878,deep=0x275153,gilt=0xc4995b,sun=0xe3c481,claret=0xa25640
// A compact and a full mesh share profile knots, lip position, and pivot.
export function closedWheel(b,g,n,profile,k){
 const normal=g.attributes.normal,rows=profile.length
 const first=profile[0][1]===0,last=profile[rows-1][1]===0
 if(first||last){
    const ids=g.index.array,next=[]
    for(let r=0;r<rows-1;r++)for(let i=0;i<n;i++){
       const at=(r*n+i)*6
       if(!first||r>0)next.push(ids[at],ids[at+1],ids[at+2])
       if(!last||r<rows-2)next.push(ids[at+3],ids[at+4],ids[at+5])
    }
    g.setIndex(next)
    for(let i=0;i<=n;i++){
       if(first)normal.setXYZ(i,0,-1,0)
       if(last)normal.setXYZ(i+(rows-1)*(n+1),0,1,0)
    }
 }
 delete g.gridSize
 return b.add(weld(g,n),WHITE,k)
}
export function spun(b,P,n,flute=null,k=CELADON){
 const g=surface(n,P.length-1,(u,v,i,j)=>{
    const [h,r,c,amp=0]=P[j],a=tau*u
    const mix=amp&&flute?flute(a,h,j)*amp:0
    const R=r+mix
    return [R*sin(a),h,R*cos(a),u,h,c]
 })
 return closedWheel(b,g,n,P,k)
}
// Planar curves swept with sections perpendicular to the centreline.
// Control points store x,y, two radii, material, angle from the tangent.
// Positive z is the back side of the handle when seen from the doorway.
export function bentTube(b,P,n,k=CELADON){
 const g=surface(n,P.length-1,(u,v,i,j)=>{
    const [x,y,r,w,c,roll]=P[j]
    const lo=P[max(0,j-1)],hi=P[min(P.length-1,j+1)]
    const phi=roll??Math.atan2(hi[1]-lo[1],hi[0]-lo[0])
    const a=u*tau,d=cos(a)*r
    return [x-d*sin(phi),y+d*cos(phi),w*sin(a),u,v*.263,c]
 })
 delete g.gridSize
 return b.add(weld(g,n),WHITE,k)
}
export function firedRing(b,y,r,t,c,n,k=COPPER,flatten=1){
 const g=surface(n,6,(u,v)=>{
    const a=u*tau,h=tau*v,q=r+t*cos(h)
    return [q*sin(a),y+sin(h)*t*flatten,q*cos(a),u,h*t,c]
 })
 return closedWheel(b,g,n,Array(7).fill([0,1]),k)
}
// Blade-thin slip ware. Curled sides, incised central vein and darker root.
export function lotusSlip(b,map,N,C,fold=.24,k=CELADON){
 const shade=col(C[0]),face=col(C[1]),edge=col(C[2])
 const g=surface(N>6?6:4,N,(u,v)=>{
    const q=(u-.5)*2,w=pow(max(0,sin(PI*v)),.769)*(1-.213*v)
    const t=(.084+w)*q
    const roll=w*(.63*(1.-q*q)+fold*abs(q)+.071*cos(PI*q*4))
    const dye=shade.clone().lerp(face,smooth(v,.042,.74))
    dye.lerp(edge,clamp(.618*pow(abs(q),3)+.252*smooth(v,.471,.99)+.116*max(0,1.-4.*abs(q))))
    return [...map(t,v,roll),u*.061,v*.068,dye]
 })
 return b.add(g,WHITE,k)
}
// A helical binding also changes tone on both sides of each crossing.
export function wreath(b,path,count,R,start,end,N,phase=0){
 const threads=new T.CatmullRomCurve3(path.map(p=>vec(p[0],p[1],0)))
 const within=v=>threads.getPoint(start+(end-start)*v)
 const n=Math.round(count*N)
 const g=surface(5,n,(s,t)=>{
    const v=t+(s-.5)*.866/count,a=phase+tau*count*t
    const h=within(v),p=threads.getTangent(start+(end-start)*v)
    const r=R*(.984+.051*sin(PI*s))
    const c=col(0x7e482a).lerp(col(0xe5b979),.168+.659*sin(PI*s)+.059*sin(2.*a))
    return [h.x-r*p.y*cos(a),h.y+r*p.x*cos(a),r*sin(a),s*.012,t*.18,c]
 })
 delete g.gridSize
 b.add(g,WHITE,FIBRE)
}
