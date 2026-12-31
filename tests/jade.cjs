const fs=require('node:fs'),assert=require('node:assert/strict')
const browser=require('./browser.cjs'),file=process.env.JADE||'production/Jade.html'
const full=process.argv.includes('--full')
const run=async (mobile=false)=>browser(async (p,errors)=>{
  let external=[];p.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url())})
  const shot=async(id,delay=419)=>{
    await p.waitForTimeout(delay)
    await p.screenshot({path:'work/jade-'+(mobile?'m':'d')+id+'.jpg',quality:94})
  }
  const btn=i=>p.locator('[data-pose="'+i+'"]')
  await shot('0',652)
  await p.click('#pause')
  await p.waitForFunction(()=>document.body.classList.contains('still'))
  for(let i=1;i<4;i++){
    await btn(i).click()
    await shot(''+i)
    assert.equal(await btn(i).getAttribute('aria-pressed'),'true')
  }
  assert.equal(await p.evaluate(()=>typeof window.jadeRig),'undefined')
  await btn(4).click()
  assert(await p.locator('#angles').isVisible())
  const inside=await p.evaluate(()=>Array.from(document.querySelectorAll('nav,#angles')).every(o=>{const r=o.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}))
  assert(inside,'inspection controls clipped')
  for(const a of [0,1,2,3]){
     const cue=p.locator('[data-angle="'+a+'"]')
     await cue.click()
     assert.equal(await cue.getAttribute('aria-pressed'),'true')
     await shot('angle'+a,172)
  }
  if(!mobile){
    await p.mouse.move(500,318);await p.mouse.down();await p.mouse.move(617,285,{steps:7});await p.mouse.up()
    assert.equal(await p.locator('#angles [aria-pressed=true]').count(),0)
    await p.keyboard.press('5')
    assert.equal(await p.locator('[data-angle="3"]').getAttribute('aria-pressed'),'true')
  }
  await btn(0).click()
  assert(!(await p.locator('#angles').isVisible()))
  await p.click('#moon');await shot('night',1557)
  await p.click('#hide');await p.locator('#hide').waitFor({state:'hidden'});assert.equal(await p.isVisible('#hide'),false)
  await shot('clean')
  await p.click('#show')
  if(!mobile){
   const [download]=await Promise.all([p.waitForEvent('download'),p.click('#save')])
   await download.saveAs('work/jade-saved.png')
   assert.ok(fs.statSync('work/jade-saved.png').size>50000)
   await p.click('#pause');await p.keyboard.press('2')
   await shot('move',1512)
   await p.mouse.move(520,320);await p.mouse.down();await p.mouse.move(810,400,{steps:12});await p.mouse.up()
   await p.mouse.wheel(0,-213);await shot('orbit')
   assert.equal(await btn(1).getAttribute('aria-pressed'),'true')
  }
  assert.deepEqual(external,[])
  assert.equal(errors.length,0)
  console.log('Turntable OK',mobile?'touch':'desktop')
},{file,q:'',width:mobile?393:full?1920:1280,height:mobile?852:full?1080:720,mobile})
;(async()=>{await run();if(!process.argv.includes('--desk'))await run(true)})()
