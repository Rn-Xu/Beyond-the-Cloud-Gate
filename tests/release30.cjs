// Exercise the minified public page. All navigation is through the HUD or
// real keyboard, pointer and touch input. No debug objects or pose changes.
const run=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('fs')
const mobile=process.argv.includes('--mobile'),en=process.argv.includes('--en'),dir='work/review/public'+(mobile?'phone':'')+(en?'-en':'')
const file=process.env.PROD_FILE||'production/index.html'
fs.mkdirSync(dir,{recursive:true})
run(async p=>{
 const snap=async key=>{await p.waitForTimeout(470);await p.screenshot({path:dir+'/'+key+'.jpg',quality:95})}
 const tap=async sel=>{await p.locator(sel)[mobile?'tap':'click']({timeout:8200})}
 const text=id=>p.locator('#'+id).innerText()
 const step=async press=>{
    if(mobile)await tap(press[0]);else await p.keyboard.press(press[1])
 }
 assert.equal(await p.evaluate(()=>typeof window.dev),'undefined')
 await snap('title')
 await tap('#enter');await snap('porch')
 assert((await text('region')).includes(en?'House':'浮生'))
 if(!mobile){
   await p.keyboard.down('w');await p.waitForTimeout(2903);await p.keyboard.up('w')
   await snap('doors')
   await p.mouse.move(715,453);await p.mouse.down();await p.mouse.move(1055,456,{steps:11});await p.mouse.up()
 }
 await step(['#goal','KeyJ']);await snap('journal')
 const size=await p.locator('.journal-list li').count()
 assert(size>15)
 await tap('#close')
 await step(['#atlas','KeyM']);await snap('atlas')
 await tap('[data-workshop]')
 await p.locator('#act').waitFor({state:'visible',timeout:4912})
 console.log('Arrival',await text('act'),size)
 assert((await text('act')).includes(en?'vessel':'山河瓶'))
 await snap('potter')
 const button=()=>p.locator('#ride').boundingBox(),pre=await button()
 await step(['#act','KeyF'])
 assert(await p.locator('#clayguide').isVisible())
 await snap('guide')
 const after=await button()
 assert(!(await p.locator('body').evaluate(body=>body.classList.contains('flying'))),'touch also triggered flight')
 if(mobile)assert(Math.abs(after.y-pre.y)<1,'summon button shifted during casting')
 const {width,height}=p.viewportSize(),m=Math.min(width,height)
 const c=mobile?await p.context().newCDPSession(p):null
 const stroke=async f=>{
   for(let n=0;n<28;n++){
      const [x0,y0]=f(n/27),x=width*.5+m*x0,y=height*.5+m*y0
      if(c)await c.send('Input.dispatchTouchEvent',{type:n?'touchMove':'touchStart',touchPoints:[{x,y}]})
      else{await p.mouse.move(x,y);if(!n)await p.mouse.down()}
   }
   if(c)await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   else await p.mouse.up()
 }
 await stroke(t=>[.111+.064*Math.sin(t*6.5-2.8),-.239+.472*t])
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cloudgate.v3.journal')||'{}'))
 await snap('firing');await p.waitForTimeout(2692)
 const mark=await saved()
 assert.equal(mark.vessel?.length,25)
 await step(['#atlas','KeyM']);await tap('[data-visit="2"]');await snap('pond')
 await step(['#ink','KeyQ']);await stroke(t=>[(t-.5)*.37,.176-.633*Math.abs(t-.5)])
 await snap('set')
 const spot=(await saved()).view
 assert.ok(spot&&Math.abs(spot[0]+86)<.001)
 await step(['#atlas','KeyM']);await tap('[data-visit="4"]')
 await snap('sword')
 await step(['#atlas','KeyM']);await tap('[data-return-view]')
 await snap('return')
 const data=await saved()
 console.log('Recalled',await text('region'),data.marks.join(' '))
 assert(data.marks.includes('return-view'))
 await step(['#ride','KeyE']);await p.waitForTimeout(1762)
 assert((await text('ride')).toLowerCase().includes(en?'sheathe':'收剑'))
 await snap('ride')
 await step(['#ride','KeyE'])
 await p.waitForFunction(()=>!document.body.classList.contains('flying'),null,{timeout:9124})
 await p.waitForTimeout(2623);await snap('ground')
 await tap('#lang')
 assert((await text('lang')).trim()===(en?'EN':'中'))
 if(c)await c.detach()
 console.log('Standalone release checked',file,mobile?'touch':'desktop',en?'English':'Chinese')
},{mobile,width:mobile?390:1440,height:mobile?844:810,q:'',file,locale:en?'en-US':'zh-CN'})
