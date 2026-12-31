// Navigate the shipped GLB viewer by hash. Record the native interactive
// viewport twice at the exact same model time, with and without edges.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const {all}=require('../dev/catalog30.cjs')
const detail=['SwordDragon','Tuanxue','Kun','Wuyao','Huaxin','Zhaohua']
const tag=process.argv.find(q=>q.startsWith('--label='))?.slice(8)||'cutaway'
const root='work/review/'+tag
fs.mkdirSync(root,{recursive:true})
const complete=process.argv.includes('--all')
const selected=complete?all:detail
const base=process.env.CABINET||'production/Cabinet.html'
require('./browser.cjs')(async p=>{
 const viewport=p.locator('#stage canvas')
 await p.evaluate(()=>document.fonts.ready)
 const rows=[]
 const counts=await p.locator('nav button').evaluateAll(b=>b.map(t=>t.dataset.model))
 assert.deepEqual(counts,all)
 const hash=buf=>crypto.createHash('sha256').update(buf).digest('hex')
 const settle=async()=>p.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>res())))))
 for(let name of selected){
    await p.evaluate(n=>{if(location.hash!=='#'+n)location.hash=n},name)
    await p.waitForFunction(n=>document.body.dataset.ready===n,name,{timeout:40000})
    assert.equal(await p.locator('nav button[aria-current="true"]').getAttribute('data-model'),name)
    const stat=await p.locator('#stats').textContent()
    assert(stat.includes('三角面'))
    const animate=await p.locator('#play').isEnabled()
    if(animate)await p.locator('#time').evaluate(element=>{element.value=227;element.dispatchEvent(new Event('input'))})
    await settle()
    const shot=await viewport.boundingBox()
    const timing=await p.locator('#seconds').innerText()
    const b=await viewport.evaluate(c=>{
       const gl=c.getContext('webgl2')
       return [c.width,c.height,gl.isContextLost(),gl.getError()]
    })
    assert(!b[2]&&!b[3]&&shot.width>1050&&shot.height>480)
    const row={name,stat,animate,timing,width:shot.width,height:shot.height}
    if(detail.includes(name)){
       if(['Kun','Huaxin','Tuanxue'].includes(name))await p.locator('#detail').click()
       await settle()
       const take=async suffix=>viewport.screenshot({path:root+'/'+name+suffix+'.jpg',quality:97,timeout:15000})
       const front=await take('')
       row.photo=hash(front)
       await p.locator('#wire').click()
       await settle()
       assert.equal(await p.locator('#wire').getAttribute('aria-pressed'),'true')
       assert.equal(await p.locator('#seconds').innerText(),timing)
       assert.deepEqual(await viewport.boundingBox(),shot)
       const grid=await take('-mesh')
       row.grid=hash(grid)
       assert(row.photo!==row.grid&&grid.length>12000)
       await p.locator('#wire').click()
    }
    rows.push(row)
    console.log(name,timing,b.join('/'),!!row.grid)
    fs.writeFileSync(root+'/stages.json',JSON.stringify(rows,null,1))
 }
 assert.equal(rows.length,selected.length)
 console.log('Viewer OK',selected.length,'models',rows.filter(q=>q.animate).length,'animated',rows.filter(q=>q.grid).length,'wire pairs')
},{file:base,q:'',width:1780,height:1050})
