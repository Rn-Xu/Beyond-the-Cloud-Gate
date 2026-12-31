'use strict'
// Repeat the first contested view with normal and synchronized readback.
// --all runs all 288 views at the identical coordinates. The short case
// repeats view (0,0) eight times including the very first draw. When
// --serial is enabled read the actual GL depth state around each first
// view draw and drain unfinished queries at every pass boundary.
// Supplemental geometric visibility test for the full desktop rendering pipeline.
// Render the regular frame WITH arch culling, then preserve that exact
// multisampled depth buffer and submit ONLY the triangles it skipped, using
// the same shaders and camera. Query the resulting samples on the GPU.
// Colour the framebuffer magenta without clearing any depth, then repeat
// exactly the same missing index ranges with depth cleared as a control.
// A query drawing the original scene into a cleared buffer must pass.
// This does not replace the original colour readbacks in portal30.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const name=process.argv.find(v=>v.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_]+$/.test(name))
const file=process.env.LAB_FILE||'work/lab.html',out='work/reports/'+name+'.json'
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')
fs.mkdirSync('work/reports',{recursive:true});assert(!fs.existsSync(out))
const mobile=false,all=process.argv.includes('--all'),serial=process.argv.includes('--serial')
require('./browser.cjs')(async p=>{
 const data=await p.evaluate(async({all,serial})=>{
  const {w,j,pose}=dev,r=w.renderer,s=w.stag.s.bore,eye=w.eye,scene=w.scene
  const gl=r.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
  if(!gl.beginQuery||w.compact||W!==976||H!==549)throw Error('Unexpected surface')
  const vertices=r.renderBufferDirect,background=scene.background,clear=r.autoClear
  const pending=[],shots=[],seen=new Map(),omitted=new Set()
  const stats={W,H,all,serial,samples:gl.getParameter(gl.SAMPLES),depth:gl.getParameter(gl.DEPTH_BITS),shots}
  const pixels=new Float32Array(W*H*4)
  const frame=r.render
  let active=false,surface=null,mainBuffer=null,op=null
  function mark(removeDepth){
     const q=gl.getParameter(gl.COLOR_CLEAR_VALUE),m=gl.getParameter(gl.DEPTH_WRITEMASK)
     if(!gl.getParameter(gl.COLOR_WRITEMASK).every(Boolean)||gl.isEnabled(gl.SCISSOR_TEST))throw Error('clear state')
     gl.clearColor(1,0,1,1)
     if(removeDepth)gl.depthMask(true)
     gl.clear(gl.COLOR_BUFFER_BIT|(removeDepth?gl.DEPTH_BUFFER_BIT:0))
     if(removeDepth)gl.depthMask(m)
     gl.clearColor(...q)
  }
  function ink(){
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
  // Three.js resolves the MSAA attachments at the end of render().
  // Measure submitted scene geometry and the resolve in separate queries.
  // Keep the NEVER control: a resolve can itself count as an occlusion hit.
  const blit=gl.blitFramebuffer
  // The full-scene control and each resolve are distinct from the tested
  // triangles. In the three differential passes bracket only primitive calls.
  // No clear, MSAA resolve, state upload or shader compile within those queries.
  const primitives=['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']
  const native=new Map(primitives.map(k=>[k,gl[k]]))
  for(const [key,raw] of native)gl[key]=function(){
     if(!active||!op||op.name==='control')return raw.apply(this,arguments)
     if(!measuring)throw Error('Scene draw after resolving')
     const target=gl.ANY_SAMPLES_PASSED,q=gl.createQuery()
     const record={i:op.list.length,method:key,count:arguments[key.includes('Elements')?1:2]}
     if(serial&&op.item.i===0&&op.item.k===0){
       record.depth=gl.isEnabled(gl.DEPTH_TEST)
       record.func=gl.getParameter(gl.DEPTH_FUNC)
       record.passedDepthMask=gl.getParameter(gl.DEPTH_WRITEMASK)
       record.color=Array.from(gl.getParameter(gl.COLOR_WRITEMASK))
       if(op.name==='impossible'&&(!record.depth||record.func!==gl.NEVER))throw Error('NEVER depth was not set')
       if(!record.color.every(Boolean))op.item.maskedWrites=(op.item.maskedWrites||0)+1
       op.item.checked=(op.item.checked||0)+1
     }
     op.list.push(record)
     gl.beginQuery(target,q)
     try{return raw.apply(this,arguments)}
     finally{gl.endQuery(target);pending.push({q,item:record,name:'hit'})}
  }
  let measuring=false
  stats.resolves=0
  gl.blitFramebuffer=function(){
     if(!active||!measuring)return blit.apply(this,arguments)
     const type=gl.ANY_SAMPLES_PASSED
     if(op.name==='control')gl.endQuery(type)
     measuring=false;stats.resolves++
     if(op.name!=='impossible')return blit.apply(this,arguments)
     const q=gl.createQuery()
     gl.beginQuery(type,q)
     try{return blit.apply(this,arguments)}
     finally{gl.endQuery(type);pending.push({q,item:op.item,name:'resolveHit'})}
  }
  r.render=function(world,cam){
     const main=op&&world===scene&&cam===eye
     if(!main)return frame.apply(this,arguments)
     const surfaceNow=r.getRenderTarget(),binding=gl.getParameter(gl.FRAMEBUFFER_BINDING)
     if(!surfaceNow||!binding||!surfaceNow.isWebGLRenderTarget||surfaceNow.width!==W||surfaceNow.height!==H)throw Error('not main target')
     if(surface===null){
        surface=surfaceNow;mainBuffer=binding
        stats.samples=gl.getParameter(gl.SAMPLES)
        stats.depth=gl.getParameter(gl.DEPTH_BITS)
        stats.type=surface.texture.type
     }
     if(surface!==surfaceNow||mainBuffer!==binding||op.count++)throw Error('unexpected main target')
     // Only clear or instrument the world camera. Reflection buffers and
     // postprocessing have their own clear states and still render normally.
     const beforeClear=r.autoClear,bg=world.background
     if(kind==='omitted'){
       r.autoClear=false;world.background=null
       mark(op.name!=='exposed')
     }
     const target=gl.ANY_SAMPLES_PASSED,q=op.name==='control'?gl.createQuery():null
     active=true
     if(q)gl.beginQuery(target,q)
     measuring=true
     try{return frame.apply(this,arguments)}
     catch(error){
        if(measuring&&q)gl.endQuery(target)
        measuring=false
        throw error
     }
     finally{
        active=false
        if(measuring){if(q)gl.endQuery(target);throw Error("No MSAA resolve was intercepted")}
        if(q)pending.push({q,item:op.item,name:op.name})
        r.autoClear=beforeClear;world.background=bg
     }
  }
  function query(draw,item,name){
     op={item,name,count:0,list:[]}
     if(name!=='control')item[name+'Draws']=op.list
     const result=draw()
     if(!op||op.count!==1)throw Error('missing main view')
     if(name!=='control'&&op.list.length!==result.calls)throw Error('Unexpected primitive count '+name+' '+op.list.length+' vs '+result.calls)
     op=null
     return [result.calls,result.triangles]
  }
  async function poll(){
     gl.flush()
     const until=performance.now()+18000
     while(pending.length){
        if(performance.now()>until)throw Error('query timeout')
        await new Promise(resolve=>setTimeout(resolve,4))
        for(let k=pending.length-1;k>=0;k--){
           const {q,item,name}=pending[k]
           if(!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))continue
           item[name]=!!gl.getQueryParameter(q,gl.QUERY_RESULT)
           gl.deleteQuery(q);pending.splice(k,1)
        }
     }
  }
  j.start('play')
  try{
    for(let [i,site] of [[.021,.031,1.88],[.916,-1.981,1.89],[-.677,2.17,1.734],[-1.117,-.181,1.803],[2.41,.344,1.795],[-2.51,-.254,1.812],
       [1.374,1.956,3.516],[-.432,-2.127,4.434],[1.613,-1.734,.876],[1.726,1.72,2.433],[1.679,-1.424,5.193],[-.073,-1.458,1.751]].entries()){
       const [x,z,y]=site
       if(!all&&i!==0)break
       for(let trial=0;trial<(all?24:8);trial++){
          const k=all?trial:0
          const yaw=2*Math.PI*k/24+.018*i,pitch=[-.021,.26,.18,-.614,0,-.311,.829,-.19,-.247,-1.04,1.317,-.06][(k+i)%12]
          kind='all';w.disableTreePortal=false
          pose(s.x+x,s.y+y,s.z+z,yaw,pitch,9.047,0,0)
          const row={i,k,yaw,pitch,trial}
          if(i===0&&k===0){
             // Wait for all setup commands to finish before starting the
             // queries. The very first pose is still included in full.
             const gate=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
             gl.flush()
             const deadline=performance.now()+20000
             for(;;){
                await new Promise(done=>setTimeout(done,4))
                const ready=gl.clientWaitSync(gate,0,0)
                if(ready===gl.ALREADY_SIGNALED||ready===gl.CONDITION_SATISFIED)break
                if(ready===gl.WAIT_FAILED||performance.now()>deadline)throw Error('Fence failed')
             }
             gl.deleteSync(gate)
          }
          if(r.shadowMap.needsUpdate||r.getRenderTarget()!==null)throw Error('Unexpected render state')
          defects=[];count=other=skipped=drawn=pieces=ranges=0
          seen.clear();omitted.clear()
          kind='first'
          row.regular=query(()=>w.lens.picture(),row,'control')
          if(serial)await poll()
          const after=gl.getParameter(gl.FRAMEBUFFER_BINDING)
          kind='omitted';w.disableTreePortal=true
          const restore=[...seen.entries()].map(([key,batch])=>[key,batch.slice()])
          row.extra=query(()=>w.lens.picture(),row,'exposed')
          row.paint=ink()
          if(serial)await poll()
          row.viewUnchanged=gl.getParameter(gl.FRAMEBUFFER_BINDING)===after&&after===null
          kind='all';r.autoClear=clear;scene.background=background
          row.detail={count,other,skipped,drawn,pieces,ranges,defects,missing:[...seen.values()].reduce((a,b)=>a+b.length,0)}
          row.skip=Array.from(omitted)
          for(const [key,list] of restore)seen.set(key,list.slice())
          defects=[];count=other=skipped=drawn=pieces=ranges=0
          kind='omitted'
          reject=true
          row.neg=query(()=>w.lens.picture(),row,'impossible')
          reject=false
          row.masked=ink()
          if(serial)await poll()
          if(defects.length||other||row.neg[0]!==row.extra[0]||row.neg[1]!==row.extra[1])throw Error('NEVER control changed')
          for(const [key,list] of restore)seen.set(key,list)
          defects=[];count=other=skipped=drawn=pieces=ranges=0
          kind='omitted'
          row.test=query(()=>w.lens.picture(),row,'open')
          row.uncovered=ink()
          if(serial)await poll()
          kind='all';r.autoClear=clear;scene.background=background
          if(defects.length||other||row.test[0]!==row.extra[0]||row.test[1]!==row.extra[1])throw Error('control changed')
          const check=w.lens.picture()
          row.full=[check.calls,check.triangles]
          row.error=gl.getError()
          shots.push(row)
          // Resolve all queries before starting another pose. The earlier
          // batched experiment ran 24 positions between result checks.
          await poll()
          for(const key of ['exposed','impossible','open']){
             const list=row[key+'Draws']
             if(!list.every(v=>typeof v.hit==='boolean'))throw Error('Missing primitive result')
             const hits=list.filter(v=>v.hit)
             row[key]=!!hits.length;row[key+'Count']=hits.length
             row[key+'Draws']=list.length
             if(hits.length&&key!=='open')row[key+'Hits']=hits
          }
       }
    }
  }finally{
     w.disableTreePortal=false;r.autoClear=clear;scene.background=background;r.renderBufferDirect=vertices;r.render=frame;gl.blitFramebuffer=blit
     for(const [k,v]of native)gl[k]=v
  }
  return stats
 },{all,serial})
 data.page=hash(file);data.driver=hash(__filename)
 const s=data.shots,unbalanced=s.filter(m=>m.detail.count!==m.detail.skipped||m.detail.missing||m.detail.defects.length||m.full[1]!==m.regular[1]+m.extra[1]||m.full[0]!==m.regular[0]+m.extra[0]-m.detail.ranges)
 data.summary={cases:s.length,primitiveQueries:s.reduce((a,c)=>a+c.exposedDraws+c.openDraws+c.impossibleDraws,0),resolveHits:s.filter(v=>v.resolveHit).length,withheld:s.filter(v=>v.extra[0]).length,splits:s.reduce((n,v)=>n+v.detail.ranges,0),packetTriangles:s.reduce((n,t)=>n+t.detail.pieces,0),drawCalls:s.reduce((n,t)=>n+t.extra[0],0),triangles:s.reduce((n,t)=>n+t.extra[1],0),
    noDepthHit:s.filter(v=>v.impossible).length,noDepthColor:s.filter(v=>v.masked.changed).length,paint:s.filter(v=>v.paint.changed).length,open:s.filter(v=>v.open).length,colored:s.filter(v=>v.uncovered.changed).length,touched:s.reduce((n,t)=>n+t.paint.changed,0),possible:s.reduce((n,t)=>n+t.uncovered.changed,0),control:s.filter(v=>v.control).length,exposed:s.filter(v=>v.exposed).length,unbalanced:unbalanced.length}
 fs.writeFileSync(out,JSON.stringify(data),{flag:'wx'})
 console.log(data.summary,'depth',data.depth,'samples',data.samples)
 console.log('hits',s.filter(v=>v.exposed||v.impossible).map(v=>[v.i,v.k,v.trial,v.impossibleCount,v.exposedCount]).slice(0,20),'mismatches',unbalanced.map(m=>[m.i,m.k,m.detail]).slice(0,2))
 assert(data.resolves===4*s.length&&data.summary.primitiveQueries===data.summary.drawCalls*3)
 if(!all)assert(s.every(t=>t.i===0&&t.k===0&&t.detail.count===s[0].detail.count&&t.uncovered.changed===s[0].uncovered.changed))
 if(serial)assert(s.filter(t=>t.i===0&&t.k===0).every(t=>t.checked===3*t.extra[0]))
 assert(s.length===(all?288:8)&&data.summary.triangles>0&&data.samples>=1&&data.depth>=16)
 assert(s.every(v=>!v.impossible&&!v.masked.changed&&!v.error&&v.control&&!v.exposed&&v.viewUnchanged&&v.detail.other===0))
 assert(!unbalanced.length&&s.every(v=>!v.paint.changed)&&data.summary.colored>0)
},{file,mobile,width:mobile?393:976,height:mobile?852:549})
