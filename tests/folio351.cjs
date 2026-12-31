'use strict'
// Validate actual offline pages from a candidate directory, without a server.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL,fileURLToPath}=require('node:url')
const {chromium}=require('playwright'),sha=b=>require('crypto').createHash('sha256').update(b).digest('hex')
process.chdir(path.resolve(__dirname,'..'))
const label=process.argv.find(t=>t.startsWith('--label='))?.slice(8)||'booklet'
const archive='叩天门-XR-3.0-五曜入剑-H35'
const root=path.resolve(process.env.KIT_DIR||'dist/'+archive+'.1')
const dir='work/review/'+label
const run=process.argv.includes('--short')?[[1536,864],[393,852]]:[[1920,1080],[393,852],[1280,720],[820,390],[1024,768],[320,568]]
fs.mkdirSync(dir,{recursive:true})
const local=f=>pathToFileURL(path.join(root,f)).href
const visit=process.argv.includes('--visit')
const data={visit,home:sha(fs.readFileSync(path.join(root,'先看这里.html'))),screen:[]}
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
     await tap('#language');await verify('en')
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
     const letter=p.locator(visit?'#memory .chapters [href$="/signalOut.jpg"]':'#memory .chapters [href$="#Letter/signalOut"]')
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
     }else{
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
     await tap('button[data-clip="tea"]')
     await p.waitForFunction(()=>{const v=document.querySelector('video');return v.readyState>=2&&v.duration>5&&v.currentTime<10})
     assert(await p.locator('#cc').isHidden());assert(await p.locator('#inspectFilm').isHidden());await tap('#close')
     if(!process.argv.includes('--home')){
       await p.goto(local(archive+'/独显实测.html'));await verify('test')
       S.flowers=0
       const flowers=['coral','cloud','rose','dawn','folded']
       for(const [mode,n] of [['seed',13],['light',13],['outer',13],['orbit',6],['flowers',15]]){
          await p.selectOption('#petalView',mode)
          for(let j=0;j<n;j++){
            if(width!==1920&&j!==0&&j!==n-1&&j!==Math.floor(n*.5))continue
            const expected=mode==='orbit'?mode+j:mode==='flowers'?flowers[Math.floor(j/3)]+['','Top','Moon'][j%3]:mode+j*6
            await p.evaluate(i=>{
              const s=document.getElementById('petalTime')
              s.value=i;s.dispatchEvent(new Event('input'))
            },j)
            await p.waitForFunction(key=>document.getElementById('petalImages').dataset.shot===key,expected)
            const paths=await p.locator('#petalImages a').evaluateAll(a=>a.map(o=>[o.href,o.firstElementChild.src,o.firstElementChild.naturalWidth]))
            assert.equal(paths.length,2)
            for(const [i,[href,img,w]] of paths.entries()){
                assert.equal(href,img);assert.equal(w,1920)
                assert.equal(fileURLToPath(img),path.join(root,archive,'Axis','Lotus',i?'H35':'Early',expected+'.jpg'))
            }
            S.flowers++
          }
       }
       await p.selectOption('#petalView','seed')
       await tap('#petalNext')
       await p.waitForFunction(()=>document.getElementById('petalImages').dataset.shot==='seed42')
       await tap('#petalBack')
       await p.waitForFunction(()=>document.getElementById('petalImages').dataset.shot==='seed36')
       await tap('#petalZoom')
       assert(await p.locator('#petalImages.near').isVisible())
       await p.evaluate(()=>document.getElementById('lotus').scrollIntoView({behavior:'instant'}));await wait()
       await snap('lotus')
       await tap('#petalZoom');await tap('#lotus summary');await verify('lotus');await tap('#lotus summary')
       const parts=await p.locator('#nativePart option').evaluateAll(a=>a.map(o=>o.value))
       assert.equal(parts.length,10);S.timings=0
       for(const mode of [0,1]){
          await tap('[data-ride="'+mode+'"]')
          for(const section of parts){
             await p.selectOption('#nativePart',section)
             const v=await p.evaluate(([i,k])=>{
                const pair=m.ride[i].map(r=>r.parts.find(t=>t.key===k))
                const cols=[...document.querySelectorAll('#nativePlots > div')]
                return document.querySelector('[data-ride="'+i+'"]').getAttribute('aria-pressed')==='true'&&
                 document.querySelectorAll('#nativeRows tr').length===10&&cols.length===2&&
                 document.querySelectorAll('#roundRows tr').length===4&&
                 document.querySelectorAll('#roundRows td').length===28&&
                 document.querySelector('#roundName').innerText.includes(i?'竖屏':'键鼠')&&
                 cols.every((el,a)=>el.querySelectorAll('svg rect').length===64&&
                    el.textContent.includes(pair[a].label)&&el.textContent.includes(pair[a].hz+' 次 / 秒')&&
                    el.textContent.includes('最长 '+pair[a].max+' 毫秒')&&el.scrollWidth<=el.clientWidth+1)
             },[mode,section])
             assert(v,name+' native '+mode+' '+section)
             S.timings++
          }
       }
       await p.selectOption('#nativePart','drawing')
       await p.evaluate(()=>document.getElementById('native').scrollIntoView({behavior:'instant'}));await wait()
       await snap('native')
       await tap('#roundExtra summary');await verify('reruns');await tap('#roundExtra summary')
       await tap('#entryExtra summary')
       assert.equal(await p.locator('#boots tr').count(),4)
       await tap('#nativeExtra summary');await verify('timings');await tap('#nativeExtra summary')
       for(let i of [0,2,6,9,12]){await p.selectOption('#gesture',String(i));await wait()}
       for(let k of ['left','right','both']){
          await tap('[data-eye="'+k+'"]');await wait()
       }
       for(let suffix of ['-m','-xr','']){
          await p.selectOption('#device',suffix)
          for(let action of await p.locator('[data-place]').all()){
            await action.click()
            await p.evaluate(()=>Promise.all(['#old img','#new img'].map(s=>document.querySelector(s).decode())))
          }
       }
       await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await wait();await snap('field')
     }
     }
     assert.equal(S.foot,82)
     assert(!S.errors.length,JSON.stringify(S.errors))
     console.log('PASS',S.name,JSON.stringify(S.units))
   }finally{save();await p.close()}
  }
 }finally{await browser.close()}
 data.passed=true;save()
}
check().catch(e=>{console.error(e);process.exitCode=1})
