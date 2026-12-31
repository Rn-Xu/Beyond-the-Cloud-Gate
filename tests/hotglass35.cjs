'use strict'
// An isolated laboratory trial. Do not use a real XR framebuffer. Run
// the same graphics programs, in the native output format, with at most
// a few pixels affected. Keep world time, inventory and user input intact.
module.exports=async(p,mode)=>p.evaluate(mode=>{
  const {w,j,T,draw}=dev,R=w.renderer,gl=R.getContext()
  if(R.xr.isPresenting||R.getRenderTarget())throw Error('unsafe trial target')
  const capture=()=>[j.mode,j.t,...j.pos.toArray(),...w.realm.marks.keys(),w.ink.count,j.startTrail,w.dark.value]
  const before=capture()
  const start=performance.now()
  const tiny=w.lens.enabled?new T.WebGLRenderTarget(6,4,{type:w.lens.linear?T.HalfFloatType:T.UnsignedByteType,samples:Math.min(4,R.capabilities.maxSamples)}):null
  const old=new T.Vector4(),clip=new T.Vector4(),scissor=R.getScissorTest(),grade=w.pal.mode.value
  R.getViewport(old);R.getScissor(clip)
  const cache=new Map(),prep=(o,whole=false)=>{
     if(!o)return
     for(let q=o;q&&q!==w.scene;q=q.parent){
        if(!cache.has(q))cache.set(q,[q.visible,q.frustumCulled])
        q.visible=true
        if(whole&&q===o)q.frustumCulled=false
     }
  }
  const cam=new T.PerspectiveCamera(w.eye.fov,w.eye.aspect,w.eye.near,w.eye.far)
  const counts=[],rows=[]
  try{
     if(tiny)R.setRenderTarget(tiny)
     else {R.setScissorTest(true);R.setScissor(0,0,4,3);R.setViewport(0,0,6,4)}
     if(!['street','entry'].includes(mode)){
       prep(w.marketRite.stars,true)
       for(const obj of w.brush.bank)prep(obj,true)
       prep(w.brush.tip,true)
       prep(w.kitchen.p)
       w.kitchen.p.traverse(o=>{if(o.isInstancedMesh)prep(o,true)})
     }
     const cameras=[w.display.market,[-88.51,27.88,97.81,-1.57,-.125],[-84.01,28.05,90.2,0,-.196]]
     for(let [x,y,z,yaw,pitch] of mode==='entry'?cameras.slice(0,1):cameras){
        cam.position.set(x,y,z)
        cam.rotation.set(pitch,-yaw,0,'YXZ');cam.updateMatrixWorld()
        const t=performance.now()
        const stats=w.lens.picture(cam)
        rows.push(+(performance.now()-t).toFixed(1));counts.push([stats.calls,stats.triangles])
     }
  }finally{
     for(const [o,[v,f]] of cache){o.visible=v;o.frustumCulled=f}
     R.setRenderTarget(null)
     if(tiny)tiny.dispose()
     else{R.setViewport(old);R.setScissor(clip);R.setScissorTest(scissor)}
     w.pal.mode.value=grade
     draw()
  }
  const t=performance.now()
  gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
  if(JSON.stringify(capture())!==JSON.stringify(before))throw Error('changed game state')
  return {time:performance.now()-start,sync:performance.now()-t,rows,counts,guard:cache.size,error:gl.getError()}
},mode)
