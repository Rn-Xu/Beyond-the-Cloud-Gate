// Carry the exact bind relation from the runtime into a portable glTF
// skeleton. All skinned surfaces are root nodes. Their joint palettes
// include the subject's origin so several sibling limbs share a root.
import * as T from 'three'
export function skinFields(raw,shape){
 const g=raw.geometry
 if(raw.isSkinnedMesh){
    const A=g.attributes.skinIndex,B=g.attributes.skinWeight
    const ids=new Uint16Array(A.count*4),weights=new Float32Array(ids.length)
    for(let i=0;i<A.count;i++){
       let first=i*4,n=0,total=0
       for(let k=0;k<4;k++){
          const w=B.getComponent(i,k)
          if(w<=1e-8)continue
          const id=A.getComponent(i,k)+1
          if(id>raw.skeleton.bones.length)throw Error('Missing joint in '+raw.name)
          let j=0
          while(j<n&&ids[first+j]!==id)j++
          if(j===n){ids[first+j]=id;n++}
          weights[first+j]+=w;total+=w
       }
       if(!Number.isFinite(total)||total<1e-7)throw Error('No skinning weight at '+raw.name+' #'+i)
       for(let j=0;j<n;j++)weights[first+j]/=total
    }
    shape.setAttribute('skinIndex',new T.BufferAttribute(ids,4))
    shape.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
 }
 // Morph keys may be absolute or relative. The exporter converts the
 // former to glTF deltas, so do not subtract a rest pose twice.
 shape.morphTargetsRelative=g.morphTargetsRelative
 for(let channel of ['position','normal']){
    const q=g.morphAttributes[channel]
    if(!q?.length)continue
    shape.morphAttributes[channel]=q.map(a=>{
       const b=new T.BufferAttribute(Float32Array.from(a.array),a.itemSize)
       if(b.count!==shape.attributes.position.count||!b.array.every(Number.isFinite))throw Error('Bad morph '+raw.name)
       b.name=a.name||''
       return b
    })
 }
}
export function bindPalette(scene,body,map,pairs){
 for(const [raw,o] of pairs){
    const joints=raw.skeleton.bones.map(source=>{
       const node=map.get(source)
       if(!node?.isBone)throw Error('Unmapped joint '+source.name+' in '+raw.name)
       return node
    })
    const inverses=raw.skeleton.boneInverses.map(m=>new T.Matrix4().copy(m).multiply(raw.bindMatrix))
    const sk=new T.Skeleton([body,...joints],[new T.Matrix4(),...inverses])
    o.removeFromParent()
    scene.add(o)
    o.position.set(0,0,0);o.scale.setScalar(1);o.quaternion.identity()
    o.bind(sk,new T.Matrix4())
    o.frustumCulled=false
 }
}
export function skinAccuracy(scene,body,source,pairs){
 if(!pairs.length)return {samples:0,deviation:0}
 scene.updateMatrixWorld(true)
 source.updateWorldMatrix(true,true)
 const transform=new T.Matrix4().copy(source.matrixWorld).invert().premultiply(body.matrixWorld)
 const a=new T.Vector3(),b=new T.Vector3()
 let samples=0,deviation=0,at=''
 for(let [raw,o] of pairs){
   raw.updateMatrixWorld(true);o.updateMatrixWorld(true)
   const n=raw.geometry.attributes.position.count,step=Math.max(1,Math.floor(n/405))
   for(let i=0;i<n;i+=step){
      raw.getVertexPosition(i,a).applyMatrix4(raw.matrixWorld).applyMatrix4(transform)
      o.getVertexPosition(i,b).applyMatrix4(o.matrixWorld)
      const d=a.distanceTo(b)
      if(d>deviation){deviation=d;at=raw.name}
      samples++
      if(!Number.isFinite(d))throw Error('Invalid deformation '+raw.name)
   }
 }
 if(deviation>.000522)throw Error('Skin bind mismatch '+at+' '+deviation+'m')
 return {samples,deviation}
}
