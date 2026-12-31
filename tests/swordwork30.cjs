const assert=require('node:assert/strict')
const long=process.argv.includes('--long')
require('./game30.cjs')(process.env.NAME||'works2',async({p,mobile,at,walk,tick,interact,look,state,snap,tap,stroke,cast})=>{
 const pos=[27,8,-200]
 at(...pos)
 await p.evaluate(()=>{let {w,j}=dev;j.start('explore');dev.advance(.236)})
  await tap('#goal','KeyJ');await p.locator('[data-ironhall]').click();await tick(.517)
 const inspect=()=>p.evaluate(()=>{
   const {w,j,blocked}=dev,h=w.smith,r=w.realm,f=w.smithy,T=dev.T
   const C=f.work.during
   return {ore:r.ore,marks:[...r.marks.keys()],stamps:r.stamps?.map(t=>t?.length||0),guide:r.guide,
     blade:r.alloy,armed:w.ink.armed,type:r.suggest(),focus:r.focus()?.key,forge:r.damask?.length||0,progress:f.progress(r),
     dt:+(j.t-h.start).toFixed(3),sword:C.getWorldPosition(new T.Vector3()).sub(h.s.p.position).toArray().map(v=>+v.toFixed(3)),
     visible:f.work.parent.visible,mark:r.sigil?.length,sheath:j.motion,dock:j.dock,arm:j.arm,stage:j.stow,
     steel:w.blade.rig.steel.material.uniforms.sunsteel.value,face:w.blade.rig.frame.visible,
     clip:blocked(w,...j.pos.toArray(),true)?.kind}
 })
 const see=async key=>{
   let v=await p.evaluate(key=>{
      const {w}=dev,t=w.sightsByName.get(key)
      return t.parent.localToWorld(t.at.clone()).sub(w.smith.s.p.position).toArray()
   },key)
   await look(...v)
   const state=await inspect()
   assert.equal(state.focus,key,JSON.stringify(state))
   assert.equal(state.clip,undefined)
 }
 await walk([0,4.164])
 await see('mastersmith')
 await interact()
 assert((await inspect()).marks.includes('ironhall'))
 const oreTurn=[[-3.393,3.089],[-4.126,.587],[-3.69,-2.314]]
 for(const i of long?[0,2,1]:[1]){
    if(i>0)await walk([-2.844,3.571],[-3.336,1.432])
    await walk(oreTurn[i])
    const key='starore-'+i
    await see(key)
    if(i===1)await cast()
    else await interact()
    const a=await state()
    assert.equal(a.stencil,'seam',JSON.stringify(a))
    await snap(i+'miner',true)
    if(!i){
       await stroke('loop',t=>[Math.sin(t*6.283)*.246,Math.cos(t*6.283)*.241])
       assert.equal((await inspect()).ore,-1)
       await tick(1.48);await cast()
    }
    await stroke(i+'swipe',u=>[(u-.5)*.491,(u-.5)*.445],24)
    await tick(.32)
    await snap(i+'hit')
    await tick(.332)
    let b=await inspect()
    console.log(i,'took',JSON.stringify(b))
    assert.equal(b.ore,i)
    await tick(.522);await snap(i+'fly')
    await look(-1.01,1.17,2.044);await tick(.916)
    await snap(i+'melt')
    await walk([-2.917,3.577],[-.339,3.976])
    await see('mastersmith')
    assert.equal((await inspect()).type,'brand')
    await snap(i+'loaded')
    await interact()
    assert.equal((await state()).stencil,'brand')
    const shape=t=>[.216*Math.sin(t*Math.PI*2)*(.873+.199*Math.cos(t*10*Math.PI)),.247*Math.cos(t*Math.PI*2)*(.819+.167*Math.cos(t*10*Math.PI))]
    const cross=t=>[.16*Math.sin(t*4*Math.PI),.267*Math.sin(t*2*Math.PI)]
    const crane=t=>[(t-.5)*.501,.188*Math.cos(4*t*Math.PI)*(.89-.231*Math.cos(6*t*Math.PI))]
    await stroke(i+'sign',[shape,cross,crane][i])
    assert.equal((await inspect()).forge,49)
    const until=async (end,name)=>{
       let d=(await inspect()).dt
       if(end>d)await tick(end-d)
       await snap(i+name)
    }
    await until(.688,'first');await until(.946,'bind')
    await until(2.845,'last')
    await until(3.353,'rise')
    await look(2.754,1.92,2.43)
    await until(3.863,'bend')
    await look(4.391,1.112,2.092)
    await until(4.654,'temper')
    let v=await inspect()
    console.log('cooling',JSON.stringify(v))
    assert(v.visible&&v.sword[1]<.267)
    await walk([1.776,3.489],[2.941,2.538])
    await see('swordrest')
    await tick(.449)
    await snap(i+'rack')
    let q=await inspect()
    assert.equal(q.progress,1,JSON.stringify(q))
    await interact()
    await snap(i+'gift')
    q=await inspect()
    assert.equal(q.visible,false)
    assert.equal(q.blade,i)
    assert(q.steel===i+1&&q.face)
    assert(q.mark===49&&q.sheath==='sheathe')
    await tick(.311);await snap(i+'hand')
    await tick(.486);await snap(i+'align')
    await tick(.497);await snap(i+'away')
    await tick(.986)
    q=await inspect()
    console.log('claimed',JSON.stringify(q))
    assert.equal(q.arm,0)
    if(i!==1)await walk([2.15,3.32],[-.164,4.227])
 }
 if(long){
    for(let i of [0,2,1]){
       await tap('#goal','KeyJ')
       await p.locator('[data-chapter="8"]').click()
       if(i===0)await snap('bank',true)
       await p.locator('[data-sword="'+i+'"]').click()
       await tick(.231)
       const f=await inspect()
       assert.equal(f.blade,i)
       assert.equal(f.steel,i+1)
    }
 }
 const data=await p.evaluate(()=>{
   const {j,w}=dev,r=w.realm
   const sig=JSON.stringify(r.sigil)
   j.start('watch');dev.advance(.02)
   const hidden=!r.sigil&&r.ore<0&&!w.smithy.work.parent.visible
   j.start('explore');dev.advance(.01)
   const names=[...r.marks.keys()]
   const ok=JSON.stringify(r.sigil)===sig
   return {hidden,names,ok}
 })
 console.log(data)
 assert(data.hidden&&data.ok)
 if(long)assert(data.names.includes('threesteel'))
})
