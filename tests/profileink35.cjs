'use strict'
// Lab-only differential test. The real-clock public walk in livestars35 is
// the acceptance run. These variants disable one feature at a time during
// a static hold, then restore the exact same page for the next variant.
module.exports=async(p,name,tag)=>{
 const clean=async mode=>p.evaluate(async({mode,name})=>{
   const {w}=window.dev,{stars,sigil}=w.marketRite.loom
   const group=document.createElement('style')
   const css={
       gesture:'#gesture{display:none!important}',
       svg:'#stencil [data-spell=constellation]{display:none!important}',
       guidepath:'.guidepath{animation:none!important}',
       stencil:'#stencil{display:none!important}',
       text:'#spellguide{display:none!important}',
       nolayout:'body *:not(canvas){display:none!important}'
   }
   if(css[mode]){group.textContent=css[mode];document.head.appendChild(group)}
   const brush=w.actors.indexOf(w.brush.draw),orig=w.actors.slice()
   const now=()=>performance.now()
   let ages=[],cost=[],pen=[],pic=[],calls=[],tri=[],paint=0,ink=0,start=now(),spent=0
   let P=w.lens.picture
   w.lens.picture=function(...args){
      if(mode==='stars')stars.visible=false
      const t=now()
      if(mode!=='norender')P.apply(this,args)
      paint+=now()-t
      if(mode==='stars')stars.visible=true
   }
   w.actors[brush]=function(a){
      const t=now()
      if(mode==='cast'){
         // Diagnostic hold only. Restore before any other actor or input.
         const fn=w.collision.cast
         w.collision.cast=(_x,_y,_z,_v,range)=>range
         try{orig[brush](a)}finally{w.collision.cast=fn}
      }else if(mode!=='pen')orig[brush](a)
      ink+=now()-t
   }
   const paused=w.paused
   if(mode==='paused')w.paused=true
   w.actors.unshift(()=>{start=now()})
   w.actors.push(()=>{spent+=now()-start})
   let last=-1,u=0
   try{
      await new Promise(resolve=>{
         function step(t){
            if(last>0&&++u>12){
               ages.push(t-last);cost.push(spent);pen.push(ink);pic.push(paint)
               calls.push(w.renderer.info.render.calls);tri.push(w.renderer.info.render.triangles)
            }
            last=t;spent=ink=paint=0
            if(u>=72)resolve();else requestAnimationFrame(step)
         }
         requestAnimationFrame(step)
      })
      const stats=a=>{
         const sorted=a.slice().sort((a,b)=>a-b)
         return [a.reduce((t,v)=>t+v,0)/a.length,...[.5,.95,1].map(q=>sorted[Math.floor((sorted.length-1)*q)])].map(x=>+x.toFixed(3))
      }
      const state=()=>({gesture:!document.querySelector('#gesture').hidden,sigil:sigil.visible,drawing:document.querySelector('#gesture').classList.contains('drawing')})
      return {name,mode,at:window.dev.j.pos.toArray(),end:w.brush.tip.position.toArray(),ages:stats(ages),cost:stats(cost),pen:stats(pen),pic:stats(pic),calls:stats(calls),tri:stats(tri),brush,...state()}
   }finally{
      w.lens.picture=P
      w.actors.splice(0,w.actors.length,...orig)
      group.remove()
      w.paused=paused
   }
 },{name,mode})
 const fs=require('node:fs')
 const a=name==='stencil'?['full','gesture','stars','full']:['full','gesture','svg','guidepath','stencil','text','stars','pen','cast','norender','paused','nolayout','full']
 const rows=[]
 for(let mode of a){
    const v=await clean(mode)
    rows.push(v)
    console.log('LENS',name,mode,...['ages','cost','pen','pic','calls','tri'].map(k=>v[k][0]),v.drawing,v.sigil)
    fs.writeFileSync('work/reports/'+tag+'-'+name+'.json',JSON.stringify(rows))
 }
}
