'use strict'
// A native-clock playthrough. No frame hooks on the game, no scene access,
// no fixed time, no readback. Use public mouse/touch and keyboard events.
// An independent rAF observer shares the display's clock and describes
// callbacks, not GPU times, compositor delivery, or headset refresh.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const launch=require('./browser.cjs'),route=require('./giftinput35.cjs')
const arg=k=>process.argv.find(s=>s.startsWith('--'+k+'='))?.slice(3+k.length)
const tag=arg('label')||'liveWalk'
const mobile=process.argv.includes('--mobile')
const width=mobile?393:1920,height=mobile?852:1080,dir='work/review/'+tag
const study=process.argv.includes('--lens')
const heat=process.argv.includes('--heat'),intro=(heat&&!process.argv.includes('--through'))||process.argv.includes('--intro')
const file=study||heat?(process.env.LAB_FILE||'work/lab.html'):(process.env.PROD_FILE||'production/index.html')
assert(/^[a-z0-9_-]+$/i.test(tag))
assert(!process.argv.includes('--capture'),'No screenshots during profiling')
fs.mkdirSync('work/reports',{recursive:true})
assert(!fs.existsSync('work/reports/'+tag+'.json'),'Use a new label')
const page=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const ranges=[['grinding','gate','dish'],['drawing','dish','light'],['formation','light','go'],['toBow','go','route'],['road','route','ink'],
  ['outbound','ink','kun'],['offering','kun','turn'],['homebound','turn','free'],['total','gate','free']]
