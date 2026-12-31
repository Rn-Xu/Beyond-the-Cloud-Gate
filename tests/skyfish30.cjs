const assert=require('node:assert/strict')
require('./game30.cjs')('sky-fish',async({p,mobile,at,walk,look,snap,tap,interact,cast,tick,state})=>{
 await p.evaluate(()=>{
    const {w,j,T,advance}=dev
    j.start('play');w.ship.space.world(new T.Vector3(.163,1.65,.056),j.pos)
    j.floor=dev.platform(w,j.pos.x,j.pos.z,j.pos.y+.12)
    j.yaw=j.goalYaw=Math.PI/2;j.pitch=j.goalPitch=-.211
    advance(.312)
 })
 const key=async k=>{let a=await state();assert.equal(a.key,k,JSON.stringify(a))}
 const go=async (...points)=>{
    let steps=await p.evaluate(a=>a.map(([x,z])=>{const t=dev.w.ship.space.world(new dev.T.Vector3(x,0,z));return [t.x,t.z]}),points)
    at()
    await walk(...steps)
 }
 const aim=async (x,y,z)=>{
    let t=await p.evaluate(a=>dev.w.ship.space.world(new dev.T.Vector3(...a)).toArray(),[x,y,z])
    at();await look(...t)
 }
 const cabin=()=>go([.16,.05],[0,2.348],[0,3.859])
 const rod=()=>go([0,2.116],[.166,.035],[1.889,.118])
 const target=async k=>{
    const [x,y,z]=await p.evaluate(k=>{const d=dev.w.sightsByName.get(k);return d.parent.localToWorld(d.at.clone()).toArray()},k)
    at();await look(x,y,z);await key(k)
 }
 const journey=async k=>{
    await target('chart-'+k)
    await interact()
    const flight=await p.evaluate(()=>{
       const {w,j,blocked,draw}=dev,b=w.ship,S=b.space
       let n=0,clips=0,loss=0
       while(b.returning&&n<3897){
          j.advance(1/60);n++
          if(blocked(w,...j.pos.toArray(),true))clips++
          if(!b.aboard())loss++
       }
       draw()
       return {n,clips,loss,port:b.atPort(),sun:w.dark.value,x:b.root.position.x,y:b.root.position.y,z:b.root.position.z}
    })
    assert(flight.n>270&&flight.n<3897&&!flight.loss&&!flight.clips,JSON.stringify(flight))
    console.log('sailed',k,flight)
 }
 for(let i=0;i<4;i++){
    if(i===0)await go([1.816,.049])
    else if(i===1){
       await target('chart-dusk');await interact()
       await tick(5.46);await rod()
    }else{
       if(i===2){await target('chart-dusk');await interact();await tick(5.38)}
       await journey(i===2?'peach':'stars')
       await rod()
    }
    await aim(6.11,1.27,.021)
    await key('ship-fish')
    await interact()
    await tick(2.344)
    await key('ship-reel')
    const check=()=>p.evaluate(()=>{const a=dev.w.angling;return [a.phase,a.progress,a.tension,a.kind,dev.w.ship.aboard(),a.warning]})
    let count=0
    while(count<85){
       let [kind,f,k,id,on,loose]=await check()
       assert.equal(id,i);assert(on)
       if(kind!=='draw')break
       if(k<.499&&!loose)await interact()
       await tick(.288)
       if(count===7)await snap('rod'+i)
       count++
    }
    assert.equal((await check())[0],'greet',JSON.stringify(await check()))
    await tick(1.109);await snap('meet'+i)
    await tick(2.167);await snap('flip'+i)
    await cabin()
    await aim(1.593,1.548,3.891)
    await tick(1.721)
    await key('ship-mirror')
    await snap('glass'+i)
    console.log('spirit',i,count)
 }
 await journey('manor')
 let earned=await state()
 assert(earned.marks.includes('shoals'))
 for(let i=0;i<4;i++){
    await target('ship-gem-'+i);await interact();await tick(.62)
    assert.equal(await p.evaluate(()=>dev.w.realm.keeper),i)
    if(i===0){await target('ship-mirror');await interact();await tick(.31)}
 }
 await p.evaluate(()=>{dev.j.start('play');dev.advance(.4)})
 const a=await p.evaluate(()=>{const {w}=dev;return [w.realm.keeper,w.realm.familiar,w.realm.has('shoals')]})
 assert.deepEqual(a,[3,true,true])
 await tap('#ride','KeyE')
 await tick(1.368)
 const move=async (n,input)=>p.evaluate(({n,input})=>{
    const {j,w,T,blocked}=dev
    let clips=0,visible=0,lo=2,gap=99
    for(let k=0;k<n;k++){
       j.advance(1/60,input)
       if(k%5===0||k===n-1){
          dev.draw()
          const m=w.mate.root,p=m.position
          if(m.visible){
             const q=w.collision.body(p.x,p.y,p.z,false,true,1)
             visible++;lo=Math.min(lo,q-.389*m.scale.x)
             gap=Math.min(gap,p.distanceTo(j.pos))
          }
       }
       if(blocked(w,...j.pos.toArray()))clips++
    }
    return {clips,visible,lo,gap,pos:j.pos.toArray(),sky:j.fly}
 },{n,input})
 for(let [name,n,keys] of [['lintel',76,{f:1}],['loft',73,{up:1}],['free',118,{f:1}],['turn',106,{turn:1}],['spin',90,{turn:-1}],['flank',39,{}]]){
     const s=await move(n,keys)
     console.log(name,s)
     assert(!s.clips&&s.lo>=0&&s.gap>1.053&&s.sky)
     if(name==='free')assert(s.visible>6)
     await snap(name)
 }
})
