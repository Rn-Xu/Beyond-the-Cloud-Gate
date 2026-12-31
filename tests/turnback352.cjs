'use strict'
// Fixed-time input reversals. Test the actual action handler. The player
// starts at a real map destination and walks towards a railing. Repeat a
// draw, release and draw before either endpoint, without moving the clock
// at a button edge. Test every rigid piece, including both knot segments.
// Head poses here are synthetic. IWER optical checks are separate.
const fs=require('node:fs'),assert=require('node:assert/strict')
const hash=x=>require('node:crypto').createHash('sha256').update(x).digest('hex')
const file=process.env.LAB_FILE||'work/lab.html'
const label=process.argv.find(x=>x.startsWith('--label='))?.slice(8)
assert(/^[A-Za-z0-9_-]+$/.test(label||''))
const path='work/review/'+label,study=process.argv.includes('--study')
assert(!fs.existsSync(path))
fs.mkdirSync(path,{recursive:true})
require('./browser.cjs')(async p=>{
 await p.evaluate(require('./bladevolume351.cjs'))
 const rec=await p.evaluate(()=>{
   const {j,w,T}=dev
   j.start('play')
   const {carrier,o,sheath,rig}=w.blade
   const orientation=new T.Matrix4(),at=new T.Vector3(),d=new T.Vector3(),local=new T.Matrix4()
   const pieces=[[o,'pommel',0,0,.86],[o,'tip',0,0,-5.668],[o,'left',-1.17,0,-.54],[o,'right',1.17,0,-.54],
         [sheath,'mouth',.41,0,0],[sheath,'tail',0,0,-5.46],[rig.cord,'cord',0,0,.46],[rig.fringe,'silk',0,0,.62]]
   const cams=[0,1].map(()=>new T.PerspectiveCamera(93,1008/1104,.052,1024)),inspect=window.measureBlade351(T)
   const hull=[...w.hulls.steel,...w.hulls.casing]
   const cases=[],misses=[],faults=[],clips=[],refusals=[]
   const send=j.notify
   let notifications=[]
   j.notify=function(...args){notifications.push(args[0]);return send.apply(this,args)}
   let samples=0,rays=0,contacts=0,intersections=0,checks=0
   const incomplete=[]
   function sync(){
     const {t,flight,arm,vr,pos,yaw,pitch,turn,speed}=j
     w.blade.sync({t,flight,arm,vr,pos,yaw,pitch,turn,velocity:speed})
     carrier.updateMatrixWorld(true)
   }
   function current(){
      return {stow:j.stow,time:j.t,entry:carrier.scale.x,epoch:j.startTrail,motion:j.motion,
        points:pieces.map(([part,k,x,y,z])=>at.set(x,y,z).applyMatrix4(part.matrixWorld).toArray()),
        matrices:[carrier,o,sheath,rig.cord,rig.fringe].flatMap(q=>q.matrixWorld.toArray())}
   }
   function turnOver(route,i){
     const a=current()
     notifications=[]
     j.rideAction()
     sync()
     const b=current()
     if(a.motion===b.motion&&a.stow===b.stow&&a.time===b.time){
        refusals.push({key:route.key,i,motion:a.motion,stow:a.stow,fly:j.fly,board:!!j.boarding,swim:j.dive.on,pos:j.pos.toArray(),notifications})
        return false
     }
     if(a.time!==b.time||a.stow!==b.stow||!a.motion||!b.motion||a.motion===b.motion||!sheath.visible||!carrier.visible)
        throw Error('not an immediate reversal '+JSON.stringify([route.key,i,a.motion,b.motion,a.stow,b.stow]))
     const dist=a.points.map((q,k)=>at.fromArray(q).distanceTo(d.fromArray(b.points[k])))
     const peak=Math.max(...dist)
     const gap=Math.max(...a.matrices.map((v,k)=>Math.abs(v-b.matrices[k])))
     const event={i,from:a.motion,to:b.motion,stow:a.stow,entry:a.entry,exit:b.entry,epoch:b.epoch-a.epoch,
        peak,grip:dist[0],where:pieces[dist.indexOf(peak)][1],gap}
     route.events.push(event);return true
   }
   function check(q,i){
      ++samples
      if(!j.arm||!carrier.visible||!sheath.visible)throw Error('unexpected hidden part')
      for(const [part,key,x,y,z]of pieces){
         at.set(x,y,z).applyMatrix4(part.matrixWorld)
         d.subVectors(at,j.pos);++rays
         const gap=w.collision.cast(j.pos.x,j.pos.y,j.pos.z,d,1,0)
         if(gap<.99998){
            contacts++
            if(faults.length<10)faults.push({key:q.key,i,point:key,gap})
         }
      }
      if(!j.vr)return
      let nearest=Infinity
      for(const {obj,center,radius}of hull){
         local.copy(obj.matrixWorld).invert()
         at.copy(j.pos).applyMatrix4(local).sub(center)
         const gap=Math.hypot(Math.max(0,Math.abs(at.x)-radius.x),Math.max(0,Math.abs(at.y)-radius.y),Math.max(0,Math.abs(at.z)-radius.z))
         nearest=Math.min(nearest,gap*d.setFromMatrixColumn(obj.matrixWorld,0).length())
      }
      q.nearest=Math.min(nearest,q.nearest)
      if(nearest>.14)return
      for(const [side,c]of cams.entries()){
         checks++
         c.rotation.set(j.pitch,-j.yaw,0,'YXZ')
         c.position.set((side-.5)*q.ipd,0,0).applyQuaternion(c.quaternion).add(j.pos)
         c.updateMatrixWorld(true)
         const b=inspect(c,carrier,o,sheath)
         if(b.cross||b.lost){
           ++intersections
           if(clips.length<12)clips.push({key:q.key,i,side,nearest,ipd:q.ipd,lost:b.lost,cross:b.cross,first:b.first})
         }
      }
   }
   for(const vr of [true,false])for(let site=0;site<5;site++)for(let k=0;k<28;k++){
      j.warp(site)
      j.yaw=j.goalYaw+=2*Math.PI*(k+.381)/28
      j.vr=vr
      const hz=[24,48,60,72,30,45,90][k%7],dt=1/hz
      // Different approach directions, clock phases and speeds from railgrid.
      for(let i=0;i<Math.ceil(hz*(.27+.44*(k%5)));i++)j.advance(dt,{f:.96,right:k%2?.133:-.125})
      j.pitch=j.goalPitch=[.13,-.101,.038,-.022][(k+site)%4]
      if(vr)w.vr.palm.fromArray([[.171,-.254,-.54],[.339,-.224,-.433],[.031,-.242,-.326]][k%3])
      const key=[vr?'stereo':'flat',site,k].join('-')
      if(j.fly||j.arm||j.dive.on||j.boarding){
         // Approaching an open ledge can call the sword without a button.
         // There is no fresh mount to interrupt at these starting points.
         misses.push({key,swim:j.dive.on,auto:j.fly,boarding:!!j.boarding,arm:j.arm,motion:j.motion,pos:j.pos.toArray()})
         continue
      }
      j.rideAction()
      for(let i=0;i<Math.ceil(hz*1.3)&&j.boarding;i++)j.advance(dt,{})
      if(j.motion!=='draw'||j.stow<.99){
         misses.push({key,stow:j.stow,swim:j.dive.on,boarding:!!j.boarding,motion:j.motion,pos:j.pos.toArray()})
         continue
      }
      const first=Math.round(hz*(.34+.166*(k%5)))
      const second=first+Math.round(hz*(.124+.048*(k%4)))
      const third=second+Math.round(hz*.165)
      const q={key,site,k,vr,hz,ipd:[.057,.064,.071][(k+site)%3],pos:j.pos.toArray(),events:[],nearest:9}
      let ok=true
      for(let i=1;i<=third;i++){
        j.advance(dt,{})
        sync()
        if(!j.arm||!carrier.visible||!sheath.visible){incomplete.push({key,i,motion:j.motion,fly:j.fly,arm:j.arm,stow:j.stow,dock:j.dock});ok=false;break}
        check(q,i)
        if(i===first||i===second||i===third){if(!turnOver(q,i)){ok=false;break}check(q,i)}
      }
      if(!ok)continue
      cases.push(q)
      for(let n=0;n<hz*2.05&&j.arm;n++){
        j.advance(dt,{})
        sync()
        if(j.arm)check(q,third+1+n)
      }
      if(j.arm||j.fly||j.motion||carrier.visible||sheath.visible)throw Error('did not finish sheathing')
   }
   const summary={samples,rays,contacts,checks,intersections,incomplete:incomplete.length,skipped:misses.length,refusals:refusals.length,unexpected:refusals.filter(t=>!t.notifications.some(n=>['noFloor','roof'].includes(n))&&!t.board&&!t.swim).length}
   for(const vr of [true,false]){
      const group=cases.filter(q=>q.vr===vr),events=group.flatMap(q=>q.events)
      summary[vr?'stereo':'flat']={cases:group.length,events:events.length,drifts:events.filter(q=>q.gap>1e-7).length,
          maxGap:Math.max(...events.map(q=>q.gap)),maxShift:Math.max(...events.map(q=>q.peak)),maxGrip:Math.max(...events.map(q=>q.grip))}
   }
   return {summary,cases,misses,faults,clips,refusals,incomplete}
 })
 const all={page:hash(fs.readFileSync(file)),driver:hash(fs.readFileSync(__filename)),volume:hash(fs.readFileSync('tests/bladevolume351.cjs')),...rec}
 fs.writeFileSync(path+'/report.json',JSON.stringify(all),{flag:'wx'})
 console.log('Reversals',JSON.stringify(rec.summary))
 const q=rec.summary
 assert(!q.incomplete&&q.refusals+q.skipped+q.flat.cases+q.stereo.cases===280&&q.flat.cases>70&&q.stereo.cases>70)
 if(!study)assert(!q.unexpected&&!q.contacts&&!q.intersections&&!q.flat.drifts&&!q.stereo.drifts)
},{file,width:1336,height:748}).catch(e=>{console.error(e);process.exitCode=1})
