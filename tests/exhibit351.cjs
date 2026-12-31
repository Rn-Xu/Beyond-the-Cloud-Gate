'use strict'
// Test the packaged viewer using local files and actual keyboard/touch
// actions. Never permit a network dependency for the comparison.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path')
const assert=require('node:assert/strict'),{pathToFileURL,fileURLToPath}=require('node:url')
const sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
process.chdir(path.resolve(__dirname,'..'))
const preview=process.argv.includes('--preview'),short=process.argv.includes('--short')
const id=process.argv.find(x=>x.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_-]+$/.test(id||'')&&process.env.KIT_DIR)
const root=path.resolve(process.env.KIT_DIR),file=path.join(root,'循星实测.html')
const html=require('../dev/field351.cjs')(root,preview)
const log={sha:sha(html),test:sha(fs.readFileSync(__filename)),preview,records:[],ok:false}
if(!preview)assert.equal(sha(fs.readFileSync(file)),log.sha)
const dir='work/review/'+id,output='work/reports/'+id+'.json'
assert(!fs.existsSync(dir)&&!fs.existsSync(output))
fs.mkdirSync(dir,{recursive:true});fs.mkdirSync('work/reports',{recursive:true})
const save=()=>fs.writeFileSync(output,JSON.stringify(log,null,1))
const screens=short?[[1536,864],[393,852],[568,320]]:[[1920,1080],[393,852],[1280,720],[820,390],[1024,768],[320,568],[568,320]]
const exe=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
async function run(){
 const b=await chromium.launch({...fs.existsSync(exe)?{executablePath:exe}:{},headless:true,...preview?{args:['--disable-gpu']}:{} })
 try{
   for(let [width,height]of screens){
     const touch=width<900
     const p=await b.newPage({hasTouch:touch,isMobile:touch,viewport:{width,height},deviceScaleFactor:1})
     const row={width,height,touch,errors:[],measure:[],views:0,album:0,stereo:0,external:0}
     log.records.push(row)
     p.on('console',e=>{if(e.type()==='error')row.errors.push(e.text().slice(0,139))})
     p.on('request',r=>{if(/^https?:/.test(r.url()))row.external++})
     p.on('pageerror',e=>row.errors.push(e.message))
     const tap=sel=>p.locator(sel).first()[touch?'tap':'click']({timeout:6000})
     const pause=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
     const decode=async sel=>await p.evaluate(async s=>{
        const list=[...document.querySelectorAll(s)]
        await Promise.all(list.map(img=>img.decode()))
        return list.map(i=>[i.naturalWidth,i.naturalHeight])
     },sel)
     const snap=async(name,selector)=>{
        if(selector)await p.locator(selector).evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}))
        await pause();await decode('img')
        const m=await p.evaluate(()=>({
            overflow:document.documentElement.scrollWidth-innerWidth,
            cut:[...document.querySelectorAll('h1,h2,button,output,dd,td,dt,p,figure,nav')].filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+3).map(e=>e.id||e.textContent.slice(0,30)),
            images:[...document.images].filter(i=>i.naturalWidth===0||!i.alt).length
        }))
        row.measure.push({name,...m})
        await p.screenshot({path:dir+'/'+width+'-'+height+'-'+name+'.jpg',quality:93})
        assert(m.overflow<3&&!m.cut.length&&!m.images,name+' '+width+' '+JSON.stringify(m))
     }
     try{
       if(preview){
           await p.goto(pathToFileURL(path.join(root,'Start.html')).href)
           await p.setContent(html,{waitUntil:'load'})
       }else await p.goto(pathToFileURL(file).href)
       await p.waitForSelector('#mainShot img[src]',{timeout:5900})
       await snap('cover')
       row.langs=0
       for(let lang of ['en','zh-CN']){
           await tap('#lang')
           assert.equal(await p.locator('html').getAttribute('lang'),lang)
           row.langs++
           if(lang==='en')await snap('english')
       }
       assert.equal(await p.locator('#keys button').count(),9)
       for(let screen of [[1920,1080],[393,852]]){
          for(let k=0;k<9;k++){
             await tap('#keys button:nth-child('+(k+1)+')')
             assert.deepEqual(await decode('#mainShot img'),[screen])
             assert.equal(await p.locator('#keys button[aria-pressed=true]').count(),1)
             row.album++
          }
          await tap('#mode')
       }
       await tap('#next');assert.equal(await p.locator('#number').innerText(),'01 / 09')
       await p.locator('#prev').focus();await p.keyboard.press('ArrowLeft')
       assert.equal(await p.locator('#number').innerText(),'09 / 09')
       await snap('guide','#way')
       assert.equal(await p.locator('#oldStatus').textContent(),'无路标')
       assert((await p.locator('#newStatus').textContent()).includes('20 m'))
       const range=p.locator('#angle')
       const before=await range.inputValue()
       await tap('#gap')
       assert.notEqual(await range.inputValue(),before)
       await range.focus();await p.keyboard.press('Home')
       for(let i=0;i<30;i++){
          assert.equal(await range.inputValue(),String(i))
          assert.deepEqual(await decode('#old img,#fresh img'),[[393,852],[393,852]])
          row.views++
          await p.keyboard.press('ArrowRight')
       }
       await tap('#after');assert.equal(await range.inputValue(),'0')
       await tap('#before');assert.equal(await range.inputValue(),'29')
       await snap('controls','#pad')
       for(let k=0;k<2;k++){
          assert.deepEqual(await decode('#tapOld img,#tapNew img'),[[568,320],[568,320]])
          assert((await p.locator('#tapFirst').textContent()).includes('下降'))
          assert((await p.locator('#tapLast').textContent()).includes('收剑'))
          await tap('#switchPad')
       }
       await tap('#showTap');assert(await p.locator('#tapNew .dot').isHidden())
       await tap('#showTap');assert(await p.locator('#tapNew .dot').isVisible())
       await snap('stereo','#eyes')
       const parity=JSON.parse(fs.readFileSync(path.join(root,'Records/Trail/StereoParity.json')))
       const keys=['market/press','market/star','market/catch','market/forward','market/route','market/give','read','draw','returnArc','stowing','sheathed','clouds0']
       assert.equal(await p.locator('#stepsXR button').count(),keys.length)
       row.pairs=0
       for(let [i,key]of keys.entries()){
          await tap('#stepsXR button:nth-child('+(i+1)+')')
          const known=parity.frames.find(q=>q.key===key)
          for(const v of ['35','351']){
             await tap('button[data-build="'+v+'"]')
             assert.deepEqual(await decode('#stereo img'),[[2016,1104]])
             const actual=await p.locator('#stereo').evaluate(a=>[a.href,a.querySelector('img').currentSrc])
             assert.equal(actual[0],actual[1])
             assert.equal(fileURLToPath(actual[0]),path.join(root,v==='35'?known.src:known.current))
             assert.equal(await p.locator('button[data-build="'+v+'"]').getAttribute('aria-pressed'),'true')
             row.pairs++
          }
          row.stereo++
       }
       await tap('#stepsXR button:nth-child(4)')
       assert((await p.locator('#xrDetail').textContent()).includes('小金环'))
       for(let side of ['left','right','both']){
          await tap('button[data-side="'+side+'"]')
          const q=await p.locator('#stereo').evaluate(a=>{
             const img=a.querySelector('img'),b=a.getBoundingClientRect(),r=img.getBoundingClientRect()
             return [a.dataset.side,b.width/b.height,r.width/b.width,(r.left-b.left)/b.width,r.height/b.height]
          })
          const n=side==='both'?1:2
          assert.equal(q[0],side)
          assert(Math.abs(q[1]-2016/1104/n)<.01&&Math.abs(q[2]-n)<.01&&Math.abs(q[3]+(side==='right'?1:0))<.01&&Math.abs(q[4]-1)<.01,JSON.stringify(q))
          if(side==='left')await snap('left','#eyes')
          if(width>height&&height<=552){
             await p.locator('#eyes').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}))
             await pause()
             const rects=await p.evaluate(()=>[...document.querySelectorAll('#stereo,#eyes [data-build],#eyes button[data-side]')].map(n=>{
                 const b=n.getBoundingClientRect();return [b.top,b.bottom,b.width,b.height]
             }))
             assert(rects.length===6&&rects.every(([t,b,w,h])=>t>=0&&b<=height+1&&w>=32&&h>=38),JSON.stringify(rects))
             const targets=await p.locator('#stepsXR button').evaluateAll(els=>els.map(b=>{
                const s=b.getBoundingClientRect();return [s.top,s.bottom,s.width,s.height]
             }))
             assert(targets.length===12&&targets.every(([t,b,w,h])=>t>=0&&b<=height+1&&w>=38&&h>=38),JSON.stringify(targets))
             if(side==='left'){
                await tap('#lang')
                await snap('eyeEnglish','#eyes')
                await tap('#lang')
             }
          }
       }
       await snap('numbers','#data')
       if(!preview){
          assert.equal(await p.locator('#timings tr').count(),3)
          const links=await p.evaluate(()=>[...document.links].map(a=>a.href))
          for(let url of links){
             const f=fileURLToPath(url)
             assert(!path.relative(root,f).startsWith('..')&&fs.statSync(f).isFile())
          }
          row.links=links.length
       }
       assert.equal(row.external,0);assert.deepEqual(row.errors,[])
       console.log('Pass',width,height,row.album,row.views,row.stereo,row.langs)
     }finally{save();await p.close()}
   }
   log.ok=true;save()
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
