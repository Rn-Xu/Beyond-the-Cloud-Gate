// Optional side channel for the offline inspection page. Observe live
// object transforms immediately after the real draw and collision checks.
// Never move the eye, player or prop. Restrict to the return arc itself.
'use strict'
function captureReturnLens({w,T}){
  const sequence=[],geometry=[],objects=[],snapshots=new Map()
  const P=new T.Vector3(),V=new T.Vector3()
  const symbols=a=>{
     const b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength)
     let text=''
     for(let i=0;i<b.length;i+=0x6000)text+=String.fromCharCode(...b.subarray(i,i+0x6000))
     return btoa(text)
  }
  let active=false
  const {o:blade}=w.blade
  function capture(step){
     if(!active)return
     if(!w.blade.carrier.visible||!blade.visible||w.blade.sheath.visible)throw Error('Unexpected weapon state at '+step)
     const m=[]
     blade.traverseVisible(o=>{
        if(!o.isMesh||o.material.visible===false||o.material.transparent)return
        if(o.isSkinnedMesh||o.isInstancedMesh||o.morphTargetInfluences?.length)throw Error('Non-rigid blade part')
        const g=o.geometry,p=g.attributes.position,index=g.index
        if(!sequence.length){
            const xyz=new Float32Array(3*p.count)
            for(let j=0;j<p.count;j++)o.getVertexPosition(j,P).toArray(xyz,3*j)
            const ids=index?Uint32Array.from(index.array):Uint32Array.from({length:p.count},(_,j)=>j)
            if(g.drawRange.start!==0||g.drawRange.count<ids.length)throw Error('Partial mesh')
            objects.push(o)
            snapshots.set(o,[g,p.version,index?.version])
            const triple=attr=>{
               if(!attr)return null
               const a=new Float32Array(p.count*3)
               for(let j=0;j<p.count;j++)V.fromBufferAttribute(attr,j).toArray(a,3*j)
               return symbols(a)
            }
            geometry.push({verts:p.count,count:ids.length/3,xyz:symbols(xyz),ids:symbols(ids),
               normal:triple(g.attributes.normal),color:triple(g.attributes.color)})
        }
        const snapshot=snapshots.get(o)
        if(objects[m.length]!==o||snapshot[0]!==g||snapshot[1]!==p.version||snapshot[2]!==index?.version)throw Error('Sword shape changed at '+step)
        m.push(o.matrixWorld.toArray())
     })
     if(m.length!==objects.length)throw Error('Incomplete sword at '+step)
     const eye=w.eye
     const tip=V.set(0,0,-5.66).applyMatrix4(blade.matrixWorld)
     sequence.push({step,eye:eye.matrixWorld.toArray(),projection:eye.projectionMatrix.toArray(),tip:tip.toArray(),m})
  }
  return {
      get data(){return {geometry,sequence}},
      capture,
      mark(name,step){
         if(name==='fall'){active=true;capture(step)}
         if(name==='land')active=false
      }
  }
}
