const fs=require('fs'),assert=require('node:assert/strict')
require('./browser.cjs')(async(p,errors)=>{
 const js=(fn,a)=>p.evaluate(fn,a)
 const press=k=>p.keyboard.press(k)
 const shot=async k=>{await p.waitForTimeout(421);await p.screenshot({path:'work/pc-'+k+'.jpg',quality:95})}
 const sim=async (duration=0)=>{
  return js(duration=>{
   const {w,j}=dev
   dev.advance(duration,w.controls.sample())
   return [j.mode,Number(j.fly),j.pos.toArray().map(t=>Math.round(t*10)/10),j.nearest()?.id,j.saved.size]
  },duration)
 }
 await p.waitForTimeout(680)
 await shot('intro')
 await p.click('#enter');await sim(1)
 await p.keyboard.down('w');console.log('interrupt',await sim(.32));await p.keyboard.up('w')
 assert.equal(await js(()=>dev.j.mode),'play')
 await p.click('#atlas');await p.click('[data-return]');await p.click('#walk');await sim(.11);await shot('foot')
 await p.click('#ink')
 await p.mouse.move(350,420);await p.mouse.down()
 for(let i=0;i<=20;i++){await p.mouse.move(350+31*i,420+149*Math.sin(i*.31416))}
 await sim(.2);await shot('ink');await p.mouse.up();await sim(.43);await shot('write')
 console.log('ink',await js(()=>dev.w.ink.count))
 assert.ok(await js(()=>dev.w.ink.count>6))
 await press('m');await p.click('[data-return]');await p.click('#enter')
 const lesson=await sim(21.59);console.log('lesson',lesson);assert.equal(lesson.at(-1),1)
 await shot('gate')
 await press('e');let land=await sim(2.2);console.log('land',land)
 for(let id of [4,2,3,1]){
  await press('m');await p.click('[data-visit="'+id+'"]');await sim(.2)
  await p.keyboard.down('w');let res=await sim(1.85)
  await p.keyboard.up('w');let stop=await sim(.48)
  console.log('reached',id,stop)
  await shot('reached'+id)
  if(stop[3]!==id)continue
  if(id===2){
   await press('q');await p.mouse.move(441,452);await p.mouse.down()
   for(let i=0;i<40;i++)await p.mouse.move(644+198*Math.cos(i*.15),369+143*Math.sin(i*.15))
   await p.mouse.up();await sim(.491);await shot('lotus')
   await sim(1)
  }else await press('f')
  await sim(4.972)
  console.log('awake',id,await js(()=>[dev.j.saved.size,dev.w.dark.value]))
 }
 await press('h');await sim(.01)
 assert.equal(await p.locator('#hud').isVisible(),false)
 console.log('saved',await js(()=>[...dev.j.saved]));assert.equal(await js(()=>dev.j.saved.size),5)
 await press('h');await press('v');assert.equal(await js(()=>dev.w.sound.silent),true)
 await press('m');await p.click('[data-tour]');console.log('end',await sim(112))
 assert.equal(await js(()=>dev.j.saved.size),5)
},{width:1280,height:720})
