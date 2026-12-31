// Title inputs used to be re-processed as live flight inputs. Compare a
// shortcut to its own button, then make sure the next key press still works.
'use strict'
const assert=require('node:assert/strict'),fs=require('fs')
const file=process.env.PROD_FILE||'production/index.html'
const label=process.argv.find(k=>k.startsWith('--label='))?.slice(8)||'threshold'
const dir='work/review/'+label
fs.mkdirSync(dir,{recursive:true})
require('./browser.cjs')(async p=>{
   assert.equal(await p.evaluate(()=>typeof window.dev),'undefined')
   const trace=[]
   const shot=async name=>{
      await p.waitForTimeout(780)
      const m=await p.evaluate(()=>({
          mode:document.body.dataset.mode,
          inAir:document.body.classList.contains('flying'),
          area:document.getElementById('region').textContent.trim(),
          hint:document.getElementById('ride').textContent.trim(),
          objective:document.getElementById('next').textContent.trim(),
          guide:document.getElementById('exitTour').offsetWidth>0,
          elapsed:document.querySelector('#timeline > *').style.width
      }))
      console.log(name,JSON.stringify(m))
      trace.push({name,...m})
      fs.writeFileSync(dir+'/entries.json',JSON.stringify(trace,null,1))
      await p.screenshot({path:dir+'/'+name+'.jpg',quality:94,timeout:10000})
      return m
   }
   const home=async()=>{
      await p.keyboard.press('F1')
      await p.locator('[data-return]').click({timeout:6500})
      await p.waitForFunction(()=>document.body.dataset.mode==='title')
      await p.waitForTimeout(500)
   }
   const test=async(key,before,k)=>{
      await p.keyboard.down(key)
      await p.keyboard.down(key)
      const state=await shot(k)
      await p.keyboard.up(key)
      assert.equal(state.mode,before.mode)
      assert.equal(state.guide,before.guide)
      if(state.mode==='play'){
         assert.equal(state.inAir,false)
         assert.equal(state.area,before.area)
         assert.equal(state.hint,before.hint)
      }else assert(parseFloat(state.elapsed)>0)
      return state
   }
   await p.locator('#walk').click()
   const lesson=await shot('lesson')
   assert(lesson.guide&&lesson.mode==='tour')
   await home()
   await test('e',lesson,'e')
   await p.keyboard.press('e')
   assert.equal((await shot('pilot')).mode,'play')
   await home()
   await p.locator('#enter').click()
   const manor=await shot('manor')
   assert(!manor.inAir&&manor.area==='浮生院')
   await home()
   await test('Space',manor,'space')
   await p.keyboard.press('Space')
   assert((await shot('lift')).inAir)
   await home()
   await p.locator('#festival').click()
   const market=await shot('market')
   assert(!market.inAir&&market.area==='鳌背集')
   await home()
   const entrance=await test('Enter',market,'enter')
   assert.equal(entrance.objective,market.objective)
   console.log('Title shortcut parity OK 3 shortcuts 2 follow-up presses')
},{file,q:'',width:1600,height:900})
