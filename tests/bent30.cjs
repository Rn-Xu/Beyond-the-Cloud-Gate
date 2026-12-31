// Real walk targets in both directions. The bridge arc is checked against
// the rendered floor triangles and the gameplay pads, not an idealised arc.
const assert=require('node:assert/strict')
const check=process.argv.includes('--check'),long=process.argv.includes('--long'),mobile=process.argv.includes('--mobile')
require('./browser.cjs')(async p=>{
 const result=await p.evaluate(({long})=>{
   const {j,w,T,blocked,platform,draw,pose}=dev
   j.start('explore')
   const boards=w.bridgeTreads
   const q={count:boards.length,samples:0,air:0,collision:0,worst:0,high:0,paths:[],rail:[],below:[],fail:[],notes:[]}
   const v=new T.Vector3(0,-.299,0)
   const places=long?[-1.18,-.959,-.781,-.462,-.28,-.08,0,.279,.632,.84,1.177]:[-1.181,-.371,.045,.941,1.189]
   for(let [i,t] of boards.entries()){
     const z=t.z+40
     for(let x of places)for(let u of [-.122,-.049,0,.065,.119]){
        const Z=z+u,Y=t.Y+t.slope*u
        const under=platform(w,x,Z,Y+.21)
        const cast=w.collision.cast(x,Y+.118,Z,v,1,0)
        if(!under||Math.abs(under.y-Y)>.014)q.air++
        if(blocked(w,x,Y+1.65,Z,true))q.collision++
        const offset=Y+.118+v.y*cast-Y
        if(Math.abs(offset)>q.worst){
           q.worst=Math.abs(offset);q.high=offset;q.where=[i,x,Y,Z]
        }
        if((!under||Math.abs(under.y-Y)>.014||Math.abs(offset)>.018)&&q.notes.length<5)q.notes.push({i,x,Z,Y,under:under?.y,offset})
        q.samples++
     }
   }
   const P=j.pos
   function at(x,z,yaw){
      j.motion='';j.stow=1;j.stowOnCatch=j.fly=j.landing=j.prepare=false;j.dock=-1
      j.vel.set(0,0,0);j.bow=j.zoom=j.flight=j.arm=0;j.boarding=null;j.speed=0
      j.pitch=j.goalPitch=0;j.yaw=j.goalYaw=yaw
      j.floor=platform(w,x,z,1.119)
      P.set(x,j.floor.y+1.65,z)
   }
   for(let fps of long?[13,30,60,90]:[23,60]){
      const dt=1/fps
      for(let side of [-1,1]){
         for(let u of [-1.069,.053,1.069]){
            const z=side===1?12.583:30.045
            at(u,z,side===1?Math.PI:0)
            const line={fps,side,u,N:0,peak:0,err:0,jump:0,clips:0,fly:0}
            while(side*(P.z-(side===1?30.04:12.593))<0&&line.N<10*fps){
               const y=P.y
               j.advance(dt,{f:1,boost:fps===30})
               if(blocked(w,P.x,P.y,P.z,!j.fly))line.clips++
               if(j.fly)line.fly++
               const h=platform(w,P.x,P.z,1.345)
               line.err=Math.max(line.err,h?Math.abs(P.y-h.y-1.65):100)
               line.peak=Math.max(line.peak,Math.abs(P.y-y)/dt)
               line.jump=Math.max(line.jump,Math.abs(P.y-y))
               line.N++
            }
            line.covered=Math.abs(P.z-z)
            if(line.fly||line.clips||line.err>.141||line.jump>.126||line.covered<17.353)q.fail.push(line)
            q.paths.push(line)
         }
      }
   }
   // Deliberate contact. The railing should stop a walking player and
   // permit a short backstep, including on the steep end boards.
   for(let d of [-1,1])for(let t of [.044,.202,.351,.483,.698,.795,.936]){
       at(d*.716,12.52+17.599*t,d*Math.PI/2)
       for(let i=0;i<74;i++)j.advance(1/60,{f:1})
       let peak=d*P.x
       const stuck=!!blocked(w,...P.toArray(),true)
       for(let i=0;i<30;i++)j.advance(1/60,{f:-1})
       const back=d*P.x
       const l={d,t,peak,stuck,back}
       if(peak>1.419||peak<1.082||stuck||back>.61)q.fail.push(l)
       q.rail.push(l)
   }
   for(let y of [-1.216,-2.35,-3.914]){
      for(let d of [-1,1]){
         at(0,21.319,Math.PI*.5*d)
         P.set(-d*5.817,y,21.319)
         j.fly=true;j.flight=j.arm=1;j.actionTime=j.liftAt=-100
         let hits=0
         for(let k=0;k<94;k++){
            j.advance(1/90,{f:1})
            if(blocked(w,...P.toArray()))hits++
         }
         const line={y,d,z:P.z,end:P.x,hits}
         if(d*P.x<4.47||hits)q.fail.push(line)
         q.below.push(line)
      }
   }
   draw()
   const total=q.paths.reduce((s,a)=>s+a.N,0)
   const peak=key=>Math.max(...q.paths.map(r=>r[key]))
   q.paths={total,n:q.paths.length,err:peak('err'),jump:peak('jump'),peak:peak('peak')}
   q.rail=[q.rail.length,Math.min(...q.rail.map(i=>i.peak)),Math.max(...q.rail.map(i=>i.peak))]
   return q
 },{long})
 console.log(JSON.stringify(result))
 if(check){
    assert.equal(result.count,60)
    assert.ok(!result.air&&!result.collision&&result.worst<.014)
    assert.deepEqual(result.fail,[])
 }
},{mobile,width:mobile?963:1152,height:mobile?449:648})
