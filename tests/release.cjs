const assert=require('node:assert/strict'),fs=require('fs'),browser=require('./browser.cjs')
const file=process.env.GAME||'production/index.html'
fs.mkdirSync('work',{recursive:true})
async function test(mobile){
 await browser(async(p,errors)=>{
  let offsite=[],frame=0
  p.on('request',r=>{if(/^https?:/.test(r.url()))offsite.push(r.url())})
  assert.equal(await p.evaluate(()=>typeof window.dev),'undefined')
  assert.equal(await p.evaluate(()=>document.body.classList.contains('touch')),mobile)
  await p.waitForTimeout(724);const name=mobile?'touch':'offline'
  const snap=async k=>{await p.waitForTimeout(416);await p.screenshot({path:'work/'+name+'-'+k+'.jpg',quality:94})}
  await snap('title')
  if(!mobile){
    await p.click('#enter');await p.waitForTimeout(921)
    await p.keyboard.down('w');await p.waitForTimeout(721);await p.keyboard.up('w')
    assert.equal(await p.evaluate(()=>document.body.dataset.mode),'play')
    await p.keyboard.press('m');await p.click('[data-gate]')
    await p.keyboard.down('w')
    await p.waitForFunction(()=>document.querySelectorAll('#seals .on').length===1,null,{timeout:6500})
    await p.keyboard.up('w');await snap('cross')
    await p.keyboard.press('m')
    await p.click('[data-visit="2"]')
    // Movement advances by simulation frames. Stop at the interaction zone
    // even on a slow GPU or when another render is running concurrently.
    await p.keyboard.down('w')
    try{await p.waitForSelector('#act:visible',{timeout:9500})}finally{await p.keyboard.up('w')}
    await p.keyboard.press('q')
    await p.mouse.move(360,453);await p.mouse.down()
    for(let i=0;i<=37;i++)await p.mouse.move(622+192*Math.cos(i*.165),366+167*Math.sin(i*.165))
    await p.mouse.up()
    await p.waitForFunction(()=>document.querySelectorAll('#seals .on').length===2,null,{timeout:4000})
    await snap('peach')
    await p.keyboard.press('h');assert.ok(await p.locator('#top').isHidden());await p.keyboard.press('h')
    await p.keyboard.press('t');await p.waitForTimeout(4001);await snap('night')
  }else{
    await p.tap('#walk');await p.tap('#ride');await p.waitForTimeout(576)
    assert.equal(await p.evaluate(()=>document.body.classList.contains('flying')),true)
    await p.tap('#hide');await p.tap('#reveal')
    await p.tap('#atlas');await p.tap('[data-gate]')
    let rect=await p.locator('#pad').boundingBox()
    await p.mouse.move(rect.x+rect.width*.5,rect.y+16)
    await p.mouse.down()
    await p.waitForFunction(()=>document.querySelectorAll('#seals .on').length===1,null,{timeout:7900})
    await p.mouse.up();await snap('gate')
    await p.tap('#day');await snap('move')
  }
  await p.click('#help');await p.click('[data-return]')
  await p.click('#lang');await p.click('#tour');await p.waitForTimeout(370)
  assert.equal(await p.evaluate(()=>document.body.dataset.mode),'tour')
  await p.click('#exitTour');await snap('flight')
  assert.equal(await p.evaluate(()=>document.body.dataset.mode),'play')
  assert.equal(offsite.length,0)
  console.log(name+' verified · no external requests · errors',errors.length)
 },{file,q:'',width:mobile?393:1280,height:mobile?852:720,mobile})
}
;(async()=>{await test(false);await test(true)})()
