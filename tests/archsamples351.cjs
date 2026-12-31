'use strict'
// Supplemental geometric visibility test for the mobile tree house.
// Render the regular frame WITH arch culling, then preserve that exact
// multisampled depth buffer and submit ONLY the draws it skipped, using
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
  const key=(geo,m,o,g)=>[o.id,geo.id,m.id,m.side,g?.start??-1,g?.count??-1].join('/')
  let kind='all',count=0,other=0,skipped=0,drawn=0
  r.renderBufferDirect=function(cam,sc,geo,m,o,g){
     if(kind==='all')return vertices.apply(this,arguments)
     if(cam!==eye||r.getRenderTarget()!==null){other++;return vertices.apply(this,arguments)}
     const tag=key(geo,m,o,g)
     if(kind==='first'){seen.set(tag,(seen.get(tag)||0)+1);count++}
     else if(kind==='omitted'){
        const n=seen.get(tag)
        if(n){seen.set(tag,n-1);skipped++;return}
        omitted.add(tag);drawn++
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
       const [x,z,y]=site
       for(let k=0;k<24;k++){
          const yaw=2*Math.PI*k/24+.018*i,pitch=[-.021,.26,.18,-.614,0,-.311,.829,-.19,-.247,-1.04,1.317,-.06][(k+i)%12]
          kind='all';w.disableTreePortal=false
          pose(s.x+x,s.y+y,s.z+z,yaw,pitch,9.047,0,0)
          const row={i,k,yaw,pitch}
          if(r.shadowMap.needsUpdate||r.getRenderTarget()!==null)throw Error('Unexpected render state')
          count=other=skipped=drawn=0
          seen.clear();omitted.clear()
          kind='first'
          row.regular=query(()=>w.lens.picture(),row,'control')
          const after=gl.getParameter(gl.FRAMEBUFFER_BINDING)
          kind='omitted';w.disableTreePortal=true;r.autoClear=false;scene.background=null
          row.extra=query(()=>w.lens.picture(),row,'exposed')
          row.viewUnchanged=gl.getParameter(gl.FRAMEBUFFER_BINDING)===after&&after===null
          kind='all';r.autoClear=clear;scene.background=background
          row.detail={count,other,skipped,drawn,missing:[...seen.values()].reduce((a,b)=>a+b,0)}
          row.skip=Array.from(omitted)
          const check=w.lens.picture()
          row.full=[check.calls,check.triangles]
          row.error=gl.getError()
          shots.push(row)
       }
       await poll()
    }
  }finally{
     w.disableTreePortal=false;r.autoClear=clear;scene.background=background;r.renderBufferDirect=vertices
  }
  return stats
 })
 data.page=hash(file);data.driver=hash(__filename)
 const s=data.shots,unbalanced=s.filter(m=>m.detail.count!==m.detail.skipped||m.detail.missing||m.full.some((n,k)=>m.regular[k]+m.extra[k]!==n))
 data.summary={cases:s.length,withheld:s.filter(v=>v.extra[0]).length,drawCalls:s.reduce((n,t)=>n+t.extra[0],0),triangles:s.reduce((n,t)=>n+t.extra[1],0),
    control:s.filter(v=>v.control).length,exposed:s.filter(v=>v.exposed).length,unbalanced:unbalanced.length}
 fs.writeFileSync(out,JSON.stringify(data),{flag:'wx'})
 console.log(data.summary,'depth',data.depth,'samples',data.samples)
 console.log('exposed',s.filter(v=>v.exposed).map(v=>[v.i,v.k]).slice(0,20),'mismatches',unbalanced.map(m=>[m.i,m.k,m.detail]).slice(0,2))
 assert(s.length===288&&data.summary.triangles>0&&data.samples>=1&&data.depth>=16)
 assert(s.every(v=>!v.error&&v.control&&!v.exposed&&v.viewUnchanged&&v.detail.other===0))
 assert(!unbalanced.length)
},{file,mobile:true,width:393,height:852})
