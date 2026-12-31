import * as T from 'three'
export {T}
export const {PI,sin,cos,abs,atan2,hypot,sqrt,pow,min,max,exp,floor,ceil}=Math
export const tau=PI*2, half=PI*.5, rad=PI/180, WHITE=0xffffff
export const vec=(...xyz)=>new T.Vector3(...xyz)
export const col=c=>typeof c==='number'?hex(new T.Color(),c):new T.Color(c)
export function asV(p){return p.isVector3?p:vec(...p)}
export function rng(n){return (a=0,b=1)=>a+(b-a)*(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296}
export const clamp=(n,a=0,b=1)=>min(b,max(a,n)),lerp=(a,b,t)=>a+t*(b-a)
export function smooth(n,a=0,b=1){let t=clamp((n-a)/(b-a));return t*t*(3-2*t)}
export const mod=(n,d=1)=>n-d*floor(n/d),wrap=a=>mod(a+PI,tau)-PI
export const damp=(x,y,n,d)=>lerp(x,y,1-exp(-n*d))
export const tint=(c,m=1)=>col(c).multiplyScalar(m)
export function group(p,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);p?.add(g);return g
}
export const flat=(c=WHITE,o={})=>new T.MeshBasicMaterial({color:c,...o})
export const lit=(c=WHITE,o={})=>new T.MeshPhongMaterial({color:c,shininess:22,specular:0x181311,...o})
export function mesh(p,g,m,x=0,y=0,z=0){
 const o=new T.Mesh(g,m);p?.add(o);o.position.set(x,y,z);return o
}
export function canvasMap(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 draw(canvas.getContext('2d'),w,h)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 return map
}
export function shader(o){
 return new T.ShaderMaterial({side:T.DoubleSide,...o,uniforms:Object.fromEntries(Object.entries(o.uniforms||{}).map(([k,q])=>[k,q?.value===undefined?{value:q}:q]))})
}
// A grid is fully known at the time the sculptor specifies its rows.
// Fill the final typed arrays in one pass. The accumulation order matches
// a BufferGeometry's indexed normal calculation, including its open seams.
const rgbChannel=Float64Array.from({length:256},(_,i)=>new T.Color(0x010101*i).r)
function hex(c,n){
 const v=floor(n)
 c.r=rgbChannel[(v>>16)&255];c.g=rgbChannel[(v>>8)&255];c.b=rgbChannel[v&255]
 return c
}
// The palms, sleeves and gold stitchwork are indexed Float32 meshes.
// Keep their render buffers allocated as the joints flex on every XR frame.
export function gridNormals(g,moving=false){
 const p=g.attributes.position.array,s=g.index.array
 const old=moving&&g.attributes.normal,v=old?old.array.fill(0):new Float32Array(p.length)
 for(let i=0;i<s.length;i+=3){
    const a=3*s[i],b=3*s[i+1],c=3*s[i+2]
    const u=p[c]-p[b],w=p[c+1]-p[b+1],k=p[c+2]-p[b+2]
    const r=p[a]-p[b],m=p[a+1]-p[b+1],n=p[a+2]-p[b+2]
    const x=w*n-k*m,y=k*r-u*n,z=u*m-w*r
    v[a]+=x;v[a+1]+=y;v[a+2]+=z
    v[b]+=x;v[b+1]+=y;v[b+2]+=z
    v[c]+=x;v[c+1]+=y;v[c+2]+=z
 }
 for(let i=0;i<v.length;i+=3){
    const a=v[i],b=v[i+1],c=v[i+2],r=1/(sqrt(a*a+b*b+c*c)||1)
    v[i]=a*r;v[i+1]=b*r;v[i+2]=c*r
 }
 if(!old)g.setAttribute('normal',new T.BufferAttribute(v,3))
 if(moving){
    if(!old)g.attributes.normal.setUsage(T.DynamicDrawUsage)
    g.attributes.normal.needsUpdate=true
 }
}
export function surface(w,h,fn,rev=false){
 const n=(w+1)*(h+1),pos=new Float32Array(3*n),uv=new Float32Array(2*n)
 const Index=n>65535?Uint32Array:Uint16Array,idx=new Index(w*h*6)
 let rgb=null,at=0,s=0
 for(let j=0;j<=h;j++)for(let i=0;i<=w;i++,s++){
   const x=i/w,y=j/h,p=fn(x,y,i,j),a=3*s,t=2*s
   pos[a]=p[0];pos[a+1]=p[1];pos[a+2]=p[2]
   uv[t]=p[3]===undefined?x:p[3];uv[t+1]=p[4]===undefined?y:p[4]
   if(i<w&&j<h){
      const l=s+w+1
      idx[at++]=s;idx[at++]=rev?l:s+1;idx[at++]=rev?s+1:l
      idx[at++]=s+1;idx[at++]=rev?l:l+1;idx[at++]=rev?l+1:l
   }
   const k=p[5]
   if(k!==undefined){
      if(!rgb)rgb=new Float32Array(3*n)
      const color=typeof k==='number'?hex(c,k):k
      rgb[a]=color.r;rgb[a+1]=color.g;rgb[a+2]=color.b
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2))
 g.setIndex(new T.BufferAttribute(idx,1))
 if(rgb)g.setAttribute('color',new T.BufferAttribute(rgb,3))
 gridNormals(g);g.gridSize=[w,h];return g
}
const UP=vec(0,1,0),cube=new T.BoxGeometry(),cyl=new Map(),ball=new Map(),tmp=new T.Matrix4(),eul=new T.Euler(),q=new T.Quaternion(),d=vec(),loc=vec(),sz=vec(),c=new T.Color(),m3=new T.Matrix3(),pt=vec()
function mat(x,y,z,rx=0,ry=0,rz=0,a=1,b=1,h=1){
 return tmp.compose(loc.set(x,y,z),q.setFromEuler(eul.set(rx,ry,rz,'YXZ')),sz.set(a,b,h))
}
// Static parts are batched by island. Surface codes select a subsection of a material atlas.
export const PAVE=1,STONE=2,MOSS=3,WOOD=4,GOLD=5,TILE=6,DOOR=7,DISK=8,PINE=9,LEAF=10,FLOWER=11,HERB=12,BARK=13,GLAZE=14
// Tubes are consumed synchronously by Batch.add. Cache the unrolled
// topology for each tessellation and sweep the radii directly along the
// path. The final positions are rounded once at the taper, as in the
// full-precision mesh used for the walking surfaces.
const pipeCache=new Map()
function sweepCurve(path,n,m,r,tip){
 const key=n*65536+m
 let stamp=pipeCache.get(key)
 if(!stamp){
    const p=new Float32Array((n+1)*(m+1)*3),normal=new Float32Array(p.length)
    const UV=new Float32Array((n+1)*(m+1)*2),idx=[],angles=[]
    for(let i=0;i<=m;i++)angles.push([-cos(tau*(i/m)),sin(tau*(i/m))])
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
       const a=i*(m+1)+j,b=a+m+1
       UV[2*a]=i/n;UV[2*a+1]=j/m
       if(i<n&&j<m)idx.push(a,b,a+1,b,b+1,a+1)
    }
    const g=new T.BufferGeometry()
    g.setIndex(idx)
    g.setAttribute('position',new T.BufferAttribute(p,3))
    g.setAttribute('normal',new T.BufferAttribute(normal,3))
    g.setAttribute('uv',new T.BufferAttribute(UV,2))
    stamp={p,normal,g,angles}
    if(n<=128&&m<=48)pipeCache.set(key,stamp)
 }
 const {p,normal,g,angles}=stamp,round=Math.fround
 const {normals,binormals}=path.computeFrenetFrames(n,false)
 const point=vec()
 let a=0
 for(let i=0;i<=n;i++){
    path.getPointAt(i/n,point)
    const R=lerp(r,tip,i/n),N=normals[i],B=binormals[i]
    for(let j=0;j<=m;j++,a+=3){
       const u=angles[j][0],v=angles[j][1]
       const x=N.x*u+B.x*v,y=N.y*u+B.y*v,z=N.z*u+B.z*v
       const h=1/(sqrt(x*x+y*y+z*z)||1)
       normal[a]=x*h;normal[a+1]=y*h;normal[a+2]=z*h
       p[a]=(round(point.x+x*h)-point.x)*R+point.x
       p[a+1]=(round(point.y+y*h)-point.y)*R+point.y
       p[a+2]=(round(point.z+z*h)-point.z)*R+point.z
    }
 }
 return g
}
const vacant=new Float32Array(),blank=new Uint32Array()
function grow(old,used,length){
   const block=new Float32Array(length)
   if(used)block.set(old.subarray(0,used))
   return block
}
export class Batch{
 constructor(){
   this.matrix=null
   this.release()
 }
 // Procedures such as cliff carving still see just the live range and
 // can deform it before the finished, immutable geometry is built.
 get a(){return this.pos.subarray(0,this.n*3)}
 get b(){return this.norm.subarray(0,this.n*3)}
 get c(){return this.rgb.subarray(0,this.n*3)}
 get uv(){return this.tex.subarray(0,this.n*2)}
 get at(){return this.code.subarray(0,this.n)}
 get i(){return this.indices.subarray(0,this.faces)}
 reserve(vertices,indices){
   const old=this.n,capacity=this.code.length
   if(vertices>capacity){
      const n=max(vertices,112,capacity+(capacity<131072?capacity:floor(capacity*.686)))
      this.pos=grow(this.pos,3*old,3*n)
      this.norm=grow(this.norm,3*old,3*n)
      this.rgb=grow(this.rgb,3*old,3*n)
      this.tex=grow(this.tex,2*old,2*n)
      this.code=grow(this.code,old,n)
   }
   if(indices>this.indices.length){
      const n=max(indices,256,this.indices.length*(this.indices.length<524288?2:1.75)|0)
      const block=new Uint32Array(n)
      if(this.faces)block.set(this.i)
      this.indices=block
   }
 }
 frame(x,y,z,yaw,fn,s=1){
  const old=this.matrix;this.matrix=mat(x,y,z,0,yaw,0,s,s,s).clone()
  if(old)this.matrix.premultiply(old)
  fn(this);this.matrix=old;return this
 }
 add(g,color,k=0,m=tmp.identity(),u=1,v=1,offx=0,offy=0,rot=false){
  if(this.matrix)m.premultiply(this.matrix)
  const first=this.n,p=g.attributes.position,n=g.attributes.normal,t=g.attributes.uv,y=g.attributes.color
  const offset=this.faces
  this.reserve(first+p.count,this.faces+(g.index?g.index.count:p.count))
  this.starts.push(first)
  if(g.gridSize&&this.lod&&this.lod[this.lod.length-1]?.[0]!==first&&p.count>=54)
    this.lod.push([first,g.gridSize[0],g.gridSize[1],'sheet'])
  m3.getNormalMatrix(m);if(typeof color==='number')hex(c,color);else c.set(color)
  // Inputs to a Batch are the unpacked, affine Three.js primitives.
  // Raw reads avoid repeated calls through BufferAttribute in the inner
  // loop. The inverse-transpose is computed once per piece.
  const pt=p.array,N=n.array,mx=m.elements,R=m3.elements,A=this.pos,B=this.norm,C=this.rgb,K=this.code,F=this.indices,W=this.tex
  const U=t?.array,V=y?.array
  for(let l=0,j=0,h=0,i=first*3,m=first*2;l<p.count;l++,j+=3,h+=2,i+=3,m+=2){
   const x=pt[j],q=pt[j+1],z=pt[j+2]
   const X=mx[0]*x+mx[4]*q+mx[8]*z+mx[12]
   const Y=mx[1]*x+mx[5]*q+mx[9]*z+mx[13]
   const Z=mx[2]*x+mx[6]*q+mx[10]*z+mx[14]
   const a=N[j],b=N[j+1],e=N[j+2]
   const A0=R[0]*a+R[3]*b+R[6]*e,B0=R[1]*a+R[4]*b+R[7]*e,C0=R[2]*a+R[5]*b+R[8]*e
   const scale=1/(Math.sqrt(A0*A0+B0*B0+C0*C0)||1)
   if(__DEBUG__&&!Number.isFinite(X+Y+Z))throw new Error('vertex '+l+' '+[X,Y,Z,x,q,z,...mx].join(' '))
   A[i]=X;A[i+1]=Y;A[i+2]=Z
   B[i]=A0*scale;B[i+1]=B0*scale;B[i+2]=C0*scale
   C[i]=V?c.r*V[j]:c.r;C[i+1]=V?c.g*V[j+1]:c.g;C[i+2]=V?c.b*V[j+2]:c.b
   W[m]=U?(rot?U[h+1]:U[h])*u+offx:0
   W[m+1]=U?(rot?1-U[h]:U[h+1])*v+offy:0
   K[first+l]=k
  }
  if(g.index){
    const list=g.index.array
    for(let j=0;j<list.length;j++)F[offset+j]=list[j]+first
    this.faces+=list.length
  }else{
    for(let l=0;l<p.count;l++)F[offset+l]=l+first
    this.faces+=p.count
  }
  this.n+=p.count
  return this
 }
 box(color,x,y,z,w,h,depth,k=0,rx=0,ry=0,rz=0,u=1,v=1){
  const matrix=mat(x,y,z,rx,ry,rz,w,h,depth)
  this.add(cube,color,k,matrix,u,v)
  if(this.panelMatrix&&w*h*depth>.069&&(w>1.55&&h>1.55||w>1.55&&depth>1.55||h>1.55&&depth>1.55))this.panelMatrix(matrix)
  return this
 }
 cyl(color,x,y,z,r,h,top=r,k=0,N=12,u=1,v=1){
  if(this.lod)this.lod.push([this.n,N,0,'cylinder'])
  let a=top/r,key=N*100000+Math.round(a*1000)
  let cy=cyl.get(key)
  if(!cy){cy=new T.CylinderGeometry(a,1,1,N);cyl.set(key,cy)}
  return this.add(cy,color,k,mat(x,y,z,0,0,0,r,h,r),u,v,0,0,k===WOOD)
 }
 rod(color,A,B,r,s=r,k=0,N=6){
  if(this.lod)this.lod.push([this.n,N,0,'cylinder'])
  const a=asV(A),b=asV(B);d.subVectors(b,a);const l=d.length()
  const key=N*100000+Math.round(s/r*1000)
  let cy=cyl.get(key)
  if(!cy){cy=new T.CylinderGeometry(s/r,1,1,N);cyl.set(key,cy)}
  tmp.compose(loc.lerpVectors(a,b,.5),q.setFromUnitVectors(UP,d.normalize()),sz.set(r,l,r))
  return this.add(cy,color,k,tmp,k?max(.35,l/4):1,1,0,0,k===WOOD)
 }
 egg(color,x,y,z,a,b=a,h=a,k=0,N=10,rx=0,ry=0,rz=0){
  if(this.lod)this.lod.push([this.n,N,max(4,floor(N*.65)),'sphere'])
  if(!ball.has(N))ball.set(N,new T.SphereGeometry(1,N,max(4,floor(N*.65))))
  return this.add(ball.get(N),color,k,mat(x,y,z,rx,ry,rz,a,b,h))
 }
 plane(color,x,y,z,w,h,k=0,rx=0,ry=0,rz=0,u=1,v=1,flip=false){
  return this.add(plane,color,k,mat(x,y,z,rx,ry,rz,w,h,1),flip?-u:u,v,flip?u:0)
 }
 ring(color,x,y,z,r,t,rx=0,ry=0,rz=0,N=48,side=6){
  if(this.lod)this.lod.push([this.n,N,side,'ring'])
  return this.add(new T.TorusGeometry(r,t,side,N),color,0,mat(x,y,z,rx,ry,rz))
 }
 tube(color,pts,r,n=12,sides=6,tip=r,k=0){
  if(this.lod)this.lod.push([this.n,sides,n,'tube'])
  const path=new T.CatmullRomCurve3(pts.map(asV))
  // Short carvings need fewer length samples than the flight splines.
  path.arcLengthDivisions=clamp(n*6+pts.length*3,42,200)
  const g=sweepCurve(path,n,sides,r,tip)
  return this.add(g,color,k,tmp.identity(),k?max(.5,path.getLength()/4):1,1)
 }
 release(){
  this.starts=[];this.lod=[]
  this.n=this.faces=0
  this.pos=this.norm=this.rgb=this.tex=this.code=vacant;this.indices=blank
 }
 geo(consume=false){
  const g=new T.BufferGeometry()
  // Only finished scenery can surrender its buffers. Moving props and
  // procedural tools keep their independent copies. Avoid pinning slack.
  const take=src=>consume===true&&src.buffer.byteLength<=1.035*src.byteLength
  for(let [k,src,n] of [['position',this.a,3],['normal',this.b,3],['color',this.c,3],['uv',this.uv,2],['atlas',this.at,1]])
     g.setAttribute(k,take(src)?new T.BufferAttribute(src,n):new T.Float32BufferAttribute(src,n))
  const index=this.i
  const ids=this.n<=65535?new Uint16Array(index):take(index)?index:new Uint32Array(index)
  g.setIndex(new T.BufferAttribute(ids,1));g.computeBoundingSphere()
  if(this.lod)g.parametric=this.lod
  if(this.faces>1660)g.partStarts=new Uint32Array(this.starts)
  if(consume===true)this.release()
  return g
 }
 draw(p,m,shadow=false){
  let o=mesh(p,this.geo(),m);o.castShadow=o.receiveShadow=shadow;return o
 }
}
const plane=new T.PlaneGeometry()
export function batchPair(p,materials,fn,shadow=true){
 const b=new Batch(),t=new Batch(),l=new Batch();fn(b,t,l)
 const list=[]
 for(let [x,m,s] of [[b,materials.arch,shadow],[t,materials.leaf,false],[l,materials.light,false]])if(x.a.length)list.push(x.draw(p,m,s))
 return list
}
export function glowMap(){
 return canvasMap(128,128,(ctx,w,h)=>{let g=ctx.createRadialGradient(64,64,0,64,64,64)
 for(let [t,a] of [[0,1],[.14,.69],[.39,.24],[.68,.052],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h)})
}
export function glow(p,map,c,x,y,z,w,opacity=.5,h=w){
 const sp=new T.Sprite(new T.SpriteMaterial({map,color:c,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}))
 sp.scale.set(w,h,1);sp.position.set(x,y,z);p.add(sp);return sp
}

