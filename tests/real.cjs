const fs=require('fs')
require('./browser.cjs')(async p=>{
 const shot=async n=>{await p.waitForTimeout(490);await p.screenshot({path:'work/real-'+n+'.jpg',quality:95})}
 console.log('cap',await p.evaluate(()=>[navigator.maxTouchPoints,matchMedia('(pointer:coarse)').matches,devicePixelRatio,dev.w.renderer.shadowMap.enabled,dev.w.sun.shadow.map.width,dev.w.sound.status]))
 await p.click('#walk');await shot('walk')
 await p.keyboard.down('w');await p.waitForTimeout(1099);await p.keyboard.up('w')
 console.log('p',await p.evaluate(()=>[dev.j.pos.toArray(),dev.j.speed,dev.w.sound.running]))
 await p.keyboard.press('r');await p.keyboard.press('e');await p.waitForTimeout(848);await shot('fly')
 console.log('p',await p.evaluate(()=>[dev.j.pos.toArray(),dev.j.speed,dev.w.sound.running]))
 const perf=await p.evaluate(async()=>{
  let t=performance.now();for(let i=0;i<60;i++)await new Promise(requestAnimationFrame);return 60000/(performance.now()-t)
 })
 console.log(perf)
 await p.click('#atlas');await p.click("button[data-visit='1']");await p.keyboard.down('w');await p.waitForTimeout(3100);await p.keyboard.up('w')
 console.log('p',await p.evaluate(()=>[dev.j.pos.toArray(),dev.j.speed,dev.j.nearest()?.id]))
 await shot('palace')
},{q:''})
