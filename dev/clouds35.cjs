'use strict'
// Compile, then decode the entire continuous IWER run. The two horizontal
// panels are the native left and right views, 1008 x 1104 each. No frame
// interpolation, audio, cropping, color treatment or title overlays.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const crypto=require('node:crypto'),assert=require('node:assert/strict')
const ff=require('@ffmpeg-installer/ffmpeg').path
process.chdir(path.resolve(__dirname,'..'))
const tag=process.argv[2]||'CloudsH35'
assert(/^[0-9a-zA-Z_-]+$/.test(tag))
const input='work/review/'+tag,film='production/Film/'+tag+'.mp4'
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const take=read(input+'/take.json'),run=read('work/reports/'+tag+'.json')
const sample=run.sample
const digest=f=>{
   const fd=fs.openSync(f,'r'),buf=Buffer.alloc(1<<19),h=crypto.createHash('sha256')
   try{for(;;){const n=fs.readSync(fd,buf);if(!n)break;h.update(buf.subarray(0,n))}}
   finally{fs.closeSync(fd)}
   return h.digest('hex')
}
assert.equal(take.lab,digest('work/lab.html'))
assert.equal(run.sha,take.lab)
assert.equal(take.ledger.length,take.frames)
assert.equal(take.steps,sample.steps)
assert.equal(take.rate,30)
assert.equal(take.width,2016)
assert.equal(take.height,1104)
assert(!take.limit&&Math.floor(take.steps/2)===take.frames&&take.frames>11000)
assert(sample.clips===0&&!sample.gl&&!sample.dims&&sample.promise&&sample.letter.both.every(n=>n>24))
assert(!sample.letter.mismatch&&!sample.letter.misses&&!sample.caption.overlap)
for(const k of ['buns','awaken','five-blade','inkroad','starfriend','annals','year','voyage','return-kun'])assert(sample.star.marks.includes(k),k)
const folder=require('./xrframes35.cjs')(input)
assert.equal(fs.readdirSync(folder).length,take.frames)
let bytes=0,same=0,last=''
for(let [i,[tick,length,hash]] of take.ledger.entries()){
   const f=path.join(folder,String(i).padStart(5,'0')+'.jpg')
   const b=fs.readFileSync(f)
   assert.equal(tick,2*i+2)
   assert.equal(b.length,length)
   assert.equal(crypto.createHash('sha256').update(b).digest('hex'),hash,'changed frame '+i)
   if(hash===last)same++
   last=hash;bytes+=b.length
}
assert.equal(bytes,take.bytes)
console.log('Verified',take.frames,'source frames,',same,'identical consecutive pairs,',bytes,'bytes.')
fs.mkdirSync(path.dirname(film),{recursive:true})
if(!fs.existsSync(film)){
   const tmp=film.replace('.mp4','.pending.mp4')
   const code=cp.spawnSync(ff,['-hide_banner','-loglevel','error','-nostdin','-n','-xerror','-threads','2','-filter_threads','1',
   '-framerate','30','-i',path.join(folder,'%05d.jpg'),'-vf',
   'scale=iw:ih:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
   '-an','-c:v','libx264','-crf','18','-preset','fast','-threads','3','-profile:v','high','-level:v','4.2',
   '-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-metadata','title=叩天门 · 双眼回星 · 模拟双眼',
   '-movflags','+faststart',tmp],{windowsHide:true,stdio:'inherit'})
   assert.equal(code.status,0)
   fs.renameSync(tmp,film)
}
const res=cp.spawnSync(ff,['-hide_banner','-nostdin','-xerror','-threads','2','-filter_threads','1','-i',film,
   '-vf','scale=320:176,blackframe=amount=96:threshold=20,signalstats,metadata=mode=print:key=lavfi.signalstats.YDIF:file=-',
   '-an','-f','null','-'],{windowsHide:true,encoding:'utf8',maxBuffer:1e7})
assert.equal(res.status,0,res.stderr.slice(-500))
const spec=res.stderr.match(/Video: .*?2016x1104.*?30 fps/)?.[0]
assert(spec&&!res.stderr.includes('Audio:'),res.stderr.slice(0,900))
const bad=res.stderr.split(/\r?\n/).filter(s=>s.includes('pblack:')).map(t=>t.split('frame:').pop())
const d=Array.from(res.stdout.matchAll(/YDIF=([\d.]+)/g),m=>Number(m[1]))
assert.equal(d.length,take.frames)
let hold=0,maxHold=0
for(let v of d){hold=v?0:hold+1;maxHold=Math.max(maxHold,hold)}
const peaks=d.map((x,i)=>[x,i]).sort((a,b)=>b[0]-a[0]).slice(0,24)
const pans=run.pans||[],inputTurn=pans.length?{changes:pans.length,peakDegrees:Math.max(...pans.map(q=>q.peak)),count:pans.reduce((x,y)=>x+y.n,0)}:null
const meta={inputTurn,file:'Axis/双眼回星.mp4',spec,bytes:fs.statSync(film).size,sha:digest(film),lab:run.sha,seconds:d.length/30,frames:d.length,rate:30,
   same,maxHold,zero:d.filter(n=>n===0).length,threshold:{width:320,height:176,percent:96,luma:20},bad,peaks,events:take.events,sample}
fs.writeFileSync(input+'/decode.json',JSON.stringify(meta,null,1))
console.log(spec,d.length,'frames',meta.seconds,'s',meta.sha,meta.bytes,'bytes',peaks.slice(0,5),'bad',bad.length,'hold',maxHold)
assert(!bad.length)
