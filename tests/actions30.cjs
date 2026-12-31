const launch=require('./browser.cjs'),fs=require('fs'),assert=require('node:assert/strict')
const capture=process.argv.includes('--capture'),label='actions',out='work/review/'+label
fs.mkdirSync(out,{recursive:true})
launch(async p=>{
 const read=()=>p.evaluate(()=>{
   const {j,w}=dev
   return {mode:j.mode,saved:[...j.saved],marks:[...w.realm.marks.keys()],key:w.realm.focus()?.key,fly:j.fly,depth:j.depth,cast:w.realm.casting?.type,armed:w.ink.armed,strokes:w.ink.count,wrong:document.querySelector('#hint strong')?.textContent,blade:w.brush.steel.count}
 })
 const snapshot=async(name,hud=false)=>{
   if(!capture)return
   if(hud)return p.screenshot({path:out+'/'+name+'.jpg',quality:96,timeout:12000})
   const data=await p.evaluate(()=>dev.w.renderer.domElement.toDataURL('image/jpeg',.968).split(',')[1])
   fs.writeFileSync(out+'/'+name+'.jpg',Buffer.from(data,'base64'))
 }
 const step=async(dt=.012,input={})=>p.evaluate(([a,input])=>{dev.advance(a,input)},[dt,input])
 const key=async k=>{await p.keyboard.press(k);await step(.041)}
 const warp=async id=>p.evaluate(n=>{const {j,draw}=dev;j.warp(n);j.advance(.04);draw()},id)
 const aim=async (x,y,z,a,b,c)=>p.evaluate(([x,y,z,a,b,c])=>{
    const {w,j,draw,platform}=dev
    if(y===null)y=platform(w,x,z,9).y+1.65
    j.pos.set(x,y,z)
    j.yaw=j.goalYaw=Math.atan2(a-x,z-c)
    j.pitch=j.goalPitch=Math.atan2(b-y,Math.hypot(x-a,z-c))
    j.advance(.016);draw()
 },[x,y,z,a,b,c])
 const trace=async (shape,start='q',preview='')=>{
   if(start)await key(start)
   if(!(await read()).armed)throw Error('not armed '+JSON.stringify(await read()))
   if(preview)await snapshot(preview,true)
   const N=shape==='cut'?7:36
   for(let i=0;i<=N;i++){
     const t=i/N
     const [x,y]=shape==='cut'?[523+264*t,485-256*t]:shape==='wind'?[491+302*t,482-244*(1-Math.abs(t*2-1))]:shape==='bad'?[451+380*t,360+90*Math.sin(t*5*Math.PI)]:[640+127*Math.cos(Math.PI*2*t),360+132*Math.sin(Math.PI*2*t)]
     await p.mouse.move(x,y)
     if(i===0)await p.mouse.down()
   }
   if(preview&&capture){await step(.03);await snapshot('stroke-'+shape,true)}
   await p.mouse.up()
   await step(.236)
   console.log(shape,JSON.stringify(await read()))
 }
 await p.evaluate(()=>{dev.j.start('play');dev.draw()})
 await warp(4);await snapshot('ward-before',true)
 await trace('bad','q')
 await step(.949)
 assert(!(await read()).saved.includes(4),'invalid stroke opened ward')
 await trace('circle','f')
 await step(.681)
 assert(!(await read()).saved.includes(4),'wrong symbol')
 await trace('cut','f','guide')
 await snapshot('oneblade')
 assert((await read()).blade<=1)
 await step(.662);await snapshot('tear')
 await step(1.23);await snapshot('unsealed')
 assert((await read()).saved.includes(4),'Aimed cut failed')
 await warp(2)
 await trace('circle','f','poolguide')
 await step(.816);await snapshot('invitation')
 await step(2.55);await snapshot('carp')
 assert((await read()).marks.includes('shoal'))
 assert(!(await read()).saved.includes(2),'must collect pearl physically')
 await aim(-86,null,-60.753,-86,4.5,-61.32)
 console.log('shell',await read())
 await snapshot('clam-hud',true)
 await key('f');await step(1.246);await snapshot('pearlpath')
 await step(2)
 assert((await read()).saved.includes(2),'Pearl pickup')
 await warp(3)
 await trace('wind','f','breeze')
 await step(1.224);await snapshot('wind')
 assert((await read()).marks.includes('steps'))
 console.log('gestures pass',await read())
},{width:1280,height:720})
