const fs=require('node:fs'),assert=require('node:assert/strict')
const dir='work/review/journal',phone=process.argv.includes('--mobile'),capture=process.argv.includes('--capture')
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 const snap=async k=>{if(capture)await p.screenshot({path:dir+'/'+(phone?'m-':'')+k+'.jpg',quality:95})}
 const press=k=>p.locator(k).click({timeout:5500})
 const tick=async t=>p.evaluate(a=>dev.advance(a),t)
 const check=()=>p.evaluate(()=>[dev.w.realm.guide,document.querySelector('#next').innerText,dev.w.realm.focus()?.key])
 await p.evaluate(()=>dev.j.start('explore'));await tick(.426)
 await press('#goal');await snap('initial')
 for(let i=0;i<10;i++){
    await press('[data-chapter="'+i+'"]')
    const rows=await p.locator('.journal-list li:visible').count()
    assert(i===9?rows===3:rows>=4)
    await snap('chapter-'+i)
 }
 const keys=await p.locator('.track').evaluateAll(b=>b.map(k=>[k.dataset.trail,k.closest('li').dataset.section]))
 assert.equal(keys.length,56)
 for(let [i,[id,g]] of keys.entries()){
   if(i)await press('#goal')
   await press('[data-chapter="'+g+'"]')
   await press('[data-trail="'+id+'"]')
   await tick(.255)
   const v=await check()
   assert.equal(v[0],id)
   assert(v[1].length>0)
   console.log(id,v[1])
 }
 await press('#goal');await press('[data-trail=free]');await tick(.492)
 assert.equal((await check())[0],'free')
 await p.evaluate(()=>dev.w.memory.visit())
 await tick(.278)
 const v=await check()
 assert.equal(v[0],'free');assert.equal(v[2],'clay-throw')
 assert.equal(await p.locator('#act').isVisible(),true)
 await snap('freedom')
 await press('#goal');await press('[data-atlas]');await press('[data-visit="2"]');await tick(.18)
 await press('#goal');await press('[data-chapter="3"]');await press('[data-trail="seamoon"]');await tick(.259)
 assert.equal((await check())[0],'seamoon')
 await snap('pond')
 const run=await p.evaluate(()=>{
    const {w,j,T,draw,advance}=dev,r=w.realm,res=[]
    const sample=()=>{advance(.2);res.push([r.guide,document.querySelector('#next').innerText])}
    r.cast('circle',new T.Vector3(0,0,-1));sample()
    for(const at of [[0,1.936,.94],[2.312,1.936,.94],[2.312,1.936,-3.56],[0,-.373,-6.58]]){
      j.pos.set(-86+at[0],6+at[1],-54+at[2]);sample()
    }
    advance(4);j.wake(2);sample()
    j.pos.set(-86,4.51,-64.58);sample();r.obtain('tide-west');sample()
    r.obtain('seamoon');sample();return res
 })
 console.log(run)
 assert.equal(run.at(-1)[0],'')
 assert(new Set(run.map(a=>a[1])).size>=6)
 await press('#lang');await press('#goal');await snap('en')
 console.log('Journal OK',keys.length)
},{width:phone?393:1440,height:phone?852:900,mobile:phone})
