const assert=require('node:assert/strict')
require('./game30.cjs')(process.env.NAME||'swordstep',async({p,mobile,tick,snap,look,at,tap,cast,walk})=>{
 const status=()=>p.evaluate(()=>{
   const {w,j,blocked}=dev,L=w.leap,s=L.spot,r=w.realm
   const visible=x=>!document.querySelector(x).hidden
   return {pos:j.pos.toArray(),active:L.active,busy:L.busy,ok:s.ok,reason:s.reason,to:s.point.toArray(),reticle:L.visual.p.visible,
      prompt:visible('#swordstep'),label:document.querySelector('#stepsight')?.textContent,arm:j.arm,motion:j.motion,
      sign:r.has('stepblade'),blocked:!!blocked(w,...j.pos.toArray(),true),wet:j.bathing?.id,depth:j.depth,
      fly:j.fly,available:L.available(),scale:w.blade.carrier.scale.x}
 })
 const X=()=>tap('#swordstep','KeyX')
 const where=(x,z,r=.135)=>async()=>{
   const s=await status()
   assert(Math.hypot(s.pos[0]-x,s.pos[2]-z)<r&&!s.blocked&&!s.fly&&!s.active&&!s.arm,JSON.stringify(s))
 }
 await p.evaluate(()=>{const {w,j}=dev;j.start('explore');dev.advance(.23)})
 assert(!(await status()).available)
 await p.evaluate(()=>{const {w,j}=dev;const {realm:r}=w;
r.sigil=Array.from({length:49},(_,i)=>[Math.round(127+96*Math.sin(i*Math.PI/12)),Math.round(127+121*Math.sin(i*Math.PI/24))]);r.stamps[1]=r.sigil;r.alloy=1;r.obtain('bladeborn');dev.advance(.154)})
 at(0,0,0)
 await tap('#goal','KeyJ');await p.locator('[data-ironhall]').click()
 await tick(.502);await snap('forge',true)
 await look(22,8.08,-198.4);await X()
 let t=await status()
 assert(t.reticle&&t.ok&&t.active&&t.prompt,JSON.stringify(t))
 await snap('seal',true)
 await cast()
 assert(!(await status()).active)
 await X()
 if(!mobile){
    await p.keyboard.press('Escape');await tick(.08)
    assert(!(await status()).active)
    await X()
 }
 await look(26.75,31,-210)
 await X()
 t=await status()
 assert(t.active&&!t.busy&&!t.ok&&!t.reticle,JSON.stringify(t))
 await snap('no',true)
 await look(22,8.08,-198.4);await tick(.433)
 t=await status()
 assert(t.ok&&t.reticle,JSON.stringify(t))
 if(mobile)await X()
 else await tap('#act','KeyF')
 t=await status()
 assert(t.busy&&t.arm&&!t.fly,JSON.stringify(t))
 await tick(.521);await snap('draw')
 await tick(.206);await snap('aim')
 await tick(.136);await snap('cast')
 await tick(.132);await snap('touch')
 await tick(.199);await snap('veil',true)
 await tick(.238);await snap('flash')
 await tick(.251);await snap('recover')
 await tick(1.732)
 t=await status()
 assert(t.sign&&t.available,JSON.stringify(t))
 await where(21.98,-198.42)()
 console.log('Forge',t)
 const here=async(x,z,m,site=0)=>{
    let h=await p.evaluate(([x,z,m,i])=>{
       const {j,w,platform,blocked}=dev;j.warp(i)
       const a=platform(w,x,z,m)
       j.pos.set(x,a.y+1.65,z)
       w.movingParts.forEach(o=>o.update(j.pos,0,true))
       dev.advance(.22)
       return !blocked(w,...j.pos.toArray(),true)
    },[x,z,m,site])
    assert(h)
 }
 for(const [name,from,to] of [
    ['roof',[0,35,25],[0,11.93,40]],
    ['stairs',[27.26,-215.16,9.6,4],[31.56,9.21,-215.78]],
    ['pond',[-84.44,-49.84,7.12,2],[-81.5,5.387,-50.4]]
 ]){
    await here(...from)
    await look(...to);await X()
    let h=await status()
    console.log(name,h)
    assert(h.active&&h.ok&&Math.hypot(h.to[0]-to[0],h.to[2]-to[2])<.25,JSON.stringify(h))
    await snap(name+'0',true)
    await X();await tick(.921);await snap(name+'1')
    await tick(.371)
    t=await status()
    if(name==='pond')assert(t.wet===2&&t.depth>.4,JSON.stringify(t))
    await tick(1.481);await snap(name+'2',true)
    await where(h.to[0],h.to[2])()
 }
 await walk([-81.17,-51.66])
 await tap('#ride','KeyE');await tick(2.919)
 t=await status()
 console.log('Ride',t)
 assert(!t.available&&!t.active&&t.fly,JSON.stringify(t))
})
