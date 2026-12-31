// Public page. Controlled idle / turn / turn / idle intervals on a live
// IWER session. The device receives user-input poses, never scene coordinates.
// Leave the scene clock, both animation schedulers and renderer untouched.
// Do not capture any pixels in this test.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto')
const arg=key=>process.argv.find(a=>a.startsWith('--'+key+'='))?.slice(key.length+3)
const label=arg('label'),baseline=arg('old')
const digest=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const width=2016,height=1104,section=7500
const current=process.env.PROD_FILE||'production/index.html'
async function measure(file){
 const run=require('./browser.cjs'),init=require('./rig.cjs')
 let result
 await run(async p=>{
   await p.waitForFunction(()=>document.body.dataset.xr==='ready')
   const info=await p.evaluate(()=>{
     if(typeof window.dev!=='undefined')throw Error('Public build required')
     const canvas=document.getElementById('scene')
     const gl=canvas.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
     device.position.set(0,1.62,0)
     device.primaryInputMode='hand'
     device.hands.left.position.set(-.226,1.274,-.357)
     device.hands.right.position.set(.226,1.281,-.458)
     const request=navigator.xr.requestSession.bind(navigator.xr)
     navigator.xr.requestSession=async(...args)=>{
        const session=await request(...args)
        window.actualSession=session
        return session
     }
     return {adapter:gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),agent:navigator.userAgent}
   })
   await p.locator('#festival').click()
   await p.waitForFunction(()=>document.getElementById('region').textContent.trim()==='鳌背集')
   await p.locator('#vrBtn').click()
   await p.waitForFunction(()=>document.body.classList.contains('vr')&&!!window.actualSession)
   const data=await p.evaluate(async (section)=>{
      const session=window.actualSession,space=await session.requestReferenceSpace('local-floor')
      const round=v=>Math.round(v*1e5)/1e5
      return new Promise((resolve,reject)=>{
       const init=performance.now(),warmup=4000,rows=[]
       const expire=setTimeout(()=>reject(Error('Live XR timed out at '+rows.length)),63000)
       let first=null,prev={t:0,y:0,x:0},hidden=false
       const tick=(timestamp,frame)=>{
         try{
          const now=performance.now()
          if(now-init<warmup){session.requestAnimationFrame(tick);return}
          first??=now
          const t=now-first
          const pose=frame.getViewerPose(space)
          if(!pose||pose.views.length!==2||pose.views[0].eye!=='left'||pose.views[1].eye!=='right')throw Error('lost stereo')
          const layer=session.renderState.baseLayer
          const p=pose.transform.position,r=pose.transform.orientation
          const yaw=Math.atan2(2*(r.x*r.z+r.w*r.y),1-2*(r.x*r.x+r.y*r.y))
          const pitch=Math.asin(Math.max(-1,Math.min(1,2*(r.x*r.w-r.y*r.z))))
          const l=pose.views[0].transform.position,h=pose.views[1].transform.position
          const baseline=Math.hypot(l.x-h.x,l.y-h.y,l.z-h.z)
          let wristL=null,wristR=null
          for(const input of session.inputSources)if(input.hand){
            const joint=input.hand.get('wrist')
            const v=joint&&frame.getJointPose(joint,space)
            if(v){
              if(input.handedness==='left')wristL=round(v.transform.position.y)
              if(input.handedness==='right')wristR=round(v.transform.position.y)
            }
          }
          rows.push([round(t),round(yaw),round(pitch),round(p.x),round(p.y),round(baseline),wristL,wristR,
             layer.framebufferWidth,layer.framebufferHeight,round(prev.y),round(prev.x)])
          if(document.hidden)hidden=true
          if(t>=4*section){
             clearTimeout(expire)
             resolve({rows,section,warmup,region:document.getElementById('region').textContent.trim(),
               immersive:document.body.classList.contains('vr'),xrLog:window.xrLog||[],hidden})
             return
          }
          // Two repetitions of the same 7.5-second gaze path. Velocity
          // and position vanish at the boundaries of the static intervals.
          const moving=t>=section&&t<3*section
          const phase=moving?Math.PI*2*((t-section)%section)/section:0
          const lean=Math.sin(phase),bend=lean*lean
          const y=.891*lean*bend,x=.191*Math.sin(2*phase)*bend-.112*bend
          const a=Math.sin(x*.5),b=Math.sin(y*.5),c=Math.cos(x*.5),d=Math.cos(y*.5)
          device.quaternion.set(d*a,b*c,-a*b,d*c)
          device.position.set(.113*lean*bend,1.62-.073*bend,-.031*bend)
          device.hands.left.position.set(-.226-.055*bend,1.274+.208*bend,-.357-.051*bend)
          device.hands.right.position.set(.226+.047*bend,1.281+.317*bend,-.458+.036*bend)
          prev={t,y,x}
          session.requestAnimationFrame(tick)
         }catch(e){clearTimeout(expire);reject(e)}
       }
       session.requestAnimationFrame(tick)
      })
   },section)
   await p.evaluate(()=>window.actualSession.end())
   await p.waitForFunction(()=>!document.body.classList.contains('vr'))
   result={...info,...data,page:digest(file),leftSession:true}
 },{file,q:'',width,height,secure:true,init})
 return result
}
function stats(gaps){
 const v=gaps.slice().sort((a,b)=>a-b),q=p=>+v[Math.floor((v.length-1)*p)].toFixed(3)
 const ms=+v.reduce((a,b)=>a+b,0).toFixed(3)
 return {n:v.length,ms,hz:+(1000*v.length/ms).toFixed(3),p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),
     over72:v.filter(t=>t>1000/72).length,over33:v.filter(t=>t>1000/30).length,over50:v.filter(t=>t>50).length}
}
function summarize(a){
 assert(a.region==='鳌背集'&&a.immersive&&!a.hidden&&a.leftSession&&!a.xrLog.length)
 const {rows,section:s}=a
 const range=k=>{
   const d=rows.map(v=>v[k]);assert(d.every(Number.isFinite))
   return [Math.min(...d),Math.max(...d)]
 }
 const peak=(i,j)=>Math.max(...rows.map(v=>Math.abs(v[i]-v[j])))
 const err=Math.max(peak(10,1),peak(11,2))
 const ext={yaw:range(1),pitch:range(2),lean:range(3),ipd:range(5),left:range(6),right:range(7),angularError:err}
 assert(rows.every(v=>v[8]===width&&v[9]===height&&v[5]>.045&&v[5]<.083))
 assert(ext.yaw[0]<-.88&&ext.yaw[1]>.88&&ext.lean[0]<-.109&&ext.lean[1]>.109&&err<.001,JSON.stringify(ext))
 assert(ext.left[1]-ext.left[0]>.196&&ext.right[1]-ext.right[0]>.3,JSON.stringify(ext))
 assert(rows[0][0]===0&&rows.at(-1)[0]>=4*s)
 const windows=[[],[],[],[]],all=[]
 for(let i=1;i<rows.length;i++){
   const b=rows[i][0],a=rows[i-1][0],dt=+(b-a).toFixed(5)
   assert(dt>0)
   all.push(dt)
   const start=Math.floor(a/s),end=Math.floor(b/s)
   if(start===end&&end<4)windows[start].push(dt)
 }
 assert(windows.every(u=>u.length>40))
 return {ext,parts:windows.map(stats),still:stats(windows[0].concat(windows[3])),
    moving:stats(windows[1].concat(windows[2])),all:stats(all)}
}
function verify(r){
 assert(r.ok&&r.runs.length===4&&r.order.join()==='old,current,current,old')
 assert(r.old!==r.current)
 assert.equal(new Set(r.runs.map(a=>a.adapter)).size,1)
 for(const [i,a] of r.runs.entries()){
    assert.equal(a.page,r[r.order[i]])
    assert.equal(a.section,section)
    assert.deepEqual(a.summary,summarize(a))
 }
}
module.exports={verify,summarize}
if(require.main===module)(async()=>{
 assert(label&&/^[a-zA-Z0-9_-]+$/.test(label)&&baseline,'--label=.. and --old=.../index.html')
 const out='work/reports/'+label+'.json'
 fs.mkdirSync('work/reports',{recursive:true})
 assert(!fs.existsSync(out))
 const series={old:digest(baseline),current:digest(current),width,height,script:digest(__filename),rig:digest('tests/rig.cjs'),
   order:['old','current','current','old'],keys:['ms','yaw','pitch','x','y','ipd','leftY','rightY','width','height','sentYaw','sentPitch'],runs:[],ok:false}
 const save=()=>fs.writeFileSync(out,JSON.stringify(series))
 assert.notEqual(series.old,series.current)
 for(const mode of series.order){
   const a=await measure(mode==='old'?baseline:current)
   series.runs.push(a);save()
   a.summary=summarize(a)
   console.log(mode,a.summary.ext,a.summary.still,a.summary.moving);save()
 }
 series.ok=true;verify(series);save()
 console.log('PASS public stereo live turns',label)
})().catch(error=>{console.error(error);process.exitCode=1})
