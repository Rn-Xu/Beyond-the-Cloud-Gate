'use strict'
// Supplemental geometric visibility test for the mobile tree house.
// Render the regular frame WITH arch culling, then preserve that exact
// multisampled depth buffer and submit ONLY the triangles it skipped, using
// the same shaders and camera. Query the resulting samples on the GPU.
// A query drawing the original scene into a cleared buffer must pass.
// This does not replace the original colour readbacks in portal30.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const name=process.argv.find(v=>v.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_]+$/.test(name))
const file=process.env.LAB_FILE||'work/lab.html',out='work/reports/'+name+'.json'
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')
fs.mkdirSync('work/reports',{recursive:true});assert(!fs.existsSync(out))
require('./browser.cjs')(async p=>{
 const data=await p.evaluate(async()=>{
  const {w,j,pose}=dev,r=w.renderer,s=w.stag.s.bore,eye=w.eye,scene=w.scene
  const gl=r.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
  if(!w.compact||!gl.beginQuery||W!==393||H!==852)throw Error('Need portrait WebGL2')
  const vertices=r.renderBufferDirect,background=scene.background,clear=r.autoClear
  const pending=[],shots=[],seen=new Map(),omitted=new Set()
  const stats={W,H,samples:gl.getParameter(gl.SAMPLES),depth:gl.getParameter(gl.DEPTH_BITS),shots}
  const buffers=[new Uint8Array(W*H*4),new Uint8Array(W*H*4)]
  let records=null
  const snap=b=>gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,b)
  function examine(cam,sc,geo,m,o,g){
     const sphere=geo.boundingSphere
     const hierarchy=[]
     for(let p=o;p;p=p.parent)hierarchy.push([p.id,p.name])
     const row={o:o.id,g:geo.id,m:m.id,source:[geo.drawRange.start,geo.drawRange.count],type:m.type,
       uniforms:Object.keys(m.uniforms||{}),hierarchy,depth:m.depthTest,write:m.depthWrite,color:m.colorWrite,order:o.renderOrder,
       tint:m.color?.getHex(),shader:m.customProgramCacheKey().slice(0,160),opaque:!m.transparent,coverage:m.opacity,side:m.side,
       sphere:sphere?[...sphere.center.toArray(),sphere.radius]:null,origin:o.matrixWorld.elements.slice(12,15)}
     const pass=gl.ANY_SAMPLES_PASSED,q=gl.createQuery()
     gl.beginQuery(pass,q)
     vertices.call(r,cam,sc,geo,m,o,g)
     gl.endQuery(pass)
     pending.push({q,item:row,name:'exposed'})
     const [prev,now]=buffers
     snap(now)
     let peak=0,pixels=0,first
     for(let p=0;p<now.length;p+=4){
        const d=Math.max(Math.abs(now[p]-prev[p]),Math.abs(now[p+1]-prev[p+1]),Math.abs(now[p+2]-prev[p+2]))
        if(d){if(d>peak){first={x:p/4%W,y:H-1-Math.floor(p/4/W),from:[...prev.slice(p,p+3)],to:[...now.slice(p,p+3)]};peak=d}pixels++}
     }
     buffers.reverse()
     records.push({...{row},pixels,peak,first})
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
           return examine(cam,sc,geo,m,o,g)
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
           examine(cam,sc,geo,m,o,g)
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
  function query(draw,item,name){
     const target=gl.ANY_SAMPLES_PASSED
     const q=gl.createQuery()
     gl.beginQuery(target,q)
     const result=draw()
     gl.endQuery(target)
     pending.push({q,item,name})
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
       if(i!==0)continue
       const [x,z,y]=site
       for(let k=0;k<8;k++){
          const yaw=2*Math.PI*k/24+.018*i,pitch=[-.021,.26,.18,-.614,0,-.311,.829,-.19,-.247,-1.04,1.317,-.06][(k+i)%12]
          kind='all';w.disableTreePortal=false
          pose(s.x+x,s.y+y,s.z+z,yaw,pitch,9.047,0,0)
          const row={i,k,yaw,pitch}
          if(r.shadowMap.needsUpdate||r.getRenderTarget()!==null)throw Error('Unexpected render state')
          defects=[];count=other=skipped=drawn=pieces=ranges=0
          seen.clear();omitted.clear()
          kind='first'
          row.regular=query(()=>w.lens.picture(),row,'control')
          const after=gl.getParameter(gl.FRAMEBUFFER_BINDING)
          kind='omitted';w.disableTreePortal=true;r.autoClear=false;scene.background=null
          snap(buffers[0]);row.records=records=[]
          const drawnFrame=w.lens.picture()
          row.extra=[drawnFrame.calls,drawnFrame.triangles]
          row.viewUnchanged=gl.getParameter(gl.FRAMEBUFFER_BINDING)===after&&after===null
          kind='all';r.autoClear=clear;scene.background=background
          row.detail={count,other,skipped,drawn,pieces,ranges,defects,missing:[...seen.values()].reduce((a,b)=>a+b.length,0)}
          row.skip=Array.from(omitted)
          const check=w.lens.picture()
          row.full=[check.calls,check.triangles]
          row.error=gl.getError()
          shots.push(row)
       }
       await poll()
       for(const t of shots)t.exposed=t.records.some(q=>q.row.exposed)
    }
  }finally{
     w.disableTreePortal=false;r.autoClear=clear;scene.background=background;r.renderBufferDirect=vertices
  }
  return stats
 })
 data.page=hash(file);data.driver=hash(__filename)
 const s=data.shots,unbalanced=s.filter(m=>m.detail.count!==m.detail.skipped||m.detail.missing||m.detail.defects.length||m.full[1]!==m.regular[1]+m.extra[1]||m.full[0]!==m.regular[0]+m.extra[0]-m.detail.ranges)
 data.summary={cases:s.length,withheld:s.filter(v=>v.extra[0]).length,splits:s.reduce((n,v)=>n+v.detail.ranges,0),packetTriangles:s.reduce((n,t)=>n+t.detail.pieces,0),drawCalls:s.reduce((n,t)=>n+t.extra[0],0),triangles:s.reduce((n,t)=>n+t.extra[1],0),
    control:s.filter(v=>v.control).length,exposed:s.filter(v=>v.exposed).length,unbalanced:unbalanced.length}
 fs.writeFileSync(out,JSON.stringify(data),{flag:'wx'})
 console.log(data.summary,'depth',data.depth,'samples',data.samples)
 console.log('exposed',s.filter(v=>v.exposed).map(v=>[v.i,v.k]).slice(0,20),'mismatches',unbalanced.map(m=>[m.i,m.k,m.detail]).slice(0,2))
 assert(s.length===8&&data.summary.triangles>0&&data.samples>=1&&data.depth>=16)
 assert(s.every(v=>!v.error&&v.control&&v.viewUnchanged&&v.detail.other===0))
 assert(!unbalanced.length)
},{file,mobile:true,width:393,height:852})
