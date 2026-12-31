const assert=require('node:assert/strict')
module.exports=async p=>{
 const visible=()=>Object.values(dev.w.cursors).every(c=>c.hand.root.visible)
 await p.waitForFunction(visible)
 const stats=await p.evaluate(()=>{
   const {T,w}=dev
   return Object.values(w.cursors).map(({hand})=>{
     const {root,geo,joints}=hand
     if(joints.length!==25||geo.index.count<7000)throw Error('Tracking mesh incomplete')
     let ok=true,gap=0
     const p=new T.Vector3()
     root.traverse(o=>{
        if(!o.isMesh)return
        for(const a of [o.geometry.attributes.position,o.geometry.attributes.normal])if(!a.array.every(Number.isFinite))ok=false
     })
     for(const key of [4,9,14,19,24]){
        let min=1
        const a=geo.attributes.position
        for(let k=0;k<a.count;k++)min=Math.min(min,p.fromBufferAttribute(a,k).distanceTo(joints[key]))
        gap=Math.max(gap,min)
     }
     const sight=p.set(0,0,1).applyQuaternion(root.children[0].quaternion).z
     // A gap must not connect the surrounding fingers.
     const partial=hand.sample(new Map(),{getJointPose(){throw Error('unexpected joint')}},null)
     return {name:root.name,ok,gap,sight,hidden:!root.visible&&!partial}
   })
 })
 for(const {ok,gap,hidden} of stats)assert.ok(ok&&hidden&&gap<.014)
 console.log('XR wrist, fingertip and tracking-loss checks',stats)
 await p.waitForFunction(visible)
}
