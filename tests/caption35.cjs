'use strict'
// Compare one projected rectangle per actual eye. The panel is a full
// plane, including its transparent border. Count a potential obstruction
// when projected rectangles overlap, even if the far eye is hidden by skin.
// This is a conservative CPU mesh check, before subpixel shader movement.
module.exports=()=>{
 const {w,T}=dev
 const eyelid=w.kun.getObjectByName('游衡 · 云睑')
 const pupil=w.kun.getObjectByName('游衡 · 琥珀瞳')
 const seal=w.ferry.visit.letter.heart
 let hint
 w.scene.traverse(o=>{
    const p=o.geometry?.parameters
    if(p?.width===1.31&&p.height===.197&&o.renderOrder===6)hint=o
 })
 if(!eyelid||!pupil||!hint||!seal)throw Error('Missing part for caption test')
 function pixels(o,c){
   const rect=[Infinity,Infinity,-Infinity,-Infinity]
   if(!o.isMesh){
      for(let item of o.children){
         if(!item.visible||!item.isMesh)continue
         const [x,y,u,v]=pixels(item,c)
         rect[0]=Math.min(rect[0],x);rect[1]=Math.min(rect[1],y)
         rect[2]=Math.max(rect[2],u);rect[3]=Math.max(rect[3],v)
      }
      if(!Number.isFinite(rect[0]))throw Error('No visible seal geometry')
      return rect
   }
   const m=new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).multiply(o.matrixWorld)
   const a=o.geometry.attributes.position,p=new T.Vector3()
   for(let i=0;i<a.count;i++){
      if(o.morphTargetInfluences)o.getVertexPosition(i,p);else p.fromBufferAttribute(a,i)
      p.applyMatrix4(m)
      rect[0]=Math.min(rect[0],p.x)
      rect[1]=Math.min(rect[1],p.y)
      rect[2]=Math.max(rect[2],p.x)
      rect[3]=Math.max(rect[3],p.y)
   }
   return rect
 }
 window.reviewCaption=()=>{
    if(!hint.visible||hint.material.opacity<.03)return null
    return w.renderer.xr.getCamera().cameras.map(c=>{
       const box=pixels(hint,c)
       const border=Math.min(1+box[0],1+box[1],1-box[2],1-box[3])
       const space=[eyelid,pupil,seal].map(o=>{
          const r=pixels(o,c),width=c.viewport.z*.5,height=c.viewport.w*.5
          return Math.max((box[0]-r[2])*width,(r[0]-box[2])*width,(box[1]-r[3])*height,(r[1]-box[3])*height)
       })
       return {box,space,border}
    })
 }
}
