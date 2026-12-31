import {T,vec,min,max,abs,floor,STONE} from './base'
import {axisDist2} from './capsule'
import {sweeper,facetBounds} from './hulls'

// The walkable slabs, gameplay volumes and moving relics live in flight.js.
// Index the actual fixed stone, tile and timber surfaces as a second, finer
// layer. Vertex positions are transformed once, including the rotated palace.
// This is deliberately independent of the visibility or LOD of the render mesh.
const cell=2.25,rc=1/cell,key=(x,y,z)=>(x+128)*65536+(y+128)*256+z+128
const range=x=>floor(x*rc)
export function buildClearance(w){
 const objects=w.masonry||[]
 // A horizontal index includes only near-horizontal granite. Pine
 // branches and decorative meshes never become invisible platforms.
 const surfaces=new Map(),ground=new Map(),key2=(x,z)=>(x+128)*512+z+128
 const summits=w.ship?new Float32Array(256*256).fill(-100):null
 const grid=new Map(),hit={kind:'surface',x:0,y:0,z:0}
 let count=0,capacity=0
 for(const obj of objects)capacity+=obj.geometry.index.count/3
 // Store one base point, the two edge vectors and axis-aligned bounds.
 const bank=new Float32Array(15*capacity)
 const A=vec(),B=vec(),C=vec(),Q=vec(),P=vec()
 for(const obj of objects){
   obj.updateWorldMatrix(true,false)
   const g=obj.geometry,index=g.index.array,vertices=g.attributes.position
   const rock=obj.userData.ridge?g.attributes.atlas:null,walkSite=obj.userData.walkSite
   // Bake each unique vertex once, even when a fan or a tiled side
   // references it in dozens of triangles. Keep Double precision all the
   // way to the storage step so steep ledges classify exactly as before.
   const m=obj.matrixWorld.elements,coords=vertices.array,Tmp=new Float64Array(3*vertices.count)
   for(let i=0;i<Tmp.length;i+=3){
      const x=coords[i],y=coords[i+1],z=coords[i+2]
      Tmp[i]=x*m[0]+y*m[4]+z*m[8]+m[12]
      Tmp[i+1]=x*m[1]+y*m[5]+z*m[9]+m[13]
      Tmp[i+2]=x*m[2]+y*m[6]+z*m[10]+m[14]
   }
   for(let j=0;j<index.length;j+=3){
     const a=3*index[j],b=3*index[j+1],c=3*index[j+2]
     const x0=Tmp[a],y0=Tmp[a+1],z0=Tmp[a+2]
     let bx=Tmp[b],by=Tmp[b+1],bz=Tmp[b+2],cx=Tmp[c],cy=Tmp[c+1],cz=Tmp[c+2]
     const X=min(x0,bx,cx),Y=min(y0,by,cy),Z=min(z0,bz,cz)
     const U=max(x0,bx,cx),V=max(y0,by,cy),W=max(z0,bz,cz)
     if(V< -25||Y>98||U< -171||X>173||W< -235||Z>160)continue
     bx-=x0;by-=y0;bz-=z0;cx-=x0;cy-=y0;cz-=z0
     const nx=by*cz-bz*cy,ny=bz*cx-bx*cz,nz=bx*cy-by*cx,sq=nx*nx+ny*ny+nz*nz
     if(sq<1e-14)continue
     const off=count++*15
     bank[off]=X;bank[off+1]=Y;bank[off+2]=Z
     bank[off+3]=U;bank[off+4]=V;bank[off+5]=W
     bank[off+6]=x0;bank[off+7]=y0;bank[off+8]=z0
     bank[off+9]=bx;bank[off+10]=by;bank[off+11]=bz
     bank[off+12]=cx;bank[off+13]=cy;bank[off+14]=cz
     if((walkSite!==undefined||rock&&rock.getX(index[j])===STONE)&&ny>0&&ny*ny>(walkSite!==undefined?.312:.467)*sq&&V> -24){
       if(walkSite!==undefined)surfaces.set(off,walkSite)
       for(let x=range(max(-166,X)),end=range(min(168,U));x<=end;x++)
       for(let z=range(max(-231,Z)),last=range(min(156,W));z<=last;z++){
          const key=key2(x,z)
          let row=ground.get(key)
          if(!row){row=[];ground.set(key,row)}
          row.push(off)
       }
     }
     for(let x=range(max(-171,X)),end=range(min(173,U));x<=end;x++)
     for(let z=range(max(-235,Z)),last=range(min(160,W));z<=last;z++){
      if(summits){
         const a=(x+128)*256+z+128
         if(summits[a]<V)summits[a]=V
      }
      for(let y=range(max(-25,Y)),top=range(min(98,V));y<=top;y++){
         const k=key(x,y,z)
         let bucket=grid.get(k)
         if(!bucket){bucket=[];grid.set(k,bucket)}
         bucket.push(off)
       }
     }
   }
 }
 const groups=facetBounds(grid,bank),{width,spans}=groups
 // Sample the highest actual triangle under the foot. Barycentric
 // interpolation preserves the creases between the granite spires.
 function terrain(x,z,ceiling,hit){
   const ids=ground.get(key2(range(x),range(z)))
   if(!ids)return hit
   let best=hit?.y??-24.48,face=-1
   for(let i=0;i<ids.length;i++){
     const q=ids[i]
     if(bank[q]>x||bank[q+3]<x||bank[q+2]>z||bank[q+5]<z||bank[q+1]>ceiling||bank[q+4]<best)continue
     const bx=bank[q+9],bz=bank[q+11],cx=bank[q+12],cz=bank[q+14]
     const ux=x-bank[q+6],uz=z-bank[q+8],d=bx*cz-bz*cx
     if(abs(d)<1e-8)continue
     const u=(ux*cz-uz*cx)/d,v=(bx*uz-bz*ux)/d
     if(u<-.00004||v<-.00004||u+v>1.00004)continue
     const y=bank[q+7]+u*bank[q+10]+v*bank[q+13]
     if(y<=ceiling&&y>best){best=y;face=q}
   }
   if(best>(hit?.y??-24.48))return {x,y:best,z,rock:!surfaces.has(face),site:surfaces.get(face)??-2}
   return hit
 }
 const tri=new T.Triangle(A,B,C),near=vec()
 // Continuous capsule down to the shin. Keep the original toe clearance.
 function body(x,y,z,walk=false,eyeOnly=false,search=0,units=1,margin=0){
   let nearest=search*search
   // One world metre expressed in the moving object's local coordinates.
   const r=search>0?search:(eyeOnly?.164:walk?.194:.219)*units+margin,depth=(eyeOnly?0:walk?1.066:1.122)*units
   const low=y-depth-r,top=y+r
   for(let i=range(x-r),xe=range(x+r);i<=xe;i++)
   for(let k=range(z-r),ze=range(z+r);k<=ze;k++)
   for(let j=range(top),ye=range(low);j>=ye;j--){
    const arr=grid.get(key(i,j,k))
    if(!arr)continue
    const boxes=spans.get(arr)
    for(let first=0,b=0;first<arr.length;first+=width,b+=6){
       if(boxes&&(boxes[b]>x+r||boxes[b+3]<x-r||boxes[b+1]>top||boxes[b+4]<low||
          boxes[b+2]>z+r||boxes[b+5]<z-r))continue
       for(let t=first,end=min(first+width,arr.length);t<end;t++){
         const a=arr[t]
         if(bank[a]>x+r||bank[a+3]<x-r||bank[a+1]>top||bank[a+4]<low||bank[a+2]>z+r||bank[a+5]<z-r)continue
         A.fromArray(bank,a+6);B.fromArray(bank,a+9).add(A);C.fromArray(bank,a+12).add(A)
          if(eyeOnly){
            P.set(x,y,z)
            const d2=tri.closestPointToPoint(P,Q).distanceToSquared(P)
            if(search)nearest=min(nearest,d2)
            else if(d2<r*r){hit.x=Q.x;hit.y=Q.y;hit.z=Q.z;return hit}
          }else{
            const d2=axisDist2(tri,x,y,z,depth,bank[a+1],bank[a+4],search?nearest:r*r,Q,P,near)
            if(search)nearest=d2
            else if(d2<r*r){hit.x=Q.x;hit.y=Q.y;hit.z=Q.z;return hit}
          }
       }
    }
   }
   return search?Math.sqrt(nearest):null
 }
 // Finite, two-sided ray. v is the full displacement rather than a unit vector.
 // Walk the grid in depth order so a wall behind the sword costs nothing.
 function cast(x,y,z,v,limit=1,margin=.048){
   const dx=v.x,dy=v.y,dz=v.z
   const length=v.length()
   if(length<1.e-6||limit<=0)return limit
   const pad=margin/length,ext=limit+pad
   const ex=x+dx*ext,ey=y+dy*ext,ez=z+dz*ext
   // Adjacent panels share boundaries. Account for float32 rounding on
   // the rotated seams, including rays lying exactly in the equator plane.
   const eps=2e-5
   const minX=min(x,ex)-eps,maxX=max(x,ex)+eps,minY=min(y,ey)-eps,maxY=max(y,ey)+eps,minZ=min(z,ez)-eps,maxZ=max(z,ez)+eps
   let i=range(x),j=range(y),k=range(z)
   const sx=dx>0?1:-1,sy=dy>0?1:-1,sz=dz>0?1:-1
   const ax=dx===0?Infinity:abs(cell/dx),ay=dy===0?Infinity:abs(cell/dy),az=dz===0?Infinity:abs(cell/dz)
   let tx=dx===0?Infinity:((i+(sx>0?1:0))*cell-x)/dx
   let ty=dy===0?Infinity:((j+(sy>0?1:0))*cell-y)/dy
   let tz=dz===0?Infinity:((k+(sz>0?1:0))*cell-z)/dz
   for(let t0=0;t0<=limit+pad;){
     const ids=grid.get(key(i,j,k))
      if(ids){
        const boxes=spans.get(ids)
        for(let first=0,b=0;first<ids.length;first+=width,b+=6){
          // These are the same inclusive AABBs as the per-face tests below,
          // including the extra ray length for the tip and the seam epsilon.
          if(boxes&&(boxes[b]>maxX||boxes[b+1]>maxY||boxes[b+2]>maxZ||
             boxes[b+3]<minX||boxes[b+4]<minY||boxes[b+5]<minZ))continue
          for(let t=first,end=min(first+width,ids.length);t<end;t++){
          const m=ids[t]
          if(bank[m]>maxX||bank[m+1]>maxY||bank[m+2]>maxZ||bank[m+3]<minX||bank[m+4]<minY||bank[m+5]<minZ)continue
          const bx=bank[m+9],by=bank[m+10],bz=bank[m+11],cx=bank[m+12],cy=bank[m+13],cz=bank[m+14]
          const nx=dy*cz-dz*cy,ny=dz*cx-dx*cz,nz=dx*cy-dy*cx,det=nx*bx+ny*by+nz*bz
          if(abs(det)<1e-10)continue
          const ox=x-bank[m+6],oy=y-bank[m+7],oz=z-bank[m+8]
          const u=(ox*nx+oy*ny+oz*nz)/det
          if(u< -eps||u>1+eps)continue
          const qx=oy*bz-oz*by,qy=oz*bx-ox*bz,qz=ox*by-oy*bx
          const b=(dx*qx+dy*qy+dz*qz)/det
          if(b< -eps||b+u>1+eps)continue
          const s=(cx*qx+cy*qy+cz*qz)/det
          if(s>=0)limit=min(limit,max(0,s-pad))
          }
        }
      }
     if(tx<=ty&&tx<=tz){t0=tx;tx+=ax;i+=sx}
     else if(ty<=tz){t0=ty;ty+=ay;j+=sy}
     else{t0=tz;tz+=az;k+=sz}
   }
   return limit
 }
 // Conservative skyline over the complete horizontal wind envelope of a
 // rising paper lamp. Includes overhangs, small ridge finials and branches.
 function skyline(x,z,r,base=-20){
   let ceiling=base
   for(let i=range(x-r);i<=range(x+r);i++)for(let k=range(z-r);k<=range(z+r);k++){
     for(let j=range(98);j>=range(ceiling);j--){
       const arr=grid.get(key(i,j,k))
       if(!arr)continue
       for(let n=0;n<arr.length;n++){
         const a=arr[n]
         if(bank[a+4]<=ceiling||bank[a]>x+r||bank[a+3]<x-r||bank[a+2]>z+r||bank[a+5]<z-r)continue
         ceiling=bank[a+4]
       }
     }
   }
   return ceiling
 }
 const limitBox=sweeper(grid,key,range,bank,count,groups)
 return {cast,body,skyline,limitBox,terrain,summits,cell,stats:{terrain:ground.size,triangles:count,capacity,cells:grid.size,meshes:objects.length}}
}
