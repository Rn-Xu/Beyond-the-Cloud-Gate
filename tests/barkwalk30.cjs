const assert=require('node:assert/strict'),run=require('./browser.cjs')
const long=process.argv.includes('--long'),stage=+process.argv.find(a=>a.startsWith('--stage='))?.split('=')[1]||1
run(async p=>{
 const report=await p.evaluate(({stage,long})=>{
    const {j,w,platform,blocked}=dev,{s}=w.stag
    const {x:A,y:B,z:C}=s.data
    let routes=0,steps=0,contacts=0,immersed=0,spans=0,highest=-12
    const bad=[],areas=[]
    j.start('play')
    function run(name,points,fps,reverse,shift){
       j.warp(0)
       const steps2=reverse?[...points].reverse():points
       const [X,Z,T=.8]=steps2[0]
       const start=platform(w,A+X,C+Z,B+T),P=j.pos
       const position=()=>[P.x-A,P.y-B,P.z-C].map(a=>+a.toFixed(3))
       const meta={name,fps,reverse,shift}
       routes++
       if(!start||Math.abs(start.y-B-T)>2.34){bad.push({...meta,reason:'start',at:[X,Z,T],y:start?.y});return}
       P.set(A+X,start.y+1.65,C+Z)
       w.movingParts.forEach(m=>m.update(P,0,true))
       j.floor=start
       for(let t=0;t<steps2.length;t++){
          const [x,z,y]=steps2[t]
          let k=0,ticks=0,prev=1e6,reason
          for(;k<fps*7;k++){
             const dx=A+x-P.x,dz=C+z-P.z,d=Math.hypot(dx,dz)
             if(d<.1)break
             ticks=d>prev-.00018?ticks+1:0;prev=Math.min(d,prev)
             if(ticks>fps*.61||j.fly){reason=j.fly?'air':'halt';break}
             j.yaw=j.goalYaw=Math.atan2(dx,-dz)
             j.advance(1/fps,{f:Math.min(1,d*2.46)})
             steps++
             if(j.depth>.31&&j.bathing?.id===-8)immersed++
             if(P.x-A>16&&P.x-A<23.65)spans++
             highest=Math.max(highest,P.y-B-1.65)
             if(blocked(w,P.x,P.y,P.z,true)){contacts++;reason='inside';break}
          }
          if(k>=fps*7)reason='timeout'
          if(y!=null&&Math.abs(P.y-B-y-1.65)>.521)reason=reason||'floor'
          if(reason){
             const item=blocked(w,P.x,P.y,P.z,true)
             bad.push({...meta,t,at:[x,z],pos:position(),kind:item?.kind,reason})
             return
          }
       }
    }
    const check=(name,points,shift)=>{
       if(!areas.includes(name))areas.push(name)
       for(let fps of long?[24,30,60,90]:[45])for(let reverse of [false,true])run(name,points,fps,reverse,shift)
    }
    const x=-4.213,z=-6.179
    for(let a of long?[-.286,0,.286]:[0]){
       check('bridge',[10.252,14.36,16.631,18.856,22.166,23.559,24.666,25.527].map(t=>[t,-1.13+a]),a)
       check('spring',[[7.654+a,.78],[7.967+a,-1.177],[7.911+a,-4.693],[5.863,-4.529+a],[3.165,-4.149+a],[1.945,-5.423+a]],a)
       if(stage>1){
          check('door',[[x+a,-.145],[x+a,z+3.97],[x+a,z+2.17],[x+a,z],[x+a,z-2.13],[x+a,z-4.142],[x+a,z-5.181]],a)
          const {a0,a1,n,r,H}=s.ladder
          const climb=Array.from({length:n+3},(_,i)=>{
             const q=a0+(i-.5)/n*(a1-a0)
             return [x+(r+a)*Math.sin(q),z+(r+a)*Math.cos(q),Math.max(0,Math.min(1,i/n))*H+.092]
          })
          climb.push([x-2.126+a,z+3.94,H+.393],[x+a,z+3.661,H+.277],[x+a,z+1.713,H+.417],[x+a,z,H+.173])
          check('stairs',climb,a)
       }
    }
    return {routes,steps,contacts,spans,immersed,highest,areas,bad:bad.length,examples:bad.slice(0,8)}
 },{stage,long})
 console.log(JSON.stringify(report))
 assert(!report.contacts&&!report.bad&&report.immersed>50&&report.spans>50)
},{width:983,height:562,mobile:process.argv.includes('--mobile')})
