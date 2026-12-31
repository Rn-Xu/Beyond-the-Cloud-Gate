'use strict'
// Operate only the shipped menus and canvas. Tests either the small
// development sample or the exact local HTML in an unpacked release.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),validator=require('gltf-validator')
const {chromium}=require('playwright'),{fileURLToPath,pathToFileURL}=require('node:url')
process.chdir(path.resolve(__dirname,'..'))
const has=k=>process.argv.includes('--'+k),all=has('all'),quick=has('quick')
const tag=process.argv.find(k=>k.startsWith('--label='))?.slice(8)||'desk35'
const base=path.resolve(has('draft')?'work/preview':process.env.KIT_DIR||'production')
const target=pathToFileURL(path.join(base,'回星帖.html')).href
const folder='work/review/'+tag,exe=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
const panels=require('../dev/panels35.cjs')
const results={draft:has('draft'),viewports:[]}
fs.mkdirSync(folder,{recursive:true});fs.mkdirSync('work/reports',{recursive:true})
const save=()=>fs.writeFileSync('work/reports/'+tag+'.json',JSON.stringify(results,null,1))
async function run(){
 const browser=await chromium.launch({...fs.existsSync(exe)?{executablePath:exe}:{},headless:true,args:['--force-high-performance-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 try{
 for(let [w,h] of has('mobile')?[[393,852]]:quick?[[1536,864],[393,852]]:[[1920,1080],[393,852],[1280,720],[812,375],[1024,768],[360,760]]){
    const portrait=w<h,touch=portrait||w<920,stats={w,h,touch,panels:[],models:[],personal:[],clips:[],errors:[],links:0}
    results.viewports.push(stats)
    const q=await browser.newPage({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,deviceScaleFactor:1})
    q.setDefaultTimeout(13000)
    const errors=stats.errors
    if(has('inspect')) {
       q.on('console',m=>{if(m.text().startsWith('ink35')) console.log(m.text())})
       await q.addInitScript(()=>{for(let k of ['click','pointerdown','pointerup','pointercancel','close','touchcancel','touchend'])document.addEventListener(k,e=>{
          if(document.querySelector('#write[open]')||e.target.closest?.('#sketch,#write,#links,#indices,#chapters,#quality,#timeBar'))console.log('ink35',Math.floor(e.timeStamp),k,e.pointerType||'',e.target.id||e.target.innerText.slice(0,18),Math.round(e.clientX),Math.round(e.clientY),e.target.disabled)
       },true)})
    }
    q.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,285));errors.push(m.text().slice(0,285))}})
    q.on('pageerror',e=>{console.error(e.stack.slice(0,480));errors.push(e.message)})
    q.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('request '+r.url())})
    const act=async s=>touch?q.locator(s).tap():q.locator(s).click()
    const tick=()=>q.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
    const go=async name=>act('nav button[data-mode="'+name+'"]')
    const pick=(el,k)=>act('#'+el+' button[data-key="'+k+'"]')
    const snap=async(name,roll=false)=>{
       const file=folder+'/'+w+'-'+name+'.jpg'
       await tick()
       await q.screenshot({path:file,quality:92,fullPage:roll,timeout:28000})
    }
    const set=async(s,value)=>q.locator(s).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},value)
    const waitArt=async()=>{
       await q.waitForFunction(()=>document.getElementById('busy').hidden)
       await tick()
       const dims=await q.evaluate(()=>[document.documentElement.scrollWidth,innerWidth])
       assert(dims[0]<=dims[1]+1,'horizontal overflow '+dims)
    }
    const links=async()=>{
       for(let u of await q.evaluate(()=>[...document.querySelectorAll('a[href],img[src],video[src]')].map(o=>o.href||o.src))){
          assert(u.startsWith('file:'))
          assert(fs.statSync(fileURLToPath(u)).size>0)
          stats.links++
       }
    }
    const shot=async(name)=>{
       await waitArt()
       const v=await q.evaluate(()=>{
          const rect=img=>{const r=img.getBoundingClientRect();return [r.x,r.y,r.width,r.height,img.naturalWidth,img.naturalHeight]}
          return {left:rect(document.querySelector('#old')),right:rect(document.querySelector('#current')),title:document.querySelector('#title').textContent,partition:document.querySelector('#drag').value}
       })
       assert(v.left[4]>0&&v.left[5]>0&&v.left[2]>65&&v.left[3]>65,JSON.stringify(v))
       assert.deepEqual(v.left,v.right)
       assert(Math.abs(v.left[2]/v.left[3]-v.left[4]/v.left[5])<.002)
       stats.panels.push({name,...v})
       if(name)await snap(name,portrait||h<730)
       await links()
    }
    try{
       await q.goto(target,{waitUntil:'load'})
       await shot('cover')
       await set('#drag','1000');assert(await q.locator('#plate').evaluate(el=>el.classList.contains('old')))
       await pick('fraction',0);assert(await q.locator('#plate').evaluate(el=>el.classList.contains('current')))
       await pick('fraction',500)
       if(!touch){
          await q.keyboard.press('ArrowRight');assert.equal((await q.locator('#title').innerText()),'余光')
          await q.keyboard.press('ArrowLeft')
       }
       await pick('modePick','Touch');await shot('phone')
       await pick('chapters','Court')
       await pick('modePick','Desk');await shot('hall')
       await pick('timePick','day');await waitArt()
       await q.locator('#subsets').selectOption({label:'秋分'})
       await pick('indices','autumnVase');await shot('pot')
       await pick('chapters',has('draft')?'Crown':'Kun')
       await pick('modePick','Stereo')
       await pick('eyePick','left');await shot('left')
       await pick('eyePick','right');await waitArt()
       await pick('eyePick','both');await shot('eyes')
       if(!touch&&w>=1440){
          await act('#wide');await q.waitForFunction(()=>!!document.fullscreenElement)
          await shot('full')
          await q.evaluate(()=>document.exitFullscreen())
       }
       if(!quick&&all&&w>=1600){
          for(let {id} of panels.sites){
             await pick('chapters',id)
             for(let k of await q.locator('#modePick button').evaluateAll(a=>a.map(b=>b.dataset.key))){
                await pick('modePick',k)
                await shot()
                for(let g of await q.locator('#subsets option').allTextContents()){
                   await q.locator('#subsets').selectOption({label:g})
                   await waitArt()
                }
             }
          }
       }
       if(!has('draft')){
          await pick('chapters','Letter')
          await shot('signal')
          assert.equal(await q.locator('#drag').inputValue(),'0')
          assert.equal(await q.locator('#current').getAttribute('alt'),'H35 回信构图调整后')
          assert.equal(await q.locator('#fraction [aria-pressed=true]').innerText(),'调整后')
          assert((await q.locator('#current').getAttribute('src')).endsWith('/after/signalOut.jpg'))
          assert.equal(await q.locator('#leftTag').textContent(),'调整前')
          assert.equal(await q.locator('#rightTag').textContent(),'调整后')
          await pick('fraction',1000);await waitArt()
          await act('#back');await waitArt()
          assert((await q.locator('#old').getAttribute('src')).includes('Letter/before/'))
          await pick('fraction',500)
          await act('#links button')
          await q.waitForFunction(()=>{const v=document.querySelector('#film');return v?.readyState>=2&&v.currentTime>240&&v.videoWidth===2016})
          await q.locator('#film').evaluate(v=>v.pause())
          await go('compare');await waitArt()
          await pick('chapters','Wick')
          await shot('cup')
          assert((await q.locator('#current').getAttribute('src')).endsWith('/1965.jpg'))
          await act('#forward');await waitArt()
          assert((await q.locator('#current').getAttribute('src')).endsWith('/1966.jpg'))
          await q.locator('#subsets').selectOption({label:'流光'});await shot()
          await act('#links button')
          await q.waitForFunction(()=>{const v=document.querySelector('#film');return v?.readyState>=2&&v.currentTime>63&&v.currentTime<82})
          await q.locator('#film').evaluate(v=>v.pause())
          await go('compare')
       }
       await go('studio')
       const model=async key=>{
          await q.waitForFunction(k=>document.querySelector('#model').dataset.asset===k&&document.querySelector('#busy').hidden,key)
          await waitArt()
          const info=await q.evaluate(()=>{
             const canvas=document.querySelector('#model'),gl=canvas.getContext('webgl2'),w=canvas.width,h=canvas.height
             const pixels=new Uint8Array(w*h*4)
             gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
             let opaque=0,light=0,min=255,max=0
             for(let p=0;p<pixels.length;p+=28)if(pixels[p+3]===255){
                opaque++
                const y=(pixels[p]+2*pixels[p+1]+pixels[p+2])/4
                light+=y;min=Math.min(y,min);max=Math.max(y,max)
             }
             return {w,h,opaque,mean:light/opaque,min,max,err:gl.getError()}
          })
          assert(info.opaque>75&&info.max-info.min>18&&!info.err,JSON.stringify([key,info]))
          stats.models.push({key,...info})
       }
       await model('Seal');await snap('seal',portrait||h<730)
       await pick('aspect','edge');await snap('side')
       await pick('aspect','front')
       await act('#clay');await waitArt()
       assert.equal(await q.locator('#clay').getAttribute('aria-pressed'),'true')
       assert.equal(await q.locator('#model').getAttribute('data-surface'),'clay')
       await act('#grille');assert.equal(await q.locator('#grille').getAttribute('aria-pressed'),'true')
       assert.equal(await q.locator('#clay').getAttribute('aria-pressed'),'false')
       await act('#grille')
       const pen=async good=>{
          const r=await q.locator('#paper').boundingBox()
          const session=touch&&await q.context().newCDPSession(q)
          for(let i=0;i<=65;i++){
             const v=i*5/65,n=Math.floor(v)
             const P=k=>[.5+.404*Math.sin(k*Math.PI*.8),.517-.404*Math.cos(k*Math.PI*.8)]
             const xy=P(n).map((a,j)=>a+(P(n+1)[j]-a)*(v-n))
             const x=r.x+r.width*(good?xy[0]:.12+i*.01),y=r.y+r.height*(good?xy[1]:.474)
             if(touch)await session.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y}]})
             else {await q.mouse.move(x,y);if(!i)await q.mouse.down()}
          }
          if(touch){await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await session.detach()}
          else await q.mouse.up()
          await tick()
          assert.equal(await q.locator('#forge').isEnabled(),good,await q.locator('#prompt').innerText())
       }
       const finishDrawing=async()=>{
          await act('#forge')
          await q.waitForFunction(()=>!document.querySelector('#write').open&&document.querySelector('#links').innerText.includes('下载亲笔'),undefined,{timeout:3500})
          await model('Seal')
       }
       const saveShape=async expected=>{
          const [d]=await Promise.all([q.waitForEvent('download'),act('#links button:has-text("下载亲笔")')])
          const glb=fs.readFileSync(await d.path()),check=(await validator.validateBytes(glb,{uri:'Seal.glb'})).issues
          const doc=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)))
          const count=doc.meshes.reduce((n,m)=>n+m.primitives.reduce((a,p)=>a+doc.accessors[p.indices].count/3,0),0)
          const shape={count,bytes:glb.length,errors:check.numErrors,warnings:check.numWarnings,name:d.suggestedFilename()}
          shape.presentation=await q.locator('#model').getAttribute('data-surface')
          shape.colours=doc.meshes.flatMap(m=>m.primitives).filter(p=>p.attributes.COLOR_0!==undefined).length
          shape.metals=[...new Set(doc.materials.map(m=>m.pbrMetallicRoughness.metallicFactor))].sort()
          // The raised version includes the separate central jade disc.
          // In the narrow mount it sits on the blade itself.
          assert.equal(shape.colours,expected===49574?4:3)
          assert.deepEqual(shape.metals,[.115,.631])
          stats.personal.push(shape)
          assert.equal(shape.errors+shape.warnings,0,JSON.stringify(check.messages.slice(0,2)))
          assert.equal(count,expected)
          fs.writeFileSync(folder+'/'+w+'-'+expected+'.glb',glb)
       }
       if(w>=1260||w===393){
          await act('#sketch');await pen(false);await pen(true)
          await snap('write')
          await finishDrawing()
          await act('#clay');await tick()
          await saveShape(49574)
          assert.equal(stats.personal.at(-1).presentation,'clay')
          await act('#clay');await tick()
          await act('#sketch');await act('#try');await finishDrawing()
          await snap('gift')
          await pick('quality','compact');await model('Seal-compact');await saveShape(5470)
          assert.equal(stats.personal.at(-1).presentation,'original')
          await act('#links button:has-text("恢复原笔")');await waitArt()
          await pick('quality','full');await model('Seal')
       }
       if(w>1430||w===393){
          const targets=!quick&&all&&w>1430?Object.keys(panels.craft):['Honey','Carp','Orrery','Vault','Tide','Hare','Lotus','Tapestry']
          for(let [j,k] of targets.entries()){
             if(await q.locator('#indices button[data-key="'+k+'"]').count()===0){
                for(let g of await q.locator('#chapters button').evaluateAll(a=>a.map(b=>b.dataset.key))){
                   await pick('chapters',g)
                   if(await q.locator('#indices button[data-key="'+k+'"]').count())break
                }
             }
             await pick('indices',k)
             await model(k)
             if(await q.locator('#timeBar').isVisible()){
                await set('#seek','.475')
                assert.equal(await q.locator('#run').getAttribute('aria-pressed'),'false')
                await act('#run');await act('#run')
             }
             if(j<3||!quick)await snap(k,portrait)
             if(k==='Honey'){
                await pick('aspect','top')
                await set('#seek','.288')
                await model(k)
                await snap(k+'-top',portrait)
             }
             await pick('quality','compact');await model(k+'-compact')
             await pick('quality','full');await waitArt()
          }
       }
       await go('ride')
       for(let key of await q.locator('#chapters button').evaluateAll(a=>a.map(b=>b.dataset.key))){
          await pick('chapters',key)
          await q.waitForFunction(()=>document.querySelector('#film').readyState>0)
          await q.locator('#indices button').nth(1).click()
          await q.waitForFunction(()=>document.querySelector('#film').readyState>=2)
          await q.evaluate(()=>document.querySelector('#film').pause())
          if(await q.locator('#movieEye button').count()){
             await pick('movieEye','left')
             await tick()
             await pick('movieEye','right')
          }
          if(!has('draft'))await require('./framestep35.cjs')(q,touch,key==='0'?2071:1729,stats)
          stats.clips.push(await q.locator('#film').evaluate(v=>[v.duration,v.currentTime,v.videoWidth,v.videoHeight]))
          await links()
          if(w>1400||w===393)await snap('clip'+key,portrait)
       }
       await go('compare');await waitArt()
       assert(!errors.length,JSON.stringify(errors))
       if(!has('draft')&&(w===1920||w===393)){
          for(const [hash,n]of [['#ride/2070',2070],['#xr/1729/right',1729]]){
             await q.goto('about:blank')
             await q.goto(target+hash,{waitUntil:'load'})
             await q.waitForFunction(n=>{
                const v=document.querySelector('#film')
                return v.paused&&!v.seeking&&v.readyState>=2&&Math.abs(v.currentTime*30-n-.5)<.06
             },n)
             if(n===1729)assert.equal(await q.locator('#movieEye button[aria-pressed="true"]').getAttribute('data-key'),'right')
             await links()
             await waitArt()
             ;(stats.bookmarks??=[]).push(hash)
          }
          await q.goto('about:blank')
          await q.goto(target+'#Letter/signalOut',{waitUntil:'load'})
          await waitArt()
          assert.equal(await q.locator('#drag').inputValue(),'0')
          assert(await q.locator('#plate').evaluate(el=>el.classList.contains('current')))
          assert.equal(await q.locator('#old').getAttribute('alt'),'H35 回信构图调整前')
          assert((await q.locator('#current').getAttribute('src')).endsWith('/after/signalOut.jpg'))
          await snap('entrySignal',portrait)
          await pick('fraction',1000)
          await act('#back');await waitArt()
          assert.equal(await q.locator('#drag').inputValue(),'1000')
          await pick('chapters','Wick');await waitArt()
          assert.equal(await q.locator('#drag').inputValue(),'500')
          stats.letterStart='after'
          assert(!errors.length,JSON.stringify(errors))
       }
       console.log('PASS',w,h,stats.panels.length,'panels',stats.models.length,'studio',stats.personal.length,'forged',stats.clips.length,'clips')
    }catch(e){
       console.error(e.message)
       await snap('fail',true).catch(()=>{})
       throw e
    }finally{save();await q.close()}
 }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
