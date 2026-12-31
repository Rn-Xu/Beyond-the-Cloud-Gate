const assert=require('node:assert/strict'),run=require('./browser.cjs')
const long=process.argv.includes('--long')
run(async p=>{
 const data=await p.evaluate(long=>{
   const {w,j,platform,blocked}=dev
   j.start('play')
   let steps=0,clips=0,routes=0,stepsChecked=0,maxerr=0
   const {origin,road}=w.smith
   const {steps:n,R,lo,hi,W,first,last}=road,bad=[],staticBad=[]
   const point=(a,r)=>[origin.x+r*Math.sin(a),origin.z-1.441+r*Math.cos(a)*1.081]
   const stair=(q,x)=>point(first+(last-first)*q/n,R+x)
   for(let i=1;i<=n;i++)for(let x of [-.724,-.419,0,.42,.731]){
      const [X,Z]=stair(i-.5,x),y=8+lo+(hi-lo)*i/n
      const foot=platform(w,X,Z,y+.16)
      const err=Math.abs((foot?.y||99)-y)
      stepsChecked++;maxerr=Math.max(maxerr,err)
      if(err>.012||blocked(w,X,y+1.65,Z,true))staticBad.push([i,x,err,blocked(w,X,y+1.65,Z,true)?.kind])
   }
   function follow(fps,offset,dir){
      j.warp(4)
      const P=j.pos
      let pts=[]
      for(let i=0;i<=n;i++)pts.push(stair(i,offset))
      const end=last-.089-offset*.037
      pts.push(point(end,R+offset))
      for(let r of [13.608,12.45,11.31,9.84,8.46,7.983,7.16,6.42,5.456])pts.push(point(end,r))
      pts.unshift([27.063,-215.851-offset])
      if(dir<0)pts.reverse()
      const [x,z]=pts[0]
      let y=platform(w,x,z,dir<0?19.25:8.217)?.y
      if(!y){bad.push({dir,fps,offset,floor:0});return}
      P.set(x,y+1.65,z)
      j.vel.setScalar(0)
      let goal=1,stalled=0,prev=Infinity
      routes++
      const issue=(fail,extra)=>bad.push({fail,extra,fps,offset,dir,goal,pos:[P.x-27,P.y-8,P.z+200].map(t=>+t.toFixed(3)),to:[pts[goal][0]-27,pts[goal][1]+200]})
      for(let i=0;i<fps*28;i++){
         const [x,z]=pts[goal]
         const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz)
         if(d<.237){
            goal++;prev=Infinity;stalled=0
            if(goal===pts.length)return
            continue
         }
         stalled=d>prev-.0004?stalled+1:0
         if(stalled>fps*.65){issue('stuck');return}
         prev=Math.min(d,prev)
         j.yaw=j.goalYaw=Math.atan2(dx,-dz);j.pitch=j.goalPitch=0
         j.advance(1/fps,{f:1})
         steps++
         if(j.fly){issue('air');return}
         const g=blocked(w,P.x,P.y,P.z,true)
         if(g){clips++;issue('hit',g.kind);return}
      }
      issue('timeout')
   }
   for(let fps of long?[24,30,45,60,90]:[60])for(let y of long?[-.551,-.293,0,.29,.548]:[-.5,0,.51])for(let d of [-1,1])follow(fps,y,d)
   return {routes,steps,clips,stepsChecked,maxerr,bad,staticBad}
 },long)
 const {bad,staticBad,...summary}=data
 console.log(summary,'static',staticBad.length,JSON.stringify(staticBad.slice(0,4)),'failed',bad.length,JSON.stringify(bad.slice(0,5)))
 assert.equal(bad.length+staticBad.length,0)
},{width:1024,height:576,mobile:process.argv.includes('--mobile')})
