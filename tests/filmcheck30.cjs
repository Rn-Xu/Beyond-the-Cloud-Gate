// Decode every frame. Compare adjacent thumbnails numerically, and inspect
// the audio envelope separately so a visual pass cannot hide a silent take.
const fs=require('node:fs'),cp=require('node:child_process'),assert=require('node:assert/strict')
const ff=require('@ffmpeg-installer/ffmpeg').path
const base=process.env.FILM_DIR||'production/Film',log=[]
fs.mkdirSync('work/reports',{recursive:true})
function scan(file,key,total,voice){
  const params=['-hide_banner','-xerror','-nostdin','-threads','2','-i',file,'-filter_threads','1',
    '-map','0:v:0','-an','-vf','scale=192:108:flags=area,format=gray','-vsync','0','-f','rawvideo','-']
  if(voice)params.push('-map','0:a:0','-vn','-af','volumedetect','-f','null','-')
  const r=cp.spawnSync(ff,params,{windowsHide:true,maxBuffer:120*1024*1024})
  const meta=r.stderr.toString()
  if(r.status)console.log(meta.slice(-1002))
  assert.equal(r.status,0)
  const measure=k=>+(meta.match(new RegExp(k+'[^0-9-]+(-?[0-9.]+)'))||[])[1]
  const desc=meta.split('Output #0')[0].split('\n').filter(s=>s.includes('Stream #')||s.includes('Duration:')).map(q=>q.trim())
  const audio=voice?{peak:measure('max_volume:'),mean:measure('mean_volume:')}:null
  const unit=192*108,raw=r.stdout,n=raw.length/unit
  assert(n===total&&desc.some(s=>s.includes('Video: h264')&&s.includes('1920x1080')&&s.includes('30 fps')),JSON.stringify(desc)+' '+n)
  if(voice)assert(audio.mean>-60&&audio.peak<0&&desc.some(s=>s.includes('Audio: aac')&&s.includes('48000 Hz')&&s.includes('stereo')))
  let low=255,high=0,same=0,run=0,longest=0,black=0,white=0
  const changes=[]
  for(let frame=0;frame<n;frame++){
     let avg=0,delta=0
     for(let i=unit*frame,end=i+unit;i<end;i++){
        avg+=raw[i]
        if(frame>0)delta+=Math.abs(raw[i]-raw[i-unit])
     }
     avg/=unit;delta/=unit
     if(avg<6)black++
     if(avg>250)white++
     low=Math.min(low,avg);high=Math.max(high,avg)
     if(frame>0){
        if(delta===0){run++;same++}else run=0
        longest=Math.max(run,longest)
        changes.push([frame,+delta.toFixed(4)])
     }
  }
  changes.sort((a,b)=>b[1]-a[1])
  const report={key,desc,n,audio,meanLevels:[low,high],black,white,same,longest,largestStep:changes.slice(0,12)}
  console.log(key,n,JSON.stringify(audio),'blank',black,white,'identical',same, 'longest',longest,'max',changes[0])
  log.push(report)
  assert(!black&&!white&&longest<8)
}
const take=process.env.TAKE||'FiveStarsH32'
assert(/^[A-Za-z0-9_-]+$/.test(take))
scan(base+'/'+take+'.mp4',take,3446,true)
scan(base+'/TeaMountain.mp4','TeaMountain',855,false)
const file='work/review/'+take+'/tracking.json'
if(fs.existsSync(file)){
   const {frames,events,records}=JSON.parse(fs.readFileSync(file))
   const {ticks,clips,travel,peak,fly,mark}=records.at(-1)
   assert(frames===3446&&ticks===6892&&clips===0&&peak<10&&!fly&&mark.includes('starfriend'))
   assert(events.filter(([i,k])=>k.startsWith('flower')).length===7)
   log[0].play={ticks,clips,travel,peak,events}
}
fs.writeFileSync('work/reports/movies.json',JSON.stringify(log,null,2))
