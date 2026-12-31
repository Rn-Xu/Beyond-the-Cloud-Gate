const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),browser=require('./browser.cjs')
const file=process.env.CABINET||'production/Cabinet.html',gallery='work/remaster/cabinet'
fs.mkdirSync(gallery,{recursive:true})
async function check(mobile){
 await browser(async(p,errors)=>{
   const remote=[]
   p.on('request',q=>{if(q.url().startsWith('http'))remote.push(q.url())})
   const ids=await p.locator('nav button').evaluateAll(bs=>bs.map(b=>b.dataset.model))
   assert.equal(ids.length,10)
   const snap=async key=>p.screenshot({path:path.join(gallery,(mobile?'mobile-':'')+key+'.jpg'),quality:94})
   for(const [k,key] of ids.entries()){
     if(mobile&&![0,2,9].includes(k))continue
     if(k!==0)await p.click('[data-model="'+key+'"]')
     await p.waitForFunction(id=>document.body.dataset.ready===id,key,{timeout:12000})
     assert.equal(await p.locator('#play').isDisabled(),key==='Jiguang')
     await p.waitForTimeout(152)
     if(key!=='Jiguang'){
        await p.click('#play')
        const time=key==='CloudScabbard'?489:241
        await p.locator('#time').evaluate((o,v)=>{o.value=v;o.dispatchEvent(new Event('input'))},time)
        await p.waitForTimeout(132)
        assert.equal(+await p.locator('#time').inputValue(),time)
     }
     console.log(key,await p.locator('#stats').innerText())
     await snap(key)
     if(k===0||k===2){
       await p.click('#detail');await p.waitForTimeout(240);await snap(key+'-close')
       await p.click('#wire');await p.waitForTimeout(160);await snap(key+'-wire');await p.click('#wire')
       await p.click('#light');await p.click('#reset');await p.waitForTimeout(150);await snap(key+'-light');await p.click('#light')
     }
   }
   if(!mobile){
    const [download]=await Promise.all([p.waitForEvent('download'),p.click('#save')])
    const bytes=fs.readFileSync(await download.path())
    assert.deepEqual(bytes,fs.readFileSync('production/Models/Couriers.glb'))
    await p.keyboard.press('ArrowLeft')
    await p.waitForFunction(()=>document.body.dataset.ready==='Crane')
    await p.mouse.move(690,375);await p.mouse.down();await p.mouse.move(894,361,{steps:6});await p.mouse.up()
   }
   assert.equal(remote.length,0);assert.equal(errors.length,0)
 },{file,width:mobile?393:1440,height:mobile?852:810,q:'',mobile})
}
;(async()=>{await check(false);await check(true)})()
