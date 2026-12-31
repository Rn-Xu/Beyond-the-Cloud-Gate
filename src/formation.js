import {vec,cos,sin,min,max,smooth} from './base'
import {GATE} from './locations'
import {intersect} from './clearance'

// A brush mark and the two gate wings live in world space. Shorten their
// depth about the rider, retaining the silhouette of the calligraphy. Test
// the swept blade volume, not just the centre of the instance. The same
// clearance applies to its light ribbon. Keep the actual tracked pose intact.
const ca=cos(GATE.turn),sa=sin(GATE.turn)
export function echoClearance(w,batch,object){
 const j=w.journey,g=batch.geometry
 if(!g.boundingBox)g.computeBoundingBox()
 const part={obj:{matrixWorld:object.matrix},center:g.boundingBox.getCenter(vec()),radius:g.boundingBox.getSize(vec()).multiplyScalar(.5)}
 const shift=vec(),right=vec(),origin=vec(),p=vec()
 const relics=w.blocks.filter(b=>b.mobile||b.berth)
 const past=new Float32Array(batch.instanceMatrix.count).fill(1)
 const stamp=new Float64Array(past.length).fill(-1)
 let epoch=-1
 function guard(target,range,pad){
    const eye=j.pos
    shift.subVectors(target,eye)
    origin.set(ca*(eye.x-GATE.x)-sa*(eye.z-GATE.z)+GATE.x,eye.y,sa*(eye.x-GATE.x)+ca*(eye.z-GATE.z)+GATE.z)
    right.set(ca*shift.x-sa*shift.z,shift.y,sa*shift.x+ca*shift.z)
    for(const b of relics){
      if(b.off)continue
      const start=b.rotate?origin:eye,v=b.rotate?right:shift
      range=intersect(b,start.x-b.x,start.y,start.z-b.z,v,range,pad)
    }
    // Keep the entire gesture and the released blade in front of the
    // floating ore. Its centre moves from the vein into the smith's cup.
    if(w.smith&&eye.distanceToSquared(w.smith.origin)<16*16){
       for(const row of w.smith.veins){
          const {root,core}=row
          if(!root.visible||!core.visible)continue
          const m=root.matrixWorld.elements,x=core.position.x,z=core.position.z
          const dx=m[12]+m[0]*x+m[8]*z-eye.x,dy=m[13]+core.position.y-eye.y,dz=m[14]+m[2]*x+m[10]*z-eye.z
          const d2=dx*dx+dy*dy+dz*dz
          if(d2>48||d2<.114)continue
          const along=dx*shift.x+dy*shift.y+dz*shift.z,den=shift.lengthSq()
          const r=.433*core.scale.x+pad
          if(den<1e-9||along<0||r*r>=d2)continue
          const discr=along*along-den*(d2-r*r)
          if(discr>0)range=min(range,(along-Math.sqrt(discr))/den)
       }
    }
    return range
 }
 function stroke(points,range=1){
    // Start at the visible tracing plane. Objects behind the plane cannot
    // shorten the stroke. Tracked hand strokes retain their full depth.
    const eye=j.pos
    // A screen stroke is projected 3.437 m ahead. Keep that entire
    // drawing in front of nearby petals instead of clipping its centre
    // against a plant which quite deliberately is not a solid wall.
    // In XR the physical hand supplies its own depth.
    if(!j.vr&&w.sprigs?.length){
       for(const plant of w.sprigs){
          const d2=eye.distanceToSquared(plant.pos)
          if(d2>=3.91**2)continue
          origin.subVectors(plant.pos,eye)
          shift.subVectors(points[0],eye)
          if(origin.dot(shift)<=0)continue
          range=min(range,max(.239,Math.sqrt(d2)-.689)/3.437)
       }
    }
    for(const point of points){
      range=guard(point,range,.097)
      range=w.collision.cast(eye.x,eye.y,eye.z,shift,range,.11)
    }
    return range
 }
 function reset(){
    stamp.fill(-1);epoch=j.startTrail
 }
 function blade(i,gate=false){
    const eye=j.pos,size=object.scale.x
    if(size<.00001)return 1
    if(epoch!==j.startTrail)reset()
    object.updateMatrix()
    let range=w.collision.limitBox(eye,part,1)
    // Enclose the whole blade, including its guard and pommel, against the
    // motion volumes of the four relics. These can move without a grid rebuild.
    if(!gate){
      const padding=.023+.461*size
      for(const z of [-1.466,-.971,-.488,0,.482]){
        p.set(0,0,z).applyMatrix4(object.matrix)
        range=guard(p,range,padding)
      }
    }
    const dt=j.t-stamp[i]
    if(stamp[i]>=0&&dt>0&&dt<.179)range=min(range,past[i]+(range-past[i])*(1-Math.exp(-dt*13)))
    past[i]=range;stamp[i]=j.t
    if(range<1){
      const depth=object.position.distanceTo(eye)*range
      object.position.lerpVectors(eye,object.position,range)
      object.scale.multiplyScalar(range*smooth(depth,.097,.417))
    }
    return range
 }
 return {stroke,blade,reset}
}
