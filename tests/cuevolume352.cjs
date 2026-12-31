'use strict'
// Conservative overlap with the complete, projected rectangular hint.
// The rounded corners, texture alpha, back faces and depth buffer can
// remove fragments. This counts potential intersections, not pixels.
// Test the actual triangles, including each eye's asymmetric projection.
module.exports=function install(){
 const {w,T}=dev
 const match=[]
 w.scene.traverse(o=>{
   const a=o.geometry?.parameters
   if(o.renderOrder===6&&a?.width===1.31&&a.height===.197)match.push(o)
 })
 if(match.length!==1)throw Error('Cannot identify the in-world instruction')
 const label=match[0],p=new T.Vector3(),M=new T.Matrix4(),v=new T.Matrix4()
 let data=new Float64Array(4*8192)
 function overlaps(a,b,c,near,x0,x1,y0,y1){
    let poly=[a,b,c]
    for(let k=0;k<5;k++){
       const half=q=>k===0?q[2]-near:k===1?q[0]-x0*q[2]:k===2?x1*q[2]-q[0]:k===3?q[1]-y0*q[2]:y1*q[2]-q[1]
       const out=[]
       let old=poly.at(-1),last=half(old)
       for(const cur of poly){
           const d=half(cur)
           if((d<0)!==(last<0)){
              const u=last/(last-d)
              out.push([old[0]+u*(cur[0]-old[0]),old[1]+u*(cur[1]-old[1]),old[2]+u*(cur[2]-old[2])])
           }
           if(d>=0)out.push(cur)
           old=cur;last=d
       }
       if(!out.length)return false
       poly=out
    }
    return true
 }
 window.coverage352=function cue(c,rig,edge,sheath){
   if(!label.visible||label.material.opacity<.01||!c.layers.test(label.layers))return null
   v.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
   M.multiplyMatrices(v,label.matrixWorld)
   let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
   for(let i=0;i<4;i++){
      label.getVertexPosition(i,p).applyMatrix4(M)
      x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y)
   }
   const e=c.projectionMatrix.elements,near=e[14]/(e[10]-1)
   const r={x0,x1,y0,y1,opacity:label.material.opacity,faces:0,intersections:0}
   if(!rig.visible)return r
   for(const root of [edge,sheath])root.traverseVisible(o=>{
      if(!o.isMesh||o.material.transparent||!o.material.visible||!c.layers.test(o.layers))return
      if(o.isBatchedMesh||o.isInstancedMesh||Array.isArray(o.material))throw Error('Unsupported geometry')
      M.multiplyMatrices(v,o.matrixWorld)
      const t=M.elements,g=o.geometry,a=g.attributes.position,n=a.count
      if(data.length<4*n)data=new Float64Array(4*n)
      let common=31
      for(let k=0;k<n;k++){
        o.getVertexPosition(k,p)
        const x=data[k*4]=p.x*t[0]+p.y*t[4]+p.z*t[8]+t[12]
        const y=data[k*4+1]=p.x*t[1]+p.y*t[5]+p.z*t[9]+t[13]
        const d=data[k*4+2]=p.x*t[3]+p.y*t[7]+p.z*t[11]+t[15]
        const bits=(d<near?16:0)|(x<x0*d?1:0)|(x>x1*d?2:0)|(y<y0*d?4:0)|(y>y1*d?8:0)
        data[k*4+3]=bits
        common&=bits
      }
      const first=g.drawRange.start,last=Math.min(first+g.drawRange.count,g.index?g.index.count:n)
      r.faces+=Math.floor((last-first)/3)
      if(common)return
      const ix=g.index?.array
      const point=k=>[data[k],data[k+1],data[k+2]]
      for(let i=first;i+2<last;i+=3){
        const a=4*(ix?ix[i]:i),b=4*(ix?ix[i+1]:i+1),c=4*(ix?ix[i+2]:i+2)
        const u=data[a+3],v=data[b+3],w=data[c+3]
        if(u&v&w)continue
        if(!u||!v||!w||overlaps(point(a),point(b),point(c),near,x0,x1,y0,y1))r.intersections++
      }
   })
   return r
 }
}
