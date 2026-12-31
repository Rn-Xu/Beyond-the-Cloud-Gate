// The shoulder rotates in XY and the tip bends in local Y. Z is fixed.
// Slice the *rendered triangles* at the requested Z, intersect the slice
// with the player's vertical. No fitted ellipsoid or extra walk plane.
// The fins can stop at any phase when the rider walks onto the paddle.
import {T,PI,tau,abs,min,max,sin,cos,floor,clamp,smooth,vec} from './base'
const scale=2.484
function bins(mesh){
 const g=mesh.geometry,arr=g.index.array,P=g.attributes.position.array
 const A=g.morphAttributes.position[0].array,B=g.morphAttributes.position[1].array
 const zmap=new Map()
 for(let i=0;i<arr.length;i+=3){
    const a=3*arr[i],b=3*arr[i+1],c=3*arr[i+2]
    const lo=floor(min(P[a+2],P[b+2],P[c+2])*scale)
    const hi=floor(max(P[a+2],P[b+2],P[c+2])*scale)
    const x0=min(P[a],P[b],P[c]),x1=max(P[a],P[b],P[c])
    for(let j=lo;j<=hi;j++){
       let row=zmap.get(j)
       if(!row){row=[];zmap.set(j,row)}
       row.push(i,x0,x1)
    }
 }
 for(let [j,row] of zmap)zmap.set(j,Float32Array.from(row))
 return {mesh,arr,P,A,B,zmap}
}
export function finDeck(meshes,x0,y0,z0,root){
 const sets=meshes.map(bins)
 let lastX=Infinity,lastZ=Infinity,rot=Infinity,u=Infinity,v=Infinity
 let bottom,top
 function height(x,z,up){
    const q=root.rotation.z,[wa,wb]=meshes[0].morphTargetInfluences
    if(lastX===x&&lastZ===z&&rot===q&&u===wa&&v===wb)return up?top:bottom
    lastX=x;lastZ=z;rot=q;u=wa;v=wb
    const X=x-x0,Z=z-z0,c=cos(q),s=sin(q),rowid=floor(Z*scale)
    const look=X/c,reach=abs(s/c)*9.121+.0001
    let hi=-Infinity,lo=Infinity
    for(let {mesh,arr,P,A,B,zmap} of sets){
       const row=zmap.get(rowid)
       if(!row)continue
       for(let i=0;i<row.length;i+=3){
          if(look+reach<row[i+1]||look-reach>row[i+2])continue
          const j=row[i],a=3*arr[j],b=3*arr[j+1],f=3*arr[j+2]
          const za=P[a+2],zb=P[b+2],zf=P[f+2]
          if(Z<min(za,zb,zf)-1e-8||Z>max(za,zb,zf)+1e-8)continue
          const ya=P[a+1]+A[a+1]*wa+B[a+1]*wb
          const yb=P[b+1]+A[b+1]*wa+B[b+1]*wb
          const yf=P[f+1]+A[f+1]*wa+B[f+1]*wb
          const xa=c*P[a]-s*ya,xb=c*P[b]-s*yb,xf=c*P[f]-s*yf
          if(X<min(xa,xb,xf)-1e-8||X>max(xa,xb,xf)+1e-8)continue
          const D=(xb-xa)*(zf-za)-(xf-xa)*(zb-za)
          if(abs(D)<1e-12)continue
          const p=((X-xa)*(zf-za)-(xf-xa)*(Z-za))/D
          const r=((xb-xa)*(Z-za)-(X-xa)*(zb-za))/D
          if(p<-.0000004||r<-.0000004||p+r>1.0000004)continue
          const Y=(ya+(yb-ya)*p+(yf-ya)*r+X*s)/c
          if(Y<lo)lo=Y
          if(Y>hi)hi=Y
       }
    }
    top=hi===-Infinity?null:hi+y0
    bottom=lo===Infinity?null:lo+y0
    return up?top:bottom
 }
 return height
}
