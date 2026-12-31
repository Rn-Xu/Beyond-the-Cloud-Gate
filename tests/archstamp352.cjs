'use strict'
// Visibility check independent of occlusion-query results. Replay the
// omitted index ranges only, preserving transforms, shader discards,
// depth/stencil, multisampling and coverage. At each draw enable colour
// on every channel and set the blend to zero source plus zero destination.
// A passing sample over a magenta clear consequently darkens the resolved
// pixel even when the source material is transparent or colour-masked.
// Restore every modified GL state before returning to Three.js. Repeat with
// depth NEVER and with the depth cleared as negative and positive controls.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const name=process.argv.find(v=>v.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_]+$/.test(name))
const file=process.env.LAB_FILE||'work/lab.html',out='work/reports/'+name+'.json'
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')
fs.mkdirSync('work/reports',{recursive:true});assert(!fs.existsSync(out))
const mobile=process.argv.includes('--mobile')
require('./browser.cjs')(async p=>{
 const data=await p.evaluate(async({mobile})=>{
  const {w,j,pose}=dev,r=w.renderer,s=w.stag.s.bore,eye=w.eye,scene=w.scene
  const gl=r.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
  if(!!w.compact!==mobile||(mobile?W!==393||H!==852:W!==976||H!==549))throw Error('Unexpected surface')
  const vertices=r.renderBufferDirect,background=scene.background,clear=r.autoClear
  const shots=[],seen=new Map(),omitted=new Set()
  const stats={W,H,mobile,samples:gl.getParameter(gl.SAMPLES),depth:gl.getParameter(gl.DEPTH_BITS),shots}
  const pixels=mobile?new Uint8Array(W*H*4):new Float32Array(W*H*4)
  const frame=r.render
  let active=false,surface=null,mainBuffer=null,op=null,started=false
  function mark(removeDepth){
     const q=gl.getParameter(gl.COLOR_CLEAR_VALUE),m=gl.getParameter(gl.DEPTH_WRITEMASK)
     if(!gl.getParameter(gl.COLOR_WRITEMASK).every(Boolean)||gl.isEnabled(gl.SCISSOR_TEST))throw Error('clear state')
     gl.clearColor(1,0,1,1)
     if(removeDepth)gl.depthMask(true)
     gl.clear(gl.COLOR_BUFFER_BIT|(removeDepth?gl.DEPTH_BUFFER_BIT:0))
     if(removeDepth)gl.depthMask(m)
     gl.clearColor(...q)
  }
  function byteInk(){
     gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
     let changed=0,first
     for(let p=0;p<pixels.length;p+=4)if(pixels[p]!==255||pixels[p+1]!==0||pixels[p+2]!==255){
        if(!changed)first=[p/4%W,H-1-Math.floor(p/4/W),...pixels.slice(p,p+4)]
        changed++
     }
     return {changed,first}
  }
  function ink(){
     if(mobile)return byteInk()
     // Read the resolved linear FP16 surface. This is before bloom, mist
     // and grading and does not rebind the multisampled draw framebuffer.
     const last=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING)
     const source=r.properties.get(surface).__webglFramebuffer
     if(!source||surface.texture.type!==dev.T.HalfFloatType)throw Error('FP16 expected')
     gl.bindFramebuffer(gl.READ_FRAMEBUFFER,source)
     gl.readPixels(0,0,W,H,gl.RGBA,gl.FLOAT,pixels)
     gl.bindFramebuffer(gl.READ_FRAMEBUFFER,last)
     const error=gl.getError()
     if(error)throw Error('FP16 read failed '+error)
     let changed=0,first
     for(let p=0;p<pixels.length;p+=4)if(pixels[p]!==1||pixels[p+1]!==0||pixels[p+2]!==1){
        if(!changed)first=[p/4%W,H-1-Math.floor(p/4/W),...pixels.slice(p,p+4)]
        changed++
     }
     return {changed,first}
  }
  // Reuse the exact same current camera, original materials and dynamic
  // geometry prefix for the depth NEVER control. Restore materials per draw.
  let reject=false
  function submit(cam,sc,geo,m,o,g){
     if(!reject)return vertices.call(r,cam,sc,geo,m,o,g)
     const d=m.depthTest,f=m.depthFunc
     m.depthTest=true;m.depthFunc=dev.T.NeverDepth
     try{return vertices.call(r,cam,sc,geo,m,o,g)}
     finally{m.depthTest=d;m.depthFunc=f}
  }
  const key=(geo,m,o,g)=>[o.id,m.id,m.side,g?.start??-1,g?.count??-1].join('/')
  let kind='all',count=0,other=0,skipped=0,drawn=0,pieces=0,ranges=0,defects=[]
  function capture(geo){
     const attr=geo.index
     const n=attr&&Math.min(geo.drawRange.count,attr.count)
     // The streaming mesh may be rewritten in place during the next
     // pass. Snapshot its live prefix only. Static inputs stay shared.
     const list=attr?.usage===dev.T.DynamicDrawUsage?attr.array.slice(0,n):attr?.array
     return {geo,version:attr?.version,n,list,start:geo.drawRange.start}
  }
  r.renderBufferDirect=function(cam,sc,geo,m,o,g){
     if(kind==='all'||!active)return vertices.apply(this,arguments)
     if(cam!==eye||r.getRenderTarget()!==surface){other++;return vertices.apply(this,arguments)}
     const tag=key(geo,m,o,g)
     if(kind==='first'){
        if(!seen.has(tag))seen.set(tag,[])
        seen.get(tag).push(capture(geo));count++
     }else if(kind==='omitted'){
        const list=seen.get(tag),before=list?.shift()
        if(!before){
           omitted.add(tag);drawn++
           return submit(cam,sc,geo,m,o,g)
        }
        skipped++
        const n=geo.index&&Math.min(geo.drawRange.count,geo.index.count)
        if(geo===before.geo&&n===before.n&&geo.index?.version===before.version&&geo.drawRange.start===before.start)return
        if(g||!o.isMesh||o.isInstancedMesh||!geo.index||!before.list||
           geo.attributes.position!==before.geo.attributes.position||before.start||geo.drawRange.start||n%3||before.n%3){
           defects.push([tag,geo.id,before.geo.id,n,before.n]);return
        }
        // A culled draw can have the same id as the full draw. Compare
        // each ordered triangle and submit the exact complement, leaving
        // the GPU index and its original order unchanged.
        const saved=geo.drawRange.count,A=before.list,B=geo.index.array
        let start=-1,ptr=0
        const send=end=>{
           if(start<0)return
           geo.setDrawRange(start,end-start)
           submit(cam,sc,geo,m,o,g)
           ranges++;pieces+=(end-start)/3;start=-1
        }
        try{
           for(let v=0;v<n;v+=3){
             if(ptr<before.n&&A[ptr]===B[v]&&A[ptr+1]===B[v+1]&&A[ptr+2]===B[v+2]){
                send(v)
                ptr+=3
             }else if(start<0)start=v
           }
           send(n)
           if(ptr!==before.n)defects.push([tag,ptr,before.n,n])
        }finally{geo.setDrawRange(0,saved)}
        return
     }
     return vertices.apply(this,arguments)
  }
  const verbs=['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']
  const native=new Map(verbs.map(k=>[k,gl[k]]))
  for(const [method,raw]of native)gl[method]=function(){
     if(!op||!active||kind!=='omitted')return raw.apply(this,arguments)
     const get=key=>gl.getParameter(key)
     if(get(gl.DRAW_FRAMEBUFFER_BINDING)!==mainBuffer)throw Error('Unexpected draw surface')
     const enabled=gl.isEnabled(gl.BLEND),color=get(gl.COLOR_WRITEMASK)
     const sr=get(gl.BLEND_SRC_RGB),dr=get(gl.BLEND_DST_RGB),sa=get(gl.BLEND_SRC_ALPHA),da=get(gl.BLEND_DST_ALPHA)
     const er=get(gl.BLEND_EQUATION_RGB),ea=get(gl.BLEND_EQUATION_ALPHA)
     if(reject&&(!gl.isEnabled(gl.DEPTH_TEST)||get(gl.DEPTH_FUNC)!==gl.NEVER))throw Error('NEVER state absent')
     if(!color.every(Boolean))op.masked++
     op.draws++
     try{
        gl.colorMask(true,true,true,true)
        gl.enable(gl.BLEND)
        gl.blendEquation(gl.FUNC_ADD)
        gl.blendFunc(gl.ZERO,gl.ZERO)
        return raw.apply(this,arguments)
     }finally{
        gl.colorMask(...color)
        gl.blendEquationSeparate(er,ea)
        gl.blendFuncSeparate(sr,dr,sa,da)
        if(!enabled)gl.disable(gl.BLEND)
     }
  }
  r.render=function(world,cam){
     if(!op||world!==scene||cam!==eye)return frame.apply(this,arguments)
     const surfaceNow=r.getRenderTarget(),binding=gl.getParameter(gl.FRAMEBUFFER_BINDING)
     if(mobile){
        if(surfaceNow!==null||binding!==null)throw Error('Expected the default frame buffer')
     }else if(!surfaceNow||!binding||!surfaceNow.isWebGLRenderTarget||surfaceNow.width!==W||surfaceNow.height!==H){
        throw Error('Not the multisampled scene')
     }
     if(!started){
        surface=surfaceNow;mainBuffer=binding;started=true
        stats.samples=gl.getParameter(gl.SAMPLES)
        stats.depth=gl.getParameter(gl.DEPTH_BITS)
     }
     if(surface!==surfaceNow||mainBuffer!==binding||op.count++)throw Error('Unexpected main target')
     const beforeClear=r.autoClear,bg=world.background
     if(kind==='omitted'){
       r.autoClear=false;world.background=null
       mark(op.name!=='exposed')
     }
     active=true
     try{return frame.apply(this,arguments)}
     finally{active=false;r.autoClear=beforeClear;world.background=bg}
  }
  function stamp(row,name){
     op={name,count:0,draws:0,masked:0}
     try{
        const result=w.lens.picture()
        if(op.count!==1)throw Error('Missing main view')
        if(kind==='omitted'){
           if(op.draws!==result.calls)throw Error('Lost primitive commands')
           row.checked+=op.draws;row.maskedWrites+=op.masked
        }
        return [result.calls,result.triangles]
     }finally{op=null}
  }
  j.start('play')
  try{
    for(let [i,site] of [[.021,.031,1.88],[.916,-1.981,1.89],[-.677,2.17,1.734],[-1.117,-.181,1.803],[2.41,.344,1.795],[-2.51,-.254,1.812],
       [1.374,1.956,3.516],[-.432,-2.127,4.434],[1.613,-1.734,.876],[1.726,1.72,2.433],[1.679,-1.424,5.193],[-.073,-1.458,1.751]].entries()){
       const [x,z,y]=site
       for(let k=0;k<24;k++){
          const yaw=2*Math.PI*k/24+.018*i,pitch=[-.021,.26,.18,-.614,0,-.311,.829,-.19,-.247,-1.04,1.317,-.06][(k+i)%12]
          kind='all';w.disableTreePortal=false
          pose(s.x+x,s.y+y,s.z+z,yaw,pitch,9.047,0,0)
          const row={i,k,yaw,pitch,checked:0,maskedWrites:0}
          if(r.shadowMap.needsUpdate||r.getRenderTarget()!==null)throw Error('Unexpected render state')
          defects=[];count=other=skipped=drawn=pieces=ranges=0
          seen.clear();omitted.clear()
          kind='first'
          row.regular=stamp(row,'control')
          const after=gl.getParameter(gl.FRAMEBUFFER_BINDING)
          kind='omitted';w.disableTreePortal=true
          const restore=[...seen.entries()].map(([key,batch])=>[key,batch.slice()])
          row.extra=stamp(row,'exposed')
          row.paint=ink()
          row.viewUnchanged=gl.getParameter(gl.FRAMEBUFFER_BINDING)===after&&after===null
          kind='all';r.autoClear=clear;scene.background=background
          row.detail={count,other,skipped,drawn,pieces,ranges,defects,missing:[...seen.values()].reduce((a,b)=>a+b.length,0)}
          row.skip=Array.from(omitted)
          for(const [key,list] of restore)seen.set(key,list.slice())
          defects=[];count=other=skipped=drawn=pieces=ranges=0
          kind='omitted'
          reject=true
          row.neg=stamp(row,'impossible')
          reject=false
          row.masked=ink()
          if(defects.length||other||row.neg[0]!==row.extra[0]||row.neg[1]!==row.extra[1])throw Error('NEVER control changed')
          for(const [key,list] of restore)seen.set(key,list)
          defects=[];count=other=skipped=drawn=pieces=ranges=0
          kind='omitted'
          row.test=stamp(row,'open')
          row.uncovered=ink()
          kind='all';r.autoClear=clear;scene.background=background
          if(defects.length||other||row.test[0]!==row.extra[0]||row.test[1]!==row.extra[1])throw Error('control changed')
          const check=w.lens.picture()
          row.full=[check.calls,check.triangles]
          row.error=gl.getError()
          shots.push(row)
          // Finish the ordinary scene before the next pose.
          if(shots.length%8===0)await new Promise(resolve=>setTimeout(resolve,1))
       }
    }
  }finally{
     w.disableTreePortal=false;r.autoClear=clear;scene.background=background;r.renderBufferDirect=vertices
     r.render=frame
     for(const [key,v]of native)gl[key]=v
  }
  return stats
 },{mobile})
 data.page=hash(file);data.driver=hash(__filename)
 const s=data.shots,sum=f=>s.reduce((a,b)=>a+f(b),0)
 data.summary={poses:s.length,triangles:sum(q=>q.extra[1]),calls:sum(q=>q.extra[0]),checked:sum(q=>q.checked),
    maskedWrites:sum(q=>q.maskedWrites),visible:sum(q=>q.paint.changed),never:sum(q=>q.masked.changed),
    possible:sum(q=>q.uncovered.changed),open:s.filter(t=>t.uncovered.changed).length}
 fs.writeFileSync(out,JSON.stringify(data),{flag:'wx'})
 console.log('Coverage',data.W,data.H,data.summary)
 console.log('Exceptions',s.filter(q=>q.paint.changed||q.masked.changed).map(q=>[q.i,q.k,q.paint,q.masked]).slice(0,10))
 assert.equal(s.length,288)
 assert(data.summary.triangles>0&&data.summary.possible>10000000&&data.summary.open>200)
 assert(data.depth>=16&&data.samples>=1)
 for(const [i,q]of s.entries()){
    assert.equal(24*q.i+q.k,i)
    assert(q.viewUnchanged&&!q.error&&!q.paint.changed&&!q.masked.changed)
    assert(q.checked===q.extra[0]*3)
    assert.deepEqual(q.extra,q.neg);assert.deepEqual(q.extra,q.test)
    const d=q.detail
    assert(!d.defects.length&&!d.other&&d.count===d.skipped&&!d.missing)
    assert.deepEqual(q.full,[q.regular[0]+q.extra[0]-d.ranges,q.regular[1]+q.extra[1]])
 }
},{file,mobile,width:mobile?393:976,height:mobile?852:549})
