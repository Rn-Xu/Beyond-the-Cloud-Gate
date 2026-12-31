const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const {all,chapters}=require('../dev/catalog30.cjs')
const phone=process.argv.includes('--mobile'),capture=process.argv.includes('--capture')
const flags=process.argv.slice(2).filter(x=>!x.startsWith('-'))
const dir='work/review/'+(process.env.GALLERY_TAG||'exhibit')+(phone?'-m':'')
if(capture)fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
 const list=await p.locator('nav button').evaluateAll(a=>a.map(b=>b.dataset.model))
 assert.deepEqual(list,all);assert.equal(new Set(list).size,list.length)
 const snap=async key=>{
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  const margin=await p.evaluate(()=>{
     const stage=document.querySelector('#stage canvas').getBoundingClientRect()
     const title=document.querySelector('#legend').getBoundingClientRect()
     const bar=document.querySelector('.topline').getBoundingClientRect()
     return [title.top-stage.bottom,stage.top-bar.bottom,stage.height]
  })
  assert(margin[0]>=1&&margin[1]>=1&&margin[2]>96,key+' unsafe frame '+margin)
  if(capture)await p.screenshot({path:dir+'/'+key+'.jpg',quality:94})
 }
 const wait=key=>p.waitForFunction(k=>document.body.dataset.ready===k,key)
 const press=key=>p.locator('#'+key).click({timeout:4000})
 for(const [i,k] of list.entries()){
  if(flags.length&&!flags.includes(k))continue
  const {id:page,count}=chapters.findLast(ch=>i>=ch.first)
  if(await p.locator('#'+page).getAttribute('aria-pressed')!=='true')await press(page)
  if(await p.locator('body').getAttribute('data-ready')!==k)await p.locator('[data-model="'+k+'"]').click({timeout:5000})
  await wait(k)
  assert.equal(await p.locator('nav button:visible').count(),count)
  const stats=await p.locator('#stats').innerText()
  assert.match(stats,/三角面/)
  if(!await p.locator('#play').isDisabled()){
    await press('play');await press('speed')
    await p.locator('#time').evaluate(el=>{el.value=227;el.dispatchEvent(new Event('input'))})
    assert.equal(await p.locator('#play').getAttribute('aria-label'),'播放')
  }
  await snap(k)
  await press('detail');await snap(k+'-near')
  if(i===0||['GoldenCarp','Tianshu','Wuyao','Zhaohua','Huaxin','Yuepan','SwordDragon','Jiuqiu','SeaLord','Yantie','SilkLantern','TeaService','Moonwort','Qinghe','LuanShip','MoonFox','MemoryVase','LittleTheatre','Banxia','Fuchun','Tongqian','ShadowDragon'].includes(k)){
   await press('wire');await snap(k+'-wire');await press('wire')
  }
  await press('reset')
  if(['GoldenCarp','Tianshu','Wuyao','Zhaohua','Huaxin','Yuepan','Kun','SwordDragon','Jiuqiu','Fuchun','Tuanxue','SeaLord','Yantie','MoonFox','TeaService','LuanShip','Chiwen','Qinghe','Moonwort','SilkLantern','Writing'].includes(k)){
    await p.keyboard.press('b');await snap(k+'-back')
    await press('spin');assert.equal(await p.locator('#spin').getAttribute('aria-pressed'),'true')
    await press('reset');assert.equal(await p.locator('#spin').getAttribute('aria-pressed'),'false')
  }
  if(!phone){
   const [d]=await Promise.all([p.waitForEvent('download',{timeout:5000}),press('save')])
   const name=k+'.glb';assert.equal(d.suggestedFilename(),name)
   assert(fs.readFileSync(await d.path()).equals(fs.readFileSync(path.join(process.env.MODELS||'production/Models',name))))
  }
  console.log(k,stats)
 }
 await press('volume3');await wait(list[0])
 await p.keyboard.press('ArrowLeft');await wait(list.at(-1))
 await p.keyboard.press('ArrowRight');await wait(list[0])
 await press('light');await snap('light')
 console.log('Gallery OK',phone?'mobile':'desktop')
},{file:process.env.CABINET||'production/Cabinet.html',q:'',mobile:phone,width:phone?393:1536,height:phone?851:864})
