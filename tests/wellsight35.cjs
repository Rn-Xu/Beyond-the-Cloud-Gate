'use strict'
// Off-screen checks for the lift shaft relief. The shipped game always
// runs its own culling. Only between two control draws skip the one named
// mesh at the draw-call boundary. This is a visibility diagnostic.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const xr=process.argv.includes('--xr'),mobile=process.argv.includes('--mobile')
const file=process.env.LAB_FILE||'work/lab.html',run=require('./browser.cjs')
const name=process.argv.find(a=>a.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_-]+$/.test(name||'')&&!(xr&&mobile))
const tag=name+(xr?'-xr':mobile?'-m':''),dir='work/review/'+tag,out='work/reports/'+tag+'.json'
const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
fs.mkdirSync('work/review',{recursive:true});fs.mkdirSync('work/reports',{recursive:true});fs.mkdirSync(dir)
assert(!fs.existsSync(out))
const data={page:sha(fs.readFileSync(file)),test:sha(fs.readFileSync(__filename)),xr,mobile,views:[],pictures:{},ok:false}
const save=()=>fs.writeFileSync(out,JSON.stringify(data))
run(async p=>{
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
 const header=await p.evaluate(xr=>{
    const {j,w,draw,T}=dev,{renderer,lens,tideWell}=w,o=tideWell.art
    o.updateWorldMatrix(true,false)
    const {x,y,z}=new T.Vector3().setFromMatrixPosition(o.matrixWorld)
    const H=tideWell.H,gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
    const getSize=()=>[gl.drawingBufferWidth,gl.drawingBufferHeight]
    let pending=null,skip=false,active=false,calls=0,triangles=0
    const original=renderer.renderBufferDirect.bind(renderer)
    // Probe the ordinary opaque draw and again after every opaque has
    // filled the depth buffer of that very eye. Doing this immediately
    // before transparency also works with multisample resolve on desktop.
    // Reuse the exact shader and viewport. Never write colour or depth a
    // second time. This can overestimate visibility behind transparent
    // objects, so also save the independent subtraction and repeat.
    let probing=false
    const queue=[],open=new Map()
    function issue(a,k){
       const h=gl.createQuery()
       a[k]=h
       gl.beginQuery(gl.ANY_SAMPLES_PASSED,h)
       try{return original(...a.args)}finally{gl.endQuery(gl.ANY_SAMPLES_PASSED)}
    }
    function replay(camera){
       const a=open.get(camera)
       if(!a)return
       const [cam,s,g,m]=a.args
       if(!m.depthWrite||!m.depthTest||m.depthFunc!==T.LessEqualDepth||m.transparent)throw Error('unexpected material')
       const opaque=o.modelViewMatrix.clone(),norm=o.normalMatrix.clone()
       o.modelViewMatrix.copy(a.mv);o.normalMatrix.copy(a.nm)
       try{
          m.colorWrite=m.depthWrite=false
          issue(a,'later')
       }finally{
          m.colorWrite=m.depthWrite=true
          o.modelViewMatrix.copy(opaque);o.normalMatrix.copy(norm)
          open.delete(camera)
       }
    }
    async function collect(){
       const waited=performance.now()
       gl.flush()
       const result=[]
       for(const row of queue){
          const a=[]
          for(const h of [row.thenDraw,row.later]){
             if(!h)throw Error('missing query')
             while(!gl.getQueryParameter(h,gl.QUERY_RESULT_AVAILABLE)){
                if(performance.now()-waited>8000)throw Error('query timeout')
                await new Promise(res=>setTimeout(res,4))
             }
             const flag=gl.getQueryParameter(h,gl.QUERY_RESULT)
             // ANGLE returns 0/1 on this configuration. Accept the WebGL
             // Boolean representation as well. Null is never a negative.
             if(![0,1,false,true].includes(flag))throw Error('invalid query result')
             a.push(!!flag)
             gl.deleteQuery(h)
          }
          result.push(a)
       }
       queue.length=0
       if(gl.getError())throw Error('query GL')
       return result
    }
    renderer.renderBufferDirect=(camera,s,g,m,object,group)=>{
       if(probing&&m.transparent&&open.has(camera))replay(camera)
       if(object===o&&active){
          calls++;triangles+=Math.min(g.drawRange.count,g.index.count,group?.count??Infinity)/3
          if(skip)return
          if(probing){
             if(open.has(camera))throw Error('duplicate eye')
             const a={args:[camera,s,g,m,object,group],mv:o.modelViewMatrix.clone(),nm:o.normalMatrix.clone()}
             open.set(camera,a);queue.push(a)
             return issue(a,'thenDraw')
          }
       }
       return original(camera,s,g,m,object,group)
    }
    const bytes=()=>new Uint8Array(getSize().reduce((a,b)=>a*b,4))
    const a=bytes(),b=bytes(),c=bytes(),one=new Uint8Array(4)
    function shot(disabled,target){
       calls=triangles=0;skip=disabled;active=true
       const start=performance.now()
       try{lens.picture()}finally{active=skip=false}
       if(target)gl.readPixels(0,0,...getSize(),gl.RGBA,gl.UNSIGNED_BYTE,target)
       else gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,one)
       const elapsed=performance.now()-start
       const error=gl.getError()
       if(error)throw Error('GL '+error)
       return [calls,triangles,elapsed]
    }
    const compare=(a,b)=>{
       const [width,height]=getSize()
       let strong=0,n=0,worst=0,visible=0,sum=0,l=0,r=0,minX=width,maxX=-1,minY=height,maxY=-1
       const A=new Uint32Array(a.buffer),B=new Uint32Array(b.buffer)
       for(let i=0;i<A.length;i++){
          if(A[i]===B[i])continue
          const d=4*i,y=height-1-Math.floor(i/width),x=i%width
          const m=Math.max(Math.abs(a[d]-b[d]),Math.abs(a[d+1]-b[d+1]),Math.abs(a[d+2]-b[d+2]))
          if(!m)continue
          n++;if(m>2)visible++;if(m>32)strong++
          if(xr){if(x<width/2)l++;else r++}
          sum+=m
          if(m>worst)worst=m
          minX=Math.min(minX,x);minY=Math.min(minY,y)
          maxX=Math.max(maxX,x);maxY=Math.max(maxY,y)
       }
       return {strong,n,worst,visible,sum,eyes:xr?[l,r]:null,box:n?[minX,minY,maxX,maxY]:null}
    }
    const shots=['front','south','inside','high','low','side','angle7','angle127','angle187','angle241']
    function ready(q){
       const [px,py,pz,X,Y,Z]=q.cam
       j.pos.set(px,py,pz)
       j.yaw=j.goalYaw=Math.atan2(X-px,pz-Z)
       j.pitch=j.goalPitch=xr?0:Math.atan2(Y-py,Math.hypot(X-px,Z-pz))
       j.t=51.32
       if(xr)w.vr.realign(j.yaw)
    }
    function cycle(ms,frame){
       if(!pending)return
       const {resolve,reject,view}=pending
       try{
          if(xr&&(!frame||!w.vr.collect(frame,1/60)))return
          if(!pending.started)ready(view)
          draw()
          if(++pending.started<3){
             if(!xr)requestAnimationFrame(cycle)
             return
          }
          const [width,height]=getSize()
          if(width*height*4!==a.length)throw Error('Target size changed')
          const warm=shot(false,null)
          probing=true
          const before=shot(false,a)
          probing=false
          if(open.size)throw Error('no transparent pass for this eye')
          const off=shot(true,b)
          probing=true
          const after=shot(false,c)
          probing=false
          if(open.size)throw Error('missing second depth replay')
          const diff=compare(a,b),control=compare(a,c)
          const seen=new Uint32Array(c.buffer)
          const result={...view,actual:(xr?w.vr.viewpoint:w.eye.position).toArray(),eyeCount:xr?renderer.xr.getCamera().cameras.length:1,
             calls:before[0],triangles:before[1],counts:[warm,off,after].map(v=>v.slice(0,2)),diff,control,
             signal:seen.some(v=>v!==seen[0]),focus:w.lastSiteFocus,distance:Math.hypot(j.pos.x-x,j.pos.y-y,j.pos.z-z)}
          if(shots.includes(view.key))result.photo=renderer.domElement.toDataURL('image/jpeg',.982).split(',')[1]
          if(view.pair){
             const timings={draw:[],skip:[]}
             for(let i=0;i<16;i++)for(const k of [false,true,true,false]){
                const r=shot(k,null)
                if(i>=2)timings[k?'skip':'draw'].push(+r[2].toFixed(3))
             }
             result.timings=timings
          }
          pending=null
          collect().then(q=>resolve({...result,query:q.slice(0,before[0]),repeat:q.slice(before[0])}),reject)
       }catch(e){pending=null;reject(e)}
    }
    if(xr)renderer.setAnimationLoop(cycle)
    window.testWell=q=>new Promise((resolve,reject)=>{
       pending={view:q,resolve,reject,started:0}
       if(!xr)requestAnimationFrame(cycle)
    })
    return {x,y,z,H,object:o.name,screen:getSize(),lod:w.ranges.filter(q=>q.o===o).map(q=>[q.range,q.far.index.count/3,q.sceneRange]),adapter:gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)}
 },xr)
 Object.assign(data,{header})
 const {x,y,z,H}=header
 assert(header.object.includes('四面海天图'))
 const views=[],add=(key,cam,pair=false,ring=null)=>views.push({key,cam,pair,ring})
 const at=(dx,h,dz,dy=H*.5)=>[x+dx,y+h,z+dz,x,y+dy,z]
 add('front',[23,37,-58,32,39,-91],true)
 add('south',[4,35,-131,-3,7,12],true)
 add('inside',at(0,H*.51,.045),true)
 add('high',at(.27,H+.439,.63,.12*H))
 add('low',at(-.25,-.461,.64,.96*H))
 add('side',at(0,H*.5,19),true)
 for(const distance of [8,19,35,48])for(const height of [-7,-1.8,H*.5,H+1.8,H+7]){
    for(let i=0;i<12;i++){
       const u=i*Math.PI/6
       add('angle'+views.length,at(distance*Math.sin(u),height,distance*Math.cos(u)),false,[distance,height,i])
    }
 }
 for(let v of views){
   const r=await p.evaluate(async q=>window.testWell(q),v)
   if(r.photo){
      const b=Buffer.from(r.photo,'base64')
      data.pictures[r.key]=sha(b)
      fs.writeFileSync(dir+'/'+r.key+'.jpg',b);delete r.photo
   }
   if(!r.ring)console.log(r.key,'calls',r.calls,'triangles',r.triangles,'changed pixels',r.diff.n,'repeat',r.control.n,'depth',r.query,'dim',header.screen)
   data.views.push(r)
   if(data.views.length%12===0)save()
 }
 if(xr)await p.evaluate(()=>dev.w.renderer.xr.getSession().end())
 const stats={}
 for(const q of data.views){
    const key=q.ring?String(q.ring[0]):q.key
    const v=stats[key]??={total:0,sent:0,rgbOver32:0,changed:0,max:0,early:0,late:0,peak:0}
    v.total++;if(q.calls)v.sent++
    if(q.diff.strong)v.rgbOver32++
    if(q.query.some(d=>d[0]))v.early++
    if(q.query.some(d=>d[1]))v.late++
    v.peak=Math.max(v.peak,q.control.worst)
    if(q.control.n)v.changed++
    v.max=Math.max(v.max,q.diff.strong)
 }
 data.stats=stats;save()
 console.table(stats)
 assert.equal(data.views.length,246)
 assert.equal(views.length,data.views.length)
 assert(data.views.every(q=>q.eyeCount===(xr?2:1)&&q.signal))
 assert(data.views.every(q=>q.counts.every(([n,t])=>n===q.calls&&t===q.triangles)))
 assert(data.views.every(q=>q.query.length===q.calls&&q.query.every(([a,b])=>typeof a==='boolean'&&typeof b==='boolean'&&(a||!b))))
 // Whole-frame RGB changes are retained separately. In particular the
 // angle75 and angle78 control pixels vary even with the object present.
 // Pass/fail depends on repeatable depth, with a near positive control
 // and a far negative control. Never use a colour threshold to allow culling.
 for(const v of data.views)assert.deepEqual(v.query,v.repeat,v.key)
 assert(data.views[0].query.every(([a,b])=>!a&&!b),'front samples')
 assert(data.views.slice(0,2).every(q=>!q.query.some(([a,b])=>b)),'far depth')
  assert(data.views[2].query.length===(xr?2:1)&&data.views[2].query.every(([a,b])=>a&&b))
 assert(stats.inside.max>3000,'Near-field positive control missing')
 // Compare to the fixed-view census. Portrait crops the entire lift
 // from the south view. Do not count an already culled mesh as a gain.
 assert.deepEqual(data.views.slice(0,2).map(a=>a.triangles),xr?[373952,178464]:mobile?[73512,0]:[186976,186976])
 assert.deepEqual([stats.front.sent,stats.south.sent],[1,mobile?0:1])
 data.ok=true;save()
 console.log('PASS',tag,header.object,header.screen)
},{file,width:xr?2016:mobile?393:1920,height:xr?1104:mobile?852:1080,secure:xr,mobile,init:xr?require('./rig.cjs'):''})
.catch(e=>{save();console.error(e);process.exitCode=1})
