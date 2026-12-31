// IWER already provides the hands used for the pinches and grip. This
// option lowers the physical right hand after release, then measures the
// real sword hilt, and casts rays from both eyes to the forehead seal.
module.exports=function initWrist(resting=false){
 const {w,T}=dev
 const hand=device.hands.right.position
 const palm=new T.Vector3(),joint=new T.Vector3(),spot=new T.Vector3(),front=new T.Vector3()
 const origin=front.clone(),to=front.clone(),ray=new T.Raycaster()
 ray.layers.enableAll()
 const stats=window.wristStats={frames:0,transition:0,aligned:0,arcs:{"age-in":0,"age-out":0,"exchange-in":0,"exchange-out":0},angle:0,lateral:0,axis:0,step:0,tip:0,held:0,missing:0,gap:0,average:0,maxAt:0,view:0,block:0,off:0,touches:[],endpoints:[]}
 const ease=(t,a,b)=>{let q=Math.min(1,Math.max(0,(t-a)/(b-a)));return q*q*(3-2*q)}
 // A raised pen, a receiving hand and an open, lowered palm. Stay
 // within tracked reach. Never modify the game hand joint array.
 let rest=null
 window.trackWrist=(kind,t)=>{
    // When the actor already lowered the hand after drawing the star,
    // continue from that tracked position into the same receiving pose.
    // Moving it back to eye level for one sample is a discontinuity.
    if(kind==='age'&&resting&&!rest)rest={x:hand.x,y:hand.y,z:hand.z}
    const a=kind==='exchange'?ease(t,.08,1.33):kind==='arrival'?0:ease(t,1.92,4.67)
    const b=kind==='exchange'?ease(t,1.922,3.157):ease(t,7.72,8.84)
    if(kind==='arrival'){
       const slide=ease(t,2.881,4.153)
       hand.set(.084+.137*slide,1.511-.181*slide,-.446+.033*slide)
    }else if(kind==='exchange'){
       hand.set(.221+.045*a+.042*b,1.33+.101*a-.218*b,-.413-.063*a+.06*b)
    }else{
       const start=rest??{x:.084,y:1.679,z:-.446}
       hand.set(start.x+(.245-start.x)*a+.018*b,start.y+(1.418-start.y)*a-.081*b,start.z+(-.482-start.z)*a+.063*b)
    }
 }
 const prev=new T.Vector3(),tip=prev.clone(),last=prev.clone(),rel=prev.clone()
 let during='',at=-1
 window.sampleWrist=(kind,t)=>{
    const v=w.ferry.visit
    if(kind!=='exchange'&&kind!=='age')return
    if(!w.verse.active||!w.verse.open||!w.blade.carrier.visible)return
    if(!w.vr.gripPoint(palm,'right')){stats.missing++;return}
    w.blade.o.localToWorld(joint.set(0,0,.851))
    const age=w.verse.phase,tipIn=1-ease(age,.013,1.238)+ease(age,3.644,4.915)
    const gap=joint.distanceTo(palm),blade=w.blade.o,scab=w.blade.sheath
    stats.frames++
    if(tipIn<1e-6){
       stats.held++;stats.average+=gap
       if(gap>stats.gap){stats.gap=gap;stats.maxAt=[kind,t]}
    }else stats.transition++
    blade.localToWorld(tip.set(0,0,-5.413))
    if(during===kind&&Math.abs(t-at-1/60)<.002){
       stats.step=Math.max(stats.step,joint.distanceTo(prev))
       stats.tip=Math.max(stats.tip,tip.distanceTo(last))
    }else stats.endpoints.push([kind,age,t])
    if(tipIn>=.423){
       stats.aligned++
       stats.arcs[kind+(age>3?'-in':'-out')]++
       scab.worldToLocal(blade.getWorldPosition(rel))
       const z=6.04+(.554-6.04)*ease(tipIn,.423,.767)
       stats.angle=Math.max(stats.angle,blade.quaternion.angleTo(scab.quaternion))
       stats.lateral=Math.max(stats.lateral,Math.hypot(rel.x,rel.y))
       stats.axis=Math.max(stats.axis,Math.abs(rel.z-z))
    }
    at=t;during=kind;prev.copy(joint);last.copy(tip)
    if(kind!=='exchange'||t<3.574)return
    spot.set(0,0,0)
    for(let k=0;k<5;k++){v.letter.point(front,k);spot.addScaledVector(front,.2)}
    const solids=[]
    for(const root of [w.blade.carrier,w.cursors.right.hand.root,w.cursors.left.hand.root]){
       root.traverseVisible(o=>{
          if(o.isMesh&&o.material?.visible!==false&&o.material?.opacity>=.22){
             if(root!==w.blade.carrier){
                o.geometry.computeBoundingSphere()
                if(o.geometry.boundingBox)o.geometry.computeBoundingBox()
             }
             solids.push(o)
          }
       })
    }
    for(let eye of w.renderer.xr.getCamera().cameras){
       ray.camera=eye
       stats.view++
       to.copy(spot).project(eye)
       if(Math.abs(to.x)>1||Math.abs(to.y)>1||Math.abs(to.z)>1)stats.off++
       origin.setFromMatrixPosition(eye.matrixWorld)
       const dir=to.subVectors(spot,origin),d=dir.length()
       ray.set(origin,dir.normalize())
       ray.near=.018;ray.far=d-.192
       const [block]=ray.intersectObjects(solids,false)
       if(block){
          stats.block++
          if(stats.touches.length<6){
             const ids=[]
             for(let m=block.object;m;m=m.parent){
                ids.push(m===scab?'case':m===blade?'blade':m.name||m.type)
             }
             stats.touches.push([+t.toFixed(4),+age.toFixed(4),ids.join('/'),block.object.material.name,block.distance,w.blade.carrier.worldToLocal(block.point.clone()).toArray()])
          }
       }
    }
 }
}
