// Fixed lab views for post-culling triangle diagnostics. This deliberately
// controls camera and time, separate from the cold-start action tests.
'use strict'
const fs=require('fs'),assert=require('node:assert/strict')
const xr=process.argv.includes('--xr'),mobile=process.argv.includes('--mobile')
const survey=process.argv.includes('--survey')
const audit=survey||process.argv.includes('--audit')
const sweep=process.argv.includes('--sweep')
const frames=process.argv.includes('--bench')?36:2
const local=[
 ['bay',-13.218,11.03,23.3,0,3.48,0],['stair',0,1.811,10,0,3.67,-.73],['down',3.494,1.173,7.399,3.464,-.431,5.171],
 ['pearl',3.371,1.757,6.938,3.462,1.849,6.095],['rising',.51,1.811,5.78,0,5.17,-.73,false,1.12],['under',.181,1.91,1.143,0,6.331,-.73,false,3],
 ['west',-.1,1.91,.128,-8.8,1.47,-.183,false,3],['bridge',-5.233,1.807,-.12,-10.857,1.95,-.428,false,3],
 ['small',-10.857,1.869,.091,-10.857,1.46,-1.583,false,3],['dial',-10.537,1.77,-.142,-10.857,1.56,-1.583,true,3],
 ['pin',-10.983,1.893,-.824,-10.857,1.674,-1.583,true,3],['floor',-10.857,1.61,.188,-10.857,.219,.086,false,3],
 ['spring',-10.857,6.04342,.09,-11.008,5.76242,-1.521,false,0,0],
 ['peach',-10.857,6.04342,.09,-11.008,5.76242,-1.521,false,0,1],
 ['vase',-10.129,5.51842,-.893,-10.18,5.35542,-1.467,false,0,1],
 ['summer',-10.857,9.85752,.09,-11.008,9.57652,-1.334,true,0,3],
 ['across',-4.42,1.807,-.43,10.857,1.02,-.339,false,3,3],
 ['east',10.857,1.869,.091,10.857,1.46,-1.684,false,3,3],
 ['book',11.187,1.44,-.693,11.118,1.028,-1.667,false,3,3],
 ['autumn',10.857,6.04342,.09,10.706,5.76242,-1.521,true,0,7],
 ['winter',10.857,9.85752,.09,10.706,9.57652,-1.334,true,0,15],
 ['south',.438,1.91,-1.213,0,1.02,9.888,true,3,15],
 ['home',.031,1.832,16.789,.014,3.697,-.16,true,0,15]
]
const world=(x,h,z)=>[89+x,22+h,-30+z]
const path=local.map(([key,x,h,z,a,b,c,n=false,t=-1,mask=0])=>[key,[...world(x,h,z),...world(a,b,c),n,t,mask]])
const name=(process.argv.find(v=>v.startsWith('--label='))?.slice(8)||'f-cost')+(xr?'-xr':mobile?'-m':'')
const root='work/review/'+name
fs.mkdirSync(root,{recursive:true})
fs.mkdirSync('work/reports',{recursive:true})
require('./browser.cjs')(async p=>{
 if(survey)p.on('console',m=>{if(m.text().startsWith('TILE'))console.log(m.text())})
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
    j.warp(3)
    const gl=w.renderer.getContext(),pixel=new Uint8Array(4)
    window.stack={};window.shot=null
    if(survey)for(const r of w.kilnRoof.lots){
       const b=r.bed
       if(b.parent.name!=='摘星楼')continue
       const bb=b.boundingBox.clone().applyMatrix4(b.matrix)
       console.log('TILE',JSON.stringify([b.id,b.name,bb.min.toArray(),bb.max.toArray(),r.ends?.map(q=>q.id),r.normal.toArray(),r.center.toArray()]))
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
          const t=w.renderer.getRenderTarget()?.texture?.name||''
          const flat=t.endsWith('倒影')?'*':''
          const id=flat+o.id+':'+breadcrumb.join('/')+'/'+(m.name||layer||m.customProgramCacheKey().slice(0,44))
          const q=table[id]??={n:0,calls:0,dist:null,scale:0}
          if(!q.calls){
             if(!g.boundingSphere)g.computeBoundingSphere()
             const s=g.boundingSphere.clone().applyMatrix4(o.matrixWorld)
             if(probe){
                const g0=lookup.get(o)
                if(g0?.boundingBox){
                   const box=g0.boundingBox.clone().applyMatrix4(o.matrixWorld)
                   q.centre=box.getCenter(new T.Vector3()).toArray().map(v=>+v.toFixed(2))
                   q.size=box.getSize(new T.Vector3()).toArray().map(v=>+v.toFixed(2))
                }
                q.tag=t
                q.base=lookup.get(o)?.index.count
                q.levels=(w.ranges||[]).filter(a=>a.o===o).map(a=>[a.range,a.far.index.count])
             }
             q.dist=Math.round(s.center.distanceTo(j.pos)*100)/100
             q.scale=Math.round(s.radius*100)/100
          }
          q.n+=Math.round(n);q.calls++
          if(probe){
             inspection(o,g,q)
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
                const [night,t,mask]=n.slice(6)
                w.sky.set(night,0)
                r.marks.set('annals',-555)
                if(mask===15)r.marks.set('year',-100)
                else r.marks.delete('year')
                if(w.starPassage){
                   const f=w.starPassage.update,p=new T.Vector3(89,23.81,-21)
                   f(p,0,true)
                   for(let k=0;k<Math.round(t*120);k++)f(p,1/120,false)
                }
                for(let k=0;k<4;k++){
                   if((mask>>k)&1)r.marks.set('season-'+k,-1000)
                   else r.marks.delete('season-'+k)
                }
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
             stack[key]={table,run:request.run,focus:w.lastSiteFocus,merged:(w.horizonGroups||[]).reduce((v,b)=>v+b.memory,0),ms:performance.now()-start,calls:inf.calls,n:inf.triangles,eyes,programs:w.renderer.info.programs.length,cam:j.pos.toArray(),error:gl.getError()}
             stack[key].shade=[w.starScreen?.skips,w.starScreen?.hits,w.starScreen?.tiles];stack[key].pose=[...j.pos.toArray(),j.yaw,j.pitch,j.t,w.dark.value]
             stack[key].mats=xr?w.renderer.xr.getCamera().cameras.map(c=>c.matrixWorld.toArray()):[w.eye.matrixWorld.toArray()]
             shot=w.renderer.domElement.toDataURL('image/jpeg',.973).split(',')[1]
             table=null;request=null;resolve()
          }else{
             request.i++
             if(!xr)requestAnimationFrame(cycle)
          }
       }catch(e){request=null;reject(e.stack)}
    }
    window.inspectPose=(key,n)=>new Promise((resolve,reject)=>{
       request={key,i:0,n,resolve,reject,run:[]}
       if(!xr)requestAnimationFrame(cycle)
    })
    if(xr)w.renderer.setAnimationLoop(cycle)
 },{xr,audit,frames,survey})
 for(const [key,n] of path){
    await machine(key)
    if(xr&&Array.isArray(n))await p.evaluate(([x,h,z,a,b,c])=>{
       const q=.5*Math.atan2(b-h,Math.hypot(a-x,c-z));device.quaternion.set(Math.sin(q),0,0,Math.cos(q))
    },n)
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
