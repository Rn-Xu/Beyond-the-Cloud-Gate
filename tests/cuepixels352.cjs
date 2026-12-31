'use strict'
// Pixel visibility probe, invoked only after the ordinary frame is captured.
// The probe changes the hint colour and depth test for readback passes only.
// Finish with an ordinary render and compare it with the original, eye by eye.
module.exports=()=>{
 const {w,T,j}=dev,r=w.renderer
 let hint
 w.scene.traverse(o=>{
   if(o.geometry?.parameters?.width===1.31&&o.geometry?.parameters?.height===.197&&o.renderOrder===6)hint=o
 })
 if(!hint)throw Error('Missing XR hint')
 const canvas=document.createElement('canvas'),source=r.domElement
 canvas.width=source.width;canvas.height=source.height
 const W=canvas.width,H=canvas.height
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 const p=new T.Vector3(),mat=new T.Matrix4()
 function footprint(camera,index){
   const v=camera.viewport||new T.Vector4(index*W/2,0,W/2,H)
   mat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(hint.matrixWorld)
   const {width:tw,height:th}=hint.material.map.image
   const narrow=tw===800&&th===338
   function screen(x,y){
      p.set((x/tw-.5)*1.31,(.5-y/th)*.197,0).applyMatrix4(mat)
      return [v.x+(1+p.x)*v.z*.5,H-v.y-(1+p.y)*v.w*.5]
   }
   function line(first,last){
      const left=narrow?(first<110?81:34):72,right=tw-(narrow?34:72)
      const points=[screen(left,first),screen(right,first),screen(right,last),screen(left,last)]
      const xx=points.map(q=>q[0]),yy=points.map(q=>q[1])
      const limits=[Math.floor(Math.min(...xx)),Math.floor(Math.min(...yy)),
        Math.ceil(Math.max(...xx)),Math.ceil(Math.max(...yy))]
      if(limits[0]<v.x||limits[1]<0||limits[2]>v.x+v.z||limits[3]>H)throw Error('Caption outside the tested viewport')
      return {limits,points}
   }
   return {eye:index,heading:line(35,118),body:line(118,narrow?309:198),world:camera.matrixWorld.toArray(),projection:camera.projectionMatrix.toArray()}
 }
 function read(zone){
   const [x,y,u,v]=zone
   ctx.drawImage(source,x,y,u-x,v-y,x,y,u-x,v-y)
   return ctx.getImageData(x,y,u-x,v-y).data
 }
 const inside=(points,x,y)=>points.every(([a,b],i)=>{
    const [c,d]=points[(i+1)%4]
    return (c-a)*(y-b)-(d-b)*(x-a)>=0
 })
 window.measuredCue=()=>{
   const m=hint.material
   const cams=r.xr.getCamera().cameras
   let visible=true
   for(let o=hint;o;o=o.parent)if(!o.visible)visible=false
   const result={W,H,pos:j.pos.toArray(),clock:j.t,focus:w.realm.focus()?.key||null,visible,opacity:m.opacity,
      body:w.vr.viewpoint.toArray(),orientation:device.quaternion.toArray?device.quaternion.toArray():[device.quaternion.x,device.quaternion.y,device.quaternion.z,device.quaternion.w],
      state:w.stag.life.phase,eyes:[],error:0}
   if(!visible||m.opacity<.75)return result
   if(cams.length!==2||![800,1536].includes(m.map.image.width)||!m.depthTest||m.depthWrite)throw Error('Unexpected VR caption settings')
   result.layout=m.map.image.width===800?'letter':'plain'
   const eyes=cams.map(footprint)
   const zones=eyes.map(e=>[0,1,2,3].map(i=>(i<2?Math.min:Math.max)(e.heading.limits[i],e.body.limits[i])))
   const view=()=>zones.map(read)
   const actual=view(),saved=m.color.clone()
   let dark,flatDark,flat,restored
   const again=()=>{w.lens.picture();return view()}
   try{
      m.color.set(0);dark=again()
      m.depthTest=false;flatDark=again()
      m.color.copy(saved);flat=again()
   }finally{
      m.color.copy(saved);m.depthTest=true
      restored=again()
   }
   result.plane=hint.matrixWorld.toArray()
   result.error=r.getContext().getError()
   for(let i=0;i<2;i++){
      const a=actual[i],b=dark[i],c=flat[i],d=flatDark[i],z=restored[i]
      let peak=0,unstable=0
      const readout={...eyes[i],lines:[]}
      for(let k=0;k<a.length;k+=4){
         const dd=Math.max(Math.abs(a[k]-z[k]),Math.abs(a[k+1]-z[k+1]),Math.abs(a[k+2]-z[k+2]))
         if(dd>2)unstable++
         peak=Math.max(peak,dd)
      }
      const [x0,y0,x1,y1]=zones[i]
      readout.peak=peak;readout.unstable=unstable
      for(let key of ['heading','body']){
         const {limits,points}=readout[key]
         let expected=0,hidden=0,partial=0,sum=0
         const columns={}
         for(let y=limits[1];y<limits[3];y++)for(let x=limits[0];x<limits[2];x++){
            if(!inside(points,x+.5,y+.5))continue
            const u=4*((y-y0)*(x1-x0)+(x-x0))
            const base=c[u]-d[u]+c[u+1]-d[u+1]+c[u+2]-d[u+2]
            if(base<241)continue
            expected++
            const f=(a[u]-b[u]+a[u+1]-b[u+1]+a[u+2]-b[u+2])/base
            sum+=Math.max(0,Math.min(f,1))
            if(f<.2){hidden++;columns[x]=(columns[x]||0)+1}
            else if(f<.8)partial++
         }
         readout.lines.push({key,expected,hidden,partial,ink:expected?sum/expected:null,columns})
      }
      result.eyes.push(readout)
   }
   return result
 }
}
