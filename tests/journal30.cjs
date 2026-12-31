// Review the fully assembled local edition. No external requests.
'use strict'
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),url=require('node:url')
const assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const draft=process.argv.includes('--draft')
const folder=draft?'work/sandbox-review':process.env.EDITION_PATH||(fs.existsSync('../先看这里.html')?'..':'../叩天门-XR-3.0-五曜入剑-H32')
const target=path.resolve(folder,'实测报告.html')
const label=process.argv.find(q=>q.startsWith('--label='))?.slice(8)||'readingD31'
const home='work/review/'+label
const exe=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
const localFile=url.pathToFileURL(target).href
const errors=[],results=[]
fs.mkdirSync(home,{recursive:true})
async function inspect(){
 const browser=await chromium.launch({...(fs.existsSync(exe)?{executablePath:exe}:fs.existsSync(chromium.executablePath())?{}:{channel:'chrome'}),headless:true,args:draft?['--disable-gpu']:[]})
 const seen=new Set()
 const wind=JSON.parse(fs.readFileSync(path.resolve(folder,'Records/wind-frames.json'),'utf8'))
 const records=path.resolve(folder,'Records/comparisons.json')
 const ids=new Set(JSON.parse(fs.readFileSync(fs.existsSync(records)?records:'work/reports/pairs.json','utf8')).map(k=>k.id))
 const models=new Set(require('../dev/catalog30.cjs').all)
 try{
   const sizes=draft?[[1440,900],[393,852]]:[[1440,900],[1920,1080],[1080,750],[980,780],[820,1180],[720,1080],[393,852],[320,640],[844,390]]
   for(let [width,height]of sizes){
     const p=await browser.newPage({viewport:{width,height},hasTouch:width<1000,isMobile:width<1000,reducedMotion:'reduce'})
     p.on('pageerror',e=>errors.push(e.message))
     p.on('requestfailed',r=>errors.push('Failed '+r.url()))
     p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('data:'))errors.push('network '+r.url())})
     await p.goto(localFile)
     if(errors.length)throw Error(errors.join(','))
     const tap=sel=>p.locator(sel)[width<1000?'tap':'click']({timeout:5000})
     const loaded=()=>p.evaluate(async()=>{
        await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}))
        await document.fonts.ready
     })
     await p.waitForFunction(()=>document.getElementById('lotus').dataset.frame==='seed48'&&document.getElementById('ridge').dataset.pair==='roots')
     assert.equal(await p.locator('#cadence tbody tr').count(),3)
     await loaded()
     const snap=async k=>{await p.screenshot({path:home+'/'+width+'-'+k+'.jpg',quality:93,fullPage:k==='book'})}
     await snap('open')
     if(width===1440||width===393)await snap('book')
     const inputs=await p.evaluate(()=>{
       const all=[...document.querySelectorAll('a,button,select,summary')].filter(e=>e.clientWidth>0)
       const overflow=all.filter(e=>{
          const b=e.getBoundingClientRect()
          return (b.left<-.5||b.right>innerWidth+.5)&&!e.closest('.metrics')
       }).map(e=>e.innerText)
       return {w:innerWidth,page:document.documentElement.scrollWidth,out:overflow,
               failed:Array.from(document.images).filter(i=>!i.naturalWidth).length,
               links:[...document.querySelectorAll('a[href]')].map(v=>v.getAttribute('href')),
               modes:document.querySelectorAll('#story .tabs button').length,
               routes:[...document.querySelectorAll('.panel')].length,
               frames:document.querySelectorAll('#story .steps button').length}
     })
     assert.equal(inputs.page,width,JSON.stringify(inputs.out))
     assert(!inputs.out.length&&!inputs.failed&&inputs.modes===3&&inputs.frames===12)
     if(!draft){
        assert.equal(inputs.routes,3)
        assert.equal(await p.locator('#view option').count(),3)
        await tap('#double summary')
        assert.equal(await p.locator('#double-table tbody tr').count(),6)
        assert.deepEqual(await p.locator('#double-table a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))),[1,2,3,4].map(i=>'Records/duo32'+i+'-xr.json'))
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
        if(width===1440||width===393){
           await p.locator('#double').evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}))
           await snap('balance')
        }
        await tap('#double summary')
        const toggle=p.locator('#cabinet button')
        assert.equal(await toggle.count(),3)
        const variants=new Set()
        for(let i of [1,2,0]){
           await tap('#cabinet button:nth-child('+(i+1)+')')
           await loaded()
           const src=await p.locator('#sculptures img').evaluateAll(a=>a.map(v=>v.getAttribute('src')))
           assert.equal(src.length,6)
           for(let file of src)variants.add(file)
           if(width===1440||width===393)await snap('mesh-'+i)
        }
        assert.equal(variants.size,18)
        assert.equal(await p.locator('#strokes svg').count(),2)
        for(let link of inputs.links){
           const [f,hash]=link.split('#')
           if(!f){assert.equal(await p.locator('#'+hash).count(),1);continue}
           assert(fs.existsSync(path.resolve(folder,f)),link)
           if(f==='实景对照.html')assert(ids.has(hash),link)
           if(f==='万象阁.html')assert(models.has(hash),link)
           seen.add(link)
        }
        for(let i=0;i<3;i++){
           await p.selectOption('#view',String(i))
           assert.equal(await p.locator('#chart polyline').count(),21)
        }
     }
     const all=width===1440||width===393
     await tap('#mistake summary')
     const retries=await p.locator('#retry-list img').evaluateAll(items=>items.map(el=>[el.naturalWidth,el.naturalHeight,el.getAttribute('src'),el.closest('a').getAttribute('href')]))
     assert.equal(retries.length,8)
     assert(retries.every(([w,h,s,u])=>w>300&&h>300&&s===u))
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
     if(all){
        await p.locator('#mistake').evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}))
        await snap('try')
     }
     await tap('#mistake summary')
     const checkIndex=async k=>{
       const row=wind[k]
       await p.waitForFunction(key=>{
         const v=document.getElementById('ridge')
         return v.dataset.pair===key&&v.getAttribute('aria-busy')==='false'
       },row.key,{timeout:6000})
       const images=await p.locator('#layers img').evaluateAll(a=>a.map(q=>[q.getAttribute('src'),q.naturalWidth,q.naturalHeight]))
       assert.deepEqual(images,[[row.file[1],1920,1080],[row.file[0],1920,1080]])
       for(const [j,key]of ['#wind-left','#wind-right'].entries()){
          assert.equal(row.file[j],await p.locator(key).getAttribute('href'))
          seen.add(row.file[j])
       }
       assert.equal(await p.locator('#pick-wind').inputValue(),String(k))
       assert.equal(await p.locator('#choose-wind button[aria-pressed="true"]').textContent(),row.group)
       assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
     }
     assert.equal(await p.locator('#choose-wind button').count(),3)
     assert.equal(await p.locator('#pick-wind option').count(),13)
     assert.equal(await p.locator('#turn-times tbody tr').count(),2)
     assert.equal(await p.locator('#ridge-data tbody tr').count(),2)
     assert.equal(await p.locator('#inspect-arc').getAttribute('href'),'松峰近观.html#return')
     assert((await p.locator('#arc-notes').textContent()).includes('292'))
     if(all){
        await p.locator('.arc-proof').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
        await snap('measure')
     }
     await p.locator('#mirror').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
     await checkIndex(0)
     if(all)await snap('ridge')
     await tap('#wind-prev');await checkIndex(12)
     await tap('#wind-next');await checkIndex(0)
     await tap('#choose-wind button:nth-child(2)');await checkIndex(5)
     for(let [key,expected] of [['End','100%'],['Home','0%'],['ArrowRight','1%']]){
        await p.locator('#reveal').press(key)
        assert.equal(await p.locator('#ridge').evaluate(e=>e.style.getPropertyValue('--split')),expected)
     }
     if(all){
        const b=await p.locator('#reveal').boundingBox()
        await p.mouse.move(b.x+4,b.y+b.height/2);await p.mouse.down()
        await p.mouse.move(b.x+b.width*.63,b.y+b.height/2,{steps:12});await p.mouse.up()
        const q=Number(await p.locator('#reveal').inputValue())
        assert(q>59&&q<68,q+'%')
        await snap('wood')
        for(let i=0;i<13;i++){
           await p.selectOption('#pick-wind',String(i))
           await checkIndex(i)
        }
     }
     await tap('#choose-wind button:nth-child(3)')
     await checkIndex(10)
     if(all)await snap('fin')
     assert.equal(await p.locator('#botany button').count(),3)
     const probe=async(prefix,k)=>{
        const key=prefix+(6*k)
        await p.waitForFunction(q=>document.getElementById('lotus').dataset.frame===q&&document.getElementById('lotus').getAttribute('aria-busy')==='false',key,{timeout:7500})
        const q=await p.locator('#lotus img').evaluateAll(items=>items.map(el=>[el.naturalWidth,el.naturalHeight,el.getAttribute('src'),el.closest('a').getAttribute('href')]))
        assert.equal(q.length,2)
        for(const [index,row] of q.entries()){
           const [w,h,src,link]=row
           assert(w===1920&&h===1080&&src===link)
           assert(src.endsWith('/petal'+(index?'D':'A')+'31/'+key+'.jpg'))
           seen.add(src)
        }
     }
     await p.locator('#sun').scrollIntoViewIfNeeded()
     await probe('seed',8)
     if(all){
         await p.locator('#flower-box').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
         await snap('lotus')
         for(const [i,angle] of ['seed','light','outer'].entries()){
            await tap('#botany button:nth-child('+(i+1)+')')
            await p.locator('#sun').focus()
            await p.keyboard.press('Home')
            await probe(angle,0)
            for(let k=1;k<=12;k++){
               await p.keyboard.press('ArrowRight');await probe(angle,k)
            }
         }
         await tap('#animate')
         await p.waitForFunction(()=>document.getElementById('lotus').dataset.frame==='outer6'||document.getElementById('lotus').dataset.frame==='outer12',null,{timeout:5500})
         await tap('#animate')
         assert.equal(await p.locator('#animate').getAttribute('aria-pressed'),'false')
         const slider=await p.locator('#sun').boundingBox()
         const y=slider.y+slider.height/2
         await p.mouse.move(slider.x+10,y)
         await p.mouse.down()
         await p.mouse.move(slider.x+slider.width-1,y,{steps:14});await p.mouse.up()
         await probe('outer',12)
         await tap('#botany button:first-child')
         await probe('seed',12)
         await snap('moon')
     }else{
         await p.locator('#sun').focus()
         await p.keyboard.press('End')
         await probe('seed',12)
     }
     if(!draft||await p.locator('#dragon-eye summary').isVisible()){
        await tap('#dragon-eye summary')
        assert.equal(await p.locator('#facets img').count(),12)
        assert.equal(await p.locator('#eyelids a').count(),11)
        assert.equal(await p.locator('#wallclear a').count(),4)
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
        if(all){
           await p.locator('#dragon-eye').evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}))
           await snap('beast')
        }
        await tap('#dragon-eye summary')
     }
     await tap('#models summary')
     const countFiles=()=>p.locator('#single article:not([hidden])').count()
     assert.equal(await countFiles(),53)
     const shelf=await p.locator('#single article').evaluateAll(nodes=>nodes.map(item=>Array.from(item.querySelectorAll('a')).map(a=>a.getAttribute('href'))))
     for(const [n,k] of [...models].entries()){
        assert.deepEqual(shelf[n],['万象阁.html#'+k,'Models/'+k+'.glb'])
        if(!draft)assert(fs.statSync(path.resolve(folder,shelf[n][1])).size>1000)
     }
     if(!draft)assert.deepEqual(JSON.parse(fs.readFileSync(path.join(folder,'Records/catalogue.json'),'utf8')).map(x=>x.id),[...models])
     await p.selectOption('#motion','yes')
     assert.equal(await countFiles(),46)
     await p.selectOption('#motion','no')
     assert.equal(await countFiles(),7)
     await p.selectOption('#motion','')
     await p.fill('#q-model','Zhaohua.glb')
     assert.equal(await countFiles(),1)
     await p.fill('#q-model','五曜阵')
     assert(await countFiles()>=2)
     await p.locator('#models').evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}))
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
     if(all)await snap('models')
     await p.fill('#q-model','')
     assert.equal(await countFiles(),53)
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
     await tap('#models summary')
     await tap('#ledger-title')
     if(!draft){
        const refs=await p.locator('#cases a').evaluateAll(a=>a.map(v=>v.getAttribute('href')))
        assert.equal(refs.length,45)
        for(let f of refs){assert(fs.existsSync(path.resolve(folder,f)),f);seen.add(f)}
     }
     await tap('#ledger-title')
     await p.evaluate(()=>scrollTo(0,0))
     for(let section of inputs.routes===3?['story','ramble','journey']:['story','journey']){
        const base='#'+section
        for(let k=0;k<(section==='story'?3:2);k++){
           await tap(base+' .tabs button:nth-child('+(k+1)+')')
           const frames=await p.locator(base+' .steps button').count()
           for(let i of all?Array.from({length:frames},(_,i)=>i):[1,frames-1]){
              await tap(base+' .steps button:nth-child('+(i+1)+')')
              const path=await p.locator(base+' .stage img').evaluate(async e=>{await e.decode();return e.getAttribute('src')})
              assert(path.startsWith('Gallery/Trial/'))
              seen.add(path)
              const key=await p.locator(base+' .steps button[aria-pressed="true"] i').innerText()
              assert.equal(+key,i+1)
           }
           await tap(base+' .switch button:last-of-type')
           assert.equal(await p.locator(base+' .steps button[aria-pressed="true"] i').textContent(),'01')
           if(all)await snap(section+'-'+k)
        }
     }
     assert(!errors.length,errors.join(','))
     const info={width,height,visible:inputs.page,visited:seen.size,errors:errors.length}
     results.push(info);console.log(JSON.stringify(info))
     await p.close()
   }
   fs.writeFileSync(home+'/proof.json',JSON.stringify({results,errors,links:[...seen]},null,1))
   console.log('Offline review verified',results.length,seen.size,'unique links and photos')
 }finally{await browser.close()}
}
inspect().catch(e=>{console.error(e);process.exitCode=1})
