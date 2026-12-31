// Check the installed socket, not just an authoring height. Approach both
// eaves by flight from the bridge. Sample ordinary inputs all the way home.
const fs=require('fs'),assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile'),check=process.argv.includes('--check'),tag=mobile?'-m':''
require('./browser.cjs')(async p=>{
 const data=await p.evaluate(()=>{
    const {w,j,T,draw,blocked}=dev
    j.start('explore');draw()
    const v=(...a)=>new T.Vector3(...a),buf=v(),tup=v(0,1.941,0)
    const report={sockets:[],rings:0,worst:0,low:[],attacks:[],ticks:0,rendered:0,inside:0,travel:0,wake:[],land:false,walk:0,route:[],failed:[]}
    const spikes=[],centers=[]
    for(let [k,b] of w.chimes.entries()){
       const {frame,o,at,s,fit}=b
       if(!fit){report.failed.push([k,b.error]);continue}
       const {top,oldHeight,R,pivot}=fit
       const a=o.getWorldPosition(v()),near=frame.geometry.attributes.position
       frame.updateWorldMatrix(true,false)
       let worst=0,seats=0
       for(let i=0;i<top.length;i++){
          const ang=2*Math.PI*i/top.length
          const q=o.position.clone().add(v(R*s*Math.sin(ang),0,R*s*Math.cos(ang))).applyMatrix4(o.parent.matrixWorld)
          q.y=top[i]+.006*s
          let e=Infinity
          // Match the actual manufactured rim in the shared mesh.
          for(let n=0;n<near.count;n++){
             buf.fromBufferAttribute(near,n).applyMatrix4(frame.matrixWorld)
             e=Math.min(e,buf.distanceToSquared(q))
          }
          const y=oldHeight-.491
          const target=y+tup.y*w.collision.cast(q.x,y,q.z,tup,1,0)
          const gap=Math.max(Math.abs(q.y-target-.006*s),Math.sqrt(e))
          if(gap<.00006)seats++
          report.rings++
          worst=Math.max(worst,gap)
       }
       report.sockets.push([k,o.parent.name,seats,worst,a.distanceTo(at),+(fit.center-oldHeight).toFixed(4)])
       if(seats!==24||at.distanceTo(a)>.00002)report.failed.push([k,seats,worst])
       report.worst=Math.max(report.worst,worst)
       centers.push(at.clone().add(v(0,-.61*s,0)))
    }
    const wing=w.chimes.filter(b=>b.o.parent.name==='浮生院')
    const lanes=wing.map(()=>new Set()),old=v(),pos=j.pos
    const aim=v(),dir=v()
    const trigger=w.sound.event
    w.sound.event=function(k,at){if(k==='eave')report.attacks.push([j.t,at.toArray(),j.speed]);return trigger.apply(this,arguments)}
    function step(input={},look=null){
       old.copy(pos)
       if(look){
          const d=dir.copy(look).sub(pos),pitch=Math.atan2(d.y,Math.hypot(d.x,d.z))
          const a=Math.atan2(d.x,-d.z)-j.goalYaw
          j.aim(T.MathUtils.clamp(Math.atan2(Math.sin(a),Math.cos(a)),-.093,.093),T.MathUtils.clamp(pitch-j.goalPitch,-.049,.049))
       }
       j.advance(1/60,input)
       if(blocked(w,pos.x,pos.y,pos.z,!j.fly))report.inside++
       report.travel+=pos.distanceTo(old)
       report.ticks++
       if(report.ticks%4!==0)return
       draw();report.rendered++
       for(let [i,b] of wing.entries()){
          lanes[i].add(b.level)
          if(b.pulse>=0&&!report.wake.some(w=>w[0]===i&&w[1]===b.pulse))report.wake.push([i,b.pulse])
          if(b.nodes.some((o,j)=>o.geometry!==w.chimeWare[b.level][j]))report.failed.push(['mixed-tier',i,b.level])
       }
    }
    j.takeoff()
    for(let k=0;k<187;k++)step()
    for(let [i,target] of [[0,8.25,26.52],[8.97,8.26,28.42],[8.97,8.26,32.65],[8.97,8.28,26.53],[-8.97,8.29,26.53],[-8.97,8.28,32.65],[-8.97,8.31,26.53],[.01,6.556,26.523],[.01,3.761,26.528]].entries()){
       const to=v(...target),thrust=v(),look=aim.set(i<4?8.97:-8.97,8.133,33.78)
       if(i>=7)look.set(0,3.21,35.11)
       let n=0
       for(;n<310;n++){
          thrust.subVectors(to,pos)
          if(thrust.length()<.061&&j.vel.length()<.58)break
          thrust.multiplyScalar(3.548).addScaledVector(j.vel,-.21).clampLength(0,9.72).multiplyScalar(1/13.871)
          step({thrust},look)
       }
       report.route.push([i,n,+pos.distanceTo(to).toFixed(4),...pos.toArray().map(v=>+v.toFixed(3))])
       if(n>=310||!j.fly){report.failed.push(['route',i,n,j.fly]);break}
       for(let k=0;k<12;k++)step({},look)
    }
    report.land=j.land(true)
    for(let i=0;i<301;i++)step()
    const start=pos.clone()
    for(let i=0;i<62;i++)step({f:.551})
    report.walk=start.distanceTo(pos)
    report.final=[j.fly,j.arm,j.flight,j.stow]
    report.lanes=lanes.map(s=>[...s])
    return report
 })
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/chimes'+tag+'.json',JSON.stringify(data,null,2))
 console.log(JSON.stringify({...data,sockets:data.sockets.length}))
 if(check){
   assert.deepEqual(data.failed,[])
   assert.equal(data.inside,0)
   assert(data.sockets.length===26&&data.rings===624)
   assert.equal(data.attacks.length,2)
   assert.equal(data.wake.length,2)
   assert(data.land&&data.walk>1.2)
   assert.deepEqual(data.final,[false,0,0,1])
   for(let a of data.lanes)assert(a.includes(0)&&a.includes(1))
 }
},{mobile,width:mobile?411:1280,height:mobile?814:720})
