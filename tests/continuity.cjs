const fs=require('node:fs'),assert=require('node:assert/strict')
require('./browser.cjs')(async p=>{
 const info=await p.evaluate(()=>{
  const {w,j,T,platform,blocked}=dev
  const painter=w.lens.picture
  w.lens.picture=()=>({})
  const {gears,sun,charge}=w.starProps
  const {rings,pearl}=w.flowerProps
  const {echoes,trail}=w.wakeProps
  const blade=w.blade.o,carrier=w.blade.carrier
  const failures=[]
  const expect=(ok,label)=>{if(!ok&&failures.length<24)failures.push([label,+j.t.toFixed(3)])}
  const tip=()=>{carrier.updateMatrixWorld(true);return new T.Vector3(0,0,-5.66).applyMatrix4(blade.matrixWorld)}
  function visible(){
    expect(carrier.visible&&blade.visible&&blade.scale.x>.153&&carrier.scale.x>.1,'missing blade')
    expect(Number.isFinite(tip().length()),'invalid tip')
  }
  function noEscort(){
    expect(echoes.count===0&&!echoes.visible,'stray sword')
    expect(!trail.some(it=>it.o.visible),'stray trail')
  }
  function onFoot(){
    expect(!j.fly&&!j.arm&&!carrier.visible&&!w.blade.sheath.visible,'blade left underfoot')
  }
  dev.go(8);noEscort();dev.go(14.63);expect(echoes.visible&&echoes.count===12,'gate formation')
  for(let t of [17.58,20.02,21.3,22,23,24,28,34,40,41.31,42.4,43.8,44.8]){
    dev.go(t);visible();noEscort()
  }
  const maxChange={lotus:0,lotusHeight:0,angle:0,solar:0,night:0,charge:0}
  for(let i=0;i<298;i++){
    const before=rings.map(r=>r.scale.y),height=pearl.position.y
    dev.go(44.8+(i+1)/60)
    for(let k=0;k<rings.length;k++)maxChange.lotus=Math.max(maxChange.lotus,Math.abs(rings[k].scale.y-before[k]))
    maxChange.lotusHeight=Math.max(maxChange.lotusHeight,Math.abs(height-pearl.position.y))
    visible();noEscort()
  }
  for(let f=2988;f<=3144;f++){dev.go(f/60);visible();noEscort()}
  for(let t of [53.5,55,60,64,66,67,68,69]){dev.go(t);visible();noEscort()}
  let transition=[]
  function compareStep(){
    const pre=gears.map(r=>r.quaternion.clone()),r=sun.scale.x,k=w.dark.value,g=charge.value
    j.advance(1/60);dev.draw()
    const angle=Math.max(...gears.map((r,i)=>r.quaternion.angleTo(pre[i])))
    maxChange.angle=Math.max(maxChange.angle,angle)
    maxChange.solar=Math.max(maxChange.solar,Math.abs(r-sun.scale.x))
    maxChange.night=Math.max(maxChange.night,Math.abs(k-w.dark.value))
    maxChange.charge=Math.max(maxChange.charge,Math.abs(g-charge.value))
    return angle
  }
  for(let i=4141;i<=4459;i++){
    let angle=compareStep()
    if(i>=4179&&i<=4183)transition.push([i,+angle.toFixed(7),+sun.scale.x.toFixed(6),+w.dark.value.toFixed(6)])
    visible();noEscort()
  }
  expect(maxChange.angle<.035,'gear continuity')
  expect(w.dark.value>.999,'incomplete dusk')
  for(let t of [79.38,83.11,85.6,89.9,93,96,98.6,100,103,106,108,110,111.8]){
    dev.go(t);visible();noEscort()
  }
  const landings=[]
  for(let vr of [false,true]){
    j.vr=vr
    for(let id of [0,4,2,3,1]){
     j.warp(id);j.fly=true;j.flight=j.arm=1;j.dock=-1;j.pos.y+=id===0?.962:1.927;j.actionTime=-100
     expect(j.land(),'unable to land at '+id)
     let previous=-1,seen=false,top=0,minReach=1,maxJump=0,q=null
     for(let i=0;i<295;i++){
       j.advance(1/60)
       w.blade.sync(j)
       visible();minReach=Math.min(minReach,carrier.scale.x)
       if(j.dock>0&&j.dock<.95)seen=true
       expect(j.dock>=previous,'reverse turn')
       previous=j.dock
       if(q)maxJump=Math.max(maxJump,blade.quaternion.angleTo(q))
       q=blade.quaternion.clone();top=Math.max(top,j.dock)
     }
     landings.push({vr,id,seen,landed:!j.fly,dock:top,minReach,maxJump})
     expect(!j.fly&&j.dock===1&&seen,'landing salute '+id)
     j.takeoff()
     for(let i=0;i<122;i++){j.advance(1/60);w.blade.sync(j);visible()}
     expect(j.dock===-1&&j.fly&&j.flight>.91,'lift '+id)
    }
  }
  j.vr=false
  for(let dt of [.122,.52,.858]){
    j.start('play');j.takeoff()
    for(let i=0;i<Math.ceil(dt*60);i++)j.advance(1/60)
    expect(j.land(),'early release')
    let seen=false,steps=0
    for(let i=0;i<304;i++){
      j.advance(1/60);w.blade.sync(j);visible()
      if(j.dock>.1&&j.dock<.9){seen=true;steps++}
    }
    expect(seen&&steps>90&&j.dock===1&&!j.fly,'early catch')
  }
  const halls=[]
  for(let sign of [-1,1]){
    j.warp(2);j.pos.set(-86+sign*3.1,8.13,-55.316)
    j.yaw=j.goalYaw=Math.PI*.5*sign
    for(let k=0;k<155;k++){j.advance(1/60,{f:1});w.blade.sync(j);onFoot()}
    const {x,y,z}=j.pos
    halls.push(j.pos.toArray());expect((x+86)*sign>11.26&&Math.abs(y-7.781)<.05,'pavilion access')
    expect(!blocked(w,x,y,z,true)&&platform(w,x,z).site===2,'blocked pavilion')
  }
  let stairClearance=100
  for(const vr of [false,true]){
    j.vr=vr;j.warp(1)
    // Walk to the stairs, then summon and land above them. Check the actual
    // visible blade and scabbard against the treads throughout the cycle.
    const p=new T.Vector3()
    for(let i=0;i<210;i++){j.advance(1/60,{f:1});w.blade.sync(j);onFoot()}
    j.warp(1)
    for(let i=0;i<(vr?115:72);i++)j.advance(1/60,{f:1})
    j.rideAction()
    for(let i=0;i<480;i++){
      if(i===148)j.rideAction()
      j.advance(1/60);w.blade.sync(j)
      if(!carrier.visible)continue
      carrier.updateMatrixWorld(true)
      for(let o of [blade,w.blade.sheath]){
        if(!o.visible)continue
        for(let k=0;k<=60;k++){
          p.set(0,-.096,o===blade?-5.66+.143*k:-5.48+.091*k).applyMatrix4(o.matrixWorld)
          const floor=platform(w,p.x,p.z,j.pos.y)
          if(floor)stairClearance=Math.min(stairClearance,p.y-floor.y)
        }
      }
    }
    onFoot()
  }
  j.vr=false
  expect(stairClearance>.058,'blade through stair')
  const approaches=[]
  for(let id of [4,2,3,1]){
    j.warp(id)
    for(let i=0;i<249;i++){j.advance(1/60,{f:1});w.blade.sync(j);onFoot()}
    expect(j.nearest()?.id===id,'unreachable object '+id)
    const loc=w.nodes[id].pos
    let distance=Infinity
    j.rideAction()
    for(let i=0;i<140;i++){
      j.advance(1/60);w.blade.sync(j)
      const dst=tip()
      distance=Math.min(distance,Math.hypot(loc.x-dst.x,loc.z-dst.z))
    }
    approaches.push({id,reach:carrier.scale.x,distance})
    if(id===1)expect(distance>1.18,'bell clipping')
    if(id===2)expect(distance>1.42,'lotus clipping')
  }
  // Repeated activation must also start from the current orientation.
  j.warp(3);dev.draw()
  for(let attempt=0;attempt<7;attempt++){
    expect(j.wake(3),'retrigger')
    for(let i=0;i<92;i++)compareStep()
  }
  w.lens.picture=painter
  return {failures,maxChange,transition,landings,halls,approaches,stairClearance}
 })
 fs.writeFileSync('work/continuity.json',JSON.stringify(info,null,2))
 const {angle,solar,night,charge,lotus,lotusHeight}=info.maxChange
 console.log('60 Hz',info.maxChange,'at trigger',info.transition,'manual landings',info.landings.length,'walkways',info.halls,'stair clearance',info.stairClearance)
 assert.deepEqual(info.failures,[])
 assert.ok(angle<.049&&solar<.004&&night<.008&&charge<.036&&lotus<.015&&lotusHeight<.034)
 assert.ok(info.transition[2][1]<.009)
 for(let row of info.landings)assert.ok(row.maxJump<.21)
},{width:1280,height:720})
