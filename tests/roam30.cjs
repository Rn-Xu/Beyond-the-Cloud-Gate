// Meet the stag starting at many different places along its entire orbit,
// including the turnaround, crossing the doorstep, missed greetings,
// approaching the moving head, and the first and subsequent strokes.
const assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile'),long=process.argv.includes('--long')
require('./browser.cjs')(async page=>{
 const report=await page.evaluate(({long,mobile})=>{
   const {j,w,T,blocked,platform}=dev,{keeper:k,realm:r}=w
   const {model,s,driver,path,counter,life}=w.stag,home=s.p.position,g=driver.guard,a=driver.profile
   const N=long?72:16,v=new T.Vector3(),exit={x:-4.213,z:-.289}
   const round=x=>+x.toFixed(3)
   const local=p=>v.copy(p).sub(home).toArray().map(round)
   const fails=[],max={wait:0,pivot:0,stopped:0,reach:0},turns=[],trail=[]
   let samples=0,hits=0,nod=0,half=0,full=0,frame=0
   const diag=(why,i)=>fails.push({i,why,phase:life.phase,mood:driver.decision.mood,pos:local(j.pos),center:local(g.center),head:local(g.crown),spin:a.spin,d:round(a.d),bearing:round(driver.decision.bearing),speed:round(a.v),gap:round(g.crown.distanceTo(j.pos)),focus:r.focus()?.key})
   const aim=target=>{
     v.subVectors(target,j.pos);j.goalYaw=j.yaw=Math.atan2(v.x,-v.z)
     j.goalPitch=j.pitch=Math.atan2(v.y,Math.hypot(v.x,v.z))
   }
   let run=0,pace=40,inSpin=false
   function step(t,f=0){
     const n=Math.max(1,Math.round(t*pace))
     for(let h=0;h<n;h++){
        j.advance(t/n,{f})
        frame++
        if(a.spin){if(!inSpin){turns.push(run);inSpin=true}max.pivot=Math.max(max.pivot,a.pivot)}
        else inSpin=false
        if(driver.stats.still>max.stopped)max.stopped=driver.stats.still
        if(blocked(w,j.pos.x,j.pos.y,j.pos.z,!j.fly)){
           hits++
           if(hits<4)diag('hit',run)
        }
     }
   }
   function walk(x,z){
      let stalled=0,best=1e3
      for(let h=0;h<pace*6;h++){
         const nx=x+home.x-j.pos.x,nz=z+home.z-j.pos.z,d=Math.hypot(nx,nz)
         if(d<.058)return true
         if(d<best-.00016){stalled=0;best=d}else if(++stalled>pace*.41)return false
         j.goalYaw=j.yaw=Math.atan2(nx,-nz);j.goalPitch=j.pitch=0
         step(1/pace,Math.min(d*4.4,1))
      }
      return false
   }
   const set=(x,z)=>{
      j.pos.copy(home);j.pos.x+=x;j.pos.z+=z
      j.floor=platform(w,j.pos.x,j.pos.z,home.y+1.391)
      j.pos.y=j.floor.y+1.65
   }
   j.start('play')
   for(let i=0;i<N;i++){
      run=i; pace=[24,32,50,67][i%4]
      ;['stag-pear','stag-fed','stag-touch'].forEach(id=>r.marks.delete(id))
      k.reset(r)
      k.visit()
      const orig=path.L*(i+.137)/N
      Object.assign(a,{d:orig,trail:orig,sign:i%5===2?-1:1,turn:Math.sin(i)*.384})
      // Start with a pre-existing walking pose. The map may be reopened at any time.
      path.place(j.t,a.d,0,a.eat,a.turn,0,0,0,a);g.update()
      if(g.test(j.pos.x,j.pos.y,j.pos.z,true)){diag('unsafe-landing',i);continue}
      set(-3.926,-5.472)
      step(.138)
      aim(counter.home)
      if(r.focus()?.key!=='stag-pick'){diag('pear',i);continue}
      r.touch();step(.943)
      if(!life.held){diag('lost',i);continue}
      if(!walk(exit.x,-3.21)||!walk(exit.x,-1.643)||!walk(exit.x+.748*Math.cos(i*1.56),exit.z+.224*Math.sin(3.157*i))){diag('exit',i);continue}
      let wait=0
      for(;wait<18.126;wait+=.14){
         aim(g.cheek)
         if(!a.spin&&a.v<.52&&a.eat<.367&&Math.abs(driver.decision.bearing)<1.81&&g.cheek.distanceTo(j.pos)<2.298&&driver.decision.range<3.109&&r.focus()?.key==='stag-offer')break
         step(.14)
      }
      max.wait=Math.max(max.wait,wait)
      if(wait>=18.126){diag('wait',i);continue}
      r.touch()
      if(life.phase!=='offer'){diag('feed',i);continue}
      step(3.351)
      if(!life.bond||life.held){diag('bond',i);continue}
      half++
      const dx=g.crown.x-j.pos.x,dz=g.crown.z-j.pos.z,t=Math.atan2(dx,dz)+.816*Math.cos(.85+i*2.05)
      const dest=g.crown.clone().sub(home)
      walk(dest.x-.595*Math.sin(t),dest.z-.595*Math.cos(t));step(.291)
      aim(g.crown)
      if(g.crown.distanceTo(j.pos)>.833||r.focus()?.key!=='stag-offer'){
         const u=v.subVectors(g.crown,j.pos);u.y=0
         const target=g.crown.clone().sub(home).addScaledVector(u.normalize(),-.514)
         walk(target.x,target.z);step(.237);aim(g.crown)
      }
      max.reach=Math.max(max.reach,g.crown.distanceTo(j.pos))
      if(r.focus()?.key!=='stag-offer'){diag('focus',i);continue}
      r.touch()
      if(life.phase!=='nuzzle'){diag('nuzzle',i);continue}
      step(.926)
      if(a.nod>.2)nod++
      if(i%6===0)trail.push([i,round(orig),round(wait),local(j.pos),round(a.nod)])
      step(2.071)
      if(!r.has('stag-touch')||!life.flower){diag('plant',i);continue}
      full++;samples+=pace
   }
   return {N,half,full,hits,frame,nod,pivots:turns.length,max:Object.fromEntries(Object.entries(max).map(([k,v])=>[k,round(v)])),trail,fails}
 },{long,mobile})
 console.log(JSON.stringify(report))
 assert.equal(report.full,report.N)
 assert.equal(report.hits,0)
},{mobile,width:mobile?393:1024,height:mobile?852:576})
