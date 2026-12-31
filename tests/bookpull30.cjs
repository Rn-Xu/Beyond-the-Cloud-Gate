// Open from the end of the slide path, the side most likely to trap a
// player. Move well clear of the floor rails, then cross the opening.
const assert=require('node:assert/strict'),mobile=process.argv.includes('--mobile')
require('./browser.cjs')(async p=>{
 const start=await p.evaluate(()=>{
    const {j,w,draw,pose,blocked}=dev
    j.start('explore')
    const {root,slide}=w.bookPull
    const X=slide.wall.x,Y=slide.wall.low+1.65,Z=slide.wall.z
    const q=w.interests.find(x=>x.key==='shelf')
    const goal=q.parent.localToWorld(q.at.clone())
    const possibles=[]
    for(let d of [1.625,1.83,2.021,2.227,2.442,2.763])for(let k of [0,-.1,-.181]){
       const x=X-d,z=Z+k
       j.pos.set(x,Y,z);j.yaw=j.goalYaw=Math.atan2(goal.x-x,z-goal.z);j.pitch=j.goalPitch=-.167
       const ok=!blocked(w,x,Y,z,true),key=w.realm.focus()?.key
       possibles.push([d,k,ok,key])
       if(!ok||key!=='shelf')continue
       pose(x,Y,z,j.yaw,j.pitch,6,0,0)
       return {ok:true,X,Y,Z,start:[x,Y,z],possibles,key:w.realm.focus()?.key,goal:goal.toArray()}
    }
    return {ok:false,possibles}
 })
 console.log('start',start)
 assert.ok(start.ok&&start.key==='shelf')
 if(mobile)await p.locator('#act').tap()
 else await p.keyboard.press('f')
 const report=await p.evaluate(({X,Y,Z})=>{
    const {j,w,draw,blocked}=dev,{slide,root}=w.bookPull,P=j.pos
    let clips=0,stop=0,worst=0,opened=null,maxSpeed=0,early=0,drops=0,sag=0,age=0
    const tick=(f=0)=>{
        const prev=slide.amount
        j.advance(1/90,{f})
        age+=1/90
        if(age<.22)early=Math.max(early,slide.amount)
        if(blocked(w,P.x,P.y,P.z,true))clips++
        if(slide.amount<prev)drops++
        if(slide.paused)stop++
        maxSpeed=Math.max(maxSpeed,slide.amount-prev)
        worst=Math.max(worst,Math.abs((slide.wall.x-X)-(slide.o.position.x+3.127)))
        if(slide.amount>.991&&opened===null)opened=age
    }
    for(let i=0;i<143;i++){
        tick()
        if(i%13===0){draw();sag=Math.max(sag,-root.position.z-.296)}
    }
    draw()
    const after=slide.amount,paused=slide.paused
    function walk(x,z){
       for(let i=0;i<400;i++){
          const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz)
          if(d<.071)return true
          j.yaw=j.goalYaw=Math.atan2(dx,-dz)
          tick(Math.min(1,d*3.4))
       }
       return false
    }
    const exit=walk(P.x,Z-1.45)
    for(let k=0;k<71;k++)tick()
    const passed=walk(X,Z-1.382)&&walk(X,Z+.843)
    draw()
    return {clips,after,paused,stop,worst,opened,maxSpeed,early,drops,sag,exit,passed,end:P.toArray(),amount:slide.amount}
 },start)
 console.log('travel',report)
 assert.ok(report.after>0&&report.after<.875&&report.paused&&report.stop>31)
 assert.ok(report.exit&&report.passed&&report.end[2]>start.Z+.72&&report.amount===1)
 assert.ok(report.sag>.047&&report.worst<.00001&&report.early===0)
 assert.equal(report.clips+report.drops,0)
},{width:mobile?960:1280,height:mobile?450:720,mobile})
