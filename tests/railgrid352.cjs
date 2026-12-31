'use strict'
// Offline stress test. Exercise the actual motion + collision code even
// for poses a real headset is unlikely to reproduce on demand. Cameras
// are synthetic (90 degrees, 63 mm), not an IWER session. A conservative
// distance to the union of sword hulls rejects only obviously safe poses.
const assert=require('node:assert/strict'),fs=require('node:fs')
const hash=t=>require('node:crypto').createHash('sha256').update(t).digest('hex')
const file=process.env.LAB_FILE||'work/lab.html'
const label=process.argv.find(v=>v.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_-]+$/.test(label||''))
const root='work/review/'+label
assert(!fs.existsSync(root));fs.mkdirSync(root,{recursive:true})
require('./browser.cjs')(async p=>{
 await p.evaluate(require('./bladevolume351.cjs'))
 const result=await p.evaluate(()=>{
   const {j,w,T,blocked,platform}=dev
   const {o:edge,carrier,sheath}=w.blade
   const eyes=[-1,1].map(()=>new T.PerspectiveCamera(90,1008/1104,.052,1024))
   const inspect=window.measureBlade351(T),local=new T.Matrix4(),pt=new T.Vector3()
   const clip=[],routes=[]
   let route,previous,best=null
   const initial=()=>{
     previous=null
     route={landed:false,n:0,visible:0,shifted:0,small:0,close:0,candidates:0,min:9,hit:0,delta:0,jump:0}
   }
   function observe(where){
      route.n++
      if(!carrier.visible||!j.arm){previous=null;return}
      route.visible++
      const centre=j.pos
      const idx=where.i
      let gap=Infinity
      for(const {obj,center,radius}of (sheath.visible?[...w.hulls.steel,...w.hulls.casing]:w.hulls.steel)){
        local.copy(obj.matrixWorld).invert()
        pt.copy(centre).applyMatrix4(local).sub(center)
        const dx=Math.max(0,Math.abs(pt.x)-radius.x),dy=Math.max(0,Math.abs(pt.y)-radius.y),dz=Math.max(0,Math.abs(pt.z)-radius.z)
        const d=Math.sqrt(dx*dx+dy*dy+dz*dz)*pt.setFromMatrixColumn(obj.matrixWorld,0).length()
        gap=Math.min(gap,d)
      }
      if(!Number.isFinite(gap))throw Error('Invalid hull')
      const size=carrier.scale.x
      const offset=carrier.position.distanceTo(centre)
      if(offset>1e-5)route.shifted++
      if(size<.069)route.small++
      if(gap<.15)route.close++
      if(idx>=80&&where.phase==="takeoff"&&offset>1e-5)route.late=(route.late||0)+1
      if(gap<route.min){
        route.min=gap;route.where=[idx,where.phase,size,offset]
        if(!best||gap<best.gap)best={gap,size,offset,pos:centre.toArray(),...where}
      }
      const grip=new T.Vector3(0,0,.86).applyMatrix4(edge.matrixWorld).sub(centre)
      const foot=pt.copy(carrier.position).sub(centre).clone()
      if(previous&&previous.phase===where.phase){
        const jump=grip.distanceTo(previous.grip)
        const delta=foot.distanceTo(previous.foot)
        if(jump>route.jump){route.jump=jump;route.move=[where.phase,idx,previous.size,size,previous.grip.toArray(),grip.toArray()]}
        if(delta>route.delta){route.delta=delta;route.step=[where.phase,idx,previous.size,size,previous.foot.toArray(),foot.toArray()]}
      }
      previous={grip,foot,size,phase:where.phase}
      if(gap>.14)return
      route.candidates++
      for(let k=0;k<2;k++){
        const camera=eyes[k]
        camera.rotation.set(j.pitch,-j.yaw,0,'YXZ')
        camera.position.set((k-.5)*.063,0,0).applyQuaternion(camera.quaternion).add(centre)
        camera.updateMatrixWorld(true)
        const test=inspect(camera,carrier,edge,sheath)
        if(test.lost||test.cross){
          route.hit++
          if(clip.length<100)clip.push({...where,gap,size,offset,eye:k,pos:centre.toArray(),pitch:j.pitch,yaw:j.yaw,faces:test.lost+test.cross,first:test.first})
        }
      }
   }
   const P=new T.Vector3(),D=P.clone(),M=new T.Matrix4()
   const dirs=[[0,0,-5.655],[0,0,1.731],[1.118,0,-.557],[-1.118,0,-.557],
     [-.277,.016,-.914],[.277,.016,-.914],[-.15,.014,-3.426],[.15,.014,-3.426]]
   const sheathe=[[0,0,-5.48],[.411,.095,0],[-.411,.095,0],[.277,.112,-3.35],[-.277,.112,-3.35]]
   const reports=[],contacts={},first={},support=[],totals={walking:0,riding:0,blade:0,case:0,land:0,vertices:0,bound:0}
   const elements=[]
   for(const part of [...w.hulls.steel,...w.hulls.casing]){
      const o=part.obj
      for(const child of o.isMesh?[o]:o.children){
         if(!child.isMesh||child.parent===w.blade.o&&w.hulls.steel.some(k=>k.obj===child)&&!o.isMesh)continue
         if(elements.some(row=>row.o===child))continue
         const attr=child.geometry.attributes.position
         elements.push({o:child,attr,owner:o})
         const bounds=[...w.hulls.steel,...w.hulls.casing].filter(q=>q.obj===o)
         for(let i=0;i<attr.count;i++){
            P.fromBufferAttribute(attr,i)
            if(!bounds.some(({center:a,radius:b})=>Math.abs(P.x-a.x)<=b.x+.0001&&Math.abs(P.y-a.y)<=b.y+.0001&&Math.abs(P.z-a.z)<=b.z+.0001)){
               throw Error('uncaptured vertex '+child.name+' '+P.toArray())
            }
            totals.bound++
         }
      }
   }
   let minimum=1,closest=1,low=0,smallT=null
   function error(type,where,info){
     contacts[type]=(contacts[type]||0)+1
     if(!first[type])first[type]={...where,pos:j.pos.toArray(),info}
   }
   function sword(obj,segments,key,where){
     if(!obj.visible)return
     M.copy(obj.matrixWorld)
     for(const point of segments){
       P.fromArray(point).applyMatrix4(M)
       D.subVectors(P,j.pos);totals[key]++
       const hit=w.collision.cast(j.pos.x,j.pos.y,j.pos.z,D,1,0)
       if(hit<.9999){
          if(reports.length<48)reports.push([where.id,where.k,where.i,point,hit,w.blade.carrier.scale.x,j.pos.toArray()])
          error(key,where,{end:P.toArray()})
       }
     }
   }
   j.start('play')
   const check=(where,withBlade)=>{
     const {x,y,z}=j.pos
     const gap=w.collision.body(x,y,z,false,true,.174)
     closest=Math.min(closest,gap)
     const phase=j.fly?'riding':'walking'
     totals[phase]++
     if(gap<.128||!Number.isFinite(x+y+z))error(phase,where,{gap})
     if(!j.fly&&j.motion!=='sheathe'&&j.dock<0&&j.arm<.01){
       const f=platform(w,x,z,y-.735)
       if(!f||Math.abs(f.y+1.65-y)>.471){
         // At the submerged stairs free swimming intentionally lifts the
         // body away from the tread. Retain the raw ground test in full
         // even during a swim, and test all contacts above unconditionally.
         const swim=j.dive.on
         support.push({...where,swim,x,y,z,h:f?.y,depth:j.depth,fly:j.fly,arm:j.arm})
         if(!swim||j.fly||j.arm||!(j.depth>0))error('ground',where,{h:f?.y,swim})
       }
     }
     if(!withBlade)return
     const {t,yaw,pitch,flight,arm,vr,pos,turn,speed}=j
     w.blade.sync({t,yaw,pitch,flight,arm,vr,pos,turn,velocity:speed})
     w.blade.carrier.updateMatrixWorld(true)
     observe(where)
     if(!w.blade.carrier.visible)return
     const s=w.blade.carrier.scale.x
     if(s<minimum){minimum=s;smallT={...where,pos:j.pos.toArray()}}
     if(s<.069)low++
     sword(w.blade.o,dirs,'blade',where);sword(w.blade.sheath,sheathe,'case',where)
     // The two tassel meshes have their own rotations during a draw. Test
     // animated world-space positions, not a point on the old straight axis.
     for(const {o,attr,owner} of elements){
       if(!owner.visible)continue
       const stride=Math.max(1,Math.floor(attr.count/(owner.isMesh?11:6)))
       for(let i=(where.i*37+where.k*53)%stride;i<attr.count;i+=stride){
         P.fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld)
         D.subVectors(P,j.pos);totals.vertices++
         const hit=w.collision.cast(j.pos.x,j.pos.y,j.pos.z,D,1,0)
         if(hit<.99998)error('geometry',where,{name:o.name,i,end:P.toArray(),hit})
       }
     }
   }
   for(let walk=0;walk<2;walk++)for(let id=0;id<5;id++)for(let k=0;k<24;k++){
     initial();routes.push(Object.assign(route,{walk,id,k}))
     j.warp(id)
     const start=j.pos.clone()
     j.yaw=j.goalYaw+=k*Math.PI/12
     j.vr=!!walk
     // Run at a wall or railing, then look around while drawing and lifting.
     for(let i=0;i<81;i++){
        const dt=[1/20,1/45,1/60,1/26][k%4]
        const input={f:1,right:i>51?.37:0,boost:(k%2)===0}
        j.advance(dt,input)
        check({id,k,i,phase:'run'},false)
     }
     j.vr=true
     w.vr.palm.fromArray([[.24,-.32,-.425],[.17,-.425,-.518],[.05,-.16,-.36],[.361,-.247,-.493]][(walk+k)%4])
     j.takeoff()
     for(let i=0;i<140;i++){
       const r=i>79
       const input={f:r?1:0,up:r?(k%3===0?.45:k%3===1?-.16:0):0,turn:i<106?.38:0,tilt:i<67?Math.sin(k)*.188:0,boost:j.vr||k%4===0}
       j.advance(1/30,input);check({walk,id,k,i,phase:'takeoff'},true)
     }
     // Descend on the original walking point at different headings.
     j.warp(id);j.yaw=j.goalYaw+=k*Math.PI/12
     j.vr=true;j.fly=true;j.arm=j.flight=1;j.actionTime=-1000
     let safeY=start.y
     for(let h=0;h<=5;h+=.136){
       if(blocked(w,start.x,start.y+h,start.z))break
       safeY=start.y+h
     }
     j.pos.y=safeY
     if(!j.land(true))continue
     totals.land++;route.landed=true
     for(let i=0;i<207;i++){
       j.advance(1/31,{})
       check({walk,id,k,i,phase:'return'},true)
     }
     if(j.fly||j.arm||j.motion)error('unfinished',{id,k},{fly:j.fly,arm:j.arm,motion:j.motion})
   }
   const sum=key=>routes.reduce((s,d)=>s+d[key],0)
   const summary=Object.fromEntries(['n','visible','shifted','small','close','candidates','hit'].map(k=>[k,sum(k)]))
   summary.overshoot=routes.filter(t=>t.delta>.25).length
   summary.jumps=routes.filter(t=>t.jump>.30).length
   summary.maxJump=Math.max(...routes.map(t=>t.jump))
   return {summary,routes,totals,support,contacts,first,minimum,closest,low,smallT,reports,clip,best}
 })
 const doc={lab:hash(fs.readFileSync(file)),driver:hash(fs.readFileSync(__filename)),volume:hash(fs.readFileSync('tests/bladevolume351.cjs')),...result}
 fs.writeFileSync(root+'/report.json',JSON.stringify(doc),{flag:'wx'})
 console.log(JSON.stringify({summary:doc.summary,totals:doc.totals,contacts:doc.contacts,closest:doc.best,hit:doc.clip[0]}))
 assert(doc.routes.length===240&&doc.totals.land>206)
 assert.deepEqual(doc.contacts,{})
 if(process.argv.includes('--check'))assert.equal(doc.summary.hit,0)
},{file,width:1114,height:644}).catch(e=>{console.error(e);process.exitCode=1})
