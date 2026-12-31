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
 ['palace',0,7,36,0,6.37,-2],['front',0,8.983,5.213,0,8.665,.83],['entrance',.005,10.944,2.546,0,10.84,-6.9],
 ['room',.073,10.917,-.139,.037,10.444,-4.37],['book',.00539,10.92237,-2.13,.00539,10.16,-4.16],
 ['brush',-.179,10.667,-3.126,.124,10.12,-4.13],['plum',-1.264,10.993,-2.992,-1.417,10.99,-4.235],
 ['west',-2.246,10.931,-5.65,-2.246,10.958,-7.891],['east',2.246,10.931,-5.65,2.246,10.958,-7.891],
 ['bronze',1.196,10.51,-3.564,1.437,10.306,-4.254],['vase',-1.342,10.537,-3.544,-1.363,10.448,-4.225],
 ['rear',-.496,10.91,-6.12,0,10.365,-4.112],['seat',-.768,10.282,-2.274,-.55,9.415,-2.901],
 ['lamp',-.763,10.678,-3.53,-.941,10.389,-4.438],['evening',.073,10.917,-.139,.037,10.444,-4.37,true],
 ['unlit',.00539,10.92237,-2.954,.295,10.22,-4.17,true,3.275,0],['growing',.00539,10.92237,-2.954,.295,10.22,-4.17,true,1.015,0],
 ['close',.295,10.484,-3.458,.295,10.246,-4.156,true,4.05,3],['lit',.00539,10.92237,-2.954,.295,10.22,-4.17,true,5.3,15],
 ['river',.295,10.484,-3.458,.295,10.246,-4.156,true,5.3,15],['return',.17,10.922,-1.39,0,10.912,1.37,true,11.6,15]
]
const C=Math.cos(.265),S=Math.sin(.265)
const world=(x,h,z)=>[32+C*x-S*z,33+h,-91+S*x+C*z]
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
    const gl=w.renderer.getContext(),pixel=new Uint8Array(4)
    window.stack={};window.shot=null
    if(survey)for(const r of w.kilnRoof.lots){
       const b=r.bed
       if(b.parent.name!=='天阙宫')continue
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
          const id=o.id+':'+breadcrumb.join('/')+'/'+(m.name||layer||m.customProgramCacheKey().slice(0,44))
          const q=table[id]??={n:0,calls:0,dist:null,scale:0}
          if(!q.calls){
             if(!g.boundingSphere)g.computeBoundingSphere()
             const s=g.boundingSphere.clone().applyMatrix4(o.matrixWorld)
             if(probe){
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
                r.marks.delete('annals')
                if(t>=0)r.marks.set('annals',j.t-t)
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
          draw()
          gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          if(i>=5&&!capture)request.run.push(+(performance.now()-start).toFixed(2))
          if(capture){
             const inf=w.renderer.info.render,eyes=w.renderer.xr.getCamera()?.cameras?.length||0
             stack[key]={table,run:request.run,focus:w.lastSiteFocus,merged:(w.horizonGroups||[]).reduce((v,b)=>v+b.memory,0),ms:performance.now()-start,calls:inf.calls,n:inf.triangles,eyes,programs:w.renderer.info.programs.length,cam:j.pos.toArray(),error:gl.getError()}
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
