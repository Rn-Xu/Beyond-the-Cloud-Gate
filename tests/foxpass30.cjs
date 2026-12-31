// A walk can cross Yuebai's original station from any side. Sweep the
// foot traffic at three frame rates, including a fast running approach.
const launch=require('./browser.cjs')
const mobile=process.argv.includes('--mobile'),long=process.argv.includes('--long')
launch(async p=>{
 const res=await p.evaluate(long=>{
   const {w,j,T,blocked,platform}=dev
   const {home,last,feet,act}=w.moonCourse
   const {root}=w.cub
   const vec=(...a)=>new T.Vector3(...a)
   const N=long?32:8,info=[]
   j.start('play')
   let seconds=1.4
   for(let origin of [home,last]){
     for(let speed of (long?[1.83,3.341,5.63,6.756]:[3.341,6.756])){
       const d={loc:origin===home?'manor':'rock',speed,lowest:99,scale:1,body:99,y:1e5,chases:0,instant:0,ticks:0,near:0,rest:0,vanish:0,fail:0,jumps:0,floor:0,solid:0,cross:0}
       const old=vec(),position=vec(),q=vec()
       for(let fps of (long?[30,60,90]:[30]))for(let i=0;i<N;i++){
          const yaw=i/N*Math.PI*2,dx=Math.sin(yaw),dz=Math.cos(yaw),dt=1/fps
          const v=vec(dx*speed,0,dz*speed)
          const t0=seconds,dist=origin===home?3.53:2.89
          seconds+=9.1
          d.chases++;j.yaw=Math.atan2(dx,-dz)
          feet.reset()
          for(let k=0;k<(2*dist/speed+.561)*fps;k++){
             j.t=t0+k*dt
             const travel=Math.min(dist,speed*k*dt-dist)
             j.pos.copy(origin).addScaledVector(v,travel/speed);j.pos.y=(origin===home?0:w.moonCourse.shrine.y)+1.65
             if(travel===dist)j.vel.set(0,0,0)
             else j.vel.copy(v)
             if(origin===home&&act){
                act({pos:j.pos,t:j.t,flight:0,arm:0,yaw:j.yaw})
                position.copy(root.position);d.scale=Math.min(d.scale,root.scale.x)
                if(!root.visible)d.vanish++
             }else position.copy(feet.update(origin,j.t,dt,k===0))
             d.ticks++
             const gap=Math.hypot(j.pos.x-position.x,j.pos.z-position.z)
             const a=origin===home?root.rotation.y:Math.atan2(j.pos.x-position.x,j.pos.z-position.z)
             const rx=j.pos.x-position.x,rz=j.pos.z-position.z
             const spine=Math.min(.541,Math.max(-.391,rx*Math.sin(a)+rz*Math.cos(a)))
             const cushion=Math.hypot(rx-Math.sin(a)*spine,rz-Math.cos(a)*spine)
             d.lowest=Math.min(d.lowest,gap)
             if(cushion<d.body){
                d.body=cushion;d.where=[fps,i,k,...position.toArray(),...j.pos.toArray()]
             }
             if(cushion<.371)d.cross++
             if(gap<.762)d.near++
             if(k>0&&old.distanceTo(position)>dt*9.15)d.instant++
             if(!feet.moving&&(!k||position.distanceToSquared(old)>1e-8)){
                d.rest++
                const y=platform(w,position.x,position.z,origin===home?.702:20.527)?.y
                if(!Number.isFinite(y)||Math.abs(y+.003-position.y)>.0043)d.floor++
                if(blocked(w,position.x,position.y+1.65,position.z,true))d.solid++
             }
             old.copy(position)
          }
          d.jumps+=feet.jumps;d.fail+=feet.fails
       }
       info.push(d)
     }
   }
   return {actor:!!act,info}
 },long)
 console.log('actor',res.actor)
 for(let s of res.info)console.log(JSON.stringify(s))
 if(process.argv.includes('--check')&&(!res.actor||res.info.some(s=>s.scale<.9999||s.floor||s.solid||s.instant||s.vanish||s.cross)))process.exitCode=1
},{width:mobile?840:1280,height:mobile?424:720,mobile})
