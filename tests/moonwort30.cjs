// Exercise the actual recogniser, crop timer and tea furnace. Limit camera
// positioning to setup. A failed finger stroke must not grant ingredients.
const assert=require('node:assert/strict'),fs=require('fs')
const mobile=process.argv.includes('--mobile'),capture=process.argv.includes('--capture')
const dir='work/review/'+(process.env.TAG||'moondew')+(mobile?'Mobile':'')
if(capture)fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 const step=dt=>p.evaluate(dt=>{
    const {w,j,T,advance,blocked}=dev
    const stats=advance(dt)
    const q=w.sprigs.find(s=>s.key===window.crop)
    const m=new T.Matrix4(),pos=new T.Vector3()
    q.extract.dew.getMatrixAt(0,m);pos.setFromMatrixPosition(m)
    return {t:j.t,age:w.realm.elapsed(q.key),root:q.anchor.position.toArray(),roots:q.anchor.visible,
       fold:q.full.head.morphTargetInfluences,large:q.full.plant.visible,dews:q.extract.rig.visible?q.extract.dew.count:0,first:pos.toArray(),
       lens:w.realm.focus()?.key,run:w.realm.casting?.type,garden:w.realm.casting?.garden,known:[...w.realm.marks.keys()],
       armed:w.ink.armed,blade:w.brush.steel.visible?w.brush.steel.count:0,solid:!!blocked(w,...j.pos.toArray(),true),mode:j.mode,
       pos:j.pos.toArray(),hint:document.querySelector('#hint strong')?.textContent}
 },dt)
 const here=async name=>{
   if(!capture)return
   fs.writeFileSync(dir+'/'+name+'.jpg',Buffer.from(await p.evaluate(()=>dev.w.renderer.domElement.toDataURL('image/jpeg',.978).split(',')[1]),'base64'))
   if(['approach','draw','offer','sprout'].includes(name))await p.screenshot({path:dir+'/ui-'+name+'.jpg',quality:98})
 }
 async function use(){
    if(mobile)await p.locator('#act').tap()
    else await p.keyboard.press('KeyF')
    return step(.066)
 }
 async function trace(circle=true){
    let m=await use()
    assert(m.armed,JSON.stringify(m))
    const {width,height}=p.viewportSize(),r=Math.min(width,height)*.169
    const c=mobile?await p.context().newCDPSession(p):null
    for(let i=0;i<=41;i++){
       const a=i*2*Math.PI/41,x=width*.5+r*Math.sin(a),y=height*.5+r*Math.cos(a)
       if(c)await c.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y}]})
       else {await p.mouse.move(x,y);if(!i)await p.mouse.down()}
       if(!circle&&i===1)break
    }
    if(circle&&capture){await step(.045);await here('draw')}
    if(c){await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach()}
    else await p.mouse.up()
    return step(.073)
 }
 const start=await p.evaluate(()=>{
    const {j,w}=dev
    j.start('explore')
    // A central path, two approaches from the side, and a ring
    // outside the rim to find false positives through stone and wood.
    window.spot=(d=1,dx=.028,dz=1.184)=>{
       const q=w.sprigs.find(s=>s.key==='flower-'+d)
       window.crop=q.key
       j.pos.set(q.soil.x+dx,1.65,q.soil.z+dz)
       j.pitch=j.goalPitch=Math.atan2(q.pos.y-j.pos.y,Math.hypot(dx,dz))
       j.yaw=j.goalYaw=Math.atan2(-dx,dz)
       j.fly=false;j.flight=j.arm=0
    }
    const out=[]
    for(let d of [-1,1]){
       spot(d)
       let aimed=0,blocked=0,clear=0,missed=0,possible=0,fail=[]
       const q=w.sprigs.find(s=>s.key===crop)
       for(let i=0;i<80;i++){
          const phi=Math.PI*i/40
          for(let r of [.666,1,1.35,1.71,2.22]){
             spot(d,r*Math.sin(phi),r*Math.cos(phi))
             if(dev.blocked(w,...j.pos.toArray(),true))continue
             const offset=q.pos.clone().sub(j.pos)
             const sight=w.sight(...j.pos.toArray(),offset,1,.006)
             const focus=w.realm.focus()?.key===crop
             const canSee=sight>.982
             possible++
             if(!canSee)blocked++
             else clear++
             if(focus)aimed++
             if(focus&&!canSee&&fail.length<10)fail.push([i,r,sight])
             if(!focus&&canSee)missed++
          }
       }
       out.push({d,possible,clear,aimed,blocked,missed,fail})
    }
    spot()
    return out
 })
 console.log('visibility',JSON.stringify(start))
 let a=await step(.133)
 console.log('focus',JSON.stringify(a))
 assert.equal(a.lens,'flower-1');assert(!a.solid)
 await here('approach')
 a=await trace(false)
 assert(!a.known.includes('herb'))
 await step(.239) // beyond the shared 157 ms double-tap guard
 let r=await trace()
 assert.equal(r.run,'circle',JSON.stringify(r));assert(r.garden)
 assert(r.known.includes('herb')&&r.known.includes('flower-1')&&!r.known.includes('flower--1'))
 const root=r.root
 let sequence=[]
 for(let [t,shot] of [[.282,'glance'],[.478,'release'],[.699,'rise'],[.894,'twine'],[1.06,'pool'],[1.261,'offer'],[1.483,'return'],[1.69,'accept'],[1.923,'spent'],[2.117,'bud'],[5.412,'rest'],[8.46,'first'],[10.076,'sprout'],[11.948,'petals'],[12.05,'glitter']]){
    r=await step(t-r.age)
    assert(!r.solid&&!r.blade&&r.roots&&r.large)
    assert.deepEqual(root,r.root)
    if(t<12)assert.notEqual(r.lens,'flower-1')
    if(t>=2.1&&t<=8){assert.equal(r.dews,0);assert(r.fold[1]>.999)}
    if(t<1.54)assert(r.dews>0)
    if(t>=12){assert.equal(r.lens,'flower-1');assert.equal(r.dews,3);assert.equal(r.fold[1],0)}
    sequence.push([t,...r.fold.map(x=>+x.toFixed(3)),r.dews])
    await here(shot)
 }
 console.log('cycle',JSON.stringify(sequence))
 r=await trace()
 assert(r.garden&&r.age<.1)
 await p.evaluate(()=>spot(-1,-.072,1.143))
 r=await step(.1)
 assert.equal(r.lens,'flower--1',JSON.stringify(r))
 r=await trace()
 assert(r.garden&&r.known.includes('flower--1'))
 const setup=async key=>p.evaluate(k=>{
   const {j,w,T,platform,blocked}=dev
   const target=w.interests.find(q=>q.key===k),v=target.parent.localToWorld(target.at.clone())
   for(let r of [1.213,1.584,1.793,1.046,1.976])for(let i=0;i<24;i++){
      const a=Math.PI*i/12,x=v.x+Math.sin(a)*r,z=v.z+Math.cos(a)*r,fp=platform(w,x,z,v.y+.2)
      if(!fp||Math.abs(fp.y-v.y)>2.3||blocked(w,x,fp.y+1.65,z,true))continue
      j.pos.set(x,fp.y+1.65,z);j.pitch=j.goalPitch=Math.atan2(v.y-j.pos.y,r);j.yaw=j.goalYaw=-a
      if(w.realm.focus()?.key===k){dev.draw();return {at:j.pos.toArray(),v:v.toArray()}}
   }
   return null
 },key)
 for(let key of ['tea-home','furnace']){
    await step(key==='tea-home'?2.19:4.11)
    const at=await setup(key)
    assert(at,key)
    a=await step(.051)
    console.log(key,JSON.stringify([at,a.lens,a.solid]))
    assert(!a.solid&&a.lens===key)
    a=await use()
    if(key==='tea-home')assert(a.known.includes('tea'),JSON.stringify(a))
 }
 assert(a.known.includes('elixir'),JSON.stringify(a))
 console.log('PASS',mobile?'touch':'mouse','both plants, invalid stroke, regrowth, tea, elixir')
},{mobile,...mobile?{width:412,height:883}:capture?{width:1920,height:1080}:{}})
