'use strict'
// Validate actual offline pages from a candidate directory, without a server.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL,fileURLToPath}=require('node:url')
const {chromium}=require('playwright'),sha=b=>require('crypto').createHash('sha256').update(b).digest('hex')
process.chdir(path.resolve(__dirname,'..'))
const label=process.argv.find(t=>t.startsWith('--label='))?.slice(8)||'booklet352'
const archive='叩天门-XR-3.0-五曜入剑-H35'
const root=path.resolve(process.env.KIT_DIR||'dist/'+archive+'.2')
const dir='work/review/'+label
const run=process.argv.includes('--short')?[[1536,864],[393,852]]:[[1920,1080],[393,852],[1280,720],[820,390],[1024,768],[320,568]]
assert(/^[a-zA-Z0-9_-]+$/.test(label)&&!fs.existsSync(dir)&&!fs.existsSync('work/reports/'+label+'.json'))
fs.mkdirSync(dir,{recursive:true})
fs.mkdirSync('work/reports',{recursive:true})
const local=f=>pathToFileURL(path.join(root,f)).href
const visit=true
const data={visit,driver:sha(fs.readFileSync(__filename)),page:sha(fs.readFileSync(path.join(root,'叩天门.html'))),home:sha(fs.readFileSync(path.join(root,'先看这里.html'))),screen:[]}
const save=()=>fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify(data,null,1))
const exe=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
async function check(){
 const browser=await chromium.launch({...fs.existsSync(exe)?{executablePath:exe}:{},headless:true})
 try{
  for(let [width,height] of run){
   const touch=width<900
   const p=await browser.newPage({hasTouch:touch,isMobile:touch,viewport:{width,height},deviceScaleFactor:1})
   const name=width+'x'+height
   const S={name,touch,errors:[],units:[]};data.screen.push(S)
   const tap=s=>touch?p.locator(s).first().tap():p.locator(s).first().click()
   const wait=()=>p.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(()=>res()))))
   const verify=async title=>{
      await p.evaluate(()=>Promise.all([...document.images].filter(i=>!!i.src).map(async i=>{i.loading='eager';await i.decode()})))
      await wait()
      const q=await p.evaluate(()=>({
        excess:document.documentElement.scrollWidth-innerWidth,
        bad:[...document.images].filter(t=>!t.naturalWidth).length,
        paths:Array.from(document.querySelectorAll('a[href]')).map(x=>x.href),
        cut:[...document.querySelectorAll('a,button,h1,h2,p,figcaption')].filter(el=>el.clientWidth>1&&el.scrollWidth-el.clientWidth>4).map(el=>el.id||el.textContent.trim().slice(0,24)).slice(0,12)
      }))
      for(const link of q.paths){
         const file=fileURLToPath(link)
         assert(!path.relative(root,file).startsWith('..')&&fs.statSync(file).isFile(),link)
      }
      S.units.push({title,links:q.paths.length,overflow:q.excess,cut:q.cut})
      assert(!q.bad&&q.excess<3,name+' '+title+' overflow '+q.excess)
   }
   const snap=k=>p.screenshot({path:dir+'/'+name+'-'+k+'.jpg',quality:94})
   p.on('console',m=>{if(m.type()==='error')S.errors.push(m.text().slice(0,250))})
   p.on('pageerror',m=>S.errors.push(m.message))
   p.on('request',r=>{if(/^https?:/.test(r.url()))S.errors.push('external resource')})
   p.setDefaultTimeout(25000)
   try{
     await p.goto(local('先看这里.html'))
     await verify('cn')
     const at=await p.locator('.primary').boundingBox()
     assert(at.y+at.height<=height+2,name+' CTA below fold')
     await snap('launch')
     const map=await p.locator('#lantern a').evaluateAll(links=>links.map(x=>x.getAttribute('href')))
     assert.deepEqual(map,['五曜留影.html','五曜留影.html#Pear','循星实测.html','五曜留影.html#dawn'])
     S.gallery=map
     await p.locator('#lantern').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
     await wait();await snap('tree')
     await tap('#pearTrail summary');await wait()
     const panel=p.locator('#pearTrail')
     assert(await panel.evaluate(e=>e.open))
     await panel.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
     await verify('stag')
     const show=await panel.locator('figure').evaluateAll(items=>items.map(e=>{
          const img=e.querySelector('img')
          return [img.getAttribute('src'),img.naturalWidth,img.naturalHeight,...[...e.querySelectorAll('a')].map(a=>a.getAttribute('href'))]
     }))
     assert.equal(show.length,4)
     for(const [i,k]of ['basket','offer','brow','trail'].entries()){
        const f='Records/Axis/Stagwood/',d=f+'Desktop/'+k+'.jpg'
        assert.deepEqual(show[i],[d,1920,1080,d,f+'Touch/'+k+'.jpg'])
     }
     const inspect=await panel.locator('.stagSamples a').evaluateAll(a=>a.map(x=>x.getAttribute('href')))
     assert.deepEqual(inspect,['五曜留影.html#Willow','五曜留影.html#weft','五曜留影.html#incise','Records/Axis/Stagwood/Stereo/Current/bond.jpg'])
     S.inspect=inspect
     S.stag=show.length
     await snap('deer')
     await tap('#pearTrail summary');await wait()
     assert(!await panel.evaluate(e=>e.open))
     await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await wait()
     await tap('#language');await verify('en')
     assert.equal(await p.locator('#pearTrail summary strong').textContent(),'A pear for Nine Autumns')
     await tap('#pearTrail summary');await verify('stag-en');await tap('#pearTrail summary')
     assert.equal(await p.locator('#lantern a').nth(1).getAttribute('href'),'五曜留影.html?lang=en#Pear')
     assert.equal(await p.locator('#pearTrail .stagSamples a').first().getAttribute('href'),'五曜留影.html?lang=en#Willow')
     assert.equal(await p.locator('html').getAttribute('lang'),'en')
     await tap('#language')
     const moving=JSON.parse(fs.readFileSync(path.join(root,'Records/Axis/Circuit/ramble.json')))
     const track=JSON.parse(require('../dev/steps35.cjs')(root))
     assert.equal(track.length,38)
     await tap('#walkBook summary')
     assert(await p.locator('#walkBook[open]').isVisible())
     S.foot=0
     const selectStep=async(i,en)=>{
        const [slug,key,cn,alt]=track[i]
        const m=await p.evaluate(async index=>{
           const q=id=>document.getElementById(id)
           const range=q('walkRange')
           range.value=String(index+1)
           range.dispatchEvent(new Event('input',{bubbles:true}))
           const img=q('walkShot')
           await img.decode()
           const name=q('walkGuide')
           const tab=document.querySelector('#walkSelect [aria-pressed=true]')
           return [img.currentSrc,img.naturalWidth,img.naturalHeight,img.alt,name.textContent,
                q('walkFull').href,q('walkFullLink').href,Number(tab.dataset.hop),
                q('walkPrev').disabled,q('walkNext').disabled,name.scrollWidth-name.clientWidth,
                document.documentElement.scrollWidth-innerWidth]
        },i)
        assert.equal(slug,moving[i].key)
        assert.deepEqual(m.slice(0,10),[local('Records/Axis/Circuit/Steps/'+slug+'.jpg'),1600,900,en?alt:cn,en?alt:cn,m[0],m[0],
           i<7?0:i<13?7:i<26?13:26,!i,i===37])
        assert(m[10]<3&&m[11]<3,name+' '+slug+' cuts')
        S.foot++
     }
     for(const j of [0,7,13,26]){
        await tap('#walkSelect [data-hop="'+j+'"]')
        assert.equal(Number(await p.locator('#walkRange').inputValue()),j+1)
     }
     await tap('#walkNext')
     assert.equal(await p.locator('#walkRange').inputValue(),'28')
     await tap('#walkPrev')
     assert.equal(await p.locator('#walkRange').inputValue(),'27')
     for(let i=0;i<38;i++)await selectStep(i,false)
     await tap('#language')
     for(let i=37;i>=0;i--)await selectStep(i,true)
     await verify('routeEn')
     await tap('#language')
     for(const [key,n] of [['teaWalk',1],['koiWalk',8],['seaWalk',27],['bladeWalk',14]]){
       await p.evaluate(k=>{location.hash=k},key)
       await p.waitForFunction(i=>document.getElementById('walkRange').value===String(i),n)
     }
     await selectStep(18,false)
     await p.locator('#walkBook').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}))
     await verify('route');await snap('route')
     await tap('#walkBook summary')
     await p.locator('#memory').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
     await wait()
     const letter=p.locator('#memory .chapters [href$="/echo1-signal.jpg"]')
     assert.equal(await letter.count(),1)
     await letter.locator('img').evaluate(img=>img.decode())
     assert.equal(await letter.locator('img').evaluate(img=>img.naturalWidth),1920)
     await snap('gift')
     for(const [a,b] of [['B','A'],['A','B']]){
        await tap('button[aria-controls="meet'+a+'"]');await wait()
        assert(await p.locator('#meet'+a).isVisible())
        assert(!await p.locator('#meet'+b).isVisible())
        assert.equal(await p.locator('button[aria-controls="meet'+a+'"]').getAttribute('aria-pressed'),'true')
        if(a==='B')await snap('sword')
     }
     await tap('button[data-clip="stars"][data-start="65"]')
     await p.waitForFunction(()=>{const v=document.querySelector('video');return v.readyState>=2&&v.currentTime>=64.9})
     assert.equal(await p.locator('#cc').getAttribute('aria-pressed'),'false')
     assert.equal(await p.locator('video').evaluate(v=>v.textTracks[0].mode),'disabled')
     await tap('#cc')
     assert.equal(await p.locator('video').evaluate(v=>v.textTracks[0].mode),'showing')
     assert.equal(await p.locator('video').evaluate(v=>v.textTracks[0].cues.length),17)
     S.main=await p.locator('video').evaluate(v=>[v.duration,v.videoWidth,v.videoHeight,v.textTracks[0].cues.length])
     assert(Math.abs(S.main[0]-3446/30)<.15&&S.main[1]===1920&&S.main[2]===1080&&S.main[3]>=7)
     assert(await p.locator('#inspectFilm').isVisible())
     assert.equal(await p.locator('#timecodes [data-t="65"]').count(),1)
     assert.equal(await p.locator('#timecodes [data-t="73"]').count(),1)
     await tap('#quarter')
     assert.equal(await p.locator('video').evaluate(v=>v.playbackRate),.25)
     await p.locator('video').evaluate(v=>{v.pause();v.currentTime=2069.45/30})
     const atShot=async frame=>{
        await p.waitForFunction(i=>{
           const v=document.querySelector('video')
           return v.paused&&v.readyState>=2&&!v.seeking&&Math.floor(v.currentTime*30)===i
        },frame)
        await wait()
        const q=await p.locator('#takeTime').innerText()
        assert.equal(q,frame<2070?'01:08 · 29':frame===2070?'01:09 · 00':'01:09 · 01')
        S.advance.push(frame)
     }
     S.advance=[]
     await atShot(2069)
     await tap('#laterFrame');await atShot(2070)
     const cue=async text=>{
        await p.waitForFunction(s=>{
           const track=document.querySelector('video').textTracks[0]
           return track.mode==='showing'&&track.cues?.length===17&&track.activeCues?.length===1&&track.activeCues[0].text===s
        },text,{timeout:7800})
        return text
     }
     S.ccZh=await cue('留在莲台，等星鲲游衡俯首。')
     await snap('sheathe')
     await p.keyboard.press('Period');await atShot(2071)
     await p.keyboard.press('Comma');await atShot(2070)
     await tap('#earlierFrame');await atShot(2069)
     await tap('#quarter')
     assert.equal(await p.locator('video').evaluate(v=>v.playbackRate),1)
     const fit=await p.locator('#player').evaluate(e=>[e.scrollWidth-e.clientWidth,e.getBoundingClientRect().top,window.innerHeight-e.getBoundingClientRect().bottom])
     assert(fit[0]<=2&&fit[1]>-2&&fit[2]>-2,name+' player '+fit.join('/'))
     const before=await p.locator('#cc').getAttribute('aria-pressed')
     await tap('#cc');assert.notEqual(await p.locator('#cc').getAttribute('aria-pressed'),before)
     assert.equal(await p.locator('video').evaluate(v=>v.textTracks[0].mode),'disabled')
     await tap('#close')
     await tap('#language')
     await tap('button[data-clip="stars"][data-start="65"]')
     await p.waitForFunction(()=>{const v=document.querySelector('video');return v.readyState>=2&&v.currentTime>=64.9})
     await p.locator('video').evaluate(v=>{v.pause();v.currentTime=69.015})
     await tap('#cc')
     S.ccEn=await cue('Stay on the lotus. Let the Kun approach.')
     await tap('#cc')
     await tap('#close')
     await tap('#language')
     if(visit){
       assert.equal(await p.locator('button[data-clip="tea"]').count(),0)
       assert.equal(await p.locator('a[href="入山须知.txt"]').count(),2)
        assert.equal(await p.locator('a[href="本机XR说明.txt"]').count(),1)
       assert.equal(await p.locator('.primary').getAttribute('href'),'叩天门.html')
       for(const [key,index] of [['teaWalk',1],['koiWalk',8],['seaWalk',27],['bladeWalk',14],['bladeWalk',14]]){
           const btn=p.locator('#world a[href="#'+key+'"]').first()
           await btn[touch?'tap':'click']()
           await p.waitForFunction(i=>document.querySelector('#walkBook').open&&+document.getElementById('walkRange').value===i,index)
           await selectStep(index-1,false)
           await tap('#walkBook summary')
           await p.waitForFunction(()=>!document.querySelector('#walkBook').open)
       }
       if(width===1920||width===393){
          p.setDefaultNavigationTimeout(96000)
          await tap('.primary')
          await p.waitForFunction(()=>document.body.classList.contains('ready'),null,{timeout:120000})
          assert.equal(p.url(),local('叩天门.html'))
          assert.equal(await p.evaluate(()=>typeof window.dev),'undefined')
          await snap('title')
          if(touch)await tap('#festival')
          else await p.keyboard.press('Enter')
          await p.waitForFunction(()=>document.querySelector('#region').textContent.includes('鳌背集'))
          await wait()
          S.game=await p.locator('#region').textContent()
          await snap('market')
       }
     }
     // The full edition exposes these five locations in its README. Open
     // the actual targets with the tour collapsed, including the first stop.
     const readme=fs.readFileSync(path.join(root,'README.md'),'utf8')
     const sources=[...readme.matchAll(/\]\((先看这里\.html#([a-zA-Z]+))\)/g)]
     const destinations={walkBook:1,teaWalk:1,koiWalk:8,bladeWalk:14,seaWalk:27}
     assert.deepEqual(sources.map(s=>s[2]).sort(),Object.keys(destinations).sort())
     S.entryLinks=[]
     for(const [,file,hash]of sources){
        const index=destinations[hash]
        await p.goto(local('先看这里.html')+'#'+hash)
        await p.waitForFunction(i=>document.querySelector('#walkBook').open&&+document.getElementById('walkRange').value===i,index)
        await p.locator('#walkShot').evaluate(el=>el.decode())
        assert.equal(await p.locator('#walkShot').evaluate(el=>el.currentSrc),local('Records/Axis/Circuit/Steps/'+track[index-1][0]+'.jpg'))
        assert.equal(await p.locator('#walkGuide').textContent(),track[index-1][2])
        await selectStep(index-1,false)
        S.entryLinks.push(file)
        await tap('#walkBook summary')
        await p.waitForFunction(()=>!document.querySelector('#walkBook').open)
     }
     assert.equal(S.foot,87)
     assert(!S.errors.length,JSON.stringify(S.errors))
     console.log('PASS',S.name,JSON.stringify(S.units))
   }finally{save();await p.close()}
  }
 }finally{await browser.close()}
 data.passed=true;save()
}
check().catch(e=>{console.error(e);process.exitCode=1})
