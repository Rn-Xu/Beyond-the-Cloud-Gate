const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright')
const {pathToFileURL,fileURLToPath}=require('node:url'),assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const dest=path.resolve(process.argv[2]||'../叩天门-XR')
const local=pathToFileURL(path.join(dest,'图鉴.html')).href
const exe=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
fs.mkdirSync('work',{recursive:true})
;(async()=>{
 const browser=await chromium.launch({...(fs.existsSync(exe)?{executablePath:exe}:{channel:'chrome'}),headless:true})
 try{
 for(const [width,height,mobile] of [[1440,900,false],[390,844,true],[812,375,true]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,locale:'zh-CN'})
  let errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>{
    // Seeking in a local MP4 cancels Chrome's previous open-ended byte range.
    if(r.resourceType()==='media'&&r.url().startsWith('file:')&&r.headers().range?.startsWith('bytes=')&&r.failure()?.errorText==='net::ERR_ABORTED')return
    errors.push([r.url(),r.failure()?.errorText])
  })
  p.on('request',r=>{if(!r.url().startsWith('file:'))errors.push('Nonlocal request')})
  await p.goto(local)
  await p.evaluate(async()=>{for(let i of document.images)if(i.src){i.loading='eager';await i.decode()}})
  const all=await p.locator('a').evaluateAll(a=>a.map(x=>x.href))
  for(const url of all)assert.ok(fs.existsSync(fileURLToPath(url)),url)
  assert.equal(await p.locator('#places button').count(),15)
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await p.screenshot({path:'work/guide-'+width+'.jpg',quality:91})
  const rail=await p.locator('#time').boundingBox()
  await p.mouse.click(rail.x+rail.width*.71,rail.y+rail.height*.61)
  assert.ok(await p.evaluate(()=>Number(document.querySelector('#time').value)>65))
  await p.locator('.frame').first().click()
  await p.waitForSelector('#light[open]')
  await p.keyboard.press('ArrowLeft');assert.ok((await p.locator('#heading').textContent()).includes('重见山门'))
  await p.locator('#next').click()
  await p.locator('#still').evaluate(i=>i.decode())
  await p.screenshot({path:'work/guide-view-'+width+'.jpg',quality:91})
  await p.keyboard.press('Escape')
  assert.ok(await p.locator('#light').isHidden())
  const starts=[0,7.7,12.59,19.95,23.47,39.83,43.24,44.64,48.15,67.58,69.27,75.58,87.13,95.49,103.64]
  for(const [i,sec] of starts.entries()){
    if(mobile&&![5,8,10].includes(i))continue
    await p.locator('.frame').nth(i).click()
    await p.locator('#watch').click()
    await p.waitForFunction(sec=>{
      const v=document.getElementById('clip')
      return !v.hidden&&!v.error&&!v.paused&&!v.seeking&&v.readyState>1&&v.videoWidth===1920&&v.currentTime>sec+.067&&v.currentTime<sec+5
    },sec,{timeout:8000})
    assert.ok(await p.evaluate(()=>document.querySelector('#light').scrollWidth<=document.querySelector('#light').clientWidth+1))
    if(i===10)await p.screenshot({path:'work/guide-watch-'+width+'.jpg',quality:92})
    await p.click('#watch');assert.ok(await p.isVisible('#still'))
    assert.ok(await p.locator('#clip').evaluate(v=>v.paused))
    await p.click('#exit')
  }
  await p.locator('summary').last().click()
  assert.ok(await p.locator('a[href="Source.zip"]').isVisible())
  assert.deepEqual(errors,[])
  console.log(width+'×'+height+' verified',all.length,'links, local images, dawn slider and viewer')
  await p.close()
 }
 }finally{await browser.close()}
})()

