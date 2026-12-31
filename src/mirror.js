import {T,vec,smooth} from './base'

// A horizontal reflection camera with an oblique near plane on the water.
// Both eyes in a headset always use the view-dependent sky reflection.
export function reflection(w,court,water,small=false){
 const {renderer,eye,scene}=w,uniforms=water.material.uniforms
 if(w.compact)return
 const mirror=new T.PerspectiveCamera(),level=water.getWorldPosition(vec())
 const n=vec(),up=vec(),plane=new T.Plane(),clip=new T.Vector4(),corner=clip.clone()
 const local=new T.WebGLRenderTarget(small?496:624,small?280:352,{depthBuffer:true})
 local.texture.name=small?'鸣玉 · 倒影':'春水 · 倒影'
 const pool=small?new T.Box3(level.clone().add(vec(-4.76,-.13,-4.012)),level.clone().add(vec(4.76,.13,4.012))):null
 const eyeSpace=new T.Frustum(),VP=new T.Matrix4(),last=vec(1e6,0,0),direction=vec()
 let time=-1,lastProjection=0,light=0
 const projection=uniforms.projectWater.value
 const frame=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)
 const previous=[]
 w.reflectors??=[]
 w.reflectors.push(()=>{
   uniforms.reflectance.value=0
   if(w.journey.vr||renderer.xr.isPresenting||!w.lens.enabled||renderer.shadowMap.needsUpdate)return
   const dz=eye.position.y-level.y
   // Only the two natural springs reflect underneath the interface.
   // The tea table still has its single air-side reflection.
   const below=!small&&dz<-.039
   if(!below&&dz<.052||below&&Math.hypot(level.x-eye.position.x,level.z-eye.position.z)>11.75)return
   if(below){
      // Skip the extra pass when the entire interface is behind the eye.
      eye.getWorldDirection(n)
      if(n.y<-.91)return
   }
   const dist=level.distanceTo(eye.position)
   if(dist>=(small?16.171:31))return
   if(!small&&w.canSeeStarLake&&!w.canSeeStarLake(level,water.geometry.parameters?.radius))return
   if(small){
     eyeSpace.setFromProjectionMatrix(VP.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
     if(!eyeSpace.intersectsBox(pool))return
   }
   eye.getWorldDirection(n)
   if(dist>12&&up.subVectors(level,eye.position).dot(n)<-9)return
   const strength=small?(1-smooth(dist,9.237,16.171))*smooth(eye.position.y-level.y,.08,.313):(1-smooth(dist,18,31))*smooth(Math.abs(dz),.039,.151)
   if(small){
      const now=w.time.value,scale=eye.projectionMatrix.elements[5]
      if(Math.abs(now-time)<.057&&last.distanceToSquared(eye.position)<.21**2&&direction.dot(n)>.9973&&Math.abs(scale-lastProjection)<.016&&Math.abs(light-w.dark.value)<.051){
         uniforms.reflectance.value=strength
         return
      }
      last.copy(eye.position);direction.copy(n)
      time=now;lastProjection=scale;light=w.dark.value
   }
   mirror.position.copy(eye.position)
   mirror.position.y=2*level.y-mirror.position.y
   n.y*=-1
   up.set(0,1,0).applyQuaternion(eye.quaternion);up.y*=-1
   mirror.up.copy(up)
   mirror.lookAt(n.add(mirror.position))
   mirror.updateMatrixWorld(true)
   mirror.projectionMatrix.copy(eye.projectionMatrix)
   projection.copy(frame).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse)
   plane.setComponents(0,below?-1:1,0,(below?level.y:-level.y)-.006).applyMatrix4(mirror.matrixWorldInverse)
   clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
   corner.set(Math.sign(clip.x),Math.sign(clip.y),1,1).applyMatrix4(eye.projectionMatrixInverse)
   const dot=clip.dot(corner)
   if(dot<.0001){time=-100;return}
   clip.multiplyScalar(2/dot)
   const e=mirror.projectionMatrix.elements
   e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w
   mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
   function omit(o){if(o.visible){previous.push(o);o.visible=false}}
   // Limit the extra draw to the local architecture, foliage, props and sky.
   for(const o of scene.children)if(o!==court&&o!==w.skyDome&&!o.isLight&&o.renderOrder>-85)omit(o)
   for(const o of court.children)if(o===water||o.name==='近景细雕'||o.isSprite||o.userData.noPoolReflection||small&&(o.userData.omitMirror||o.material===w.heartwood))omit(o)
   const prev=renderer.getRenderTarget(),gamma=w.pal.mode.value
   try{
     w.waterTrim?.(court,mirror)
     w.pal.mode.value=1
     renderer.setRenderTarget(local);renderer.render(scene,mirror)
   }finally{
     w.waterReset?.()
     renderer.setRenderTarget(prev)
     w.pal.mode.value=gamma
     for(const o of previous)o.visible=true
     previous.length=0
   }
   uniforms.skyWater.value=local.texture
   uniforms.reflectance.value=strength
 })
}
