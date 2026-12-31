// Rows are set out at full size from the eave. The two outermost tiles in
// each course are cut at the hip before the next course is laid. Every
// instance owns its full four landing points. No texture parallax.
import {T,vec,abs,clamp,rng,PI,max,min,hypot,lerp,sin,cos} from './base'
import {mould,kilnMaterial} from './tilekiln'
const up=vec(0,1,0)
function collection(b){
 const {p,w}=b.clay
 if(!w.kilnRoof){
    const material=kilnMaterial(w),lots=[]
    const eye=vec()
    w.kilnRoof={material,lots}
    w.actors.push(({pos,vr})=>{
       const skip=!!w.compact
       for(const item of lots){
          const {box,bed,meshes,normal,center}=item
          const d=box.distanceToPoint(pos)
          const inside=eye.subVectors(pos,center).dot(normal)<-.37
          const below=pos.y<box.min.y-.081
          const hidden=below&&inside&&d>.481
          if(hidden||d>(skip?46:63)+(vr?2:0)){
             bed.visible=false
          }else{
             bed.visible=true
             const f=d*(skip?1.59:1)
             const cost=below?max(f,9.44):f
             const level=cost>23?3:cost>8.52?2:cost>3.03||skip?1:0
             bed.geometry=meshes[level]
          }
          item.trim?.(pos,vr)
       }
    })
 }
 return w.kilnRoof
}
export function tileBed(b,shape){
 const {p,w}=b.clay,{width,F,variant=b.site,side=0}=shape
 const {material,lots}=collection(b)
 const extent=width(0),len=extent[1]-extent[0]
 const n=max(4,Math.round(len/.281)),q0=vec(...F(.5*(extent[0]+extent[1]),0)),q1=vec(...F(.5*(width(1)[0]+width(1)[1]),1))
 const run=shape.length||q1.distanceTo(q0),m=max(2,Math.round(run/.36)),span=len/n
 const r=rng(72176+Math.round(len*10)+side*17),list=[],v=vec(),raw=new T.Matrix4(),box=new T.Box3(),inv=new T.Matrix3()
 for(let j=0;j<m;j++){
    const t0=j/m,t1=(j+1)/m,[a0,a1]=width(t0),[b0,b1]=width(t1)
    for(let i=0;i<n;i++){
       const l=extent[0]+i*span,h=extent[0]+(i+1)*span
       const x=clamp(l,a0,a1),z=clamp(h,a0,a1)
       if(z-x<.0011)continue
       const A=vec(...F(x,t0)),B=vec(...F(z,t0)),C=vec(...F(clamp(h,b0,b1),t1)),D=vec(...F(clamp(l,b0,b1),t1))
       const u=B.clone().sub(A),v=A.clone().sub(D),delta=C.clone().sub(D).sub(u)
       raw.makeBasis(u,up,v).setPosition(A)
       if(Math.abs(raw.determinant())<1e-9)continue
       inv.setFromMatrix4(raw).invert()
       delta.applyMatrix3(inv)
       list.push({M:raw.clone(),delta,seed:r(0,1)})
       for(let a of [A,B,C,D])box.expandByPoint(a)
    }
 }
 if(!list.length)return
 const count=list.length
 const bent=new T.InstancedBufferAttribute(new Float32Array(count*4),4)
 const meshes=Array.from({length:4},(_,i)=>mould(variant,i))
 for(const g of meshes)g.setAttribute('warpK',bent)
 const bed=new T.InstancedMesh(meshes[0],material,count)
 bed.name='筒板合瓦 · '+side
 for(let i=0;i<count;i++){
   const {M,delta,seed}=list[i]
   bed.setMatrixAt(i,M)
   bent.setXYZW(i,delta.x,delta.y,delta.z,seed)
 }
 box.expandByScalar(.109)
 bed.boundingBox=box
 bed.boundingSphere=box.getBoundingSphere(new T.Sphere())
 bed.receiveShadow=true
 bed.matrixAutoUpdate=false
 if(b.matrix)bed.matrix.copy(b.matrix)
 p.add(bed);bed.updateWorldMatrix(true,false)
 const center=q0.clone().applyMatrix4(bed.matrixWorld)
 const normal=vec(...F(extent[1],0)).sub(vec(...F(extent[0],0))).cross(up).normalize().transformDirection(bed.matrixWorld)
 const item={bed,meshes,normal,center,box:box.clone().applyMatrix4(bed.matrixWorld),n,m,side}
 if(__DEBUG__)item.fitting={width,F,extent,shape}
 ;(w.performers??=[]).push({o:bed,bounds:item.box})
 lots.push(item)
 return item
}
export function hipTiles(b,F,side,span,w,r,extent){
 const shrink=side%2?0:r/w
 const half=v=>span*.5*lerp(1,shrink,extent*v)
 return tileBed(b,{side,width:v=>[-half(v),half(v)],F:(x,t)=>F(half(t)<.00001?0:clamp(x/half(t),-1,1),t)})
}
