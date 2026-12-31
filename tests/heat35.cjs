'use strict'
// Lab timing only. Each marker is correlated with the graphics commands
// of the preceding display interval. No WebGL queries that wait for fences.
module.exports=async p=>{
 await p.evaluate(()=>{
   const {w,j}=dev,R=w.renderer,P=R.properties
   const reports=[],known=new Set(),names=new WeakMap()
   for(let [key,o] of Object.entries({loom:w.marketRite.stars,tip:w.brush.tip,steel:w.brush.steel}))if(o)names.set(o,key)
   w.brush.bank.forEach((o,i)=>names.set(o,'stroke'+i))
   w.kitchen.p.traverse(o=>{if(o.isMesh)names.set(o,'kitchen · '+(o.name||o.type))})
   const now=()=>performance.now()
   let count=0,burst=0,marks=[],first=0,t0=now(),clock=0,last=null,drawing=0,other=0
   const render=R.renderBufferDirect
   R.renderBufferDirect=function(camera,scene,g,m,o,...args){
      const a=now()
      render.call(this,camera,scene,g,m,o,...args)
      const b=now(),key=P.get(m).currentProgram?.id??-1
      const newKey=!known.has(key)
      if(newKey)known.add(key)
      if(newKey||b-a>=2.5){
         marks.push([key,names.get(o)||o.name||o.parent?.name||o.type,m.name||m.type,+(b-a).toFixed(2),newKey?1:0,m.id,g.index?.count||0])
      }
      count++;burst+=b-a
   }
   const photo=w.lens.picture
   w.lens.picture=function(...args){
      if(first)other+=now()-first
      const time=now()
      const ret=photo.apply(this,args)
      drawing+=now()-time
      return ret
   }
   const begin=a=>{first=now()}
   w.actors.unshift(begin)
   const tick=t=>{
     const tt=now()
     const gap=last===null?0:t-last
     if(gap>40||marks.length||tt-t0>40||drawing>26||other>20||reports.length<3){
        reports.push({clock,gap:+gap.toFixed(2),at:+tt.toFixed(2),mode:j.mode,
          dt:+(tt-t0).toFixed(2),n:count,commands:+burst.toFixed(2),draw:+drawing.toFixed(2),actors:+other.toFixed(2),
          x:+j.pos.x.toFixed(3),y:+j.pos.y.toFixed(3),z:+j.pos.z.toFixed(3),yaw:+j.yaw.toFixed(4),pitch:+j.pitch.toFixed(4),ink:w.ink.count,ms:j.t,marks})
     }
     last=t;clock++;burst=count=drawing=other=first=0;marks=[];t0=tt;requestAnimationFrame(tick)
   }
   requestAnimationFrame(tick)
   window.commandReport=reports
 })
}
