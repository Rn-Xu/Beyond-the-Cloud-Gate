'use strict'
// Mobile companion to archcheck351. Retain the regular scene and omitted
// draw lists. Leave the regular and omitted renders in one task so the
// default framebuffer and its depth are untouched across the pair.
// Measure each raw primitive draw, excluding clear/resolve operations.
// Query the depth test and write state immediately before each draw.
// By default each of the same 288 views is included, in its original order.
// --spot tests site 0 turn 1 eight times starting with the cold view.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const name=process.argv.find(v=>v.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_]+$/.test(name))
const file=process.env.LAB_FILE||'work/lab.html',out='work/reports/'+name+'.json'
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')
fs.mkdirSync('work/reports',{recursive:true});assert(!fs.existsSync(out))
const mobile=true,spot=process.argv.includes('--spot')
require('./browser.cjs')(async p=>{
 const data=await p.evaluate(async({spot})=>{
  const {w,j,pose}=dev,r=w.renderer,s=w.stag.s.bore,eye=w.eye,scene=w.scene
  const gl=r.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
  if(!gl.beginQuery||!w.compact||W!==393||H!==852||!gl.getContextAttributes().preserveDrawingBuffer)throw Error('Unexpected surface')
  const vertices=r.renderBufferDirect,background=scene.background,clear=r.autoClear
  const pending=[],shots=[],seen=new Map(),omitted=new Set()
  const stats={W,H,spot,samples:gl.getParameter(gl.SAMPLES),depth:gl.getParameter(gl.DEPTH_BITS),shots}
  const pixels=new Uint8Array(W*H*4)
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
     gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
     let changed=0,first
     for(let p=0;p<pixels.length;p+=4)if(pixels[p]!==255||pixels[p+1]!==0||pixels[p+2]!==255){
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
     if(kind==='all')return vertices.apply(this,arguments)
     if(cam!==eye||r.getRenderTarget()!==null){other++;return vertices.apply(this,arguments)}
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
  const primitives=['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']
  const native=new Map(primitives.map(k=>[k,gl[k]]))
  const target=gl.ANY_SAMPLES_PASSED
  let pass=null
  for(const [method,raw]of native)gl[method]=function(){
      if(!pass)return raw.apply(this,arguments)
      const {name,list,item}=pass
      const record={i:list.length,method,count:arguments[method.includes('Elements')?1:2],
          depth:gl.isEnabled(gl.DEPTH_TEST),func:gl.getParameter(gl.DEPTH_FUNC),
          write:gl.getParameter(gl.DEPTH_WRITEMASK),color:Array.from(gl.getParameter(gl.COLOR_WRITEMASK))}
      if(gl.getParameter(gl.FRAMEBUFFER_BINDING)!==null)throw Error('Unexpected draw target')
      if(name==='impossible'&&(!record.depth||record.func!==gl.NEVER))throw Error('Depth NEVER not active')
      if(!record.color.every(Boolean))item.maskedWrites++
      item.checked++
      list.push(record)
      const q=gl.createQuery()
      gl.beginQuery(target,q)
      try{return raw.apply(this,arguments)}
      finally{gl.endQuery(target);pending.push({q,item:record,name:'hit'})}
  }
  function query(draw,item,name){
     if(name==='control'){
        const q=gl.createQuery()
        gl.beginQuery(target,q)
        const result=draw()
        gl.endQuery(target)
        pending.push({q,item,name})
        return [result.calls,result.triangles]
     }
     const list=[]
     item[name+'Draws']=list
     pass={item,name,list}
     try{
        const result=draw()
        if(list.length!==result.calls)throw Error('Missing primitive '+name)
        return [result.calls,result.triangles]
     }finally{pass=null}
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
       if(spot&&i!==0)break
       for(let trial=0;trial<(spot?8:24);trial++){
          const k=spot?1:trial
          const yaw=2*Math.PI*k/24+.018*i,pitch=[-.021,.26,.18,-.614,0,-.311,.829,-.19,-.247,-1.04,1.317,-.06][(k+i)%12]
          kind='all';w.disableTreePortal=false
          pose(s.x+x,s.y+y,s.z+z,yaw,pitch,9.047,0,0)
          const row={i,k,yaw,pitch,trial,checked:0,maskedWrites:0}
          if(r.shadowMap.needsUpdate||r.getRenderTarget()!==null)throw Error('Unexpected render state')
          defects=[];count=other=skipped=drawn=pieces=ranges=0
          seen.clear();omitted.clear()
          kind='first'
          row.regular=query(()=>w.lens.picture(),row,'control')
          const after=gl.getParameter(gl.FRAMEBUFFER_BINDING)
          kind='omitted';w.disableTreePortal=true;r.autoClear=false;scene.background=null
          const restore=[...seen.entries()].map(([key,batch])=>[key,batch.slice()])
          mark(false)
          row.extra=query(()=>w.lens.picture(),row,'exposed')
          row.paint=ink()
          await poll()
          row.viewUnchanged=gl.getParameter(gl.FRAMEBUFFER_BINDING)===after&&after===null
          kind='all';r.autoClear=clear;scene.background=background
          row.detail={count,other,skipped,drawn,pieces,ranges,defects,missing:[...seen.values()].reduce((a,b)=>a+b.length,0)}
          row.skip=Array.from(omitted)
          for(const [key,list] of restore)seen.set(key,list.slice())
          defects=[];count=other=skipped=drawn=pieces=ranges=0
          kind='omitted';r.autoClear=false;scene.background=null
          mark(true);reject=true
          row.neg=query(()=>w.lens.picture(),row,'impossible')
          reject=false
          row.masked=ink()
          await poll()
          if(defects.length||other||row.neg[0]!==row.extra[0]||row.neg[1]!==row.extra[1])throw Error('NEVER control changed')
          for(const [key,list] of restore)seen.set(key,list)
          defects=[];count=other=skipped=drawn=pieces=ranges=0
          kind='omitted';r.autoClear=false;scene.background=null
          mark(true)
          row.test=query(()=>w.lens.picture(),row,'open')
          row.uncovered=ink()
          kind='all';r.autoClear=clear;scene.background=background
          if(defects.length||other||row.test[0]!==row.extra[0]||row.test[1]!==row.extra[1])throw Error('control changed')
          const check=w.lens.picture()
          row.full=[check.calls,check.triangles]
          row.error=gl.getError()
          shots.push(row)
          await poll()
          for(const key of ['exposed','impossible','open']){
             const list=row[key+'Draws']
             if(!list.every(v=>typeof v.hit==='boolean'))throw Error('Missing primitive result')
             const hits=list.filter(v=>v.hit)
             row[key]=!!hits.length;row[key+'Count']=hits.length
             row[key+'Draws']=list.length
             if(hits.length&&key!=='open')row[key+'Hits']=hits
             if(i===0&&k===1)row[key+'State']=list
          }
       }
    }
  }finally{
     w.disableTreePortal=false;r.autoClear=clear;scene.background=background;r.renderBufferDirect=vertices
     for(const [method,raw]of native)gl[method]=raw
  }
  return stats
 },{spot})
 data.page=hash(file);data.driver=hash(__filename)
 const s=data.shots,unbalanced=s.filter(m=>m.detail.count!==m.detail.skipped||m.detail.missing||m.detail.defects.length||m.full[1]!==m.regular[1]+m.extra[1]||m.full[0]!==m.regular[0]+m.extra[0]-m.detail.ranges)
 data.summary={cases:s.length,primitiveQueries:s.reduce((a,c)=>a+c.checked,0),withheld:s.filter(v=>v.extra[0]).length,splits:s.reduce((n,v)=>n+v.detail.ranges,0),packetTriangles:s.reduce((n,t)=>n+t.detail.pieces,0),drawCalls:s.reduce((n,t)=>n+t.extra[0],0),triangles:s.reduce((n,t)=>n+t.extra[1],0),
    noDepthHit:s.filter(v=>v.impossible).length,noDepthColor:s.filter(v=>v.masked.changed).length,paint:s.filter(v=>v.paint.changed).length,open:s.filter(v=>v.open).length,colored:s.filter(v=>v.uncovered.changed).length,touched:s.reduce((n,t)=>n+t.paint.changed,0),possible:s.reduce((n,t)=>n+t.uncovered.changed,0),control:s.filter(v=>v.control).length,exposed:s.filter(v=>v.exposed).length,unbalanced:unbalanced.length}
 fs.writeFileSync(out,JSON.stringify(data),{flag:'wx'})
 console.log(data.summary,'depth',data.depth,'samples',data.samples)
 console.log('exposed',s.filter(v=>v.exposed).map(v=>[v.i,v.k]).slice(0,20),'mismatches',unbalanced.map(m=>[m.i,m.k,m.detail]).slice(0,2))
 assert(data.summary.primitiveQueries===3*data.summary.drawCalls)
 assert(s.every(v=>v.checked===3*v.extra[0]&&v.extra[0]===v.exposedDraws&&v.exposedDraws===v.impossibleDraws&&v.impossibleDraws===v.openDraws))
 if(spot)assert(s.every(v=>v.i===0&&v.k===1&&v.uncovered.changed===s[0].uncovered.changed))
 assert(s.length===(spot?8:288)&&data.summary.triangles>0&&data.samples>=1&&data.depth>=16)
 assert(s.every(v=>!v.impossible&&!v.masked.changed&&!v.error&&v.control&&!v.exposed&&v.viewUnchanged&&v.detail.other===0))
 assert(!unbalanced.length&&s.every(v=>!v.paint.changed)&&data.summary.colored>0)
},{file,mobile,width:mobile?393:976,height:mobile?852:549})
