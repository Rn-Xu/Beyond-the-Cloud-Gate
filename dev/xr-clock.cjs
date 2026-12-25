const fs=require('node:fs'),cp=require('node:child_process')
const ff=require('@ffmpeg-installer/ffmpeg').path
// Prefer the fixed-step stereo take. The live WebM recorder can also supply
// event notifications with timestamps relative to its measured duration.
function clock(){
 const fallback={"summon":0.6,"landing":3.0667,"sheathed":7.7,"approach":9.1333,"draw":11.1667,"cast":12.6667,"gate":17.1333,"arrive4":18.9667,"wake4":19.8667,"arrive2":21.1333,"wake2":22.0333,"arrive3":23.6333,"wake3":24.5333,"arrive1":26.1667,"wake1":27.0667,"frames":1200,"end":40}
 const path='work/xr-cues.json',movie='work/xr-live.webm'
 if(!fs.existsSync(path))return {...fallback}
 const data=JSON.parse(fs.readFileSync(path,'utf8'))
 if(Number.isInteger(data.frames)){
   if(data.frames!==data.end*30)throw Error('Incorrect stereo frame count')
   return data
 }
 if(!fs.existsSync(movie))throw Error('Missing WebM for live XR cues')
 const r=cp.spawnSync(ff,['-v','info','-hide_banner','-i',movie,'-an','-vf','fps=30','-f','null','-'],{encoding:'utf8'})
 if(r.status)throw Error(r.stderr.slice(-370))
 const frames=Number([...r.stderr.matchAll(/frame=\s*(\d+)/g)].at(-1)[1])
 const end=frames/30
 if(!Number.isFinite(end)||Math.abs(end-data.end)>1.23)throw Error('Inconsistent XR timing: '+end+' '+data.end)
 const result={end,frames}
 for(const k of Object.keys(fallback)){
   if(['end','frames','landing','sheathed'].includes(k))continue
   if(!Number.isFinite(data[k]))throw Error('Missing XR cue '+k)
   result[k]=Math.max(0,data[k]+end-data.end)
 }
 return result
}
module.exports=clock
if(require.main===module)console.log(clock())
