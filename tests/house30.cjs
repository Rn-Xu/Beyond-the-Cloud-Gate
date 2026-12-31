const assert=require('node:assert/strict'),fs=require('fs'),launch=require('./browser.cjs')
const out='work/review/'+(process.argv.find(f=>f.startsWith('--label='))?.slice(8)||'life');fs.mkdirSync(out,{recursive:true})
const compact=process.argv.includes('--mobile'),visual=process.argv.includes('--capture')
launch(async p=>{
 async function snap(name,hud=false){
   if(!visual)return
   const file=out+'/'+(compact?'m-':'')+name+'.jpg'
   if(hud)return p.screenshot({path:file,quality:97})
   fs.writeFileSync(file,Buffer.from(await p.evaluate(()=>dev.w.renderer.domElement.toDataURL('image/jpeg',.978).split(',')[1]),'base64'))
 }
 async function step(dt=.05){await p.evaluate(t=>{dev.advance(t)},dt)}
 const report=()=>p.evaluate(()=>{
   const {j,w,blocked}=dev,P=j.pos
   return {pos:P.toArray().map(n=>n.toFixed(2)),focus:w.realm.focus()?.key??'',mode:j.mode,marks:[...w.realm.marks.keys()],solid:!!blocked(w,P.x,P.y,P.z,true),crane:w.paperCrane?.root.visible,scale:w.paperCrane?.root.scale.x,key:document.getElementById('act').textContent}
 })
 async function walk(...waypoints){
   const result=await p.evaluate(waypoints=>{
     const {j,w,draw,blocked}=dev
     let clips=0,steps=0
     for(let [x,z] of waypoints){
       const P=j.pos
       let closest=Infinity,ticks=0
       for(let k=0;k<=680;k++){
         const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz)
         if(d<.081)break
         if(d>closest-.002)ticks++
         else ticks=0
         closest=Math.min(closest,d)
         if(ticks>58)return {stuck:[x,z],P:P.toArray(),closest}
         j.yaw=j.goalYaw=Math.atan2(dx,-dz);j.pitch=j.goalPitch=0
         j.advance(1/60,{f:Math.min(1,d*2.38)})
         if(blocked(w,P.x,P.y,P.z,true))clips++
         steps++
       }
       for(let k=0;k<15;k++)j.advance(1/60,{})
     }
     draw()
     return {clips,steps}
   },waypoints)
   console.log('walk',...waypoints,result)
   assert(!result.stuck,'blocked '+JSON.stringify(result))
 }
 const face=async (x,y,z)=>p.evaluate(([x,y,z])=>{
   const {j,draw}=dev,P=j.pos
   j.goalYaw=j.yaw=Math.atan2(x-P.x,P.z-z)
   j.goalPitch=j.pitch=Math.atan2(y-P.y,Math.hypot(x-P.x,z-P.z));draw()
 },[x,y,z])
 async function use(expected){
    const a=await report()
    console.log('focus',a.focus,'at',a.pos,'label',a.key,'solid',a.solid)
    assert.equal(a.focus,expected)
    if(compact)await p.locator('#act').tap()
    else await p.keyboard.press('f')
    await step()
 }
 await snap('title',true)
 if(compact)await p.locator('#enter').tap()
 else await p.locator('#enter').click()
 await step(.75);await snap('arrive',true)
 await walk([0,30.44],[0,35.897])
 await face(-3.546,1.441,37.61)
 await snap('entry')
 await walk([-2.36,36.325])
 await face(-3.58,1.435,37.58)
 await use('tea-home')
 await step(1.341);await snap('pour')
 await step(2.142)
 await walk([-1.353,38.942],[-1.768,42.68],[-3.195,43.368])
 await face(-3.173,1.434,44.319)
 await use('cabinet')
 await step(.942);await snap('drawers')
 await face(-4.63,1.871,42.274)
 await use('furnace')
 await face(-4.63,2.091,42.274)
 await step(.973);await snap('brew')
 await walk([-1.828,42.595],[0,40.101],[2.104,41.371],[2.632,42.534])
 await face(2.548,1.499,43.227)
 const letter=()=>p.evaluate(()=>{
    const {w,j}=dev,m=w.letterSeal
    return {live:w.writing.filter(q=>q.live).length,visible:m?.holder?.visible??m?.seal.holder.visible,
       stamped:m?.page.material===m?.writing,t:w.realm.elapsed('signed-letter'),p:m?.seal.stone.position.toArray()}
 })
 await snap('letter',true)
 const first=await letter()
 console.log('manuscript',first)
 assert.ok(first.live===1&&first.visible&&!first.stamped)
 await use('letters')
 await step(.65);await snap('dip')
 const red=await letter()
 assert.ok(Math.abs(red.p[0]+.779)<.0001&&!red.stamped)
 await use('letters')
 await step(.491);await snap('seal-up')
 const flight=await letter()
 assert.ok(flight.t>1&&flight.p[1]>.164&&!flight.stamped)
 await step(.476);await snap('pressed')
 const print=await letter()
 assert.ok(print.stamped&&print.p[1]<.0051)
 await step(1.346);await snap('signed')
 const signed=await letter()
 console.log('seal',red,flight,print,signed)
 assert.ok(signed.stamped&&Math.abs(signed.p[0]+.552)<.00001)
 await walk([2.1,41.3],[0,40.101],[0,36],[5.304,35.93],[5.304,43.856],[3.383,44.034],[2.72,40.61],[.661,39.435],[-2.785,39.908])
 await face(-3.546,5.86,41.192)
 await snap('lock',true)
 await use('shelf')
 await step(.938);await snap('passage')
 await walk([-3.029,40.481],[-3.084,42.615])
 await face(-3.124,5.264,44.118)
 await snap('chest')
 await use('crane')
 await step(.721)
 for(let k=0;k<9;k++)await step(.102)
 await snap('crane')
 const before=await report()
 console.log('found',before)
 assert(before.marks.includes('crane')&&before.marks.includes('elixir'))
 await step(1.35)
 await walk([-3.058,40.456],[.642,39.897],[.1,35.33],[0,34.721])
 await face(22,15.21,-91)
 for(let k=0;k<5;k++)await step(.109)
 await snap('lookout')
 await p.locator('#goal').click();await snap('journal',true)
 await p.locator('[data-call]').click();await step(.21);await snap('guide')
 await p.locator('#atlas').click();await snap('atlas',true)
 await p.locator('[data-house]').click();await step(.314)
 await p.evaluate(()=>{dev.j.title();dev.j.start('explore');dev.draw()})
 const after=await report()
 assert(after.marks.includes('crane')&&after.marks.includes('elixir')&&after.marks.includes('signed-letter'))
 console.log('home & persistence pass',after)
},{width:compact?421:1360,height:compact?874:765,mobile:compact})
