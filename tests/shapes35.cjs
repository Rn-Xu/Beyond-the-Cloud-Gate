// Prove the studio uses the same paused surface under all three displays.
// Reads the shipped controls and the actual WebGL 2 buffer. No test hooks.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),{createHash}=require('node:crypto')
const {chromium}=require('playwright')
const craft=require('../dev/panels35.cjs').craft
process.chdir(path.resolve(__dirname,'..'))
const draft=process.argv.includes('--draft')
const root=path.resolve(draft?'work/preview':process.env.KIT_DIR||'production')
const page=path.join(root,'回星帖.html'),url=pathToFileURL(page).href
const tag=process.argv.find(s=>s.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_-]+$/.test(tag||''))
const out='work/review/'+tag,sha=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
fs.mkdirSync('work/review',{recursive:true});fs.mkdirSync(out)
const keep=new Set(['Vault','Tapestry','Honey','Seal','Orrery','Tide','Silk','Hare','Peach'])
const report={draft,viewer:sha(page),test:sha(__filename),methods:[
 'One model at a time, posed with public controls. Animated pieces stopped at 47.5 percent of their cycle.',
 'SHA-256 of the RGBA drawing buffer before, under a uniform clay material, as wireframe, then after restoration.',
 'Opaque counts use alpha 255. These are local studio views of the GLB, not game renders or headset tests.'
],samples:[],pictures:{},errors:[]}
const exe=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
const save=()=>fs.writeFileSync(out+'/study.json',JSON.stringify(report,null,1))
async function test(browser,w,h){
 const mobile=w<h,ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile})
 const p=await ctx.newPage()
 try{
   p.setDefaultTimeout(30000)
   p.on('pageerror',e=>report.errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text().slice(0,140))})
   p.on('request',r=>{if(/^https?:/i.test(r.url()))report.errors.push('Network request')})
   const tap=selector=>mobile?p.locator(selector).tap():p.locator(selector).click()
   const tick=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
   const ready=async key=>{
     await p.waitForFunction(k=>{
       const c=document.getElementById('model')
       return document.getElementById('busy').hidden&&c.clientWidth>0&&(!k||c.dataset.asset===k)
     },key||null)
     await tick()
   }
   const check=async(model,kind,picture)=>{
      await tick()
      const info=await p.evaluate(async()=>{
         const $=s=>document.getElementById(s),c=$('model'),gl=c.getContext('webgl2')
         const w=c.width,h=c.height,a=new Uint8Array(w*h*4)
         gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a)
         const err=gl.getError(),pressed=id=>$(id).getAttribute('aria-pressed')==='true'
         let x0=w,y0=h,x1=0,y1=0,count=0,lo=255,hi=0,total=0
         for(let i=0;i<a.length;i+=4)if(a[i+3]===255){
            let x=i/4%w,y=Math.floor(i/4/w)
            x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
            let light=(a[i]+2*a[i+1]+a[i+2])/4
            lo=Math.min(lo,light);hi=Math.max(hi,light);total+=light;count++
         }
         const digest=await crypto.subtle.digest('SHA-256',a)
         const difference={maximum:0,bytes:0,first:null}
         if(c.dataset.surface==='original'){
            const ref=window.displayCheck
            if(ref&&ref.name===c.dataset.asset&&ref.data.length===a.length){
              for(let i=0;i<a.length;i++){
                 const n=Math.abs(a[i]-ref.data[i])
                 if(n){difference.bytes++;difference.maximum=Math.max(difference.maximum,n);difference.first??=[i,ref.data[i],a[i]]}
              }
              window.displayCheck=null
            }else window.displayCheck={name:c.dataset.asset,data:a}
         }
         const hash=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')
         const bar=$('studioSettings').getBoundingClientRect(),touch=['clay','grille','spin','wideModel'].map(k=>$(k).getBoundingClientRect())
         const cut=touch.some(r=>r.left<bar.left-1||r.right>bar.right+1||r.width<36||r.height<32)
         return {difference,kind:c.dataset.surface,asset:c.dataset.asset,clay:pressed('clay'),grid:pressed('grille'),time:$('timeBar').hidden?null:$('seek').value,
           hash,w,h,count,box:[x0,y0,x1,y1],lo,hi,mean:total/count,err,cut}
      })
      assert.equal(info.asset,model)
      assert.equal(info.kind,kind)
      assert.equal(info.clay,kind==='clay');assert.equal(info.grid,kind==='wire')
      assert(!info.err&&!info.cut&&info.count>65&&info.hi-info.lo>12,JSON.stringify(info))
      if(picture){
         const name=w+'-'+model+'-'+kind+'.png'
         await p.locator('#stage').screenshot({path:out+'/'+name,animations:'disabled'})
         report.pictures[name]=sha(out+'/'+name)
      }
      return info
   }
   await p.goto(url+'#Vault',{waitUntil:'load',timeout:75000})
   await ready('Vault')
   const groups=await p.locator('#chapters button').evaluateAll(list=>list.map(o=>o.dataset.key))
   for(const category of groups){
     await tap('#chapters [data-key="'+category+'"]');await ready()
     const set=await p.locator('#indices button').evaluateAll(a=>a.map(b=>b.dataset.key))
     for(const k of set){
       if(mobile&&!['Seal','Vault','Honey','Hare'].includes(k))continue
       assert(craft[k],k)
       await tap('#indices [data-key="'+k+'"]');await ready(k)
       for(const suffix of ['','-compact']){
          const key=k+suffix
          if(suffix){await tap('#quality [data-key="compact"]');await ready(key)}
          if(await p.locator('#timeBar').isVisible()){
             await p.locator('#seek').evaluate(s=>{s.value=.475;s.dispatchEvent(new Event('input',{bubbles:true}))})
             assert.equal(await p.locator('#run').getAttribute('aria-pressed'),'false')
          }
          await tap('#aspect [data-key="front"]')
          const photos=!suffix&&(mobile?k==='Vault':keep.has(k))
          const item={w,h,mobile,key,views:[]}
          report.samples.push(item)
          const views=item.views
          views.push(await check(key,'original',photos))
          await tap('#clay');views.push(await check(key,'clay',photos))
          await tap('#grille');views.push(await check(key,'wire',photos))
          await tap('#grille');views.push(await check(key,'original',false))
          assert.equal(views[0].hash,views[3].hash,'Initial appearance changed: '+key+' '+JSON.stringify(views[3].difference))
          assert.equal(new Set(views.map(t=>t.hash)).size,3)
          assert.equal(new Set(views.map(t=>t.time)).size,1)
          item.deviation=Math.max(...views[0].box.map((n,i)=>Math.abs(n-views[1].box[i])))
          console.log(w,key,item.deviation,views[0].count,views[1].count,views[2].count)
          if(photos&&k==='Vault'){
             await tap('#clay')
             await p.screenshot({path:out+'/'+w+'-tools.jpg',fullPage:mobile,quality:95})
             await tap('#clay')
          }
          save()
       }
       await tap('#quality [data-key="full"]');await ready(k)
     }
   }
 }finally{await ctx.close()}
}
async function run(){
 const browser=await chromium.launch({headless:true,...fs.existsSync(exe)?{executablePath:exe}:{},args:['--force-high-performance-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 try{
    for(const dims of [[1920,1080],[393,852]])await test(browser,...dims)
    assert.equal(report.samples.length,44);assert.equal(Object.keys(report.pictures).length,30)
    assert.equal(report.errors.length,0,JSON.stringify(report.errors))
    assert.equal(new Set(report.samples.filter(q=>!q.mobile).map(x=>x.key)).size,36)
    report.ok=true
    console.log('PASS',report.samples.length,'stationary poses',Object.keys(report.pictures).length,'frames')
 }finally{save();await browser.close()}
}
run().catch(e=>{console.error(e.stack);process.exitCode=1})
