const run=require('./browser.cjs'),assert=require('node:assert/strict')
run(async p=>{
 const x=await p.evaluate(()=>{
   const {w,j,T,advance,blocked}=dev,b=w.ship,r=w.realm
   j.start('explore')
   r.obtain('windcall')
   const q=b.root.position
   const trials=[],issues=[]
   let checks=0,clips=0,stalls=0,max=0,min=1e4,over=0,port=0
   for(let v of [0,2,1]){
     for(let [x,y,z] of [[-164,95,153],[166,52,-228],[-164,97,-228],[166,79,153],[0,56,39],[10,17,98],[-99,79,58],[0,81,-171],[26,55,-11],[18,60,38],[18,24,37],[20,68,43],[26,6,61],[152,39,-184],[-143,1,20],[-97,16,-55],[61,96,-88],[68,44,24],[-96,84,116],[-31,84,-97],[-47,76,114]]){
        if(v===0)b.reset()
        j.warp(0);j.takeoff()
        r.air=v
        j.motion='';j.flight=j.arm=1;j.dock=-1;j.pos.set(x,y,z);j.vel.set(0,0,0)
        j.yaw=j.goalYaw=Math.atan2(x-q.x,q.z-z)+.43*v
        if(blocked(w,x,y,z)){over++;continue}
        const at=q.clone(),ok=b.summon(),d=b.passage?.dest,bound=b.passage?.bound.clone()
        if(!ok){issues.push(['fail',x,y,z]);continue}
        if(!d){port++;continue}
        const time=b.passage.time
        const start=at.clone()
        let n=0,maxStep=0
        while(b.returning&&n<4500){
           const then=b.passage.clock,dt=[1/21,1/31,1/46,.082,.038][n%5]
           j.advance(dt,{})
           checks++;n++
           if(blocked(w,...j.pos.toArray()))clips++
           if(b.passage?.clock===then){stalls++;break}
           const h=q.y-b.chart.altitude(q.x,q.z)
           const k=at.distanceTo(q)
           if(k>maxStep)maxStep=k
           max=Math.max(q.y,max)
           if(Math.hypot(q.x-23.812,q.z-39.562)>.032)min=Math.min(h,min)
           at.copy(q)
        }
        const last=b.space.attach(j.pos)
        if(q.distanceTo(bound)>.001||last.x<19||Math.abs(last.z)>.04||maxStep>2.36)issues.push({x,y,z,v,target:bound.toArray(),orig:start.toArray(),dx:last.toArray(),err:q.distanceTo(bound),maxStep})
        trials.push({time,frame:n})
     }
   }
   return {trials:trials.length,checks,clips,stalls,max,min,over,port,issues}
 })
 console.log(JSON.stringify(x))
 assert(x.trials>47&&!x.clips&&!x.issues.length&&!x.stalls&&x.min>-.09&&x.max<89.31)
})
