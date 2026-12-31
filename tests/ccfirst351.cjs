'use strict'
// For the archived H35 folio35.cjs ONLY. The old playback check assumes
// captions are enabled before reading TextTrack.cues. A disabled native
// text track returns null. Activate the actual CC control once on open.
// No changes to the HTML, TextTrack, player, timings or test assertions.
const {chromium}=require('playwright')
const launch=chromium.launch.bind(chromium)
chromium.launch=async opts=>{
 const b=await launch(opts)
 const open=b.newPage.bind(b)
 b.newPage=async options=>{
   const p=await open(options)
   await p.addInitScript(()=>{
      window.addEventListener('click',ev=>{
         const control=ev.target.closest('[data-clip="stars"]')
         if(!control||!document.getElementById('player')?.open)return
         const cc=document.getElementById('cc')
         if(cc?.getAttribute('aria-pressed')==='false')cc.click()
         const active=document.querySelector('video').textTracks[0]
         if(cc?.getAttribute('aria-pressed')!=='true'||active?.mode!=='showing'||active?.cues?.length!==17)
             throw Error('CC did not enable all 17 subtitles')
         console.log('H35 CC showing',active.cues.length)
      })
   })
   p.on('console',m=>{if(m.text().startsWith('H35 CC showing'))console.log(m.text())})
   return p
 }
 return b
}
require('./folio35.cjs')
