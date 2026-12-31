const assert=require('node:assert/strict'),fs=require('fs'),run=require('./browser.cjs')
const out='work/review/go';fs.mkdirSync(out,{recursive:true})
const mobile=process.argv.includes('--mobile'),snap=process.argv.includes('--capture')
run(async p=>{
 const shot=async name=>{
   if(!snap)return
   await p.screenshot({path:out+'/'+(mobile?'m-':'')+name+'.jpg',quality:97})
 }
 const render=dt=>p.evaluate(d=>{dev.advance(d)},dt)
 const start=await p.evaluate(()=>{
   const {j,w,pose}=dev
   j.start('play');j.warp(2);pose(-97.812,7.781,-55.202,0,-.427,1,0,0)
   return {focus:w.realm.focus()?.key,active:w.weiqi.active}
 })
 console.log(start)
 assert.equal(start.focus,'weiqi')
 await shot('start')
 if(mobile)await p.locator('#act').tap()
 else await p.keyboard.press('f')
 await render(.514)
 await shot('challenge')
 for(const k of [39,31,57,58]){
   const pos=await p.evaluate(i=>{
     const {w}=dev
     const g=w.weiqi
     const pt=g.position(i).add(g.at).project(w.eye)
     return {x:(.5+.5*pt.x)*innerWidth,y:(.5-.5*pt.y)*innerHeight}
   },k)
   console.log(k,pos)
   if(mobile)await p.touchscreen.tap(pos.x,pos.y)
   else await p.mouse.click(pos.x,pos.y)
   await render(.48)
   const state=await p.evaluate(()=>({active:dev.w.weiqi.active,solved:dev.w.realm.has('game'),hover:dev.w.weiqi.hover}))
   console.log(state)
   if(k!==58)assert(!state.solved)
   else assert(state.solved)
   if(k===58)await shot('capture')
 }
 await render(1.28);await shot('complete')
},{width:mobile?419:1360,height:mobile?849:765,mobile})
