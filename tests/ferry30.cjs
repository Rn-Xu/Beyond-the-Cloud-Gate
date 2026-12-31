const launch=require('./browser.cjs'),fs=require('fs'),assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile'),capture=process.argv.includes('--capture')
const dir='work/review/ferry'+(mobile?'phone':'')
fs.mkdirSync(dir,{recursive:true})
launch(async p=>{
 if(mobile)await p.evaluate(()=>{
    window.widgetEvents=[]
    for(let e of ['click','touchstart','touchend','pointerup','pointerdown','pointercancel'])document.addEventListener(e,a=>window.widgetEvents.push([e,a.target.id,dev.j.t,dev.w.realm.focus()?.key,dev.j.riding?.aboard]),true)
 })
 const still=async (name,hud=false)=>{
   if(!capture)return
   if(hud)return p.screenshot({path:dir+'/'+name+'.jpg',quality:97})
   fs.writeFileSync(dir+'/'+name+'.jpg',Buffer.from(await p.evaluate(()=>dev.w.renderer.domElement.toDataURL('image/jpeg',.981).split(',')[1]),'base64'))
 }
 const step=async (n=.2,m=0)=>p.evaluate(({n,m})=>window.wind(n,m),{n,m})
 const press=async (key='F')=>{
   if(mobile)await p.locator(key==='F'?'#act':'#ride').tap()
   else await p.keyboard.press('Key'+key)
   return step(.132)
 }
 const trace=async()=>{
   let a=await press()
   assert.equal(a.ink,true,JSON.stringify(a))
   const {width,height}=p.viewportSize(),r=Math.min(width,height)*.179
   const c=mobile?await p.context().newCDPSession(p):null
   for(let i=0;i<=38;i++){
      const u=i*Math.PI/19,x=width*.5+r*Math.sin(u),y=height*.5+r*Math.cos(u)
      if(c)await c.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y}]})
      else {await p.mouse.move(x,y);if(!i)await p.mouse.down()}
   }
   if(c){await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach()}
   else await p.mouse.up()
   const b=await step(.217)
   assert.equal(b.trip,'call',JSON.stringify(b))
 }
 const a=await p.evaluate(()=>{
    const {w,j,blocked,draw}=dev
    j.start('play');j.warp(3)
    j.yaw=j.goalYaw=Math.PI;j.pitch=j.goalPitch=-.158
    window.routeIssues={clip:[],fall:0,step:0,ticks:0}
    window.wind=(n,m=0)=>{
       const log=window.routeIssues
       for(let i=0;i<Math.round(n*60);i++){
          const old=j.pos.clone()
          j.advance(1/60,{f:m})
          if(blocked(w,...j.pos.toArray(),true)&&log.clip.length<3)log.clip.push([log.ticks,j.pos.toArray()])
          if(j.fly)log.fall++
          log.step=Math.max(log.step,j.pos.distanceTo(old));log.ticks++
       }
       draw()
       return {at:j.pos.toArray().map(v=>Math.round(v*100)/100),key:w.realm.focus()?.key,trip:w.ferry.trip()?.type,ink:w.ink.armed,
         ride:w.ferry.aboard,marks:[...w.realm.marks.keys()],fly:j.fly,moored:w.ferry.moored(),focus:document.getElementById('act').textContent}
    }
    return window.wind(2.04,1)
 })
 console.log('pier',a)
 assert.equal(a.key,'lit-dock-0')
 await still('entry')
 const lit=await p.evaluate(()=>{
   const {w}=dev
   for(let i=0;i<4;i++)w.realm.obtain('season-'+i)
   w.realm.obtain('year')
   return wind(.42)
 })
 assert.equal(lit.key,'call-kun-0')
 await trace()
 await step(2.178);await still('breach')
 const boat=await step(2.49);console.log(boat)
 assert.equal(boat.key,'board-0')
 await still('dock',true)
 const board=await press()
 if(!board.ride&&mobile)console.log(board,await p.evaluate(()=>window.widgetEvents.slice(-10)))
 assert.equal(board.ride,true)
 await step(1.33);await still('mount')
 await step(3);await still('saddle')
 await step(5);await still('up')
 await step(5.73);await still('approach')
 const done=await step(5.09)
 await still('ashore',true)
 console.log('destination',done)
 assert.ok(done.marks.includes('voyage'))
 assert.equal(done.ride,false)
 let ashore=await step(3.475,1);console.log('isle',ashore)
 assert.ok(ashore.at[2]>94)
 await still('island')
 await p.evaluate(()=>{const j=dev.j;j.yaw=j.goalYaw=0})
 await step(3.475,1)
 const back=await step(1.27)
 console.log('back',back)
 assert.equal(back.key,'call-kun-1')
 await trace()
 assert.equal((await step(5)).key,'board-1')
 await press()
 await step(9.314)
 await still('homebound')
 let home=await step(11.215);console.log('home',home)
 assert.ok(home.marks.includes('return-kun'))
 const hits=await p.evaluate(()=>routeIssues);console.log(hits)
 assert.equal(hits.fall,0);assert.deepEqual(hits.clip,[]);assert.ok(hits.step<.235)
 await step(5);await trace();await step(4.73);await press();await step(9.703)
 const jump=await press('E')
 console.log('leave',jump)
 assert.ok(!jump.ride&&jump.fly)
 assert.equal(await p.evaluate(()=>{dev.j.warp(2);return !!dev.w.ferry.trip()||!!dev.j.riding}),false)
},{mobile,width:mobile?412:1440,height:mobile?882:810})
