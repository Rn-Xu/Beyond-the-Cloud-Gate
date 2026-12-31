// Project the raised timber onto its own silk. At boot one copy of each
// distinct design (not each pane) is rasterised into a single-channel
// atlas. Moving doors and XR eyes use the same local transmittance.
import {T,vec,clamp,abs,min,max,floor,ceil} from './base'
const W=192,H=256,N=8,rows=4,cache=new Map(),pixels=new Uint8Array(W*H*N*rows)
const tex=new T.DataTexture(pixels,W*N,H*rows,T.RedFormat,T.UnsignedByteType)
tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
export const latticeOcclusion={value:tex}
function shade(a,b,r,horizontal){
 const size=horizontal?W:H,count=horizontal?H:W,stride=horizontal?1:W,step=horizontal?W:1
 const f=1/(2*r+1)
 for(let i=0,t=0;i<count;i++,t+=step){
    let s=a[t]*r
    for(let k=t;k<=t+r*stride;k+=stride)s+=a[k]
    for(let q=0,k=t;q<size;q++,k+=stride){
       b[k]=s*f
       s+=a[t+min(size-1,q+r+1)*stride]-a[t+max(0,q-r)*stride]
    }
 }
}
export function silkPrint(b,first,start,width,height,y){
 const key=Math.round(width*1e3)*1e4+Math.round(height*1e3)
 if(cache.has(key))return cache.get(key)
 const slot=cache.size
 if(slot>=N*rows){
   if(__DEBUG__)throw Error('Too many tracery shapes')
   return 64
 }
 const P=b.pos,I=b.indices,q=vec(),m=b.matrix.clone().invert(),block=new Float32Array(W*H)
 const v=new Float32Array((b.n-first)*2)
 for(let i=first,k=0;i<b.n;i++){
    q.fromArray(P,i*3).applyMatrix4(m)
    v[k++]=(q.x/width+.5)*W-.5
    v[k++]=((q.y-y)/height+.5)*H-.5
 }
 for(let i=start;i<b.faces;i+=3){
    const a=2*(I[i]-first),c=2*(I[i+1]-first),d=2*(I[i+2]-first)
    const ux=v[a],uy=v[a+1],vx=v[c],vy=v[c+1],wx=v[d],wy=v[d+1]
    const L=max(0,ceil(min(ux,vx,wx))),R=min(W-1,floor(max(ux,vx,wx)))
    const B=max(0,ceil(min(uy,vy,wy))),T=min(H-1,floor(max(uy,vy,wy)))
    const dx=vx-ux,dy=vy-uy,ex=wx-ux,ey=wy-uy,det=dx*ey-dy*ex
    if(abs(det)<1e-5)continue
    const sign=Math.sign(det)
    for(let y=B;y<=T;y++){
       const y1=y-uy
       for(let x=L;x<=R;x++){
          const xx=x-ux,s=sign*(xx*ey-y1*ex),t=sign*(y1*dx-xx*dy)
          if(s>=0&&t>=0&&s+t<=abs(det))block[y*W+x]=1
       }
    }
 }
 const aux=new Float32Array(block.length)
 const blur=r=>{shade(block,aux,r,true);shade(aux,block,r,false)}
 blur(2);blur(2)
 const near=block.slice()
 blur(6);blur(5)
 const u=slot%N*W,v0=floor(slot/N)*H
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
   const cast=near[clamp(y+3,0,H-1)*W+clamp(x-1,0,W-1)]
   pixels[(v0+y)*N*W+u+x]=Math.round(255*clamp(near[i]*.674+cast*.406+block[i]*.679))
 }
 cache.set(key,slot+32);tex.needsUpdate=true
 return slot+32
}
