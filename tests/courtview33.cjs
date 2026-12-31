'use strict'
const fs=require('fs'),assert=require('node:assert/strict'),path=require('node:path')
const {pathToFileURL,fileURLToPath}=require('node:url'),{chromium}=require('playwright')
const tag=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'courtcheck33',thorough=process.argv.includes('--all')
if(!/^[a-zA-Z0-9_-]+$/.test(tag))throw Error(tag)
const home=path.resolve(process.env.KIT_DIR||'production')
const dir='work/review/'+tag
fs.mkdirSync(dir,{recursive:true})
const url=pathToFileURL(path.join(home,'月下天阙.html')).href
const executablePath=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
async function run(){
 const browser=await chromium.launch({...fs.existsSync(executablePath)?{executablePath}:{},headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 const report=[]
 try{
   for(const [width,height,touch]of thorough?[[1520,980],[1190,864],[820,934,true],[732,903],[393,852,true],[320,726,true]]:[[1436,925],[393,852,true]]){
      const p=await browser.newPage({viewport:{width,height},isMobile:!!touch,hasTouch:!!touch,locale:'zh-CN',deviceScaleFactor:1})
      const errors=[],missing=[],network=[]
      p.on('pageerror',e=>errors.push(e.message))
      p.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')missing.push(r.url().slice(-110))})
      p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url().slice(0,110))})
      p.setDefaultTimeout(13000)
      await p.goto(url)
      const settle=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
      const shot=async(name,area)=>{await settle();if(width>1350||width===393){
        const pth=dir+'/'+width+'-'+name+'.jpg',opt={path:pth,type:'jpeg',quality:93}
        if(area)await p.locator(area).screenshot(opt);else await p.screenshot(opt)
      }}
      const fit=async()=>{let d=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);assert(d[0]<=d[1]+1,d.join(' vs '))}
      await fit()
      await shot('first')
      const rect=await p.locator('#pair').boundingBox()
      assert(rect.width>=width*.76&&rect.height>width*.40&&rect.y>110,JSON.stringify(rect))
      await p.locator('#stage').scrollIntoViewIfNeeded()
      await p.waitForSelector('#stage.on')
      await shot('moon','#stage')
      const count=()=>p.locator('#faces').textContent().then(t=>+t.replace(/[^0-9]/g,''))
      assert.equal(await count(),53960)
      const poseButton=k=>'[data-view="'+k+'"]'
      await p.click('[data-level=compact]');assert.equal(await count(),38400)
      await p.click('[data-level=full]')
      for(let x of ['panel','corner','front','inside','door','all','rabbit']){
         await p.click(poseButton(x))
         await fit()
         await shot(x,'#stage')
      }
      const mask=[]
      for(let k=0;k<=3;k++){
         const key='[data-layer="'+k+'"]'
         await p.uncheck(key);mask.push(53960-await count());await p.check(key)
      }
      assert(mask.every(x=>x>0)&&mask.reduce((a,b)=>a+b,0)===53960)
      const range=(key,val)=>p.evaluate(([s,v])=>{const e=document.querySelector(s);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},[key,val])
      await range('#separate','87');await range('#shine','-51')
      await p.uncheck('#support');await p.check('#wire')
      await shot('cutaway','#stage')
      await p.click('#reset')
      await p.locator('#art').focus()
      await p.keyboard.press('ArrowLeft');await p.keyboard.press('=')
      await shot('turned','#stage')
      assert.equal(await p.isChecked('#wire'),false);assert(await p.isChecked('#support'))
      await fit()
      const images=await p.evaluate(async units=>{
        let n=0
        const by=k=>document.getElementById(k)
        async function inspect(sel){
           for(const el of document.querySelectorAll(sel)){
              el.loading='eager';await el.decode()
              if(!el.naturalWidth||!el.naturalHeight)throw Error(el.src)
              n++
           }
           if(document.documentElement.scrollWidth>innerWidth+1)throw Error('overflow')
        }
        for(const size of ['desk','stereo','portrait'])for(const day of ['sun','night']){
          by('size').value=size;by(day).click()
          for(const value of (units?Array.from(by('view').options,x=>x.value):['1','3'])){
             by('view').value=value;by('view').onchange()
             await inspect('#pair img')
          }
        }
        for(const e of ['both','left','right']){
           document.querySelector('[data-eye="'+e+'"]').click()
           if(!by('reading').classList.contains(e))throw Error('vision switch')
           await inspect('#reading img')
           for(let i=0;i<8;i++){by('fnext').click();await inspect('#flight img')}
        }
        for(const btn of by('depth').children){btn.click();await inspect('.zoom img')}
        for(const el of document.querySelectorAll('details'))el.open=true
        await inspect('details img')
        return n
      },thorough&&(width===1520||width===393))
      await p.selectOption('#size','desk');await p.selectOption('#view','1')
      await p.click('#sun')
      await range('#cut',51);await shot('compare','#duo')
      await p.click('#depth button');await shot('glow','.zoom')
      await p.click('[data-eye=left]');await shot('flight','#flight');await shot('book','#reading')
      await fit()
      let refs=await p.evaluate(()=>[...document.links].map(q=>q.href))
      let external=[]
      for(const link of refs)if(link.startsWith('file:')&&!fs.existsSync(fileURLToPath(link)))external.push(fileURLToPath(link).slice(home.length+1))
      const row={width,height,touch:!!touch,mask,images,errors,missing,network,external}
      console.log(JSON.stringify(row));report.push(row)
      assert(!errors.length&&!missing.length&&!network.length)
      if(process.argv.includes('--complete'))assert.equal(external.length,0)
      await p.close()
   }
 }finally{fs.writeFileSync(dir+'/views.json',JSON.stringify(report,null,1));await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
