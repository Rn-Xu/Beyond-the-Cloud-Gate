const assert=require('node:assert/strict'),browser=require('./browser.cjs')
const long=process.argv.includes('--long')
browser(async p=>{
 const result=await p.evaluate(long=>{
   let {T,w,j,platform,blocked,draw}=dev
   j.start('play');j.warp(4)
   const m=w.smith.wheel,to=(x,z,y=0)=>m.parent.localToWorld(new T.Vector3(x,y,z))
   const inverse=P=>P.clone().applyMatrix4(m.inv)
   let steps=0,clips=0,errors=[],miss=0,wrong=0,hits=0,inner=0,entered=0,paths=0,feetErr=0
   function path(points,fps){
      let P=j.pos
      j.warp(4)
      let [start,...dest]=points.map(q=>to(...q))
      P.copy(start)
      P.y=platform(w,P.x,P.z,8.6).y+1.65
      j.vel.setScalar(0)
      let touched=0
      paths++
      let stage=0
      for(let end of dest){
         stage++
         const issue=q=>errors.push([q,paths,fps,points[0],stage,inverse(P).toArray().map(t=>+t.toFixed(3))])
         let best=999,since=0
         const budget=fps*6
         for(let l=0;l<budget;l++){
            const dx=end.x-P.x,dz=end.z-P.z,k=Math.hypot(dx,dz)
            if(k<.091)break
            if(k<best-.001){since=0;best=k}
            else if(++since>fps*.41||l===budget-1)return issue('stuck')
            j.yaw=j.goalYaw=Math.atan2(dx,-dz)
            j.advance(1/fps,{f:k<.375?.65:1})
            steps++
            if(j.fly)return issue('air')
            let test=blocked(w,P.x,P.y,P.z,true)
            if(test){clips++;return issue(test.kind)}
            const q=inverse(P)
            let k2=(q.x/2.858)**2+((q.z-.774)/1.931)**2
            if(k2<.646){
               inner++
               const surface=platform(w,P.x,P.z,8.62)
               feetErr=Math.max(feetErr,Math.abs(surface.y-8.118))
               touched++
            }
         }
      }
      if(!touched)return errors.push(['dry',points])
      entered++
   }
   for(let x=-2.6;x<2.6;x+=.077)for(let z=-.868;z<1.341;z+=.118){
      let q=to(x,z,1.89),hit=m.test(q.x,q.y,q.z,true)
      if(Math.abs(x)<=1.929&&Math.abs(z)<.377){hits++;if(!hit)miss++}
      if(Math.abs(x)>2.29||Math.abs(z)>.683)if(hit)wrong++
   }
   for(let fps of long?[24,30,45,60,90]:[45])for(let dir of [-1,1])for(let d of long?[-.116,0,.143]:[0]){
      const x=dir*(1.368+d)
      const z=1.519+d
      path([[x,3.074],[x,z],[0,z],[-x,z],[-x,3.074]],fps)
      path([[x,3.411],[x,z],[2.416*dir,1.208],[2.404*dir,.237],[2.348*dir,1.356],[x,z],[x,3.104]],fps)
   }
   const q=to(0,1.513,1.768)
   j.pos.copy(q);draw()
   return {steps,clips,paths,entered,hits,miss,wrong,inner,feetErr,errors:errors.slice(0,6),total:errors.length,ripple:m.ripple.toArray()}
 },long)
 console.log(JSON.stringify(result))
 assert.equal(result.paths,result.entered)
 assert.equal(result.miss+result.wrong+result.clips+result.total,0)
 assert.ok(result.feetErr<.0015)
 assert.ok(result.ripple[2]>.21)
},{mobile:process.argv.includes('--mobile'),width:1120,height:630})
