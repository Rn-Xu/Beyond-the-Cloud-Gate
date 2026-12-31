import {T,vec} from './base'

// Reuse the two matrices supplied by the actual XRFrame. The locomotion
// dolly has already been updated, but three.js will only update the world
// matrices of the sub-cameras during render(). Do that multiplication here
// on scratch matrices. Never write to either eye or its projection.
export function eyeVolume(w){
 const pin=vec(),center=vec(),view=new T.Matrix4(),vp=new T.Matrix4()
 const positions=[vec(),vec()]
 const volumes=[new T.Frustum(),new T.Frustum()]
 let count=0
 function update(eye=w.eye){
   const {renderer:{xr}}=w
   count=0
   if(!xr.isPresenting){
      center.copy(eye.position)
      positions[0].copy(center)
      volumes[count++].setFromProjectionMatrix(vp.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
   }else{
      const eyes=xr.getCamera().cameras
      if(!eyes.length||!eye.parent||eyes.length>volumes.length){
         // Conservative fallback for the first frame or multiview runtimes.
         center.copy(w.journey.pos);return
      }
      center.setScalar(0)
      for(const camera of eyes){
         view.multiplyMatrices(eye.parent.matrixWorld,camera.matrix)
         center.add(positions[count].setFromMatrixPosition(view))
         volumes[count++].setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,view.invert()))
      }
      center.multiplyScalar(1/count)
   }
   for(let i=0;i<count;i++)for(const plane of volumes[i].planes)plane.constant+=.076
 }
 function inside(bounds){
    // Return true if one full eye frustum contains the entire box.
    const {min:a,max:b}=bounds
    for(let i=0;i<count;i++){
       let complete=true
       for(const plane of volumes[i].planes){
          const normal=plane.normal
          pin.set(normal.x>=0?a.x:b.x,normal.y>=0?a.y:b.y,normal.z>=0?a.z:b.z)
          if(plane.distanceToPoint(pin)<0){complete=false;break}
       }
       if(complete)return true
    }
    return false
 }
 function box(bounds){
    for(let i=0;i<count;i++)if(volumes[i].intersectsBox(bounds))return true
    return count===0
 }
 function sphere(bounds){
    for(let i=0;i<count;i++)if(volumes[i].intersectsSphere(bounds))return true
    return count===0
 }
 return {update,center,box,sphere,inside,positions,get count(){return count}}
}
