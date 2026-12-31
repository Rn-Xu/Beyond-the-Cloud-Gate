// A measured first entry and two full turns at the fair gate. Change
// only the simulated head, no direct application state or camera writes.
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto')
const tag=process.argv.find(k=>k.startsWith('--label='))?.slice(8)||'scan'
const scan=process.argv.includes('--images')
const file=process.env.LAB_FILE||'work/lab.html'
const dir='work/review/'+tag
fs.mkdirSync(dir,{recursive:true});fs.mkdirSync('work/reports',{recursive:true})
require('./browser.cjs')(async p=>{
   await p.waitForFunction(()=>document.body.classList.contains('ready')&&document.body.dataset.xr==='ready')
   const ready=await p.evaluate(()=>{
      const {w}=dev,gl=w.renderer.getContext(),u=gl.getExtension('WEBGL_debug_renderer_info')
      device.position.set(0,1.62,0)
      device.primaryInputMode='hand'
      device.hands.left.position.set(-.226,1.313,-.357)
      device.hands.right.position.set(.226,1.353,-.458)
      return {time:performance.now(),gpu:u&&gl.getParameter(u.UNMASKED_RENDERER_WEBGL),programs:w.renderer.info.programs.length}
   })
   await p.locator('#festival').click()
   await p.locator('#vrBtn').click()
   await p.waitForFunction(()=>document.body.classList.contains('vr'))
   const coverage=process.argv.includes('--coverage')
   if(coverage)await require('./wingpixels30.cjs')(p)
   const results=await p.evaluate(async capture=>{
      const {j,w,draw,blocked,T}=dev,r=w.renderer
      const gl=r.getContext(),scratch=new Uint8Array(4),shots=[],entered=performance.now()
      const points=48,trace=[]
      let k=0,started=false
      await new Promise((resolve,reject)=>{
         r.setAnimationLoop((ms,frame)=>{
            if(!frame||k>points*2)return
            try{
              const begin=performance.now()
              const input=w.vr.collect(frame,1/60)
              if(!input||!w.cursors.left.hand.root.visible)return
              const prev=r.info.programs.length
              j.advance(1/60,input)
              const moved=performance.now()
              draw()
              const rendered=performance.now()
              gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,scratch)
              const now=performance.now()
              const eyes=r.xr.getCamera().cameras
              const view=new T.Vector3()
              eyes[0].getWorldDirection(view)
              trace.push({step:k,at:now,logic:moved-begin,render:rendered-moved,read:now-rendered,ms:now-begin,
                 programs:r.info.programs.length,added:r.info.programs.length-prev,
                 calls:r.info.render.calls,triangles:r.info.render.triangles,eyes:eyes.length,view:view.toArray(),
                 hit:!!blocked(w,...j.pos.toArray(),true),error:gl.getError()})
              if(capture&&k>points&&k%6===0)shots.push([k,r.domElement.toDataURL('image/jpeg',.971).split(',')[1]])
              window.verifyFins?.(k)
              if(k++===points*2){resolve();return}
              const a=k*Math.PI/points
              device.quaternion.set(0,Math.sin(a),0,Math.cos(a))
            }catch(e){reject(e)}
         })
      })
      const errors=xrLog
      await r.xr.getSession().end()
      return {trace,entered,shots,errors,mask:window.finPixels}
   },scan)
   const {trace,entered,shots,errors}=results
   for(let [i,b] of shots)fs.writeFileSync(dir+'/'+i+'.jpg',Buffer.from(b,'base64'))
   function stats(t){
      const ms=t.map(q=>q.ms).sort((a,b)=>a-b)
      return {frames:ms.length,added:t.reduce((n,v)=>n+v.added,0),p50:ms[ms.length>>1],p95:ms[Math.floor(ms.length*.95)],max:ms.at(-1),over100:ms.filter(v=>v>100).length}
   }
   const entry={ready,entered,first:trace[0].at,programs:trace[0].programs,initial:stats(trace.slice(1,49)),repeat:stats(trace.slice(49)),turn:trace[48].at}
   fs.writeFileSync('work/reports/'+tag+'.json',JSON.stringify({sha:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),entry,trace,errors,mask:results.mask},null,1))
   console.log('First view and yaw',JSON.stringify(entry))
   if(coverage){
      console.log('Stereo reference draw',JSON.stringify(results.mask).slice(0,620))
      assert(results.mask.compared>40&&results.mask.frames===97)
      assert.equal(results.mask.errors.length,0)
   }
   assert(!errors.length&&trace.length===97)
   assert(trace.every(q=>!q.hit&&q.eyes===2&&!q.error))
   assert([1,2].every(r=>trace.filter(t=>t.step>48*(r-1)&&t.step<=48*r).every((s,i,a)=>i===0||s.view[0]*a[i-1].view[0]+s.view[2]*a[i-1].view[2]>.94)))
   assert(Math.abs(trace[12].view[0])>.98&&Math.abs(trace[24].view[2])>.98)
},{width:2016,height:1104,secure:true,init:require('./rig.cjs')})
