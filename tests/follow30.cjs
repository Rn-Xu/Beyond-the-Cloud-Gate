// Navigation check. No waypoint list and no character position or quest
// writes. Read the same objective as the HUD, turn and walk toward it, use
// the visible action and a real mouse/touch stroke. Record detours and stalls.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const has=k=>process.argv.includes('--'+k),arg=(k,def)=>process.argv.find(v=>v.startsWith('--'+k+'='))?.split('=')[1]||def
const tag=arg('label','follow'),offset=+arg('bias',0),fps=+arg('fps',60),delay=+arg('delay',.213)
require('./game30.cjs')(tag,async({p,tick,interact,stroke,state,root,capture,mobile,snap:shot})=>{
 let report={offset,fps,delay,mobile,runs:[],cameras:{}}
 const snap=async(tag,ui)=>{
    if(capture){
       report.cameras[tag]=await p.evaluate(()=>{
          const {w,j}=dev
          return [...w.eye.position.toArray(),...w.eye.quaternion.toArray(),w.eye.fov,j.t,w.dark.value]
       })
       save()
    }
    await shot(tag,ui)
 }
 const save=()=>{if(capture)fs.writeFileSync(root+'/walk.json',JSON.stringify(report))}
 await p.waitForFunction(()=>document.body.classList.contains('ready'))
 if(mobile)await p.tap('#festival');else await p.click('#festival')
 await tick(.41)
 const travel=async to=>{
   const r=await p.evaluate(({to,bias,fps,fast,delay})=>{
      const {j,w,blocked}=dev,R=w.realm,step=1/fps
      const trace=[],P=j.pos
      let clips=0,maxV=0,stop=0,grey=0,bump=0,ready=false,go=0
      const record=(s,key)=>{
         const a=[+(j.t-start).toFixed(2),...P.toArray().map(v=>+v.toFixed(3)),s,key||'-']
         const prior=trace.at(-1)
         if(!prior||prior[4]!==s||prior[5]!==a[5]||a[0]>prior[0]+.98)trace.push(a)
      }
      function wrap(rad){return Math.atan2(Math.sin(rad),Math.cos(rad))}
      let start=j.t,frames=0
      for(;frames<fps*17;frames++){
         const g=w.festival.goal()
         if(!g){record('no-goal',null);break}
         const delta=g.pos.clone().sub(P),range=Math.hypot(delta.x,delta.z)
         const bearing=Math.atan2(delta.x,-delta.z)
         const skew=bias*Math.min(1,range*.34)*(.587+.413*Math.cos((j.t-start)*1.75))
         const dy=wrap(bearing+skew-j.goalYaw),dp=Math.atan2(delta.y,range)-j.goalPitch
         const key=R.focus()?.key,hit=to===key
         record(g.zh,key)
         j.aim(Math.max(-3.15*step,Math.min(3.15*step,dy)),Math.max(-1.94*step,Math.min(1.94*step,dp)))
         const face=Math.abs(wrap(bearing-j.yaw)),ok=face<(to==='road-draw'?.213:.135)&&Math.abs(dp)<.154
         if(hit&&ok&&(fast||range<(to==='mortar'?1.987:to==='altar'?2.056:to==='road-draw'?26:1.796))){
            if(++stop*step>=delay){ready=true;break}
         }else stop=0
         let f=stop||face>.95?0:Math.min(1,Math.max(.18,range*1.67))
         if(f>0)go++
         if(f>0&&g.pos.distanceTo(P)<1.365&&!hit)grey++
         const x=P.x,z=P.z
         j.advance(step,{f})
         const v=Math.hypot(P.x-x,P.z-z)
         if(blocked(w,...P.toArray(),true))clips++
         if(j.fly){record('fall',key);break}
         if(f>.55&&v<.003*step)bump++;else bump=0
         if(bump*step>1.218)break
         maxV=Math.max(maxV,v/step)
      }
      dev.draw()
      const button=document.querySelector('#act')
      return {to,ready,frames,trace,clips,bump,grey,go,maxV,hidden:button.hidden,label:button.textContent,near:R.focus()?.key}
   },{to,bias:offset,fps,fast:has('first'),delay})
   report.runs.push(r);save()
   console.log(to,r.ready,r.frames,r.clips,r.bump,r.grey,r.trace.at(-1),r.label,r.hidden?'hidden':'')
   if(has('hints')){
      if(capture)await p.waitForTimeout(412)
      if(to==='altar'||to==='mortar'||to==='basket'){
         const hud=await p.evaluate(()=>({hint:document.querySelector('#hint').classList.contains('show'),marker:!document.querySelector('#sign').hidden}))
         if(!has('observe'))assert(!hud.hint&&!hud.marker,'old cues visible '+to+' '+JSON.stringify(hud))
      }
   }
   await snap(to,true)
   if(!r.ready)console.log(r.trace.slice(-5))
   assert(r.ready&&r.near===to&&!r.hidden&&!r.clips)
 }
 await travel('mortar')
 for(let i=0;i<3;i++){
    await interact()
    if(has('hints')&&i<2){
       await tick(.32)
       const pulse=await p.evaluate(()=>[document.querySelector('#next').textContent,document.querySelector('#act').classList.contains('pounding'),parseFloat(document.querySelector('#act').style.getPropertyValue('--swing'))])
       console.log('beat',i,pulse)
       if(!has('observe'))assert(pulse[0].includes((i+1)+' / 3')&&pulse[1]&&pulse[2]>.44&&pulse[2]<.55)
       await snap('swing'+i,true)
       await tick(.593)
    }else await tick(i<2?.913:2.716)
 }
 await travel('basket');await interact();await tick(.479)
 await travel('altar');await interact();await tick(has('quickcast')?.158:1.518)
 const st=await state()
 console.log('plate',st.key)
 if(has('quickcast')&&has('check')){
    assert(!st.key,'early cast prompt')
    if(mobile)await p.tap('#ink');else await p.keyboard.press('f')
    await tick(.3)
    const busy=await p.evaluate(()=>({age:dev.w.realm.elapsed('offering'),knot:dev.w.marketRite.sigil.visible,armed:dev.w.ink.armed}))
    assert(busy.age<1&&!busy.knot&&!busy.armed,JSON.stringify(busy))
    await snap('transit',true)
    await tick(.653);await tick(.331)
 }else{
    if(!st.key)await tick(1.527)
    await interact();await tick(has('quickcast')?.159:.879)
 }
 await snap('join',true)
 assert.equal((await state()).stencil,'constellation')
 const {width,height}=p.viewportSize(),L=Math.min(width*.68,height*.51),m=Math.min(width,height)
 const knots=Array.from({length:5},(_,i)=>[.44*Math.sin(4*i*Math.PI/5)*L,-.44*Math.cos(4*i*Math.PI/5)*L])
 await stroke('star',t=>{
    const h=Math.min(4,Math.floor(5*t)),a=knots[h],b=knots[(h+1)%5]
    return a.map((z,k)=>(z+(5*t-h)*(b[k]-z)+.02*height*k)/m)
 },85)
 assert((await state()).marks.includes('five-blade'))
 await tick(2.921);await snap('glow',true)
 await tick(3.37);await snap('gift',true)
 await tick(3.618);await snap('leave',true)
 if(has('check')){
    const repeat=await p.evaluate(()=>({key:dev.w.realm.focus()?.key,knot:dev.w.marketRite.sigil.visible,off:document.querySelector('#act').hidden,arm:dev.j.arm}))
    assert(!repeat.key&&!repeat.knot&&repeat.off&&!repeat.arm,JSON.stringify(repeat))
    const restored=await p.evaluate(()=>dev.w.realm.suggest())
    assert.equal(restored,'constellation','intentional casting must remain possible')
 }
 await travel('road-draw')
 await interact();await tick(.365)
 assert.equal((await state()).stencil,'skylane')
 await stroke('line',s=>[.214*Math.sin(s*6.283),-.164*Math.sin(s*12.566)],96)
 await tick(2.39)
 const last=await state()
 assert(last.key==='road-go'&&last.marks.includes('skyline'))
 console.log('ready to ride',last.position,last.key)
 report.passed=true;save()
})
