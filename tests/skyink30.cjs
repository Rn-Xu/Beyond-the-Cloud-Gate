const assert=require('node:assert/strict')
require('./game30.cjs')('skyink',async({p,market,walk,look,snap,tick,interact,state,cast,stroke,tap})=>{
 await market()
 // The kitchen and the ritual each have their own full UI test.
 await p.evaluate(()=>{const {w,j}=dev,r=w.realm;for(const k of ['press-a','press-b','press-c','buns','paint','fishlamp','offering','awaken','parade'])r.obtain(k);r.dye=1;w.sky.set(true,0)})
 await walk([0,4.632],[0,-5.783],[1.543,-6.926],[1.581,-9.479],[.533,-11.613],[0,-15.7],[0,-19.106],[0,-23.663],[0,-27.384])
 await look(0,11.375,-57.413)
 let a=await state()
 console.log('brow',a.key,a.position)
 assert.equal(a.key,'road-draw')
 await snap('brow',true)
 await interact();assert.equal((await state()).stencil,'skylane')
 await snap('guide',true)
 await stroke(null,t=>[.006*t,.003*t])
 assert(!(await state()).marks.includes('skyline'))
 await tick(.813);await cast()
 const curve=t=>[.214*Math.sin(t*6.283),-.164*Math.sin(t*12.566)]
 await stroke('trace',curve,126)
 assert.equal((await state()).key,'road-go')
 await tick(.942);await snap('first')
 await tick(1.378);await snap('track')
 await interact();await tick(2.347)
 await snap('launch')
 assert((await state()).fly)
 const status=()=>p.evaluate(()=>{
    const {w,j}=dev
    return {cursor:w.inkroad.cursor,air:j.fly,auto:w.inkroad.piloting,arm:j.arm,petal:j.floor?.petal,open:w.realm.openSky,pos:j.pos.toArray(),key:w.realm.focus()?.key}
 })
 assert((await status()).auto)
 await p.evaluate(()=>{dev.advance(.148,{right:.462})})
 let manual=await status();console.log('Manual',manual)
 assert(!manual.auto&&manual.air&&manual.key==='road-join')
 await interact();assert((await status()).auto)
 await tick(.384);await interact();assert(!(await status()).auto)
 await tick(.219);await interact();assert((await status()).auto)
 const flyUntil=async(n,back=false)=>{
  let rec=await p.evaluate(({n,back})=>{
    const {w,j,blocked}=dev,r=w.realm,a=w.inkroad
    let t=0,hit=0,top=0
    for(;t<4600;t++){
       j.advance(1/60,{})
       if(blocked(w,...j.pos.toArray(),!j.fly))hit++
       top=Math.max(top,j.vel.length())
       if(back?!a.piloting:r.openSky>=n)break
    }
    dev.draw()
    return {t,hit,top,pilot:a.piloting,open:r.openSky}
  },{n,back})
  console.log(rec)
  assert(!rec.hit&&rec.t<4600&&rec.top<13)
 }
 await flyUntil(1);await tick(.418);await snap('lotus')
 await flyUntil(4);await snap('half')
 await flyUntil(7);await tick(6.21)
 const arrival=await status();console.log('End',arrival)
 assert.equal(arrival.open,7);assert.equal(arrival.petal,6)
 assert(!arrival.air&&!arrival.auto&&arrival.arm<.06)
 assert.equal(arrival.key,'road-back')
 await look(0,5.142,-47.471);await snap('view')
 await interact();await tick(2.691);await snap('homebound')
 await flyUntil(0,true);await tick(4.495)
 a=await status();console.log('Return',a);assert(!a.auto&&!a.air)
 await look(0,14.83,-66.36)
 assert.equal((await state()).key,'road-go')
 await snap('finished',true)
 await p.reload();await p.waitForFunction(()=>window.dev)
 await market();a=await status()
 assert.equal(a.open,7)
 const restored=await p.evaluate(()=>{const {w}=dev;return [w.realm.routeInk?.length,w.inkroad.art.nodes.filter(q=>!q.disc.off).length]})
 assert.deepEqual(restored,[49,7])
 console.log('Ink route complete',restored)
})
