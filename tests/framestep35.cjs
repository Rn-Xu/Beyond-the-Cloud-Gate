'use strict'
// Validate both the displayed frame number and Chromium's decoded media
// time when supported. Frame numbering matches the ledger, starting at 0.
const assert=require('node:assert/strict')
module.exports=async(q,touch,seed,stats)=>{
 const action=selector=>touch?q.locator(selector).tap():q.locator(selector).click()
 const once=async num=>{
    await q.waitForFunction(n=>{
       const film=document.getElementById('film')
       return film.readyState>=2&&!film.seeking&&film.paused&&Math.abs(film.currentTime*30-n-.5)<.06&&
          document.getElementById('frameNo').textContent.startsWith('帧 '+n+' / ')
    },num)
    if(await q.evaluate(()=>Array.isArray(window.deliveredFrames))){
       await q.waitForFunction(n=>window.deliveredFrames.slice(-4).includes(n),num,{timeout:8000})
    }
    const a=await q.evaluate(()=>{
       const v=document.getElementById('film'),x=document.getElementById('scrutiny').getBoundingClientRect()
       return {frame:Math.floor(v.currentTime*30),time:v.currentTime,decoded:window.deliveredFrames?.at(-1),width:x.width,
          overflow:Math.max(document.documentElement.scrollWidth-innerWidth,x.right-innerWidth,-x.left),
          pixels:[v.videoWidth,v.videoHeight],rate:v.playbackRate}
    })
    assert.equal(a.frame,num)
    assert(a.overflow<1.2,JSON.stringify(a))
    return a
 }
 const wait=async n=>{
    await q.waitForFunction(n=>{const v=document.querySelector('#film');return v.paused&&!v.seeking&&v.readyState>=2&&Math.abs(v.currentTime*30-n-.5)<.06},n)
 }
 await q.locator('#film').scrollIntoViewIfNeeded()
 await q.evaluate(n=>{
    const v=document.querySelector('#film')
    v.pause()
    if(v.requestVideoFrameCallback&&!window.deliveredFrames){
       window.deliveredFrames=[]
       const append=(a,m)=>{
          window.deliveredFrames.push(Math.round(m.mediaTime*30))
          v.requestVideoFrameCallback(append)
       }
       v.requestVideoFrameCallback(append)
    }
    if(window.deliveredFrames)window.deliveredFrames.length=0
    const t=document.querySelector('#head')
    t.value=String(n)
    t.dispatchEvent(new Event('input',{bubbles:true}))
 },seed-3)
 await q.waitForFunction(()=>!document.querySelector('#film').seeking)
 await action('#quarter')
 assert.equal(await q.locator('#film').evaluate(v=>v.playbackRate),.25)
 await action('#nextStill')
 await wait(seed-2)
 const frames=[await once(seed-2)]
 for(const [btn,key,i] of [['nextStill','.',-1],['nextStill','.',0],['prevStill',',',-1]]){
    if(touch||i===0)await action('#'+btn)
    else await q.keyboard.press(key)
    frames.push(await once(seed+i))
 }
 await action('#quarter')
 assert.equal(await q.locator('#film').evaluate(v=>v.playbackRate),1)
 ;(stats.stops??=[]).push(frames)
}
