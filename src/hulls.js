import {T,vec,min,max,abs} from './base'

// Sword, walking capsule and brush rays share one set of bounds.
// Preserve the original index order even on a dense hand-carved surface.
export function facetBounds(grid,bank){
 // Fine carvings put thousands of triangles in a single grid cell. Group
 // consecutive records, preserving their original order. The extrema use the
 // exact Float32 coordinates inspected below. No extra expansion or sampling.
 const width=32,spans=new WeakMap()
 for(const ids of grid.values()){
    if(ids.length<width*6)continue
    const blocks=new Float32Array(6*Math.ceil(ids.length/width))
    for(let start=0,q=0;start<ids.length;start+=width,q+=6){
       let a=Infinity,b=Infinity,c=Infinity,d=-Infinity,e=-Infinity,f=-Infinity
       for(let m=start,end=min(ids.length,start+width);m<end;m++){
          const p=ids[m]
          a=min(a,bank[p]);b=min(b,bank[p+1]);c=min(c,bank[p+2])
          d=max(d,bank[p+3]);e=max(e,bank[p+4]);f=max(f,bank[p+5])
       }
       blocks[q]=a;blocks[q+1]=b;blocks[q+2]=c
       blocks[q+3]=d;blocks[q+4]=e;blocks[q+5]=f
    }
    spans.set(ids,blocks)
 }
 return {width,spans}
}

// Continuous separating-axis test for a box that scales about the viewer.
// The slanted sides of the viewing pyramid are implicit. On any axis A,
// the projection is [k*(centre-radius), k*(centre+radius)]. Intersect the
// intervals of k for all 13 separating axes of a box and a triangle.
// Unlike sampling a fan of rays, this also catches a small object between
// rays, for example a thin railing approaching the back edge of a quillon.
export function sweeper(grid,key,range,bank,count,groups=facetBounds(grid,bank)){
 const visited=new Uint32Array(count),{width,spans}=groups
 let nonce=0,lo,hi
 const a=vec(),b=vec(),c=vec(),E=vec(),F=vec(),G=vec(),N=vec()
 const center=vec(),point=vec(),radius=vec(),ex=vec(),ey=vec(),ez=vec()
 const bounds=vec(),low=vec(),high=vec(),ref=vec()
 function separate(x,y,z){
   const p=a.x*x+a.y*y+a.z*z,q=b.x*x+b.y*y+b.z*z,r=c.x*x+c.y*y+c.z*z
   const u=min(p,q,r),v=max(p,q,r)
   const d=x*center.x+y*center.y+z*center.z
   const extent=abs(x)*radius.x+abs(y)*radius.y+abs(z)*radius.z
   const left=d-extent,right=d+extent
   if(right>0)lo=max(lo,u/right)
   else if(right<0)hi=min(hi,u/right)
   else if(u>0)return true
   if(left>0)hi=min(hi,v/left)
   else if(left<0)lo=max(lo,v/left)
   else if(v<0)return true
   return lo>hi
 }
 function edge(v){
   return separate(0,v.z,-v.y)||separate(-v.z,0,v.x)||separate(v.y,-v.x,0)
 }
 function rotate(v,p){
   return v.set(ex.dot(p),ey.dot(p),ez.dot(p))
 }
 return function limitBox(eye,part,bound){
   const M=part.obj.matrixWorld
   const size=ex.setFromMatrixColumn(M,0).length()
   if(size<.001||bound<=0)return bound
   ex.multiplyScalar(1/size);ey.setFromMatrixColumn(M,1).normalize();ez.setFromMatrixColumn(M,2).normalize()
   ref.copy(part.center).applyMatrix4(M).sub(eye)
   rotate(center,ref)
   radius.copy(part.radius).multiplyScalar(size).addScalar(.012)
   const {x,y,z}=radius
   bounds.set(abs(ex.x)*x+abs(ey.x)*y+abs(ez.x)*z,abs(ex.y)*x+abs(ey.y)*y+abs(ez.y)*z,abs(ex.z)*x+abs(ey.z)*y+abs(ez.z)*z)
   const pad=.019/max(.25,ref.length()+radius.length())
   let limit=bound+pad
   low.copy(ref).sub(bounds).multiplyScalar(limit).add(eye).min(eye)
   high.copy(ref).add(bounds).multiplyScalar(limit).add(eye).max(eye)
   nonce=(nonce+1)>>>0
   if(!nonce){visited.fill(0);nonce=1}
   const x0=range(low.x),y0=range(low.y),z0=range(low.z)
   const x1=range(high.x),y1=range(high.y),z1=range(high.z)
   for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++)for(let k=z0;k<=z1;k++){
      const ids=grid.get(key(i,j,k))
      if(!ids)continue
      const boxes=spans.get(ids)
      for(let start=0,t=0;start<ids.length;start+=width,t+=6){
        if(boxes&&(boxes[t]>high.x||boxes[t+1]>high.y||boxes[t+2]>high.z||
           boxes[t+3]<low.x||boxes[t+4]<low.y||boxes[t+5]<low.z))continue
        for(let m=start,end=min(ids.length,start+width);m<end;m++){
         const f=ids[m],id=f/15
         if(visited[id]===nonce)continue
         visited[id]=nonce
         if(bank[f]>high.x||bank[f+1]>high.y||bank[f+2]>high.z||
            bank[f+3]<low.x||bank[f+4]<low.y||bank[f+5]<low.z)continue
         rotate(a,point.fromArray(bank,f+6).sub(eye))
         rotate(E,point.fromArray(bank,f+9));rotate(F,point.fromArray(bank,f+12))
         b.copy(a).add(E);c.copy(a).add(F)
         lo=0;hi=limit
         if(separate(1,0,0)||separate(0,1,0)||separate(0,0,1))continue
         N.crossVectors(E,F)
         if(separate(N.x,N.y,N.z)||edge(E)||edge(F)||edge(G.subVectors(E,F)))continue
         limit=lo
         if(limit<=pad)return 0
        }
      }
   }
   return min(bound,max(0,limit-pad))
 }
}

