const fs=require('node:fs'),assert=require('node:assert/strict')
const dir='work/review/atlas',phone=process.argv.includes('--mobile'),capture=process.argv.includes('--capture')
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 const snap=async k=>{if(capture)await p.screenshot({path:dir+'/'+(phone?'m-':'')+k+'.jpg',quality:95})}
 const act=async btn=>p.locator(btn).click({timeout:5000})
 const tick=async t=>p.evaluate(a=>dev.advance(a),t)
 await p.evaluate(()=>dev.j.start('explore'));await tick(.327)
 for(let i=0;i<2;i++){
    if(i)await act('#lang')
    await act('#atlas')
    assert.equal(await p.locator('#diagram button').count(),8)
    const locs=phone?[[393,852],[360,692],[320,602],[768,390]]:[[1440,900],[1280,720],[900,670]]
    for(let [width,height] of locs){
       await p.setViewportSize({width,height})
       await p.waitForTimeout(87)
       const issues=await p.evaluate(()=>{
         const box=n=>n.getBoundingClientRect()
         const rect=box(document.querySelector('#diagram'))
         const bad=[],pins=[...document.querySelectorAll('.pin')]
         for(let [i,b] of pins.entries()){
            const a=box(b)
            if(a.left<rect.left||a.right>rect.right||a.top<rect.top||a.bottom>rect.bottom)bad.push(['bounds',b.innerText])
            for(let item of pins.slice(i+1)){
               const z=box(item)
               if(Math.min(z.right,a.right)-Math.max(z.left,a.left)>0&&Math.min(z.bottom,a.bottom)-Math.max(z.top,a.top)>0)bad.push(['overlap',b.innerText,item.innerText])
            }
         }
         return bad
       })
       await snap((i?'en-':'cn-')+width)
       assert.deepEqual(issues,[])
    }
    await act('#close')
 }
 await p.setViewportSize({width:phone?393:1440,height:phone?852:900})
 await act('#lang')
 for(const [d,x,z] of [['market',-84,112.375],['isle',89,92.413],['visit="2"',-86,-44],['visit="3"',89,-20],['house',0,26.48]]){
   await act('#atlas');await act('[data-'+d+']');await tick(.253)
   const pos=await p.evaluate(()=>dev.j.pos.toArray())
   console.log(d,pos)
   assert(Math.hypot(pos[0]-x,pos[2]-z)<6)
   await act('#atlas');await snap('at'+x+'-'+z);await act('#close')
 }
 console.log('Atlas OK')
},{width:phone?393:1440,height:phone?852:900,mobile:phone})
