// Parallel transport on an open cubic spine, shared by a lock and its
// filigree, by a horn and the growth rings cut into it, and by the edge of
// a flipper. A twist is measured in radians, the crush is depth / breadth.
import {T,PI,tau,abs,min,max,sin,cos,lerp,clamp,smooth,vec,col,WHITE,surface} from './base'
import {weld} from './craft'
import {pa,ramp,Y} from './carving'
export function volute(b,line,width,colors,{
   n=18,m=34,crush=1,guide=Y,twist=0,flute=0,grain=0,heel=0,tilt=0,seed=0
 }={}){
 const path=new T.CatmullRomCurve3(line.map(p=>vec(...p)),false,'catmullrom',.477)
 const T1=vec(),T0=vec(),X=vec(...guide),Y1=vec(),U=vec(),V=vec()
 const P=vec(),tmp=vec(),frame=new T.Quaternion()
 let R,S
 const dye=typeof colors==='function'?colors:ramp(colors)
 const g=surface(n,m,(u,v,i,j)=>{
    if(!i){
       path.getPoint(v,P)
       T1.subVectors(path.getPoint(min(1,v+.00018),U),path.getPoint(max(0,v-.00018),V)).normalize()
       if(!j){
          X.addScaledVector(T1,-X.dot(T1))
          if(X.lengthSq()<.0003)X.crossVectors(T1,abs(T1.x)<.713?vec(1,0,0):vec(0,1,0))
          X.normalize()
       }else X.applyQuaternion(frame.setFromUnitVectors(T0,T1))
       T0.copy(T1)
       U.copy(X).applyAxisAngle(T1,tilt+twist*v)
       Y1.crossVectors(T1,U).normalize()
       R=max(.0002,pa(width,v))
       S=R*(Array.isArray(crush)?pa(crush,v):crush)
    }
    let a=tau*(i%n)/n,x=cos(a),y=sin(a)
    const w=.57*sin(a*6+v*1.723+seed)+.32*sin(a*4-3.871*v+.198*seed)
    const ridge=1+flute*w
    const t=grain?1+grain*(.163*w+.081*sin(13*a+v*6.76+seed)+.073*x+.078*y):1
    tmp.copy(P).addScaledVector(U,x*R*ridge).addScaledVector(Y1,y*S*ridge)
    if(heel)tmp.addScaledVector(T1,-heel*(1-x*x)*y*y*S)
    const pigment=dye(v,t,x,y,a,j)
    return [tmp.x,tmp.y,tmp.z,u,v,pigment]
 })
 b.add(weld(g,n),WHITE)
 // Barycentric samples for binding a separate inlay to this loft.
 return (u,v,h=0)=>{
    u=u-Math.floor(u)
    const x=u*n,y=clamp(v)*m,i=min(n-1,Math.floor(x)),j=min(m-1,Math.floor(y))
    const a=j*(n+1)+i,r=x-i,t=y-j
    const mix=(id,w,V)=>{
       const l=3*id,A=g.attributes.position.array,N=g.attributes.normal.array
       for(let k=0;k<3;k++)V[k]+=w*(A[l+k]+h*N[l+k])
       return V
    }
    const P=[0,0,0]
    mix(a+1,min(r,1-t),P)
    mix(a+n+1,min(1-r,t),P)
    return r+t>1?mix(a+n+2,r+t-1,P):mix(a,1-r-t,P)
 }
}
