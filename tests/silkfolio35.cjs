'use strict'
// This companion runs on the packaged file, not a localhost preview.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {pathToFileURL,fileURLToPath}=require('node:url')
const {chromium}=require('playwright')
const sha=b=>require('crypto').createHash('sha256').update(b).digest('hex')
process.chdir(path.resolve(__dirname,'..'))
const label=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'silkTest'
assert(/^[a-z0-9_-]+$/i.test(label))
const kit=path.resolve(process.env.KIT_DIR||'.')
const local=n=>pathToFileURL(path.join(kit,n)).href
const folder='work/review/'+label
const doc='work/reports/'+label+'.json'
const testLinks=process.argv.includes('--links')
const info={screen:[],hash:sha(fs.readFileSync(path.join(kit,'青龙近观.html'))),ok:false,links:testLinks}
const save=()=>fs.writeFileSync(doc,JSON.stringify(info,null,1))
const chrome=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
async function run(){
 assert(!fs.existsSync(doc),'Choose a fresh name')
 fs.mkdirSync(folder,{recursive:true});fs.mkdirSync('work/reports',{recursive:true})
 const browser=await chromium.launch({...fs.existsSync(chrome)?{executablePath:chrome}:{},headless:true})
 try{
 for(let [width,height] of [[1920,1080],[393,852],[1280,720],[820,390],[1024,768],[320,568]]){
   const touch=width<900
   const p=await browser.newPage({hasTouch:touch,isMobile:touch,viewport:{width,height},deviceScaleFactor:1})
   const name=width+'x'+height
   const o={name,touch,errors:[],n:0,pan:[],maxOverflow:0}
   info.screen.push(o)
   p.setDefaultTimeout(11000)
   p.on('console',m=>{if(m.type()==='error')o.errors.push(m.text().slice(0,170))})
   p.on('pageerror',m=>o.errors.push(m.message))
   p.on('request',r=>{if(/^https?:/.test(r.url()))o.errors.push('external request')})
   const tap=s=>touch?p.locator(s).tap():p.locator(s).click()
   const snap=s=>p.screenshot({path:folder+'/'+name+'-'+s+'.jpg',quality:95})
   const item=async(s,k)=>{
     await p.waitForSelector('#stage[data-done="true"][data-item="'+s+'"][data-shape="'+k+'"]',{state:'visible'})
     const q=await p.evaluate(async()=>{
       const list=await Promise.all(['#prior','#now'].map(async(t,i)=>{
         const a=document.querySelector(t)
         await a.decode()
         return [a.naturalWidth,a.naturalHeight,a.src===document.getElementById(i?'fullB':'fullA').href]
       }))
       const r=document.getElementById('stage').getBoundingClientRect()
       return {list,outer:document.documentElement.scrollWidth-innerWidth,r:r.width/r.height,cut:[...document.querySelectorAll('a,button,h1,h2,p,small')].filter(v=>v.offsetWidth&&v.scrollWidth>v.offsetWidth+3).map(v=>v.innerText)}
     })
     const [w,h]=k==='Desk'?[1920,1080]:k==='Eyes'?[2016,1104]:[393,852]
     assert(q.list.every(t=>t[0]===w&&t[1]===h&&t[2]),JSON.stringify(q))
     assert(Math.abs(q.r-w/h)<.004,JSON.stringify(q))
     o.maxOverflow=Math.max(q.outer,o.maxOverflow)
     assert(q.outer<3&&!q.cut.length,name+' '+s+' '+JSON.stringify(q))
     o.n++
   }
   try{
     await p.goto(local('青龙近观.html'))
     await item('waking','Desk')
     await snap('arrival')
     await tap('#palette [value=front]');await item('front','Desk')
     await tap('#left');assert.equal(await p.locator('#split').inputValue(),'100')
     await tap('#right');assert.equal(await p.locator('#split').inputValue(),'0')
     await p.locator('#stage').scrollIntoViewIfNeeded()
     const r=await p.locator('#stage').boundingBox()
     await p.mouse.click(r.x+.46*r.width,r.y+r.height*.5)
     assert(Math.abs(Number(await p.locator('#split').inputValue())-46)<2)
     await tap('#palette [value=ears]');await item('ears','Desk')
     for(const level of [2,4]){
        await tap('#glass')
        assert.equal(await p.locator('#stage').getAttribute('data-zoom'),String(level))
        await p.locator('#stage').scrollIntoViewIfNeeded()
        const box=await p.locator('#stage').boundingBox()
        const x=box.x+box.width*.5,y=box.y+box.height*.5
        if(touch){
          const c=await p.context().newCDPSession(p)
          const move=(type,shift)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+shift,y}]})
          await move('touchStart',0);await move('touchMove',box.width*.15);await move('touchEnd',0)
          await c.detach()
        }else{
          await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+box.width*.15,y,{steps:3});await p.mouse.up()
        }
        const m=await p.evaluate(()=>Array.from(document.querySelectorAll('#stage img'),i=>[getComputedStyle(i).transform,getComputedStyle(i).transformOrigin]))
        assert.deepEqual(m[0],m[1]);assert(parseFloat(m[0][1])<box.width*.5-1)
        assert(m[0][0].startsWith('matrix('+level+','))
        o.pan.push(m[0])
        if(level===2)await snap('ears')
     }
     await tap('#glass')
     for(let k of ['Eyes','Touch','Desk']){
       await tap('#tabline [value='+k+']')
       await item('ears',k)
       for(let id of ['profile','eye','crest','horn','mouth','nostril','beard','rear']){
          await tap('#palette [value='+id+']');await item(id,k)
       }
       await tap('#scenes [value=motion]');await item('neck00',k)
       await tap('#palette [value="45"]');await item('neck45',k)
       await tap('#play')
       await item('neck60',k)
       await p.waitForSelector('#play[aria-pressed=false]')
       await tap('#scenes [value=head]');await item('waking',k)
       await tap('#palette [value=ears]');await item('ears',k)
     }
     await tap('#lang')
     assert.equal(await p.locator('html').getAttribute('lang'),'en')
     await item('ears','Desk')
     await tap('#scenes [value=guide]')
     for(let k of ['approach','enter','left','center','invite','glow','back','turn']){
        await tap('#palette [value='+k+']')
        await item(k,'Guide')
     }
     await tap('#lang')
     await item('turn','Guide')
     await p.locator('#stage').scrollIntoViewIfNeeded();await snap('guide')
     if(testLinks){
       const links=await p.locator('a[href]').evaluateAll(a=>a.map(x=>x.href))
       for(const u of links){
         const f=fileURLToPath(u)
         assert(!path.relative(kit,f).startsWith('..')&&fs.statSync(f).isFile())
       }
       o.links=links.length
     }
     for(const [hash,key,device] of [['walk','approach','Guide'],['motion','neck00','Desk']]){
        await p.goto('about:blank')
        await p.goto(local('青龙近观.html')+'#'+hash)
        await item(key,device)
     }
     assert.deepEqual(o.errors,[])
     console.log(name,o.n,o.maxOverflow,o.links||0)
   }catch(e){await snap('error');throw e}
   finally{save();await p.close()}
 }
 }finally{await browser.close()}
 info.ok=true;save()
}
run().catch(err=>{console.error(err);process.exitCode=1})