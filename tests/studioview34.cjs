'use strict'
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),{fileURLToPath,pathToFileURL}=require('url')
process.chdir(path.resolve(__dirname,'..'))
const tag=process.argv.find(t=>t.startsWith('--label='))?.slice(8)||'studioProof',all=process.argv.includes('--all')
assert(/^[a-zA-Z0-9_-]+$/.test(tag))
const base=path.resolve(process.env.KIT_DIR||'production'),target=pathToFileURL(path.join(base,'案上乾坤.html')).href
const folder='work/review/'+tag,exe=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
fs.mkdirSync(folder,{recursive:true})
async function run(){
 const browser=await chromium.launch({...fs.existsSync(exe)?{executablePath:exe}:{},headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 const store=[],issues=[]
 try{
    for(let [w,h,phone]of all?[[1512,1008],[1184,854],[868,920,true],[733,844],[540,805,true],[393,852,true],[320,682,true]]:[[1460,910],[393,852,true]]){
       const q=await browser.newPage({isMobile:!!phone,hasTouch:!!phone,viewport:{width:w,height:h},deviceScaleFactor:1,locale:'zh-CN'})
       q.on('pageerror',e=>issues.push(e.message))
       q.on('console',s=>{if(s.type()==='error'||/WebGL:|Shader Error/.test(s.text()))issues.push(s.text().slice(0,188))})
       q.on('requestfailed',r=>{if(!/ABORTED/.test(r.failure()?.errorText||''))issues.push(r.url().slice(-142))})
       const click=s=>phone?q.tap(s):q.click(s),pose=k=>'#poses button[value='+k+']',object=k=>'#tools button[value='+k+']'
       const here={w,h,phone:!!phone}
       const pause=()=>q.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true)))))
       const shot=async(k,area)=>{
          if(w===1512||w===1460||w===393||w===320){
             const opt={type:'jpeg',quality:95,path:folder+'/'+w+'-'+k+'.jpg'}
             if(area)await q.locator(area).screenshot(opt);else await q.screenshot(opt)
          }
       }
       const expect=async()=>{
          const value=await q.evaluate(()=>[document.documentElement.scrollWidth,window.innerWidth])
          assert(value[0]<=value[1]+1,w+' overflow '+value)
       }
       const loaded=async()=>{await q.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))}
       const set=async(k,n)=>q.locator(k).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},n)
       const links=async()=>{
          const files=await q.evaluate(()=>Array.from(document.querySelectorAll('a[href],img[src],video[src]'),a=>a.href||a.src))
          for(const value of files){
             assert(value.startsWith('file:'),value.slice(0,96))
             const file=fileURLToPath(value)
             if(process.argv.includes('--complete')||(!value.endsWith('Source.zip')&&!value.includes('独显实测')&&!value.includes('%E7%8B%AC')&&!value.includes('%E5%85%88')))assert(fs.existsSync(file),file)
          }
          return files.length
       }
       await q.goto(target);await loaded();await expect()
       await shot('first')
       assert.equal(await q.locator('#point option').count(),48)
       await click('#lamps button:last-child')
       await loaded()
       assert.match(await q.getAttribute('#sky','src'),/leaf15p6/)
       await click('#day');await set('#page',10);await loaded()
       assert.match(await q.getAttribute('#sky','src'),/leaf15p10Day/)
       await click('#prev');await click('#next');await click('#clear');await loaded()
       assert.match(await q.getAttribute('#sky','src'),/leaf0p6Day/)
       for(let [layout,want]of [['Portrait',393],['Stereo',2016],['Desk',1920]]){
          await click('#platform button[value='+layout+']');await loaded()
          assert.equal(await q.locator('#before').evaluate(e=>e.naturalWidth),want)
          await expect()
       }
       await click('#sun');await set('#wipe',35);await q.selectOption('#point','4');await loaded()
       assert.equal(await q.locator('#clearance').isVisible(),true)
       await shot('pair','#duo')
       await click('#prevFrame');await q.selectOption('#point','47');await click('#nextFrame');await loaded()
       assert.equal(await q.locator('#point').inputValue(),'0')
       await q.locator('#stage').scrollIntoViewIfNeeded()
       await q.waitForSelector('#art[data-render]')
       const faces=async()=>+(await q.textContent('#count')).replace(/[^\d]/g,'')
       const check=async()=>{
          await pause()
          const a=await q.evaluate(()=>{
            const c=document.getElementById('art'),gl=c.getContext('webgl2')
            const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
            const pixels=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
            let n=0,mean=0,code=193
            for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]>192){
                n++;mean+=pixels[i]+pixels[i+1]+pixels[i+2]
                code=Math.imul(code^pixels[i+1],16777619)
            }
            return {W,H,coverage:n/(W*H),mean:mean/(3*n),code,error:gl.getError()}
          })
          assert(!a.error&&a.mean>9&&a.coverage>.018&&a.coverage<.99,JSON.stringify(a))
          return a
       }
       for(let [name,full,light]of [['Censer',28112,14136],['Plum',36208,19872],['Pair',18336,8128]]){
          await click(object(name));await pause()
          assert.equal(await faces(),full)
          here[name]=await check()
          await shot(name,'#stage')
          await click('#compact');assert.equal(await faces(),light)
          await click('#compact');await click('#parts button:last-child')
          assert(await faces()>0&&await faces()<full)
          await click('#parts button:last-child');assert.equal(await faces(),full)
          await click(pose('detail'));here[name+'Detail']=await check();await shot(name+'-detail','#stage')
          await click(pose('back'));await click(pose('top'));await click(pose('front'))
          await set('#part',75);await click('#shade')
          if(name==='Censer')await shot(name+'-lift','#stage')
          await click('#shave');await pause();await click('#wire');await pause()
          await click('#home');await click('#shade')
          await q.locator('#art').focus();await q.keyboard.press('ArrowLeft')
          const b=await check()
          assert.notEqual(here[name].code,b.code)
          await expect()
       }
       await click('#language');await loaded();await expect()
       assert.equal(await q.title(),'A River in a Scroll · Beyond the Cloud Gate')
       for(let [mode,last]of [['Touch','model15'],['Walk','model15'],['Trip','home'],['Ride','chime']]){
          await click('#device button[value='+mode+']');await click('#places button:last-child');await loaded()
          assert((await q.getAttribute('#ridePic','src')).endsWith(last+'.jpg'))
          if(mode==='Trip'){await expect();await shot('public','#ride .route')}
       }
       await click('#eye button[value=left]')
       assert.equal(await q.getAttribute('#film','data-scope'),'left')
       await click('#chapters button:nth-child(6)')
       await q.waitForFunction(()=>document.querySelector('video')?.currentTime>7&&!document.querySelector('video').paused)
       await click('#play')
       await q.waitForFunction(()=>document.querySelector('video').paused)
       await expect()
       await click('#eye button[value=right]');await shot('movie','#film')
       await click('#eye button[value=both]')
       here.media=await q.evaluate(()=>{const v=document.querySelector('video');return [v.videoWidth,v.videoHeight,v.duration]})
       assert(here.media[0]===2016&&here.media[1]===1104&&here.media[2]>25)
       here.links=await links()
       await q.evaluate(()=>window.scrollTo(0,0));await pause();await shot('en')
       await expect()
       assert(!issues.length,JSON.stringify(issues.slice(0,3)))
       console.log('PASS',w,here.links,here.Censer.coverage,here.Plum.coverage,here.Pair.coverage)
       store.push(here)
       await q.close()
    }
 }finally{fs.writeFileSync(folder+'/report.json',JSON.stringify({store,issues},null,1));await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
