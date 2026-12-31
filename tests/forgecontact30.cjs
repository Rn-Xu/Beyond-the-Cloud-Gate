const assert=require('node:assert/strict')
const long=process.argv.includes('--long')
require('./browser.cjs')(async p=>{
 const data=await p.evaluate(long=>{
   const {w,j,T,blocked,platform,draw}=dev
   j.start('explore');j.warp(4)
   const {realm:r,smithy:f,smith:h,blade}=w
   const W=h.wheel,work=f.work
   const V=(...v)=>new T.Vector3(...v)
   const contact=window.inspectContacts(T)
   let hits=[],cases=0,steps=0,extremes=0,total=0,ready=0,columns={}
   const record=(marker,t,hit,k=0)=>{
      steps++
      if(!hit)return
      const key=marker+'@'+k+'@'+hit.b+'@'+(marker==='forge'?t<3.361?'begin':t<4.68?'dip':t<6.14?'rise':'ready':t<.16?'start':t<.7?'turn':'case')
      total++
      if(columns[key]){columns[key].end=t;columns[key].n++;return}
      const row={marker,t,k,end:t,n:1,...hit}
      row.pos=hit.pos.applyMatrix4(W.inv).toArray().map(x=>+x.toFixed(4));columns[key]=row
      if(hits.length<29)hits.push(row)
   }
   j.pos.set(29.85,9.723,-197.53)
   r.ore=1;r.damask=Array.from({length:49},(_,i)=>[i*5,128])
   j.t=15;draw()
   const target=W.at.clone()
   const meshes=contact.meshes(W.root)
   meshes.forEach((p,i)=>{if(!p.name)p.name='Mill '+i})
   const column=contact.meshes(h.tray)
   const forge=contact.meshes(h.model.root)
   const plate=contact.meshes(work.during)
   const g=[...meshes,...column]
   const fps=long?90:36
   h.start=20
   for(let i=0;i<fps*4.14;i++){
      const t=2.854+i/fps
      j.t=h.start+t
      h.animate(j.t,j.pos,true);W.pose(j.t)
      work.setPlate(r,j,j.t,j.pos)
      h.model.root.updateWorldMatrix(true,true);W.root.updateWorldMatrix(true,true);work.during.updateWorldMatrix(true,true)
      record('forge',+t.toFixed(3),contact.intersect(plate,t<3.91?forge:g))
   }
   j.t=32
   h.start=-100
   const sigil=r.damask
   const tests=[[-.286,3.955],[.662,3.729],[-1.06,3.841],[1.318,3.323],[0,3.019],[0,1.526],[1.752,1.612],[-1.492,1.379]]
   if(long)for(let k of [.759,1.241,1.972,2.43])for(let i=0;i<12;i++){
      const a=i*Math.PI/6+.023
      tests.push([k*Math.cos(a),2.298+k*Math.sin(a)])
   }
   for(let [x,z] of tests){
      j.warp(4)
      r.damask=sigil;r.ore=0
      let q=W.parent.localToWorld(V(x,0,z)),y=platform(w,q.x,q.z,8.464)?.y
      if(!y||blocked(w,q.x,y+1.65,q.z,true)){extremes++;continue}
      q.y=y+1.65
      j.pos.copy(q)
      const delta=target.clone().sub(q)
      j.yaw=j.goalYaw=Math.atan2(delta.x,-delta.z)
      j.pitch=j.goalPitch=Math.atan2(delta.y,Math.hypot(delta.x,delta.z))
      if(r.focus()?.key!=='swordrest'){extremes++;continue}
      r.touch()
      if(!f.gift){extremes++;continue}
      cases++
      const t0=f.taken
      for(let k=0;k<=fps*1.35;k++){
          const dt=k/fps
          j.t=t0+dt
          if(k)j.advanceSword(1/fps,false)
          const state={t:j.t,pos:j.pos,yaw:j.yaw,pitch:j.pitch,arm:j.arm,flight:j.flight,vr:false}
          blade.sync(state);f.receive(state)
          blade.carrier.updateWorldMatrix(true,true);W.root.updateWorldMatrix(true,true)
          const steel=contact.meshes(blade.o)
          let hit=contact.intersect(steel,meshes)
          record('give',+dt.toFixed(4),hit,[+x.toFixed(2),+z.toFixed(2)])
      }
      j.t+=2
   }
   return {pairs:contact.pairs,cases,steps,total,extremes,hits}
 },long)
 console.log(JSON.stringify(data))
 assert.equal(data.total,0)
 assert(data.cases>=6)
},{init:require('./contact-grid.cjs'),width:process.argv.includes('--mobile')?393:1366,height:process.argv.includes('--mobile')?852:768,mobile:process.argv.includes('--mobile')})
