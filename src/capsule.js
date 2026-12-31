// Distance between a triangle and a vertical line segment. The minimum is
// at either endpoint, an edge of the triangle, or a crossing of its face.
// This also handles thin horizontal rails between the old discrete probes.
import {max,min,abs} from './base'
function side(a,b,x,z,lo,hi,best,contact){
 const dx=b.x-a.x,dz=b.z-a.z,n=dx*dx+dz*dz
 let u
 if(n>1e-21)u=max(0,min(1,((x-a.x)*dx+(z-a.z)*dz)/n))
 else if(abs(b.y-a.y)>1e-11)u=max(0,min(1,((lo+hi)*.5-a.y)/(b.y-a.y)))
 else u=0
 const h=a.y+u*(b.y-a.y)
 if(h<lo||h>hi)return best
 const X=a.x+u*dx,Z=a.z+u*dz,d2=(x-X)*(x-X)+(z-Z)*(z-Z)
 if(d2<best){contact.set(X,h,Z);return d2}
 return best
}
export function axisDist2(tri,x,y,z,h,low,top,best,contact,along,near){
 const a=tri.a,b=tri.b,c=tri.c,lo=y-h
 if(!h||low>=y||top<=lo){
    along.set(x,h&&top<=lo?lo:y,z)
    const d2=tri.closestPointToPoint(along,near).distanceToSquared(along)
    if(d2<best){contact.copy(near);return d2}
    return best
 }
 if(top>=y){
    along.set(x,y,z)
    const d2=tri.closestPointToPoint(along,near).distanceToSquared(along)
    if(d2<best){best=d2;contact.copy(near)}
 }
 if(low<=lo){
    along.set(x,lo,z)
    const d2=tri.closestPointToPoint(along,near).distanceToSquared(along)
    if(d2<best){best=d2;contact.copy(near)}
 }
 const X=b.x-a.x,Z=b.z-a.z,U=c.x-a.x,V=c.z-a.z,area=X*V-Z*U
 if(abs(area)>1e-15){
    const u=((x-a.x)*V-(z-a.z)*U)/area
    if(u>=0&&u<=1){
       const v=(X*(z-a.z)-Z*(x-a.x))/area
       if(v>=0&&v+u<=1){
          const yc=a.y+(b.y-a.y)*u+(c.y-a.y)*v
          if(yc>=lo&&yc<=y){contact.set(x,yc,z);return 0}
       }
    }
 }
 let q=side(a,b,x,z,lo,y,best,contact)
 q=side(b,c,x,z,lo,y,q,contact)
 return side(c,a,x,z,lo,y,q,contact)
}
