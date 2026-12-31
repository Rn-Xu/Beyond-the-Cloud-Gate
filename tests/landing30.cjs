// Offline inspection of the reading desk, scene links and chapter player.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const url=require('node:url')
process.chdir(path.resolve(__dirname,'..'))
const name=process.argv.find(v=>v.startsWith('--label='))?.slice(8)||'entranceH30'
const dir='work/review/'+name
fs.mkdirSync(dir,{recursive:true})
const draft=process.argv.includes('--draft')
const root=draft?'work/guide':process.env.EDITION_PATH||(fs.existsSync('../先看这里.html')?'..':'../叩天门-XR-3.0-五曜入剑-H32')
const file=path.resolve(root,draft?'Start.html':'先看这里.html')
const pathChrome=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
;(async()=>{
 const browser=await chromium.launch({...(fs.existsSync(pathChrome)?{executablePath:pathChrome}:fs.existsSync(chromium.executablePath())?{}:{channel:'chrome'}),headless:true,args:['--autoplay-policy=no-user-gesture-required',...(draft?['--disable-gpu']:[])]})
 try{
   const errors=[],data=[]
   for(const [w,h] of [[1440,900],[1920,1080],[1024,768],[820,1180],[393,852],[320,640],[852,393],[640,360],[568,320]]){
      const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:w<1000,isMobile:w<1000,reducedMotion:'reduce'})
      p.on('pageerror',e=>errors.push(e.message))
      p.on('requestfailed',r=>{if(!r.url().includes('.mp4'))errors.push(r.url())})
      p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('data:'))errors.push('network '+r.url())})
      await p.goto(url.pathToFileURL(file).href)
      await p.evaluate(async()=>{await Promise.all(Array.from(document.images,i=>{i.loading='eager';return i.decode()}));await document.fonts.ready})
      for(const lang of ['zh','en']){
         if(lang==='en')await p.locator('#language').click()
         const row=await p.evaluate(()=>{
            const j=n=>document.querySelector(n),q=s=>j(s).getBoundingClientRect()
            const r=q('.primary'),s=q('.actions button')
            const controls=[...document.querySelectorAll('a[href],button')].filter(n=>n.clientWidth&&!n.closest('dialog'))
            return {lang:document.documentElement.lang,width:innerWidth,page:document.documentElement.scrollWidth,
               action:Math.round(r.bottom),overlap:Math.max(0,r.right-s.left),
               out:controls.filter(n=>n.getBoundingClientRect().left<-.5||n.getBoundingClientRect().right>innerWidth+.5).map(n=>n.textContent),
               imgs:Array.from(document.images).filter(q=>!q.naturalWidth).length,
               links:Array.from(document.querySelectorAll('a[href]')).map(n=>n.getAttribute('href')),steps:document.querySelectorAll('.strip button').length}
         })
         console.log(w,h,lang,row.page,row.action,row.steps,row.out.join(','))
         const tag=dir+'/'+w+'-'+lang
         await p.screenshot({path:tag+'.jpg',quality:93})
         if(w===1440||w===393||w===320||w===820)await p.screenshot({path:tag+'-all.jpg',fullPage:true,quality:90})
         data.push(row)
         assert.equal(row.width,w)
         assert(row.links.includes('松峰近观.html#return'))
         assert(!row.imgs&&!row.overlap&&row.page===w&&!row.out.length&&row.steps===5)
         assert(row.lang.startsWith(lang))
         assert(row.action<h-6,'main action below the fold')
         if(!draft)for(const link of row.links)if(!link.startsWith('#'))assert(fs.existsSync(path.resolve(root,link.split('#')[0])),link)
         if(!draft&&(w===1440||w===393||w===852)){
            await p.locator('.strip button').nth(2).click()
            await p.waitForFunction(()=>document.querySelector('video').currentTime>=26&&document.querySelector('video').readyState>=2)
            await p.locator('#cc').click()
            const captions=await p.evaluate(()=>{
               const v=document.querySelector('video'),t=v.textTracks[0],b=document.querySelector('#cc')
               return [t.cues.length,t.mode,b.getAttribute('aria-pressed'),t.cues[0].text]
            })
            assert(captions[0]===17&&captions[1]==='showing'&&captions[2]==='true')
            assert.equal(/[\u3400-\u9fff]/.test(captions[3]),lang==='zh')
            await p.screenshot({path:tag+'-film.jpg',quality:95})
            if(h>522){
               await p.locator('#timecodes button').last().click()
               await p.waitForFunction(()=>{const v=document.querySelector('video');return v.readyState>=2&&v.currentTime>85})
            }
            await p.locator('#cc').click()
            await p.keyboard.press('Escape')
            await p.waitForFunction(()=>!document.querySelector('dialog').open&&document.querySelector('video').paused)
            await p.locator('button[data-clip=tea]').click()
            await p.waitForFunction(()=>{const v=document.querySelector('video');return v.readyState>=2&&v.duration<30&&v.duration>27})
            assert(!await p.locator('#cc').isVisible())
            await p.locator('#close').click()
            await p.locator('.actions button').click()
            await p.waitForFunction(()=>{const v=document.querySelector('video');return v.readyState>=2&&v.duration>114&&v.currentTime<6})
            assert.equal(await p.locator('video').evaluate(v=>v.textTracks.length),1)
            await p.locator('#close').click()
            await p.evaluate(()=>scrollTo(0,0))
         }
      }
      await p.close()
   }
   fs.writeFileSync(dir+'/layout.json',JSON.stringify({data,errors},null,1))
   assert.deepEqual(errors,[])
   console.log('Reading desk OK',data.length)
 }finally{await browser.close()}
})()
