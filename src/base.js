import * as T from 'three'
export {T}
export const {PI,sin,cos,abs,atan2,hypot,sqrt,pow,min,max,exp,floor,ceil}=Math
export const tau=PI*2, half=PI*.5, rad=PI/180, WHITE=0xffffff
export const vec=(...xyz)=>new T.Vector3(...xyz),col=c=>new T.Color(c)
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
export function surface(w,h,fn,rev=false){
 const pos=[],uv=[],idx=[],rgb=[]
 for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   let x=i/w,y=j/h,[a,b,c,u=x,v=y,k]=fn(x,y,i,j)
   pos.push(a,b,c);uv.push(u,v);if(k!==undefined){let t=typeof k==='number'?col(k):k;rgb.push(t.r,t.g,t.b)}
   if(i<w&&j<h){
    let s=j*(w+1)+i,l=s+w+1
    if(rev)idx.push(s,l,s+1,s+1,l,l+1);else idx.push(s,s+1,l,s+1,l+1,l)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
 if(rgb.length)g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.computeVertexNormals();return g
}
const UP=vec(0,1,0),cube=new T.BoxGeometry(),cyl=new Map(),ball=new Map(),tmp=new T.Matrix4(),eul=new T.Euler(),q=new T.Quaternion(),d=vec(),loc=vec(),sz=vec(),c=new T.Color(),m3=new T.Matrix3(),pt=vec(),nn=vec()
function mat(x,y,z,rx=0,ry=0,rz=0,a=1,b=1,h=1){
 return tmp.compose(loc.set(x,y,z),q.setFromEuler(eul.set(rx,ry,rz,'YXZ')),sz.set(a,b,h))
}
// Static parts are batched by island. Surface codes select a subsection of a material atlas.
export const PAVE=1,STONE=2,MOSS=3,WOOD=4,GOLD=5,TILE=6,DOOR=7,DISK=8,PINE=9,LEAF=10,FLOWER=11,HERB=12
export class Batch{
 constructor(){
  this.a=[];this.b=[];this.c=[];this.uv=[];this.at=[];this.i=[]
  this.matrix=null
 }
 frame(x,y,z,yaw,fn,s=1){
  const old=this.matrix;this.matrix=mat(x,y,z,0,yaw,0,s,s,s).clone()
  if(old)this.matrix.premultiply(old)
  fn(this);this.matrix=old;return this
 }
 add(g,color,k=0,m=tmp.identity(),u=1,v=1,offx=0,offy=0,rot=false){
  if(this.matrix)m.premultiply(this.matrix)
  const first=this.a.length/3,p=g.attributes.position,n=g.attributes.normal,t=g.attributes.uv,y=g.attributes.color
  m3.getNormalMatrix(m);c.set(color)
  for(let l=0;l<p.count;l++){
   pt.fromBufferAttribute(p,l).applyMatrix4(m);nn.fromBufferAttribute(n,l).applyNormalMatrix(m3)
   if(__DEBUG__&&!Number.isFinite(pt.x+pt.y+pt.z))throw new Error('vertex '+l+' '+[pt.x,pt.y,pt.z,p.getX(l),p.getY(l),p.getZ(l),...m.elements].join(' '));this.a.push(pt.x,pt.y,pt.z);this.b.push(nn.x,nn.y,nn.z)
   if(y)this.c.push(c.r*y.getX(l),c.g*y.getY(l),c.b*y.getZ(l));else this.c.push(c.r,c.g,c.b)
   this.uv.push(t?(rot?t.getY(l):t.getX(l))*u+offx:0,t?(rot?1-t.getX(l):t.getY(l))*v+offy:0)
   this.at.push(k)
  }
  if(g.index)for(let l of g.index.array)this.i.push(l+first)
  else for(let l=0;l<p.count;l++)this.i.push(l+first)
  return this
 }
 box(color,x,y,z,w,h,depth,k=0,rx=0,ry=0,rz=0,u=1,v=1){
  return this.add(cube,color,k,mat(x,y,z,rx,ry,rz,w,h,depth),u,v)
 }
 cyl(color,x,y,z,r,h,top=r,k=0,N=12,u=1,v=1){
  let a=top/r,key=N*100000+Math.round(a*1000)
  let cy=cyl.get(key)
  if(!cy){cy=new T.CylinderGeometry(a,1,1,N);cyl.set(key,cy)}
  return this.add(cy,color,k,mat(x,y,z,0,0,0,r,h,r),u,v,0,0,k===WOOD)
 }
 rod(color,A,B,r,s=r,k=0,N=6){
  const a=asV(A),b=asV(B);d.subVectors(b,a);const l=d.length()
  const key=N*100000+Math.round(s/r*1000)
  let cy=cyl.get(key)
  if(!cy){cy=new T.CylinderGeometry(s/r,1,1,N);cyl.set(key,cy)}
  tmp.compose(loc.lerpVectors(a,b,.5),q.setFromUnitVectors(UP,d.normalize()),sz.set(r,l,r))
  return this.add(cy,color,k,tmp,k?max(.35,l/4):1,1,0,0,k===WOOD)
 }
 egg(color,x,y,z,a,b=a,h=a,k=0,N=10,rx=0,ry=0,rz=0){
  if(!ball.has(N))ball.set(N,new T.SphereGeometry(1,N,max(4,floor(N*.65))))
  return this.add(ball.get(N),color,k,mat(x,y,z,rx,ry,rz,a,b,h))
 }
 plane(color,x,y,z,w,h,k=0,rx=0,ry=0,rz=0,u=1,v=1,flip=false){
  return this.add(plane,color,k,mat(x,y,z,rx,ry,rz,w,h,1),flip?-u:u,v,flip?u:0)
 }
 ring(color,x,y,z,r,t,rx=0,ry=0,rz=0,N=48,side=6){
  return this.add(new T.TorusGeometry(r,t,side,N),color,0,mat(x,y,z,rx,ry,rz))
 }
 tube(color,pts,r,n=12,sides=6,tip=r,k=0){
  let path=new T.CatmullRomCurve3(pts.map(asV))
  let g=new T.TubeGeometry(path,n,1,sides,false),a=g.attributes.position
  for(let i=0;i<=n;i++){
   let p=path.getPointAt(i/n),w=lerp(r,tip,i/n)
   for(let j=0;j<=sides;j++){
    let l=i*(sides+1)+j
    pt.fromBufferAttribute(a,l).sub(p).multiplyScalar(w).add(p);a.setXYZ(l,pt.x,pt.y,pt.z)
   }
  }
  return this.add(g,color,k,tmp.identity(),k?max(.5,path.getLength()/4):1,1)
 }
 geo(){
  const g=new T.BufferGeometry()
  for(let [k,src,n] of [['position',this.a,3],['normal',this.b,3],['color',this.c,3],['uv',this.uv,2],['atlas',this.at,1]])g.setAttribute(k,new T.Float32BufferAttribute(src,n))
  g.setIndex(this.i);g.computeBoundingSphere()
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

