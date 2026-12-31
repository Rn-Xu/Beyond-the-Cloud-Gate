// Sections in metres. Fillets and insets are part of the silhouette.
// Each row is y, half width, half depth, corner radius, colour, dx, dz.
import {T,tau,sin,cos,half,floor,min,max,surface,tint,WOOD,WHITE} from './base'
import {closedWheel} from './springclay'
import {weld} from './craft'
export function carved(b,P,k=WOOD,n=b.compact?3:5,side=0){
 const M=n+1,N=4*M
 const g=surface(N,P.length-1,(u,v,i,j)=>{
    const [y,x,z,r,c,X=0,Z=0]=P[j]
    const q=i%N,f=floor(q/M),a=half*(f+(q%M)/n)
    const U=(f<2?x-r:r-x)+r*sin(a),V=(f===0||f===3?z-r:r-z)+r*cos(a)
    return [U+X,y,V+Z,side===3?y:side===2?u:side?U*.88+V*.113:U*.62,side===3?u*.417:side?y:V*.84,c]
 })
 if(k===WOOD)(b.distantWood??=[]).push([b.n,N,P.length-1,M])
 closedWheel(b,g,N,P,k)
}
export function honed(b,c,x,y,z,W,H,D,R=.009,B=.003,k=WOOD,n=b.compact?2:4){
 const u=W*.5,v=D*.5,r=min(u*.99,v*.99,R),h=y+H
 const a=min(r*.976,H*.347,B)
 const row=(t,q,a)=>[t,u-q,v-q,r-q,tint(c,a),x,z]
 const foot=(t,a)=>[t,0,0,0,tint(c,a),x,z]
 carved(b,[foot(y,.48),row(y,a,.62),row(y+.358*a,.243*a,.788),row(y+a,0,.921),
    row(h-a,0,1.),row(h-.266*a,.312*a,1.37),row(h,a,1.036),foot(h,1.024)],k,n)
}
// Revolve an axial profile on an arbitrary axis. Unlike adjacent cylinders
// there is no overlap between two collars or the opening around a shaft.
export function axle(b,P,n,k,axis='z'){
 const g=surface(n,P.length-1,(u,v,i,j)=>{
   let [h,r,c,offset=0,z=0]=P[j]
   const X=r*sin(tau*u)+offset,Z=r*cos(tau*u)+z
   if(axis==='x')return [h,-X,Z,u,h,c]
   if(axis==='y')return [X,h,Z,u,h,c]
   return [X,-Z,h,u,h,c]
 })
 if(P[0][1]&&P.at(-1)[1]){
    delete g.gridSize
    b.add(weld(g,n),WHITE,k)
    return
 }
 // The turned piece is already oriented in world axes.
 const geom=closedWheel(b,g,n,P,k)
 for(let r of [0,P.length-1]){
    if(P[r][1])continue
    const offset=3*(b.n-(P.length-r)*(n+1))
    const q=r?1:-1,m=b.matrix
    const normal=new T.Vector3(axis==='x'?q:0,axis==='y'?q:0,axis==='z'?q:0)
    if(m)normal.applyNormalMatrix(new T.Matrix3().getNormalMatrix(m))
    for(let i=0;i<=n;i++)normal.toArray(b.norm,offset+3*i)
 }
}
