import {T,tau,cos,sin,vec,max,mesh,WHITE} from './base'
import {pa} from './carving'

// A succession of elliptical sections perpendicular to an articulated
// centre line. Re-skin the actual vertices, including normals, so that
// limbs can fold under the chest without visible joints or a faceted knee.
export function pelt(parent,material,name,n,m,rx,ry,paint,angle=0,reach=1.26){
 const span=angle===1?Math.round(m*.201):angle===2?Math.round(m*.183):2
 const knots=rx.map(()=>vec())
 const path=new T.CatmullRomCurve3(knots,false,'catmullrom',.482)
 const g=new T.BufferGeometry(),indices=[],rgb=[],uv=[],N=n+1
 const shape=new Float32Array(N*(m+1)*2)
 const pt=new Float32Array(N*(m+1)*3),nm=new Float32Array(pt.length)
 for(let j=0;j<=m;j++){
    const t=j/m,w=max(.0006,pa(rx,t)),h=max(.0006,pa(ry,t))
    for(let i=0;i<=n;i++){
      const k=j*N+i,f=tau*i/n,x=cos(f),y=sin(f),C=paint(t,x,y)
      shape[2*k]=w*x;shape[2*k+1]=h*y
      rgb.push(C.r,C.g,C.b)
      uv.push(i/n,t)
      if(i<n&&j<m)indices.push(k,k+1,k+N,k+1,k+N+1,k+N)
    }
 }
 const pos=new T.BufferAttribute(pt,3).setUsage(T.DynamicDrawUsage)
 const nor=new T.BufferAttribute(nm,3).setUsage(T.DynamicDrawUsage)
 g.setIndex(indices);g.setAttribute('position',pos);g.setAttribute('normal',nor)
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.boundingSphere=new T.Sphere(vec(0,.516,0),reach)
 const o=mesh(parent,g,material)
 o.name=name
 const v=vec(),a=vec(),b=vec(),Tn=vec(),d=vec(),e=vec(),f=vec()
 const centers=Array.from({length:m+1},()=>vec())
 const bend=()=>{
    for(let j=0;j<=m;j++)path.getPoint(j/m,centers[j])
    a.set(1,0,0)
    for(let j=0;j<=m;j++){
       const p=centers[j]
       Tn.subVectors(centers[Math.min(m,j+span)],centers[max(0,j-span)]).normalize()
       if(angle===1){
          Tn.x*=.81;Tn.z*=.61;Tn.y-=.237;Tn.normalize()
       }
       a.addScaledVector(Tn,-a.dot(Tn))
       if(a.lengthSq()<.00001)a.set(0,1,0).cross(Tn)
       a.normalize()
       b.crossVectors(Tn,a)
       for(let i=0;i<=n;i++){
          const k=j*N+i
          v.copy(p).addScaledVector(a,shape[k*2]).addScaledVector(b,shape[k*2+1])
          v.toArray(pt,k*3)
       }
    }
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
       const k=j*N+i
       d.fromArray(pt,3*(i===n?k+1-n:k+1)).sub(f.fromArray(pt,3*(i?k-1:k+n-1)))
       e.fromArray(pt,3*(j===m?k:k+N)).sub(f.fromArray(pt,3*(j?k-N:k)))
       v.crossVectors(d,e).normalize().toArray(nm,3*k)
    }
    pos.needsUpdate=nor.needsUpdate=true
 }
 return {o,knots,bend}
}
