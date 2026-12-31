// Interact with the local inspection page exactly as a visitor can.
// Separately verify model geometry and the actual downloaded bytes.
'use strict'
const fs=require('node:fs'),path=require('node:path'),url=require('node:url'),assert=require('node:assert/strict')
const sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
const {chromium}=require('playwright')
const label=process.argv.find(v=>v.startsWith('--label='))?.slice(8)||'pines'
assert(/^[A-Za-z0-9_-]+$/.test(label))
const initial=process.argv.includes('--quick')
const root=process.env.EDITION_PATH||(fs.existsSync('../松峰近观.html')?'..':'production')
const pagefile=path.join(root,fs.existsSync(path.join(root,'松峰近观.html'))?'松峰近观.html':'Grove.html')
const proof=require('./verifygrove30.cjs')(root)
const checkArc=require('./verifyreturn30.cjs').check(root)
const {sequence:arc,closest,circle:photo,swordHash}=JSON.parse(fs.readFileSync(path.join(root,'Grove','Return.json'),'utf8'))
const begin=arc[0].step,end=arc.at(-1).step
assert.equal(checkArc.info.frames,arc.length)
const exe=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
const home='work/review/'+label
fs.mkdirSync(home,{recursive:true})
const errors=[],records=[]
async function test(){
  const browser=await chromium.launch({...(fs.existsSync(exe)?{executablePath:exe}:fs.existsSync(chromium.executablePath())?{}:{channel:'chrome'}),headless:true})
  const sizes=initial?[[1440,900],[393,852]]:[[1440,900],[1920,1080],[1280,720],[820,1180],[393,852],[320,640],[844,390]]
  try{
   for(const [width,height] of sizes){
     const phone=width<960
     const p=await browser.newPage({viewport:{width,height},hasTouch:phone,isMobile:phone,deviceScaleFactor:1})
     p.on('pageerror',e=>errors.push(e.message))
     p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,180))})
     p.on('requestfailed',r=>errors.push(r.url().slice(0,150)))
     p.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))errors.push(r.url().slice(0,180))})
     const observe=async()=>{
       const q=await p.evaluate(()=>{
          const g=document.getElementById('stage'),r=g.getBoundingClientRect()
          const controls=Array.from(document.querySelectorAll('a,button,label')).filter(a=>a.offsetWidth)
          const outside=controls.filter(c=>{const b=c.getBoundingClientRect();return b.left<-.5||b.right>innerWidth+.5}).map(c=>c.innerText)
          return {page:document.documentElement.scrollWidth,span:[r.width,r.height],outside,
             status:g.dataset.view,captions:Array.from(g.querySelectorAll('[data-version]:not([hidden]) span'),x=>x.textContent),
             note:document.getElementById('note').textContent,stacked:g.classList.contains('stacked')}
       })
       assert.equal(q.page,width,JSON.stringify(q))
       assert(q.span[0]>240&&q.span[1]>185&&!q.outside.length,JSON.stringify(q))
       return q
     }
     const paint=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
     const tap=async s=>{await p.locator(s)[phone?'tap':'click']({timeout:4400});await paint()}
     const snap=async name=>{
       await p.locator('#stage').evaluate(e=>e.scrollIntoView({block:'center'}))
       await paint()
       const b=await p.screenshot({quality:94,path:home+'/'+width+'-'+name+'.jpg',fullPage:phone&&name==='open'})
       return sha(b)
     }
     await p.goto(url.pathToFileURL(path.resolve(pagefile)).href)
     await p.waitForFunction(()=>document.getElementById('stage').dataset.view==='both-whole-color',{},{timeout:16000}).catch(e=>{throw Error(errors.join(',')||e.message)})
     const q=await observe()
     if(phone)assert((await p.locator('#how').textContent()).includes('双指'))
     const rec={width,height,open:q,files:[],poses:[],screens:{}}
     assert.deepEqual(q.captions.map(t=>+t.split(' ')[0].replaceAll(',','')),proof.map(d=>d.total))
     rec.screens.open=await snap('open')
     for(const pose of ['limbs','roots','stone','whole']){
       await tap('[data-at="'+pose+'"]')
       const state=await observe()
       assert.equal(state.status,'both-'+pose+'-color')
       rec.poses.push(state)
       if(width===1440||width===393)rec.screens[pose]=await snap(pose)
     }
     await tap('[data-at="roots"]')
     await tap('#rock')
     await tap('[data-style="edges"]')
     const edge=await observe()
     assert(edge.status==='both-roots-edges'&&!await p.locator('#rock').isChecked())
     if(width===1440||width===393)rec.screens.edge=await snap('edge')
     await tap('#show')
     assert.equal(await p.locator('#layers input:checked').count(),5)
     await tap('[data-style="clay"]');await tap('[data-mode="now"]')
     const clay=await observe()
     assert(clay.status==='now-roots-clay'&&clay.captions.length===1)
     if(width===1440||width===393)rec.screens.clay=await snap('clay')
     await tap('[data-mode="old"]')
     assert.equal((await observe()).captions.length,1)
     await tap('[data-mode="both"]');await tap('[data-style="color"]')
     await tap('[data-at="whole"]')
     await p.locator('#model').focus()
     const view=()=>p.locator('#readout').textContent()
     const old=await view()
     await p.locator('#model').press('=');await paint()
     assert.notEqual(old,await view())
     await tap('#reset')
     assert.equal(old,await view())
     await tap('#rotate')
     assert.equal(await p.locator('#rotate').getAttribute('aria-pressed'),'true')
     await paint();await paint()
     await tap('#rotate')
     assert.equal(await p.locator('#rotate').getAttribute('aria-pressed'),'false')
     const frame=p.locator('#model')
     await frame.scrollIntoViewIfNeeded()
     const b=await frame.boundingBox()
     await p.mouse.move(b.x+b.width*.24,b.y+b.height*.4)
     await p.mouse.down()
     await p.mouse.move(b.x+b.width*.44,b.y+b.height*.51,{steps:9})
     await p.mouse.up();await paint()
     rec.screens.orbit=await snap('orbit')
     assert.notEqual(rec.screens.open,rec.screens.orbit)
     if(width===1440||width===393){
        const [before,after]=proof
        for(const [id,data] of [['old',before],['now',after]]){
           const promise=p.waitForEvent('download',{timeout:6400})
           await tap('#'+id)
           const file=await promise
           assert.equal(file.suggestedFilename(),data.file)
           const buf=fs.readFileSync(await file.path())
           assert.equal(sha(buf),data.sha256)
           rec.files.push({name:data.file,sha256:data.sha256})
        }
     }
     const segment=async (n,angle)=>{
       const view=await observe()
       assert.equal(view.status,'now-return-color')
       const state=await p.evaluate(()=>{
          const q=id=>document.getElementById(id)
          const b=q('stage').getBoundingClientRect()
          const {frame,angle}=q('stage').dataset
          return {frame:+frame,angle,r:q('step').valueAsNumber,label:q('length').textContent,height:b.height,
             controls:q('rotate').disabled,photo:!q('take').hidden,raw:[q('take').naturalWidth,q('take').naturalHeight]}
       })
       assert.equal(state.frame,n);assert.equal(state.r,n-begin)
       assert.equal(state.angle,angle);assert.equal(state.controls,angle==='eye')
       assert.equal(state.label,arc[n-begin].gap>=1?arc[n-begin].gap.toFixed(2)+' 米':(arc[n-begin].gap*100).toFixed(1)+' 厘米')
       assert.equal(state.raw.join('x'),'1600x900')
       return state
     }
     await tap('[data-at="return"]')
     const checkPhoto=width===1440||width===393
     const trace=rec.arc={tested:0}
     trace.first=await segment(photo,'side')
     if(checkPhoto)rec.screens.landing=await snap('landing')
     await tap('[data-angle="eye"]')
     trace.eye=await segment(photo,'eye')
     if(checkPhoto)rec.screens.camera=await snap('camera')
     await tap('#match')
     assert((await segment(photo,'eye')).photo)
     if(checkPhoto)rec.screens.photo=await snap('photo')
     await tap('#match')
     assert(!(await segment(photo,'eye')).photo)
     await tap('[data-angle="side"]')
     await tap('#at-gap')
     trace.near=await segment(closest,'tip')
     if(checkPhoto)rec.screens.gap=await snap('gap')
     await tap('#back');await segment(closest-1,'tip')
     await tap('#forward');await segment(closest,'tip')
     await tap('#ruler')
     assert(!await p.locator('#ruler').isChecked())
     await tap('#ruler')
     await tap('#at-dodge')
     await segment(1042,'side')
     assert(await p.locator('#dodge-flag').isVisible())
     if(checkPhoto)rec.screens.swerve=await snap('swerve')
     await tap('#at-rest')
     await segment(end,'side')
     assert(await p.locator('#forward').isDisabled())
     await tap('#first')
     await segment(begin,'side')
     assert(await p.locator('#back').isDisabled())
     if(width===1440){
        trace.tested=await p.evaluate(async ({begin,labels})=>{
           const q=id=>document.getElementById(id),g=q('model').getContext('webgl2')
           for(let j=0;j<labels.length;j++){
              q('step').value=j
              q('step').dispatchEvent(new Event('input',{bubbles:true}))
              await new Promise(resolve=>requestAnimationFrame(resolve))
              if(g.getError()||Number(q('stage').dataset.frame)!==begin+j||q('length').textContent!==labels[j])throw Error('Arc draw '+j)
           }
           return labels.length
        },{begin,labels:arc.map(a=>a.gap>=1?a.gap.toFixed(2)+' 米':(a.gap*100).toFixed(1)+' 厘米')})
        assert.equal(trace.tested,arc.length)
        await tap('#first')
     }
     if(checkPhoto){
        const action=p.waitForEvent('download',{timeout:6500})
        await tap('#arc-file')
        const d=await action
        assert.equal(d.suggestedFilename(),'Return.glb')
        assert.equal(sha(fs.readFileSync(await d.path())),swordHash)
        trace.download=swordHash
     }
     await tap('#movie')
     assert.equal(await p.locator('#movie').getAttribute('aria-pressed'),'true')
     if(width===1440){
        await p.waitForFunction(()=>document.getElementById('movie').getAttribute('aria-pressed')==='false',null,{timeout:15500})
        await segment(end,'side')
        trace.slow=true
     }else{
        await p.waitForFunction(()=>Number(document.getElementById('step').value)>4,null,{timeout:3500})
        await tap('#movie')
        const before=await p.locator('#step').inputValue()
        await paint()
        assert.equal(before,await p.locator('#step').inputValue())
        assert.equal(await p.locator('#movie').getAttribute('aria-pressed'),'false')
     }
     await tap('[data-style="edges"]')
     assert.equal((await observe()).status,'now-return-edges')
     await tap('[data-style="clay"]')
     assert.equal((await observe()).status,'now-return-clay')
     await tap('[data-style="color"]')
     await tap('[data-at="whole"]')
     assert.equal((await observe()).status,'both-whole-color')
     if(checkPhoto){
        await p.evaluate(()=>location.hash='#return')
        await p.waitForFunction(()=>document.getElementById('stage').dataset.view==='now-return-color',null,{timeout:3100})
        await segment(photo,'side')
     }
     await p.evaluate(()=>{location.hash='#limbs'})
     await p.waitForFunction(()=>document.getElementById('stage').dataset.view==='both-limbs-color',null,{timeout:3100})
     assert(!errors.length,errors.join(','))
     records.push(rec);console.log(width,height,q.span,rec.poses.length,rec.files.length)
     await p.close()
   }
  }finally{
      await browser.close()
      fs.writeFileSync(home+'/inspection.json',JSON.stringify({records,errors},null,1))
  }
  console.log('Pine inspection OK',records.length)
}
test().catch(e=>{console.error(e);process.exitCode=1})