// Section the actual meshes along the forged axis. Include both sides of a
// facet that straddles a cut and keep the swinging two-part tassel separate.
function hulls(parent,objects,planes){
 const rows=planes.slice(1).map((z,k)=>({start:planes[k],end:z,box:new T.Box3()}))
 const p=vec(),q=vec(),r=vec(),bottom=vec(),top=vec()
 for(const o of objects){
    const g=o.geometry,index=g.index?.array,positions=g.attributes.position
    const n=index?index.length:positions.count
    const read=(v,k)=>v.fromBufferAttribute(positions,index?index[k]:k)
    for(let i=0;i<n;i+=3){
       read(p,i);read(q,i+1);read(r,i+2)
       const a=min(p.z,q.z,r.z),b=max(p.z,q.z,r.z)
       bottom.set(min(p.x,q.x,r.x),min(p.y,q.y,r.y),a)
       top.set(max(p.x,q.x,r.x),max(p.y,q.y,r.y),b)
       for(const {start,end,box} of rows){
         if(b<start||a>end)continue
         bottom.z=max(start,a);top.z=min(end,b)
         box.expandByPoint(bottom);box.expandByPoint(top)
       }
    }
 }
 return rows.filter(o=>!o.box.isEmpty()).map(({box})=>({
   obj:parent,center:box.getCenter(vec()),radius:box.getSize(vec()).multiplyScalar(.5)
 }))
}
export function armatureBounds(blade,sheath,rig){
 const {cord,fringe}=rig
 const metal=blade.children.filter(o=>o.isMesh&&o!==cord&&o!==fringe)
 const fixed=hulls(blade,metal,[-Infinity,-5.148,-4.2,-2.174,-.661,-.324,.417,Infinity])
 const knot=hulls(cord,[cord],[-Infinity,Infinity]),silk=hulls(fringe,[fringe],[-Infinity,Infinity])
 const casing=hulls(sheath,sheath.children.filter(o=>o.isMesh),[-Infinity,-4.281,-2.017,-.391,Infinity])
 return {steel:[...fixed,...knot,...silk],casing}
}
