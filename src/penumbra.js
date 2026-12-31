// Small, soft grounding shadows on level surfaces. A single set of planes
// is drawn per room, well below the cost of dynamic XR shadow-map passes.
import {T,PI,half,WHITE,clamp,smooth,canvasMap,flat,mesh,Batch} from './base'
let mat
export function penumbra(parent){
 if(!mat){
    const atlas=canvasMap(320,160,(c,W,H)=>{
      const a=c.createImageData(W,H)
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        const s=x%H/(H-1)*2-1,t=y/(H-1)*2-1,d=x<H?Math.hypot(s,t):(s**6+t**6)**(1/6)
        const q=x<H?(1-smooth(d,.0,.992))**1.46:1-smooth(d,.423,.99)
        a.data.set([255,255,255,Math.round(255*q)],(x+y*W)*4)
      }
      c.putImageData(a,0,0)
    })
    mat=flat(0x1b0f20,{map:atlas,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 }
 const b=new Batch(),quad=new T.PlaneGeometry(),rgba=[]
 function at(x,y,z,W,D,opacity,box=false,rotation=0,parent=null){
   b.matrix=parent
   b.frame(x,y,z,rotation,()=>{
     const m=new T.Matrix4().makeRotationX(-half).scale(new T.Vector3(W,D,1))
     b.add(quad,WHITE,0,m,.493,.987,box?.503:.003,.006)
     for(let k=0;k<4;k++)rgba.push(1,1,1,clamp(opacity))
   })
 }
 function attach(batch){
    batch.contact=(x,y,z,W,D,opacity,box=false,yaw=0)=>at(x,y,z,W,D,opacity,box,yaw,batch.matrix)
 }
 function finish(){
   if(!rgba.length)return null
   const geo=b.geo()
   geo.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
   const shadow=mesh(parent,geo,mat);shadow.name='接触阴影'
   return shadow
 }
 return {at,attach,finish}
}
