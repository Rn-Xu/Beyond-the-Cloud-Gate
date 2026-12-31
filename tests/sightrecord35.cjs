// Fixed lab views for post-culling triangle diagnostics. This deliberately
// controls camera and time, separate from the cold-start action tests.
'use strict'
const fs=require('fs'),assert=require('node:assert/strict')
const xr=process.argv.includes('--xr'),mobile=process.argv.includes('--mobile')
const survey=true
const audit=survey||process.argv.includes('--audit')
const sweep=process.argv.includes('--sweep')
const frames=process.argv.includes('--bench')?36:2
const path=[['setup',0],['flares',2.223],['arc',5.563],['seal',6.34],['fold',7.745],['quiet',11.816]]
if(sweep)path.push(
 ['watch',[-82,29,96,32,38,-91]],['hall',[8,30,85,32,37,-91]],['spire',[25,39,60,32,39,-91]],
 ['drum',[28,33,37,32,39,-91]],['court',[17,33,-14,32,39,-91]],['front',[23,37,-58,32,39,-91]],
 ['west',[-2,25,97,-86,10,-54]],['koi',[-13,43,124,-86,11,-54]],['north',[-71,37,-96,-84,32,99]],
 ['south',[4,35,-131,-3,7,12]],['moon',[-102,34,19,89,22,-30]],['hill',[-36,61,147,26,15,-176]],
 ['garden',[-81,10,-42,31,37,-91]],['harbor',[33,19,58,-80,29,82]],['back',[37,35,-77,-75,30,99]]
)
const start=[
 ['approach',[-84,27.739,112.375,-84,29.12,102.24]],
 ['gate',[-84,27.739,112.375,-84,27.739,102.24]],
 ['east',[-84,27.739,112.375,-80,27.421,107.03]],
 ['horn',[-84,27.739,112.375,-88,27.38,107.03]],
 ['behind',[-84,27.739,112.375,-84,27.679,127]],
 ['street',[-84,27.946,104.511,-84,27.53,90]],
 ['bunny',[-85.331,27.946,97.866,-91,27.712,97.698]],
 ['mortar',[-88.593,27.91,97.856,-90.327,27.298,97.838]],
 ['pot',[-88.919,27.89,97.508,-90.081,27.338,97.396]],
 ['dessert',[-86.927,27.9,97.847,-90,27.381,97.328]],
 ['paint',[-80.119,27.931,97.687,-77.316,27.309,97.337]],
 ['offer',[-84,28.074,92.591,-84,27.531,89.017]],
 ['altar',[-84,28.063,90.931,-84,28.813,81.82]]
]
path.length=0
path.push(...start)
path.push(['azure',[ -74.69,27.7,103.2,-74.653,28.8,101.556 ]],['hare',[-93.313,27.711,103.31,-93.343,28.637,101.556]])
const name=(process.argv.find(v=>v.startsWith('--label='))?.slice(8)||'f-cost')+(xr?'-xr':mobile?'-m':'')
const root='work/review/'+name
fs.mkdirSync(root,{recursive:true})
fs.mkdirSync('work/reports',{recursive:true})
require('./browser.cjs')(async p=>{
 const tracing=process.argv.includes('--memory')
 const session=tracing?await p.context().browser().newBrowserCDPSession():null
 const machine=async key=>{
    if(!session)return
    const {processInfo}=await session.send('SystemInfo.getProcessInfo')
    const sample=await p.evaluate(()=>{
      const gl=dev.w.renderer.getContext(),q=gl.getExtension('WEBGL_debug_renderer_info')
      const gpu=q?gl.getParameter(q.UNMASKED_RENDERER_WEBGL):null
      const canvas=[gl.drawingBufferWidth,gl.drawingBufferHeight]
      const render=dev.w.renderer.info.memory
      return {gpu,canvas,render,jsBytes:performance.memory?.usedJSHeapSize}
    })
    const data={...sample,at:Date.now(),name,key,pids:processInfo.map(q=>q.id)}
    fs.writeFileSync('work/reports/sweep-current.json',JSON.stringify(data))
    fs.appendFileSync('work/reports/'+name+'-heap.jsonl',JSON.stringify({...data,pids:undefined})+'\n')
 }
 await machine('title')
 if(xr){
    await p.waitForFunction(()=>document.body.dataset.xr==='ready')
    await p.evaluate(()=>{
       device.position.set(0,1.62,0)
       device.primaryInputMode='hand'
       device.hands.left.position.set(-.226,1.313,-.357)
       device.hands.right.position.set(.084,1.679,-.446)
    })
 }
 await p.locator('#festival').click()
 if(xr){
    await p.locator('#vrBtn').click()
    await p.waitForFunction(()=>document.body.classList.contains('vr'))
 }
 await p.evaluate(({xr,audit,frames,survey})=>{
    const {w,j,T,draw}=dev,r=w.realm
    const gl=w.renderer.getContext(),pixel=new Uint8Array(4)
    window.stack={};window.shot=null
    const poses=new Map()
    const panels=(w.panels||[]).filter(q=>q.center.distanceToSquared(new T.Vector3(-84,26,97))<625).map(q=>[q.center.toArray(),q.n.toArray(),q.u.toArray(),q.v.toArray(),q.h,q.k,!!q.silk])
    const envelope=(cam,o,g,m,q)=>{
       const ball=o.isInstancedMesh?o.boundingSphere:g.boundingSphere
       if(!ball)return
       const a=ball.clone().applyMatrix4(o.matrixWorld)
       const c=a.center
       const v=c.clone().sub(j.pos)
       q.center=c.toArray()
       q.rad=a.radius
       q.kind=[o.type,o.isInstancedMesh??false,!!g.morphAttributes.position,g.attributes.position?.usage,m.type,m.side,m.alphaTest,o.frustumCulled]
       const ids=[]
       for(let v=o;v;v=v.parent)ids.unshift(v.id)
       q.ids=ids
       const p=o.matrixWorld.elements.join()
       q.moved=poses.has(o)&&poses.get(o)!==p
       if(!poses.has(o))poses.set(o,p)
       if(v.lengthSq()>5){
         q.trace=j.pos.clone().addScaledVector(v,w.collision.cast(j.pos.x,j.pos.y,j.pos.z,v,1,0)).sub(new T.Vector3(-84,26,97)).toArray()
       }
    }
    const render=w.renderer.renderBufferDirect.bind(w.renderer)
    const lookup=audit?new Map((w.stageCells||[]).map(({o})=>[o,o.geometry])):null
    const counts=new Map(),queries=[]
    window.gather=async()=>{
       let n=0
       while(queries.some(s=>!gl.getQueryParameter(s[0],gl.QUERY_RESULT_AVAILABLE))){
          if(++n>120)throw Error('GPU sample query stalled')
          await new Promise(r=>setTimeout(r,16))
       }
       for(const [h,q] of queries){
          if(gl.getQueryParameter(h,gl.QUERY_RESULT))q.seen=(q.seen||0)+1
          gl.deleteQuery(h)
       }
       queries.length=0
       return counts.size
    }
    function inspection(o,g,q){
       if(counts.has(o))return
       counts.set(o,1)
       const full=lookup.get(o)
       if(!full||!g.index)return
       const parts=full.originalParts??full.partStarts
       const A=g.attributes.position.array,at=g.attributes.atlas?.array
       if(!parts||!at)return
       const pids=new Uint32Array(A.length/3)
       for(let k=0;k<parts.length;k++)pids.fill(k,parts[k],parts[k+1]??pids.length)
       const total=new Uint32Array(parts.length),indices=g.index.array,summary={}
       const end=Math.min(indices.length,g.drawRange.count)
       for(let k=0;k<end;k+=3)total[pids[indices[k]]]++
       for(let k=0;k<parts.length;k++){
          if(!total[k])continue
          const first=parts[k],last=parts[k+1]??pids.length
          let x=Infinity,y=x,z=x,X=-x,Y=-x,Z=-x
          for(let i=first*3;i<last*3;i+=3){
             x=Math.min(x,A[i]);X=Math.max(X,A[i])
             y=Math.min(y,A[i+1]);Y=Math.max(Y,A[i+1])
             z=Math.min(z,A[i+2]);Z=Math.max(Z,A[i+2])
          }
          const [d,r,n]=[X-x,Y-y,Z-z].sort((a,b)=>b-a)
          const key=[at[first],d<.5?'XS':d<2?'S':d<10?'M':'L',r<.1?'f':r<.42?'t':'w',last-first<=24?'box':last-first<84?'edge':last-first<300?'mid':'large'].join('/')
          summary[key]=(summary[key]||0)+total[k]
       }
       q.hist=summary
    }
    let table=null,probe=false
    w.renderer.renderBufferDirect=(cam,scene,g,m,o,group)=>{
       if(table&&o?.isMesh){
          const n=Math.min(g.drawRange.count,(g.index||g.attributes.position).count,group?.count??Infinity)/3*(o.isInstancedMesh?o.count:1)
          const breadcrumb=[]
          for(let a=o;a&&a!==w.scene;a=a.parent)if(a.name)breadcrumb.unshift(a.name)
          const layer=['sculpt','leaf','arch','light','highland'].find(k=>w.pal[k]===m)
          const id=o.id+':'+breadcrumb.join('/')+'/'+(m.name||layer||m.customProgramCacheKey().slice(0,44))
          const q=table[id]??={n:0,calls:0,dist:null,scale:0}
          if(!q.calls){
             if(!g.boundingSphere)g.computeBoundingSphere()
             const s=g.boundingSphere.clone().applyMatrix4(o.matrixWorld)
             if(probe){
                q.base=lookup.get(o)?.index.count
                q.levels=(w.ranges||[]).filter(a=>a.o===o).map(a=>[a.range,a.far.index.count])
             }
             envelope(cam,o,g,m,q)
             q.dist=Math.round(s.center.distanceTo(j.pos)*100)/100
             q.scale=Math.round(s.radius*100)/100
          }
          q.n+=Math.round(n);q.calls++
          if(probe){
             inspection(o,g,q)
             q.id=o.id;q.trans=m.transparent;q.write=m.depthWrite;q.ord=o.renderOrder
             q.batch=!!lookup.get(o)
             if(lookup.get(o)?.boundingBox){
                const b=lookup.get(o).boundingBox.clone().applyMatrix4(o.matrixWorld)
                q.box=[b.min.toArray(),b.max.toArray()].map(a=>a.map(x=>+x.toFixed(2)))
             }
             const h=gl.createQuery()
             gl.beginQuery(gl.ANY_SAMPLES_PASSED,h)
             const result=render(cam,scene,g,m,o,group)
             gl.endQuery(gl.ANY_SAMPLES_PASSED)
             queries.push([h,q])
             return result
          }
       }
       return render(cam,scene,g,m,o,group)
    }
    let request
    function cycle(ms,frame){
       if(!request)return
       const {key,i,n,resolve,reject}=request
       try{
          if(xr){
             if(!frame||!w.vr.collect(frame,1/60))return
          }
          if(!i){
             if(key==='setup'){
                j.t=31.126;j.pos.set(-84.018,28.053,90.983);j.pitch=j.goalPitch=xr?0:.052;j.yaw=j.goalYaw=0
                r.obtain('buns');r.obtain('offering')
                j.t+=2.754
                if(!w.marketRite.ignite(null))throw Error('diag activation')
             }else if(Array.isArray(n)){
                const [x,y,z,X,Y,Z]=n
                j.pos.set(x,y,z);j.yaw=j.goalYaw=Math.atan2(X-x,z-Z)
                j.pitch=j.goalPitch=xr?0:Math.atan2(Y-y,Math.hypot(X-x,Z-z))
                j.t=51.32
                if(xr)w.vr.realign(j.yaw)
             }else{
                j.t=33.88+n
             }
          }
          const capture=i===frames
          table=capture?{}:null
          probe=capture&&audit&&(key==='seal'||(survey&&Array.isArray(n)))
          if(probe)counts.clear()
          const start=performance.now()
          const actual=draw()
          gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          if(i>=5&&!capture)request.run.push(+(performance.now()-start).toFixed(2))
          if(capture){
             const inf=actual,eyes=w.renderer.xr.getCamera()?.cameras?.length||0
             stack[key]={panels,detail:{...w.farProps},cs:w.collision.stats,table,run:request.run,focus:w.lastSiteFocus,merged:(w.horizonGroups||[]).reduce((v,b)=>v+b.memory,0),ms:performance.now()-start,calls:inf.calls,n:inf.triangles,eyes,programs:w.renderer.info.programs.length,cam:j.pos.toArray(),error:gl.getError()}
             shot=w.renderer.domElement.toDataURL('image/jpeg',.973).split(',')[1]
             table=null;request=null;resolve()
          }else{
             request.i++
             if(!xr)requestAnimationFrame(cycle)
          }
       }catch(e){request=null;reject(e.stack)}
    }
    window.inspectPose=(key,n)=>new Promise((resolve,reject)=>{
       if(xr){const [u,h,v,tx,ty,tz]=Array.isArray(n)?n:[0,0,0,0,0,1],a=.5*Math.atan2(ty-h,Math.hypot(u-tx,v-tz));device.quaternion.set(Math.sin(a),0,0,Math.cos(a))}
       request={key,i:0,n,resolve,reject,run:[]}
       if(!xr)requestAnimationFrame(cycle)
    })
    if(xr)w.renderer.setAnimationLoop(cycle)
 },{xr,audit,frames,survey})
 for(const [key,n] of path){
    await machine(key)
    const {item,data}=await p.evaluate(async([key,n])=>{await inspectPose(key,n);await gather();return {item:stack[key],data:shot}},[key,n])
    assert(!item.error&&(!xr||item.eyes===2))
    fs.writeFileSync(root+'/'+key+'.jpg',Buffer.from(data,'base64'))
    const q=Object.entries(item.table).sort((a,b)=>b[1].n-a[1].n).slice(0,key==='seal'?17:2)
    console.log(key,item.n,item.calls,item.programs,q.map(([k,a])=>k.slice(0,48)+' '+Math.round(a.n/1000)+'k @'+a.dist).join(' | '))
 }
 const details=await p.evaluate(()=>stack)
 fs.writeFileSync('work/reports/'+name+'.json',JSON.stringify(details,null,1))
 if(session){await machine('finished');await session.detach()}
 if(xr)await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
},{width:xr?2016:mobile?393:1920,height:xr?1104:mobile?852:1080,secure:xr,mobile,init:xr?require('./rig.cjs'):''})
