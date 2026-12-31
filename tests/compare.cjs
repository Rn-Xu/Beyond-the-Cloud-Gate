const fs=require('node:fs'),assert=require('node:assert/strict'),browser=require('./browser.cjs')
const file=process.env.COMPARE||'production/Compare.html'
fs.mkdirSync('work/remaster',{recursive:true})
async function check(mobile){
 await browser(async(p,errors)=>{
   const n=await p.locator('nav button').count()
   assert.equal(n,20)
   const panel=p.locator('#frame'),b=await panel.boundingBox()
   const valid=()=>p.evaluate(async()=>{
     await Promise.all(['old','fresh'].map(k=>document.getElementById(k).decode()))
     const a=document.getElementById('old'),b=document.getElementById('fresh')
     return a.src!==b.src&&a.naturalWidth===1600&&a.naturalHeight===900&&a.naturalWidth===b.naturalWidth&&a.naturalHeight===b.naturalHeight
   })
   for(let i=0;i<n;i++){
     assert.ok(await valid())
     if(i===8||i===18){
       await p.mouse.move(b.x+b.width*.22,b.y+b.height*.51)
       await p.mouse.down()
       await p.mouse.move(b.x+b.width*.611,b.y+b.height*.489,{steps:6})
       await p.mouse.up()
       assert.equal(await panel.getAttribute('aria-valuenow'),'61')
       await p.screenshot({path:'work/remaster/compare-'+i+(mobile?'-mobile':'')+'.jpg',quality:94})
     }
     await p.keyboard.press('ArrowRight')
   }
   await p.click('[data-split="0"]')
   assert.equal(await panel.getAttribute('aria-valuenow'),'0')
   await p.click('[data-split="100"]')
   assert.equal(await panel.getAttribute('aria-valuenow'),'100')
   await p.click('[data-split="50"]')
   await p.click('#prev')
   assert.equal(await p.locator('#where').innerText(),'龙游云海')
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   assert.equal(errors.length,0)
   console.log(mobile?'Touch':'Desktop',n,'registered pairs, comparison slider verified')
 },{file,q:'',width:mobile?393:1400,height:mobile?852:878,mobile})
}
;(async()=>{await check(false);await check(true)})()
