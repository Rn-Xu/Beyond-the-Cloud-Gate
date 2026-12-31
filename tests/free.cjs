// Stress player-controlled approaches rather than sampling only the guided route.
const assert=require('node:assert/strict'),fs=require('node:fs')
require('./browser.cjs')(async p=>{
 const result=await p.evaluate(()=>{
   const {j,w,T,blocked,platform}=dev
   const P=new T.Vector3(),D=P.clone(),M=new T.Matrix4()
   const dirs=[[0,0,-5.655],[0,0,1.731],[1.118,0,-.557],[-1.118,0,-.557],
     [-.277,.016,-.914],[.277,.016,-.914],[-.15,.014,-3.426],[.15,.014,-3.426]]
   const sheathe=[[0,0,-5.48],[.411,.095,0],[-.411,.095,0],[.277,.112,-3.35],[-.277,.112,-3.35]]
   const reports=[],contacts={},first={},totals={walking:0,riding:0,blade:0,case:0,land:0,vertices:0,bound:0}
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
       if(!f||Math.abs(f.y+1.65-y)>.471)error('ground',where,{h:f?.y})
     }
     if(!withBlade||!j.arm)return
     const {t,yaw,pitch,flight,arm,vr,pos,turn,speed}=j
     w.blade.sync({t,yaw,pitch,flight,arm,vr,pos,turn,velocity:speed})
     w.blade.carrier.updateMatrixWorld(true)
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
   for(let id=0;id<5;id++)for(let k=0;k<24;k++){
     j.warp(id)
     const start=j.pos.clone()
     j.yaw=j.goalYaw+=k*Math.PI/12
     j.vr=(k%5===2)
     // Run at a wall or railing, then look around while drawing and lifting.
     for(let i=0;i<81;i++){
        const dt=[1/20,1/45,1/60,1/26][k%4]
        const input={f:1,right:i>51?.37:0,boost:(k%2)===0}
        j.advance(dt,input)
        check({id,k,i,phase:'run'},false)
     }
     j.takeoff()
     for(let i=0;i<140;i++){
       const r=i>79
       const input={f:r?1:0,up:r?(k%3===0?.45:k%3===1?-.16:0):0,turn:i<106?.38:0,tilt:i<67?Math.sin(k)*.188:0,boost:j.vr||k%4===0}
       j.advance(1/30,input);check({id,k,i,phase:'takeoff'},i%4===0)
     }
     // Descend on the original walking point at different headings.
     j.warp(id);j.yaw=j.goalYaw+=k*Math.PI/12
     j.fly=true;j.arm=j.flight=1;j.actionTime=-1000
     let safeY=start.y
     for(let h=0;h<=5;h+=.136){
       if(blocked(w,start.x,start.y+h,start.z))break
       safeY=start.y+h
     }
     j.pos.y=safeY
     if(!j.land(true))continue
     totals.land++
     for(let i=0;i<207;i++){
       j.advance(1/31,{})
       check({id,k,i,phase:'return'},i%5===0)
     }
     if(j.fly||j.arm||j.motion)error('unfinished',{id,k},{fly:j.fly,arm:j.arm,motion:j.motion})
   }
   return {totals,contacts,first,minimum,closest,low,smallT,reports}
 })
 fs.writeFileSync('work/freeflight.json',JSON.stringify(result,null,2))
 console.log(JSON.stringify({...result,reports:result.reports.map(q=>q.slice(0,4))}))
 if(process.argv.includes('--check')){assert.deepEqual(result.contacts,{});assert.ok(result.totals.land>103)}
},{width:1114,height:644})
