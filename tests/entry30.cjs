// Check the actual interactive title at small and large viewports.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const tag=process.argv.find(x=>x.startsWith('--label='))?.slice(8)||'welcome'
const mobile=process.argv.includes('--mobile'),en=process.argv.includes('--en')
const sizes=mobile?[[393,852],[320,568],[375,667],[360,740],[428,927],[351,911],[568,320],[844,390],[740,360]]:[[1440,810],[1920,1080],[1366,768],[1024,768],[900,506],[800,600],[1280,480]]
const [width,height]=sizes[0]
const dir='work/review/'+tag+(mobile?'-mobile':'')
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 await p.waitForFunction(()=>document.body.classList.contains('ready'))
 await p.waitForTimeout(531)
 let cases=[],issues=[]
 for(const [width,height] of sizes){
    await p.setViewportSize({width,height})
    await p.waitForTimeout(96)
    for(let i=0;i<2;i++){
       const r=await p.evaluate(async()=>{
          await document.fonts.ready
          dev.j.titlePose();dev.draw()
          let issues=[]
          const els=['#festival','#enter','#walk','#tour','#audio','#help','#lang','.kicker','h1','.latin','.invitation']
          let buttons={}
          for(const id of els){
             const el=document.querySelector(id)
             if(!el.offsetWidth)continue
             const {x,y,width:w,height:h}=el.getBoundingClientRect()
             if(el.tagName==='BUTTON'){
                buttons[id]=[x,y,w,h].map(Math.round)
                if(!el.contains(document.elementFromPoint(x+w/2,y+h/2)))issues.push('occluded '+id)
                if((id==='#festival'||id==='#enter')&&h<40)issues.push('height '+id)
                if(el.scrollWidth>el.clientWidth+2)issues.push('wrap '+id)
             }
             if(x<-.5||y<-.5||x+w>innerWidth+.5||y+h>innerHeight+.5)issues.push('outside '+id)
          }
          if(document.querySelector('#festival span').offsetHeight>32)issues.push('stacked')
          return {buttons,issues,lang:document.body.lang}
       })
       await p.waitForTimeout(51)
       const file=width+'x'+height+'-'+r.lang
       cases.push({file,...r})
       if(r.issues.length)issues.push([file,r.issues])
       await p.screenshot({path:dir+'/'+file+'.jpg',quality:95})
       await p.click('#lang')
    }
 }
 fs.writeFileSync(dir+'/bounds.json',JSON.stringify(cases))
 console.log(issues)
 await p.setViewportSize({width,height})
 await p.evaluate(()=>{document.activeElement.blur();dev.draw()})
 if(mobile)await p.tap('#festival')
 else await p.keyboard.press('Enter')
 const status=await p.evaluate(()=>{dev.advance(.192,{});dev.draw();return [dev.w.festival.attending,document.body.dataset.mode,document.querySelector('#next').textContent]})
 console.log('entry',status)
 assert.equal(status[0],true)
 assert.equal(status[1],'play')
 assert(!issues.length,JSON.stringify(issues))
},{width,height,mobile,locale:en?'en-US':'zh-CN'})