const summarize=(d)=>{
 const ordered=d.slice().sort((a,b)=>a-b),at=p=>ordered[Math.floor((ordered.length-1)*p)]
 const seconds=d.reduce((t,v)=>t+v,0)/1e3
 assert(seconds>0&&d.length>20)
 const slow=ms=>d.filter(x=>x>ms).length
 return {n:d.length,seconds:+seconds.toFixed(2),hz:+(d.length/seconds).toFixed(2),p50:at(.5),p95:at(.95),p99:at(.99),max:at(1),over33:slow(1e3/30),over50:slow(50),over100:slow(100)}
}
launch(async(p,errors)=>{
 await p.waitForFunction(()=>document.body.classList.contains('ready'),null,{timeout:120000})
 const listen=process.argv.includes('--listen')
 if(listen)assert(heat)
 const soundCheck=async()=>p.evaluate(()=>[dev.w.sound.status,dev.w.sound.running,dev.w.sound.silent])
 let muted
 if(listen){
   muted=await soundCheck()
   assert(!muted[0].ready&&!muted[0].failed&&!muted[1])
 }
 const c=mobile?await p.context().newCDPSession(p):null,log=[]
 let prime=null
 if(arg('prime')){
    assert(heat)
    prime=await require('./hotglass35.cjs')(p,arg('prime'))
    console.log('Trial',JSON.stringify(prime));assert(!prime.error)
 }
 if(heat)await require('./heat35.cjs')(p)
 if(arg('ac')){
   assert(heat)
   await p.evaluate(opt=>{
     const Original=window.AudioContext
     if(!Original)return
     window.AudioContext=class extends Original{
       constructor(){
         const t=performance.now()
         super(opt==='host'?{}:{sampleRate:Number(opt)})
         window.contextProbe={rate:this.sampleRate,output:this.outputLatency,base:this.baseLatency,time:performance.now()-t}
       }
     }
   },arg('ac'))
 }
 const mask=arg('isolate')
 if(mask){
     assert(heat&&!mobile)
     await p.evaluate(name=>{
       if(name.includes('audio'))dev.w.sound.event=()=>{}
       if(name.includes('draw')){
           const R=dev.w.renderer,base=R.render
           R.render=function(...args){if(dev.j.mode!=='play')return base.apply(this,args)}
       }
       if(name.includes('ui')){
          const s=document.createElement('style')
          s.textContent='body *:not(#scene){transition:none!important;animation:none!important;filter:none!important;backdrop-filter:none!important;color:transparent!important;text-shadow:none!important}body *:not(#scene):not(#festival){opacity:0!important}'
          document.body.append(s)
       }
     },mask)
 }
 const cpu=process.argv.includes('--sample')
 let diag
 if(cpu){
   assert(heat)
   diag=c||await p.context().newCDPSession(p)
   await diag.send('Profiler.enable')
   await diag.send('Profiler.setSamplingInterval',{interval:1800})
   await diag.send('Profiler.start')
   await p.evaluate(()=>{
      const slow=[]
      window.longReport=slow
      new PerformanceObserver(l=>{for(const v of l.getEntries())slow.push(v.toJSON())}).observe({type:'long-animation-frame'})
      for(const [obj,key]of [[dev.j,'advance'],[dev.w.controls,'sample'],[dev.w.sound,'event'],[dev.w.lens,'picture']]){
          if(!obj||typeof obj[key]!=='function')continue
          const old=obj[key]
          obj[key]=function(...args){
            const t=performance.now(),r=old.apply(this,args),dt=performance.now()-t
            if(dt>30)slow.push({name:key,duration:dt,startTime:t})
            return r
          }
      }
      window.samplingStart=performance.now()
   })
 }
 const initial=await p.evaluate(()=>{
   const display=document.getElementById('scene')
   const gl=display.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
   const read={events:[],gaps:[],resize:[],hidden:[],controls:[],gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)}
   let last,elapsed=0,median=16,off=false
   const name=()=>[display.width,display.height].join('x')
   const tick=t=>{
      if(last!==undefined){
         const gap=+(t-last).toFixed(3)
         read.gaps.push(gap)
         elapsed+=Math.min(83.3,Math.max(.1,gap))
         if(gap>3&&gap<42)median=median*.82+gap*.18
      }
      last=t
      if(document.hidden)read.hidden.push(read.gaps.length)
      const size=name()
      if(!read.resize.length||size!==read.resize.at(-1)[1])read.resize.push([read.gaps.length,size])
      if(!off)requestAnimationFrame(tick)
   }
   requestAnimationFrame(tick)
   window.journeyObserver={
      async delay(seconds){
         const end=elapsed+seconds*1000
         await new Promise(res=>{const f=()=>elapsed>=end?res():requestAnimationFrame(f);requestAnimationFrame(f)})
      },
      mark(n){read.events.push([n,read.gaps.length,performance.now()])},
      hold(k,s){
         const code='Key'+k.toUpperCase()
         const send=type=>document.dispatchEvent(new KeyboardEvent(type,{code,key:k,cancelable:true,bubbles:true}))
         return new Promise(res=>requestAnimationFrame(()=>{
            const start=elapsed
            send('keydown')
            const next=()=>{
                if(elapsed-start<s*1000-median*.5){requestAnimationFrame(next);return}
                send('keyup')
                read.controls.push([code,s*1000,elapsed-start])
                res()
            }
            requestAnimationFrame(next)
         }))
      },
      finish(){off=true;return read}
   }
   return [typeof window.dev,localStorage.getItem('cloudgate.v3.journal'),document.hidden]
 })
 assert.deepEqual(initial,[study||heat?'object':'undefined',null,false])
 const native={intro,
   hold:(k,s)=>p.evaluate(([key,t])=>journeyObserver.hold(key,t),[k,s]),
   mark:async n=>{
      await p.evaluate(name=>journeyObserver.mark(name),n)
      // Lab-only diagnostics never steer the player. Record the actual
      // stopping point of each timed gesture when tracing a missed action.
      if(heat&&process.argv.includes('--position')){
        const site=await p.evaluate(()=>{
           const {j,w}=dev,b=document.querySelector('#act')
           return {at:j.pos.toArray(),yaw:j.yaw,pitch:j.pitch,motion:j.motion,arm:j.arm,
             fly:j.fly,site:j.floor?.site,petal:j.floor?.petal,
             focus:w.realm.focus()?.key||'',ready:w.inkroad.canDraw(),seen:!b.hidden,
             goal:document.querySelector('#next').textContent}
        })
        console.log('Input location',n,JSON.stringify(site))
      }
      if(study&&(n==='stencil'||n==='firstStroke'))await require('./profileink35.cjs')(p,n,tag)
   },
   mouse:async(dx,dy)=>{
      const rate=2.757/1016,x=dx/rate,y=-dy/rate/.821
      const n=Math.max(12,Math.ceil(60*Math.hypot(dx,dy)/1.78))
      for(let i=0;i<=n;i++){
         const f=i/n,t=f*f*(3-2*f)
         await p.mouse.move(width*.5+x*(t-.5),height*.506+y*(t-.5))
         if(!i)await p.mouse.down()
      }
      await p.mouse.up()
   }
 }
 const tick=t=>p.evaluate(v=>journeyObserver.delay(v),t)
 // Paired runs only. Collect a baseline on the same page before moving.
 if(process.argv.includes('--settle'))await tick(1.8)
 let success=false
 try{
    const answer=await route(p,c,mobile,dir,log,tick,false,native)
    if(intro)assert(answer.intro)
    else{
       assert(answer.gift.length===49)
       assert(log.find(q=>q.name==='kun').sky===7&&log.at(-1).marks.includes('starfriend'))
    }
    success=true
 }finally{
    const sample=await p.evaluate(()=>journeyObserver.finish())
    if(listen){
       sample.sound={initial:muted,finish:await soundCheck()}
       console.log('User gesture audio',JSON.stringify(sample.sound))
       const [q,running,silent]=sample.sound.finish
       assert(q.ready&&!q.failed&&running&&!silent)
    }
    if(arg("ac"))sample.context=await p.evaluate(()=>window.contextProbe)
    if(cpu){
       const {profile}=await diag.send('Profiler.stop')
       const obs=await p.evaluate(()=>({start:samplingStart,slow:longReport}))
       fs.writeFileSync('work/reports/'+tag+'-cpu.json',JSON.stringify({...obs,profile}))
    }
    if(heat)fs.writeFileSync('work/reports/'+tag+'-heat.json',JSON.stringify(await p.evaluate(()=>window.commandReport),null,1))
    const at=Object.fromEntries(sample.events.map(([k,i])=>[k,i]))
    const data={page,width,height,tag,mobile,study,heat,intro,prime,mask,turnWide:process.argv.includes('--turn-wide'),success,errors,summary:{},...sample}
    for(let [key,start,end]of ranges){
        if(at[end]>at[start]+20)data.summary[key]=summarize(sample.gaps.slice(at[start],at[end]))
    }
    fs.writeFileSync('work/reports/'+tag+'.json',JSON.stringify(data))
    console.log('LIVE',JSON.stringify(data.summary),data.resize,data.hidden.length)
    if(success){
      assert(!errors.length&&!data.hidden.length)
      if(!intro)assert.equal(Object.keys(data.summary).length,ranges.length)
      else assert(data.summary.drawing&&data.summary.grinding)
    }
 }
},{file,q:'',width,height,mobile}).catch(e=>{console.error(e);process.exitCode=1})
