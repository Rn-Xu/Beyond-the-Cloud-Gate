'use strict'
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {pathToFileURL,fileURLToPath}=require('node:url')
const base=path.resolve(process.env.KIT_DIR||process.env.EDITION_PATH||'..')
const label=process.argv.find(q=>q.startsWith('--label='))?.slice(8)||'fieldview34'
assert(/^[\w-]+$/.test(label))
const out='work/review/'+label
fs.mkdirSync(out,{recursive:true})
const chrome=process.env.CHROME_PATH||process.env.USERPROFILE+'/AppData/Local/Google/Chrome/Application/chrome.exe'
const settings=fs.existsSync(chrome)?{executablePath:chrome}:fs.existsSync(chromium.executablePath())?{}:{channel:'chrome'}
const report=[]
async function check(){
 const b=await chromium.launch({...settings,headless:true})
 try{
  for(const [width,height]of [[1450,932],[1024,768],[822,972],[716,648],[393,852],[320,640],[656,352]]){
   const small=width<830
   const p=await b.newPage({viewport:{width,height},isMobile:small,hasTouch:small,locale:'zh-CN',reducedMotion:'reduce'})
   const errors=[],remote=[],missing=[],seen=new Set()
   p.on('pageerror',err=>errors.push(err.message))
   p.on('requestfailed',r=>errors.push(r.url().split('/').pop()))
   p.on('request',r=>{if(!/^(?:file|data|blob):/.test(r.url()))remote.push(r.url().slice(0,80))})
   const shot=async(id,area)=>{
     if(width!==1450&&width!==393)return
     const prefs={path:out+'/'+width+'-'+id+'.jpg',type:'jpeg',quality:93}
     if(area)await p.locator(area).screenshot(prefs);else await p.screenshot(prefs)
   }
   async function fit(){
      const view=await p.evaluate(async()=>{
         await Promise.all(Array.from(document.images,i=>{i.loading='eager';return i.decode()}))
         await document.fonts.ready
         return {width:innerWidth,page:document.documentElement.scrollWidth,refs:[...document.links].map(a=>a.href)}
      })
      for(const link of view.refs){
        const full=fileURLToPath(link)
        if(!fs.existsSync(full))missing.push(path.basename(full))
        else seen.add(full)
      }
      assert(view.width===width&&view.page===width,[view.width,width,view.page].join('/'))
   }
   for(const [rel,key] of [['Start.html','launch'],['先看这里.html','home'],['独显实测.html','main'],['Records/H32-G15/独显实测.html','prior']]){
      await p.goto(pathToFileURL(path.join(base,rel)).href)
      await fit()
      if(key==='launch'){
         assert((await p.getAttribute('#go','href'))?.includes('叩天门.html'))
         await shot('launch')
         continue
      }
      if(key==='home'){
         await shot('enter');await shot('chapter','#loft');await shot('chamber','#chamber')
         await p.click('#language');await fit();await shot('english','#loft');await shot('read','#chamber')
         continue
      }
      if(key==='main')await shot('first')
      const items=await p.evaluate(async()=>{
          const el=k=>document.getElementById(k)
          let shots=0
          const decode=async (target,w=0)=>{
             await target.decode()
             if(!target.naturalWidth||w&&target.naturalWidth!==w)throw Error('Bad image '+target.src)
             shots++
          }
          for(let i=0;i<13;i++){
             await decode(el('action'),2016)
             if(el('large').href!==el('action').src)throw Error('Wrong image')
             if(!el('caption').textContent.startsWith(String(i+1)+'　'))throw Error('Wrong action')
             el('next').click()
          }
          for(let eye of ['left','right','both']){
             document.querySelector('[data-eye="'+eye+'"]').click()
             if(!document.querySelector('[data-eye="'+eye+'"][aria-pressed=true]'))throw Error(eye)
          }
          for(let d of document.querySelectorAll('[data-place]')){
             d.click()
             for(let v of ['','-xr','-m']){
                el('device').value=v;el('device').onchange()
                const w=v===''?1920:v==='-xr'?2016:393
                for(let a of ['old','new'])await decode(el(a).firstElementChild,w)
                if(document.documentElement.scrollWidth>innerWidth+1)throw Error('Overflow '+v)
                if(!el('delta').textContent.includes(String(w)))throw Error('Missing dimensions '+w)
             }
          }
          for(const node of document.querySelectorAll('details'))node.open=true
          return {shots,points:[...document.querySelectorAll('polyline')].map(q=>q.points.numberOfItems),rows:[...document.querySelectorAll('tbody')].map(q=>q.children.length)}
      })
      assert.deepEqual(items,{shots:31,points:[49,49],rows:key==='main'?[6,3,2,4,3]:[6,3,4,3]})
      await fit()
      if(key==='main'){
         await p.selectOption('#gesture','10')
         await p.click('[data-eye=left]');await fit();await shot('touch','#eyes')
         await shot('signs','#gift');await shot('clocks','#clock');await shot('pair','#visual')
      }
   }
   const row={width,height,missing,errors,remote,checked:seen.size}
   report.push(row)
   console.log(JSON.stringify(row))
   assert(!missing.length&&!errors.length&&!remote.length)
   await p.close()
  }
 }finally{fs.writeFileSync(out+'/review.json',JSON.stringify(report,null,1));await b.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})