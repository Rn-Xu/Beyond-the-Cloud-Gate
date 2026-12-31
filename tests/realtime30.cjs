// Public build cadence at the festival entrance with its normal animation,
// adaptive resolution and hand visuals. Do not replace requestAnimationFrame,
// read pixels, change poses, capture via CDP, or count film frames as timings.
'use strict'
const assert=require('node:assert/strict'),fs=require('fs'),run=require('./browser.cjs')
const mobile=process.argv.includes('--mobile'),xr=process.argv.includes('--xr')
const tag=process.argv.find(a=>a.startsWith('--label='))?.slice(8)||'pulse'
const file=process.env.PROD_FILE||'production/index.html'
const width=xr?2016:mobile?393:1920,height=xr?1104:mobile?852:1080
assert(!(xr&&mobile))
const key=tag+(xr?'-xr':mobile?'-m':'')
fs.mkdirSync('work/reports',{recursive:true})
run(async p=>{
  const meta=await p.evaluate(()=>{
     const canvas=document.getElementById('scene')
     const gl=canvas.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
     return {debug:typeof window.dev,gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),agent:navigator.userAgent}
  })
  assert.equal(meta.debug,'undefined')
  if(xr){
     await p.waitForFunction(()=>document.body.dataset.xr==='ready')
     await p.evaluate(()=>{
        device.position.set(0,1.62,0)
        device.primaryInputMode='hand'
        device.hands.left.position.set(-.226,1.274,-.357)
        device.hands.right.position.set(.226,1.281,-.458)
        const request=navigator.xr.requestSession.bind(navigator.xr)
        navigator.xr.requestSession=async(...a)=>{
           const session=await request(...a)
           window.observedSession=session
           return session
        }
     })
  }
  if(mobile)await p.locator('#festival').tap()
  else await p.locator('#festival').click()
  await p.waitForFunction(()=>document.getElementById('region').textContent.trim()==='鳌背集')
  if(xr){
     await p.locator('#vrBtn').click()
     await p.waitForFunction(()=>document.body.classList.contains('vr')&&!!window.observedSession)
  }
  const report=await p.evaluate(xr=>new Promise((resolve,reject)=>{
      const clock=xr?window.observedSession:window
      const canvas=document.getElementById('scene')
      const gaps=[],resize=[],warmup=4000,duration=15000
      const init=performance.now()
      let first=null,last=null,oldWidth=-1,oldHeight=-1,views=0,space
      const fail=setTimeout(()=>reject(Error('Frame timeout at '+gaps.length)),40000)
      function next(t,frame){
         const now=performance.now()
         if(now-init<warmup){clock.requestAnimationFrame(next);return}
         if(first===null)first=now
         if(last!==null)gaps.push(+(now-last).toFixed(3))
         last=now
         const layer=xr&&clock.renderState.baseLayer
         const width=xr?layer.framebufferWidth:canvas.width
         const height=xr?layer.framebufferHeight:canvas.height
         if(oldWidth!==width||oldHeight!==height){
             oldWidth=width;oldHeight=height
             resize.push({at:gaps.length,width,height})
         }
         if(xr&&!views)views=frame.getViewerPose(space)?.views.length||0
         if(now-first<duration){clock.requestAnimationFrame(next);return}
         clearTimeout(fail)
         resolve({warmup,elapsed:+(now-first).toFixed(3),views,resize,gaps,region:document.querySelector('#region').textContent,
           goal:document.querySelector('#next').textContent,xrLog:window.xrLog||[]})
      }
      if(xr)clock.requestReferenceSpace('local-floor').then(v=>{space=v;clock.requestAnimationFrame(next)},reject)
      else clock.requestAnimationFrame(next)
  }),xr)
  const {elapsed,gaps,views,resize,region,goal}=report
  assert.equal(views,xr?2:0)
  assert.equal(region,'鳌背集')
  assert(!report.xrLog.length&&gaps.length>30&&resize.length&&resize[0].width>0)
  const sorted=gaps.slice().sort((a,b)=>a-b)
  const q=n=>sorted[Math.floor(n*(sorted.length-1))]
  const result={key,width,height,elapsed,region,goal,views,resize,hz:+(gaps.length*1000/elapsed).toFixed(2),n:gaps.length,
     p50:q(.5),p95:q(.95),p99:q(.99),peak:q(1),over72:gaps.filter(g=>g>1000/72).length}
  console.log(result)
  fs.writeFileSync('work/reports/'+key+'.json',JSON.stringify({...meta,...report,...result},null,2))
},{file,q:'',width,height,mobile,secure:xr,init:xr?require('./rig.cjs'):''}).catch(e=>{console.error(e);process.exitCode=1})
