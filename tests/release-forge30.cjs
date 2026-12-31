// Real standalone document. Exercise actual UI, pointer gestures, journal
// addresses and storage without the development surface.
const run=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
const mobile=process.argv.includes('--mobile'),en=process.argv.includes('--en')
const file=process.env.PROD_FILE||'production/index.html',dir='work/review/steelrelease'+(mobile?'-m':'')+(en?'-en':'')
fs.mkdirSync(dir,{recursive:true})
run(async p=>{
 const tap=sel=>p.locator(sel)[mobile?'tap':'click']({timeout:13900})
 const key=(sel,k)=>mobile?tap(sel):p.keyboard.press(k)
 const text=sel=>p.locator(sel).innerText()
 const show=async(name)=>p.screenshot({path:dir+'/'+name+'.jpg',quality:98})
 const c=mobile?await p.context().newCDPSession(p):null
 const touch=(type,pt=null)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[pt]:[]})
 const see=(sel,q)=>p.waitForFunction(([k,q])=>{const x=document.querySelector(k);return !!x&&!x.hidden&&x.innerText.includes(q)},[sel,q],{timeout:9721})
 const store=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cloudgate.v3.journal')||'{}'))
 const earned=mark=>p.waitForFunction(k=>JSON.parse(localStorage.getItem('cloudgate.v3.journal')||'{}').marks?.includes(k),mark,{timeout:12640})
 assert.equal(await p.evaluate(()=>typeof window.dev),'undefined')
 const sleep=ms=>p.waitForTimeout(ms)
 const go=async()=>{
   await key('#goal','KeyJ');await tap('[data-ironhall]');await sleep(626)
 }
 const {width,height}=p.viewportSize()
 const drag=async pts=>{
    for(let [i,[x,y]] of pts.entries()){
       if(mobile)await touch(i?'touchMove':'touchStart',{x,y})
       else{await p.mouse.move(x,y);if(i===0)await p.mouse.down()}
    }
    if(mobile)await touch('touchEnd')
    else await p.mouse.up()
 }
 const face=async (yaw,pitch)=>{
   const factor=(mobile?-1:1)*Math.max(512,Math.min(1016,width))/2.757
   const dx=(yaw-.048)*factor,dy=-(pitch+.023)*factor/.821
   await drag([[width/2-dx/2,height/2-dy/2],[width/2+dx/2,height/2+dy/2]])
   await sleep(546)
 }
 const approach=async name=>{
   const b=mobile?await p.locator('#pad').boundingBox():null
   if(mobile)await touch('touchStart',{x:b.x+b.width*.5,y:b.y+b.height*.148})
   else await p.keyboard.down('w')
   try{await see('#act',name)}
   catch(e){await show('miss');throw e}
   finally{if(mobile)await touch('touchEnd');else await p.keyboard.up('w')}
   await sleep(542)
   await see('#act',name)
 }
 const F=()=>key('#act','KeyF')
 const trace=async (id,draw)=>{
    await F()
    await p.waitForFunction(k=>document.getElementById('gesture')?.dataset.stencil===k,id,{timeout:6727})
    const m=Math.min(width,height)
    await drag(Array.from({length:51},(_,i)=>{let [x,y]=draw(i/50);return [width/2+x*m,height/2+y*m]}))
 }
 await tap('#enter')
 await go()
 await see('#act',en?'Talk to Yan Tie':'与晏铁')
 await show('visit')
 await F();await earned('ironhall')
 await face(-1.329,-.055)
 await approach(en?'Cut Ember':'斩取朱鳞金')
 await show('near')
 await trace('seam',t=>[(t-.5)*.45,(t-.5)*.41])
 await earned('starore')
 console.log('Mined',(await store()).steel)
 assert.equal((await store()).steel.ore,0)
 await sleep(2033)
 await go()
 await see('#act',en?'Draw a sword':'画本命剑纹')
 await trace('brand',t=>[.17*Math.sin(4*Math.PI*t),.18*Math.sin(2*Math.PI*t)])
 await earned('swordmark')
 const mark=(await store()).steel.damask
 assert.equal(mark?.length,49)
 await sleep(1264);await show('smith')
 await face(.952,-.113)
 await approach(en?'Temper':'淬剑')
 await show('fired')
 await see('#act',en?'Take Sunfire':'取剑 · 照夜')
 await show('take')
 await F()
 await earned('bladeborn')
 assert.deepEqual((await store()).steel.stamps[0],mark)
 await sleep(2104);await go()
 await face(-.938,-.316)
 const X=()=>key('#swordstep','KeyX')
 await X()
 await p.waitForFunction(()=>document.getElementById('stepsight').classList.contains('ready'),null,{timeout:3592})
 await show('step')
 await X();await earned('stepblade')
 await sleep(1700);await show('land')
 await key('#goal','KeyJ');await tap('[data-chapter="8"]');await show('archive')
 const v=await p.locator('[data-sword="0"]').getAttribute('aria-pressed')
 assert.equal(v,'true')
 console.log('Forged and travelled',mobile,en,(await store()).marks)
},{width:mobile?393:1440,height:mobile?852:810,mobile,file,locale:en?'en-US':'zh-CN',q:''})
