// Probe the three interfaces of the ridge: turf, treads and summit.
// Physical objects are never hidden or disabled for this check.
const assert=require('node:assert/strict')
const run=require('./browser.cjs')
const long=process.argv.includes('--long'),mobile=process.argv.includes('--mobile')
run(async p=>{
 const report=await p.evaluate(({long})=>{
    const {w,j,blocked,platform}=dev
    const {s}=w.stag,{x:X,y:Y,z:Z}=s.data
    const {profile,N}=s.edge
    let cracks=0,rises=0,topError=0,rails=0,left=0
    let probes=0,maxt=0,walkHits=0,vertical=0,shaft=0,steps=0,landings=0,changes=0,disallowed=0
    const bad=[],extreme=[]
    j.start('play')
    for(let i=0;i<=N;i++){
       const [x,y,z]=profile[i][0]
       topError=Math.max(topError,Math.abs(s.elevation(x*.999999,z*.999999)-y))
       for(let k=0;k<profile[i].length;k++){
          if(k&&profile[i][k-1][1]<=profile[i][k][1])rises++
          if(i===N)for(let h=0;h<3;h++)if(profile[i][k][h]!==profile[0][k][h])cracks++
       }
    }
    const floorAt=(x,z)=>platform(w,X+x,Z+z,Y+.922)
    for(let n=0;n<=5;n++){
       let old=null
       for(let i=0;i<=431;i++){
          const x=15.61+11.33*i/431,z=-1.13+.217*(n-2.5),a=floorAt(x,z)
          probes++
          if(!a||Math.abs(a.y-Y)>1.04){bad.push(['base',n,x,z,a?.y]);continue}
          const hit=blocked(w,X+x,a.y+1.65,Z+z,true)
          if(hit)walkHits++
          if(n>0&&n<5&&x>=23.11&&i%2===0)for(let k=0;k<9;k++){
             vertical++
             if(blocked(w,X+x,a.y+1.65+.137*k,Z+z,false))shaft++
          }
          if(hit&&Math.abs(z+1.13)<.5)bad.push(['walk',n,x,z,a.y-Y])
          if(old!==null)maxt=Math.max(maxt,Math.abs(a.y-old))
          old=a.y
       }
    }
    // Track raw lateral clearance of both upper rails, then test an
    // actual docking, a circular return and walking the sword away.
    for(let i=0;i<=124;i++){
       const x=15.921+(23.651-15.921)*i/124
       const a=floorAt(x,-1.13)
       if(!a){bad.push(['slit',x,i]);continue}
       for(let d of [-1,1]){
          rails++
          if(!blocked(w,X+x,a.y+1.65,Z-1.13+d*.873,true)){
             left++
             if(extreme.length<4)extreme.push([x,d])
          }
       }
    }
    for(let fps of long?[24,60,90]:[36])for(let d of long?[-.338,0,.338]:[0])
       for(let z of [15.062,16.707,18.126,19.539,21.576,22.992,24.326,26.427]){
          const x=z,u=-1.13+d,a=floorAt(x,u)
          if(!a){bad.push(["air penetration",x,d]);continue}
          j.warp(0)
          j.pos.set(X+x,a.y+1.65+1.094,Z+u)
          j.fly=true;j.flight=j.arm=1;j.floor=null
          j.goalYaw=j.yaw=-Math.PI/2
          if(!j.land()){
             disallowed++
             if(x<23.47)bad.push(['refused landing',x,d])
             else if(extreme.length<9)extreme.push(['overhead branch',x,d])
             continue
          }
          const dt=1/fps
          let landed=false,caught=false,walked=false
          let last=-1
          for(let k=0;k<fps*6.1;k++){
             j.advance(dt,k>fps*3.521?{f:.243}:{})
             steps++
             if(!j.fly&&!landed){landed=true;landings++}
             if(landed&&j.dock===1)caught=true
             if(landed&&caught&&!j.arm&&Math.hypot(j.pos.x-X-x,j.pos.z-Z-u)>.32)walked=true
             if(landed&&j.dock>=0&&j.dock<1&&j.dock<last)bad.push(['reverse dock',x,d])
             last=j.dock
             if(blocked(w,j.pos.x,j.pos.y,j.pos.z,!j.fly)){
                bad.push(['inside',x,d,j.pos.x-X,j.pos.y-Y,k]);break
             }
          }
          if(!walked)bad.push(['continuity',fps,x,u,landed,caught,j.fly,j.arm,j.pos.x-X,j.pos.y-Y,j.dock])
          else changes++
       }
    return {N,cracks,rises,topError,probes,maxStep:maxt,walkHits,vertical,shaft,rails,left,steps,landings,changes,disallowed,extreme,bad:bad.length,failures:bad.slice(0,6),last:bad.slice(-8)}
 },{long})
 console.log(JSON.stringify(report))
 assert(report.cracks===0&&report.rises===0&&report.topError<.0001&&report.bad===0&&report.changes>5&&report.left===0&&report.maxStep<.211&&report.walkHits===0&&report.shaft===0&&report.disallowed===0)
},{width:932,height:526,mobile})
