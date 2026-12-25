// Single uncut interaction, driven by the same actions as E and the movement keys.
const fs=require('node:fs'),cp=require('node:child_process'),path=require('node:path')
const ff=require('@ffmpeg-installer/ffmpeg').path
process.chdir(path.resolve(__dirname,'..'))
const dir='output/playwright/blade-take',n=744
fs.mkdirSync(dir,{recursive:true})
function capture(){
 const start=Date.now()
 return require('../tests/browser.cjs')(async(p,errors)=>{
 await p.evaluate(()=>{
   const {w,j}=dev
   j.start('play');j.warp(2)
   j.rideAction()
   for(let i=0;i<183;i++)j.advance(1/60)
   w.ui.toggleClean(true);w.ui.silence()
   const origin=j.t,notify=j.notify
   const cues=window.cues=[]
   j.notify=(n,...args)=>{cues.push([n,+(j.t-origin).toFixed(3)]);notify(n,...args)}
   let last=-1
   const smooth=(v,a,b)=>{let p=Math.min(1,Math.max(0,(v-a)/(b-a)));return p*p*(3-2*p)}
   window.frameAt=(f)=>{
     for(let i=last+1;i<=f;i++){
       const t=i/60
       if(i===39||i===443)j.rideAction()
       const walk=smooth(t,5.145,5.465)*(1-smooth(t,6.451,6.818))
       const fly=smooth(t,9.751,10.816)*(1-smooth(t,11.13,12.393))
       j.goalPitch=.012-.129*(1-smooth(t,.13,1.157))-.688*smooth(t,4.926,5.83)*(1-smooth(t,5.884,6.966))
         -.224*smooth(t,9.617,12.389)
       j.goalYaw=-.089*(1-smooth(t,0,1.567))+.054*smooth(t,4.566,5.812)*(1-smooth(t,5.812,6.867))-.34*smooth(t,9.53,12.35)
       j.advance(1/60,{f:walk+.139*fly,up:.098*fly})
     }
     last=f
     dev.draw()
     return [document.getElementById('scene').toDataURL('image/jpeg',.969).split(',')[1],j.dock.toFixed(3),j.motion,j.stow.toFixed(3),j.pos.toArray().map(z=>z.toFixed(2)).join(' ')]
   }
 },{})
 const shots=Array.from({length:n},(_,i)=>i)
 for(let i of shots){
   const [jpg,...a]=await p.evaluate(f=>window.frameAt(f),i)
   const b=Buffer.from(jpg,'base64')
   if(errors.length||b.length<13000)throw Error('Capture failed at '+i)
   fs.writeFileSync(dir+'/'+String(i).padStart(4,'0')+'.jpg',b)
   if(i%120===0||i===n-1)console.log(i,...a,((Date.now()-start)*.001).toFixed(1)+'s')
 }
 const cues=await p.evaluate(()=>window.cues)
 fs.writeFileSync(dir+'/events.json',JSON.stringify(cues))
 console.log(cues)
},{width:1920,height:1080})
}
;(async()=>{
 if(!process.argv.includes('--encode'))await capture()
 for(let i=0;i<n;i++){
  if(fs.statSync(dir+'/'+String(i).padStart(4,'0')+'.jpg').size<13000)throw Error('Missing frame '+i)
 }
 cp.execFileSync(process.execPath,['dev/audio.cjs','--sword'],{stdio:'inherit'})
 cp.execFileSync(ff,['-hide_banner','-v','error','-y','-framerate','60','-i',dir+'/%04d.jpg','-i','work/sword-mix.wav',
  '-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
  '-c:v','libx264','-threads','4','-crf','15','-preset','veryfast','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709',
  '-c:a','aac','-b:a','224k','-movflags','+faststart','-metadata','title=叩天门 · 霁光归鞘 | Beyond the Cloud Gate','-t','12.4','production/Sheathe.mp4'],{stdio:'inherit'})
 console.log('Sheathe.mp4 ready')
})()
