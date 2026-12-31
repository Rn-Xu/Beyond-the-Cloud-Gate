'use strict'
// Supplemental DOM and draw-call instrumentation on a real build in IWER.
// Use turnpace35 for uninstrumented time measurements. Do not interpret
// this probe's callback count as a frame rate.
const fs=require('node:fs'),assert=require('node:assert/strict')
const run=require('./browser.cjs'),rig=require('./rig.cjs')
const hash=f=>require('node:crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const tag=process.argv.find(k=>k.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_-]+$/.test(tag||''))
const file=process.env.PROD_FILE||'production/index.html'
const target='work/reports/'+tag+'.json'
fs.mkdirSync('work/reports',{recursive:true})
assert(!fs.existsSync(target),'Choose a fresh label')
function observe(){
   const selection='#atlas,#goal,#tools button,#actions button,#keys,#stoop,#pad,#height button'
   let part='initial'
   const counters={}
   const set=key=>{
      part=key
      counters[part]={queries:0,bounds:0,controlBounds:0,resizes:0,resizedControls:0}
   }
   set(part)
   const query=Document.prototype.querySelectorAll
   Document.prototype.querySelectorAll=function(k){
      if(k===selection)counters[part].queries++
      return query.apply(this,arguments)
   }
   const measure=Element.prototype.getBoundingClientRect
   Element.prototype.getBoundingClientRect=function(){
      const c=counters[part];c.bounds++
      if(this.matches(selection))c.controlBounds++
      return measure.apply(this,arguments)
   }
   const Base=window.ResizeObserver
   if(Base)window.ResizeObserver=class extends Base{
      constructor(cb){
         super(function(list,self){
            const c=counters[part];c.resizes++
            for(const e of list)if(e.target.matches(selection))c.resizedControls++
            return cb.call(this,list,self)
         })
      }
   }
   window.measureHUD={set,counters,selection}
}
const width=2016,height=1104
async function test(){
 let result
 await run(async p=>{
   await p.waitForFunction(()=>document.body.dataset.xr==='ready')
   const info=await p.evaluate(()=>{
      if(typeof window.dev!=='undefined')throw Error('Public build required')
      const gl=document.getElementById('scene').getContext('webgl2')
      const ext=gl.getExtension('WEBGL_debug_renderer_info')
      const adapter=gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
      device.position.set(0,1.62,0);device.primaryInputMode='hand'
      device.hands.left.position.set(-.226,1.274,-.357)
      device.hands.right.position.set(.226,1.281,-.458)
      const request=navigator.xr.requestSession.bind(navigator.xr)
      navigator.xr.requestSession=async(...xs)=>{
         window.presented=await request(...xs)
         return window.presented
      }
      return {adapter,agent:navigator.userAgent}
   })
   await p.locator('#festival').click()
   await p.waitForFunction(()=>document.getElementById('region').textContent.trim()==='鳌背集')
   const change=async key=>{
      await p.evaluate(k=>measureHUD.set(k),key)
      for(const w of [width-63,width]){
         await p.setViewportSize({width:w,height})
         await p.evaluate(()=>new Promise(y=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>y())))))
      }
   }
   await change('flat')
   await p.evaluate(()=>measureHUD.set('entering'))
   await p.locator('#vrBtn').click()
   await p.waitForFunction(()=>document.body.classList.contains('vr')&&!!window.presented)
   const rows=await p.evaluate(async()=>{
      const gl=document.getElementById('scene').getContext('webgl2')
      const session=window.presented,stage=await session.requestReferenceSpace('local-floor')
      const frame=()=>new Promise(yes=>session.requestAnimationFrame((_,f)=>{
         const q=f.getViewerPose(stage)
         if(!q||q.views.length!==2||q.views[0].eye!=='left'||q.views[1].eye!=='right')return yes(null)
         yes(q.transform.orientation.y)
      }))
      const layer=session.renderState.baseLayer
      for(let f=0;f<30;f++)await frame()
      measureHUD.set('stereo')
      const native=new Map()
      let calls=0,triangles=0
      const outputs=[]
      for(const k of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
         const original=gl[k]
         native.set(k,original)
         const indexed=k.includes('Elements'),instanced=k.endsWith('Instanced')
         gl[k]=function(){
            const n=arguments[indexed?1:2],copies=instanced?arguments[indexed?4:3]:1
            calls++
            if(arguments[0]===gl.TRIANGLES)triangles+=n/3*copies
            return original.apply(this,arguments)
         }
      }
      try{
         for(let i=0;i<=360;i++){
            const theta=2*Math.PI*(i-60)/120
            const y=i<60||i>=300?0:.891*Math.sin(theta)**3
            device.quaternion.set(0,Math.sin(y/2),0,Math.cos(y/2))
            const r=await frame()
            if(r===null||!document.body.classList.contains('vr'))throw Error('lost stereo')
            if(i>0)outputs.push([i,+r.toFixed(6),calls,triangles])
            calls=triangles=0
         }
      }finally{
         for(const [k,v]of native)gl[k]=v
      }
      const detail={outputs,width:layer.framebufferWidth,height:layer.framebufferHeight,
         region:document.getElementById('region').textContent.trim(),error:gl.getError(),
         hidden:document.hidden,logs:window.xrLog}
      measureHUD.set('leaving')
      await session.end()
      return detail
   })
   await p.waitForFunction(()=>!document.body.classList.contains('vr'))
   await change('back')
   const stats=await p.evaluate(()=>measureHUD.counters)
   const angles=rows.outputs.map(r=>r[1]),drawn=rows.outputs.map(r=>r[2]),tris=rows.outputs.map(r=>r[3])
   const span=a=>[Math.min(...a),Math.max(...a)]
   result={...info,sha:hash(file),driver:hash(__filename),rig:hash('tests/rig.cjs'),
     purpose:'Only a DOM and draw-call diagnostic. A fixed count of head poses was used. Timings are not reported.',
     ...rows,counters:stats,angles:span(angles),calls:span(drawn),triangles:span(tris)}
   console.log('HUD scope',stats,result.angles,result.calls,result.triangles,rows.outputs.length)
 },{file,width,height,q:'',secure:true,init:rig+';\n('+observe.toString()+')();'})
 fs.writeFileSync(target,JSON.stringify(result),{flag:'wx'})
 assert.equal(result.outputs.length,360)
 assert.equal(result.width,width);assert.equal(result.height,height)
 assert(!result.hidden&&!result.error&&!result.logs.length&&result.region==='鳌背集')
 assert(result.angles[0]<-.4&&result.angles[1]>.4)
 assert(result.calls[0]>0&&result.triangles[0]>0)
 const c=result.counters
 assert(c.initial.queries>=1&&c.flat.controlBounds>0&&c.back.controlBounds>0)
 assert(!c.stereo.controlBounds&&!c.stereo.queries)
 console.log('PASS pre- and post-XR layout controls and 360 stereo views')
}
test().catch(e=>{console.error(e);process.exitCode=1})