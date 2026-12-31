const assert=require('node:assert/strict')
require('./game30.cjs')('fishing',async({p,mobile,snap,tick,tap,interact,cast,look,state,at,walk})=>{
  await p.evaluate(()=>{dev.j.start('explore');dev.advance(.22)})
  at()
  await walk([0,34.103],[0,36.05],[0,42.114],[3.896,42.134],[5.304,42.151],[6.996,43.562],[9.952,43.626],[10.737,39.622],[17.102,39.646],[20.992,39.618],[23.812,39.587])
  at(23.812,.164,39.562)
  await look(4.1,1.2,.316)
  const key=async k=>{let s=await state();assert.equal(s.key,k,JSON.stringify(s))}
  await key('ship-fish');await snap('entrance',true)
  await walk([1.924,.074])
  await look(5.693,1.043,.139)
  const read=()=>p.evaluate(()=>{
    const {j,w}=dev,a=w.angling
    return {phase:a.phase,k:a.tension,f:a.progress,pull:a.held,warn:a.warning,id:a.kind,on:w.ship.aboard(),key:w.realm.focus()?.key}
  })
  const c=mobile?await p.context().newCDPSession(p):null
  const hold=async down=>{
    if(!c)return p.keyboard[down?'down':'up']('KeyF')
    if(!down)return c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    const b=await p.locator('#act').boundingBox()
    assert(b)
    await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]})
  }
  const feed=async seconds=>p.evaluate(t=>{
    const {w,j}=dev
    for(let i=0;i<Math.round(t*60);i++)j.advance(1/60,w.controls.sample())
    dev.draw()
  },seconds)
  await key('ship-fish')
  await snap('rest')
  await interact();await tick(.357);await snap('cast')
  await tick(.436);await snap('cast2')
  await tick(.674);await snap('seek')
  await tick(.859);await snap('draw',true);await snap('clean')
  await key('ship-reel')
  await hold(true);await feed(.972);await snap('peak',true);console.log(await read())
  await feed(1.5);await hold(false);await feed(.09)
  assert.equal((await read()).phase,'escape')
  await snap('escape')
  await tick(2.584);await key('ship-fish')
  await interact();await tick(.348)
  await cast();assert.equal((await read()).phase,'wind')
  await snap('wind')
  await tick(1.83);await key('ship-fish')
  await interact();await tick(2.288)
  let is=false,frames=0,rel=0
  while(frames<74){
     const a=await read()
     if(a.phase!=='draw')break
     assert(a.on)
     let want=is?!a.warn:a.k<.219
     if(is!==want){await hold(want);is=want;if(!is)rel++}
     await feed(.166)
     if([3,8,17,26].includes(frames))await snap('pull'+frames)
     frames++
  }
  if(is)await hold(false)
  let result=await read()
  console.log({result,frames,rel})
  assert.equal(result.phase,'greet')
  await tick(.415);await snap('friend',true);await snap('meet')
  await tick(1.238);await snap('welcome')
  await tick(1.7);await snap('leaving')
  await walk([.163,.073],[0,2.49],[0,3.836])
  await look(1.65,1.507,3.891)
  await tick(2.55)
  await snap('home')
  await p.evaluate(()=>{const r=dev.w.realm;if(!r.has('skyfish-0')||!r.has('angling')||r.keeper!==0)throw Error('missing friend')})
  await p.evaluate(()=>{dev.j.start('explore');dev.advance(.216)})
  assert.equal(await p.evaluate(()=>dev.w.realm.keeper),0)
})
