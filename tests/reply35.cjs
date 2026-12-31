const launch=require('./browser.cjs'),fs=require('fs'),assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile'),capture=process.argv.includes('--capture')
const label=process.argv.find(k=>k.startsWith('--label='))?.slice(8)
assert(/^[A-Za-z0-9_-]+$/.test(label))
const dir='work/review/'+label,legacy=process.argv.includes('--legacy'),circle=process.argv.includes('--circle'),dark=!process.argv.includes('--day')
const frames=[],given=[],second=[]
function star(i,angle=0){
 const a=i*5,k=Math.floor(a),v=a-k
 return [Math.sin,Math.cos].map(f=>(1-v)*f(k*2.513274+angle)+v*f((k+1)*2.513274+angle))
}
for(let i=0;i<=48;i++){
 for(let [q,a] of [[given,-.279],[second,.433]]){
   const [x,y]=star(i/48,a)
   q.push([Math.round(128+x*119),Math.round(128-y*117)])
 }
}
const sample=process.argv.find(s=>s.startsWith('--saved='))?.slice(8)
if(sample)given.splice(0,given.length,...require('./stargifts35.cjs')[Number(sample)].mark)
const both=process.argv.includes('--both')
const dip=process.argv.includes('--dip'),detail=process.argv.includes('--arc')
const baseline=dip?-.158:.02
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
 const trace=async(n=0,circleNow=circle||legacy)=>{
   let a=await press()
   assert.equal(a.ink,true,JSON.stringify(a))
   const {width,height}=p.viewportSize(),r=Math.min(width,height)*.179
   const c=mobile?await p.context().newCDPSession(p):null
   await still('guide'+n,true)
   let pts=circleNow?38:55
   for(let i=0;i<=pts;i++){
      const u=i*Math.PI/19,[a,b]=circleNow?[Math.sin(u),Math.cos(u)]:star(i/pts,.128)
      const x=width*.5+r*a,y=height*.5-r*b
      if(c)await c.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y}]})
      else {await p.mouse.move(x,y);if(!i)await p.mouse.down()}
   }
   if(c){await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach()}
   else await p.mouse.up()
   const b=await step(.217)
   assert.equal(b.trip,'call',JSON.stringify(b))
   assert.equal(!!b.answer,!circleNow)
 }
 const a=await p.evaluate(baseline=>{
    const {w,j,blocked,draw}=dev
    j.start('play');j.warp(3)
    j.yaw=j.goalYaw=Math.PI;j.pitch=j.goalPitch=baseline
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
       return {at:j.pos.toArray().map(v=>Math.round(v*100)/100),key:w.realm.focus()?.key,trip:w.ferry.trip()?.type,t:w.ferry.trip()?.t,
         answer:w.ferry.trip()?.answer,written:!!w.ferry.reply?.hand?.visible,crest:w.ferry.visit.letter.glyph.visible,
         gl:w.renderer.getContext().getError(),eyes:w.kunEye.value.toArray(),drop:w.kunLight.value.w,
         aim:[...w.eye.matrixWorld.elements,...w.eye.projectionMatrix.elements,w.dark.value,j.t],
         mark:w.ferry.reply?.mark,ink:w.ink.armed,
         ride:w.ferry.aboard,marks:[...w.realm.marks.keys()],fly:j.fly,moored:w.ferry.moored(),focus:document.getElementById('act').textContent}
    }
    return window.wind(2.04,1)
 },baseline)
 console.log('pier',a)
 assert.equal(a.key,'lit-dock-0')
 await still('entry')
 const lit=await p.evaluate(({legacy,given,second,dark})=>{
   const {w}=dev
   if(!legacy){
      w.realm.kunMark=given;w.realm.fiveMark=second;w.realm.kunDye=1;w.realm.dye=2
      w.realm.obtain('starfriend')
   }
   w.sky.set(dark,0)
   for(let i=0;i<4;i++)w.realm.obtain('season-'+i)
   w.realm.obtain('year')
   return wind(.42)
 },{legacy,given,second,dark})
 assert.equal(lit.key,'call-kun-0')
 async function respond(suffix=''){
    let sum=.217,active=!(legacy||circle)
    const timing=Object.entries({appear:.58,wave:1.04,up:1.342,dip:1.671,open:1.917,flick:2.167,trace:2.414,crest:2.695,close:3.093,hand:3.541,drop:3.879,air:4.107,fold:4.284,shine:4.681,turn:5.112,nod:5.452,fin:5.815,dancing:6.232,back:6.733,tail:7.167})
    if(detail){
       // 2.983 s is also retained on the public keyboard route.
       timing.push(['signal',2.983])
       for(let i=0;i<=28;i++){
          const t=1.7+i/11
          if(!timing.some(([k,u])=>Math.abs(u-t)<.031))timing.push(['stroke'+String(i).padStart(2,'0'),t])
       }
       timing.sort((a,b)=>a[1]-b[1])
    }
    for(let [name,time] of timing){
       if(!active&&time>4.39)break
       let q=await step(time-sum)
       frames.push({suffix,name,time,...q})
       sum=time
       assert.equal(q.gl,0)
       if(active){
          assert.equal(!!q.written,q.t>1.684&&q.t<4.29)
          assert.notEqual(q.written,q.crest)
          if(q.written)assert.deepEqual(q.mark,given)
       }
       await still(name+suffix)
       if(both){
          await p.evaluate(k=>{dev.w.sky.set(!k,0);dev.draw()},dark)
          await still(name+suffix+(dark?'Day':'Night'))
          await p.evaluate(k=>{dev.w.sky.set(k,0);dev.draw()},dark)
       }
       if(['crest','drop','up','shine','dancing'].includes(name))await still('hud'+name+suffix,true)
    }
    return step((active?8.21:4.93)-sum)
 }
 await trace()
 const boat=await respond()
 console.log('moored',boat.key,boat.t)
 assert.equal(boat.key,'board-0')
 await still('dock',true)
 const board=await press()
 if(!board.ride&&mobile)console.log(board,await p.evaluate(()=>window.widgetEvents.slice(-10)))
 assert.equal(board.ride,true)
 await step(1.33);await still('mount')
 await step(3);await still('saddle')
 await step(5);await still('aloft')
 await step(5.73);await still('approach')
 const done=await step(5.09)
 await still('ashore',true)
 console.log('destination',done)
 assert.ok(done.marks.includes('voyage'))
 assert.equal(done.ride,false)
 let ashore=await step(3.475,1);console.log('isle',ashore)
 assert.ok(ashore.at[2]>94)
 await still('island')
 await p.evaluate(baseline=>{const j=dev.j;j.yaw=j.goalYaw=0;j.pitch=j.goalPitch=baseline},baseline)
 await step(3.475,1)
 const back=await step(1.27)
 console.log('back',back)
 assert.equal(back.key,'call-kun-1')
 await trace(1)
 assert.equal((await respond('Out')).key,'board-1')
 await press()
 await step(9.314)
 await still('homebound')
 let home=await step(11.215);console.log('home',home)
 assert.ok(home.marks.includes('return-kun'))
 const hits=await p.evaluate(()=>routeIssues);console.log(hits)
 assert.equal(hits.fall,0);assert.deepEqual(hits.clip,[]);assert.ok(hits.step<.235)
 fs.writeFileSync(dir+'/reply.json',JSON.stringify({sha:require('node:crypto').createHash('sha256').update(fs.readFileSync(process.env.LAB_FILE||'work/lab.html')).digest('hex'),legacy,circle,dark,given,second,sample,both,baseline,detail,frames,hits}))
 await step(5);await trace(2,true);await step(4.73);await press();await step(9.703)
 const jump=await press('E')
 console.log('leave',jump)
 assert.ok(!jump.ride&&jump.fly)
 assert.equal(await p.evaluate(()=>{dev.j.warp(2);return !!dev.w.ferry.trip()||!!dev.j.riding}),false)
},{mobile,width:mobile?393:1920,height:mobile?852:1080}).catch(e=>{console.error(e);process.exitCode=1})
