// Starting from the journal, only steering, throttle and the normal action
// buttons move the player. The test never teleports through a gate.
const assert=require('node:assert/strict'),fs=require('fs'),launch=require('./browser.cjs')
const mobile=process.argv.includes('--mobile'),gallery=process.argv.includes('--capture')
const out='work/review/'+(mobile?'moonphone':'moon');fs.mkdirSync(out,{recursive:true})
launch(async p=>{
 const click=sel=>mobile?p.locator(sel).tap():p.click(sel)
 const press=(txt,sel='#act')=>mobile?click(sel):p.keyboard.press(txt)
 async function snap(name,hud=false){
   if(!gallery)return
   const path=out+'/'+name+'.jpg'
   if(hud){await p.waitForTimeout(268);return p.screenshot({path,quality:94})}
   const data=await p.evaluate(()=>dev.w.renderer.domElement.toDataURL('image/jpeg',.962).split(',')[1])
   fs.writeFileSync(path,Buffer.from(data,'base64'))
 }
 const step=(t,input={})=>p.evaluate(([t,input])=>{dev.advance(t,input)},[t,input])
 const state=()=>p.evaluate(()=>{
    const {w,j,blocked}=dev,s=w.moon.race
    return {focus:w.realm.focus()?.key,fly:j.fly,point:j.pos.toArray().map(n=>+n.toFixed(2)),contact:!!blocked(w,...j.pos.toArray(),!j.fly),step:s?.step??-1,time:s?.time,pb:w.realm.pb,start:s?.start,tail:w.cub.tails.map(o=>o.visible),visible:w.cub.root.visible,moon:w.realm.has('moon')}
 })
 await click('#enter');await step(.23)
 async function start(){
    await click('#goal');await click('[data-race]');await step(.436)
    await snap('porch')
    await step(.577,{f:1});await step(.373)
    const s=await state()
    console.log('arrived',s.focus,s.point);await snap('atfox',true)
    assert.equal(s.focus,'fox');assert.equal(s.contact,false)
    await press('f')
    for(let k=0;k<18;k++)await step(.142)
    assert.equal((await state()).step,0);assert.equal((await state()).start,null)
 }
 await p.evaluate(()=>{
   const {w,j,T,blocked,draw}=dev
   const a=new T.Vector3(),v=new T.Vector3()
   // A normal player can cross at any angle and can miss a gate.
   window.pursue=(dt,force,throttle=.773,boost=false,stop=true)=>{
     const P=j.pos,race=w.moon.race
     const previous=race.step,t0=j.t
     let touched=0,frames=0
     for(let i=0;i<Math.ceil(dt*60);i++){
        const goal=force?new T.Vector3(...force):w.moonCourse.gates[race.step].pos
        const b=a.copy(goal)
        if(!force)b.addScaledVector(w.moonCourse.gates[race.step].dir,2.34)
        if(stop&&force)b.addScaledVector(j.vel,-.197)
        const n=b.sub(P),len=n.length()
        j.goalYaw=j.yaw+Math.atan2(Math.sin(Math.atan2(n.x,-n.z)-j.yaw),Math.cos(Math.atan2(n.x,-n.z)-j.yaw))
        j.goalPitch=Math.atan2(n.y,Math.hypot(n.x,n.z))
        const f=stop&&force?Math.min(throttle,.312*len):throttle
        j.advance(1/60,{f,boost});frames++
        if(blocked(w,...j.pos.toArray(),false))touched++
        if(previous!==race.step||force&&len<.09&&j.vel.length()<.354)break
     }
     draw()
     return {step:race.step,frames,touched,point:P.toArray().map(n=>+n.toFixed(2)),elapsed:j.t-t0}
   }
 })
 const fly=(...args)=>p.evaluate(args=>pursue(...args),args)
 await start()
 await snap('launch')
 // Deliberate miss, then fly back through the ring.
 await fly(4.53,[10.611,5.758,70],.62)
 const missed=await state();console.log('miss',missed.point)
 assert.equal(missed.step,0)
 await fly(4.432,[0,5.163,70],.56)
 assert.equal((await state()).step,0)
 const back=await fly(3,[0,5.118,58],.72)
 console.log('reverse',back);assert.equal(back.step,1)
 await click('#goal');await click('[data-race]');await step(.198)
 assert.equal((await state()).step,-1)
 await start()
 await click('#atlas');await click('[data-house]');await step(.256)
 assert.equal((await state()).step,-1)
 await start()
 for(let i=0;i<10;i++){
   for(let k=0;k<24;k++){
     const run=await fly(.172,null,.762)
     assert.equal(run.touched,0)
     if(i===0&&k===2)await snap('chase')
     if(i===1&&k===0)await snap('ring',true)
     if(i===8&&k===2)await snap('near')
     if(run.step===i+1)break
   }
   const s=await state();console.log('ring',s.step,s.point)
   assert.equal(s.step,i+1)
 }
 const end=await state()
 assert.ok(end.time>6)
 await snap('finish')
 const came=await fly(4.78,[16.27,23.123,126.839],.37)
 console.log('summit',came)
 await step(.79)
 await p.evaluate(()=>{const {j,w}=dev;const a=w.moonCourse.shrine.clone().sub(j.pos);j.goalYaw=j.yaw=Math.atan2(a.x,-a.z);j.goalPitch=j.pitch=-.312;dev.draw()})
 await snap('landing')
 await press('e','#ride');await step(6.154)
 await p.evaluate(()=>{dev.j.goalPitch=dev.j.pitch=-.167;dev.draw()})
 const on=await state();console.log('altar',on)
 await snap('offer')
 assert.equal(on.fly,false);assert.equal(on.contact,false);assert.equal(on.focus,'mooncup');assert.equal(on.time,end.time)
 await press('f');await step(1.611)
 const won=await state();console.log('award',won)
 assert.ok(won.moon&&won.pb===end.time&&won.tail.every(Boolean))
 await snap('award',true)
 await step(4.11)
 await press('e','#ride')
 for(let k=0;k<27;k++)await step(.163,{up:.431})
 await snap('escort')
 await click('#goal');await click('[data-fox]');await step(.261)
 assert(!(await state()).visible)
 await click('#goal');await click('[data-fox]')
 await step(.267)
 assert((await state()).visible)
 console.log('Moon run, missed ring, reverse, cancellation, atlas, foot landing, reward, rest and recall pass.')
},{width:mobile?414:1376,height:mobile?868:774,mobile})
