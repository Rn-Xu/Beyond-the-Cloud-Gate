const fs=require('node:fs'),cp=require('node:child_process'),path=require('node:path')
const ff=require('@ffmpeg-installer/ffmpeg').path,{once}=require('node:events')
process.chdir(path.resolve(__dirname,'..'))
// Keep the salute over the roof and the entire unfolding of the lotus in one take.
const clips=[[.4,1.8],[11.52,4],[23.65,2],[40.1,6.6],[68.8,3.6],[89.02,2.7],[96.4,6],[103.98,3.3]]
const frames=clips.flatMap(([start,d])=>Array.from({length:Math.round(d*60)},(_,i)=>Math.round(start*60)+i))
if(frames.length!==1800)throw Error('Short cut must be 30 seconds')
const files=frames.map(i=>'work/rushes-v2/'+String(i).padStart(5,'0')+'.jpg')
for(const file of files)if(!fs.existsSync(file)||fs.statSync(file).size<30000)throw Error(file)
const args=['-y','-v','error','-stats','-f','image2pipe','-framerate','60','-vcodec','mjpeg','-i','-','-i','work/reel-mix.wav','-vf','scale=iw:ih:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,fade=t=in:st=0:d=0.19,fade=t=out:st=29.06:d=0.9',
 '-c:v','libx264','-crf','17','-preset','fast','-threads','8','-profile:v','high','-level:v','4.2','-maxrate','22M','-bufsize','40M','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709',
 '-c:a','aac','-b:a','256k','-metadata','title=叩天门 · 青龙出云','-metadata','comment=Scenes from Beyond the Cloud Gate, captured from the real-time 3D world.','-movflags','+faststart','-t','30','production/Reel.mp4']
;(async()=>{
  const log=fs.openSync('work/reel.log','w')
  const task=cp.spawn(ff,args,{stdio:['pipe','ignore',log]})
  const done=once(task,'close')
  for(let f of files)if(!task.stdin.write(fs.readFileSync(f)))await once(task.stdin,'drain')
  task.stdin.end()
  const [code]=await done
  fs.closeSync(log)
  if(code)throw Error(fs.readFileSync('work/reel.log','utf8').slice(-600))
  console.log('Reel.mp4',frames.length,'frames',fs.statSync('production/Reel.mp4').size,'bytes')
})()
