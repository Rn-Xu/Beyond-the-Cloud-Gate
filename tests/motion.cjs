// Decode the published movie and compare adjacent luminance frames around each
// interaction. Normalise against the local run of frames so camera motion counts.
const cp=require('node:child_process'),fs=require('node:fs'),assert=require('node:assert/strict')
const ff=require('@ffmpeg-installer/ffmpeg').path,baseline=process.argv.includes('--baseline')
const file='production/CloudGate.mp4',fps=60,frameBytes=384*216
fs.mkdirSync('work',{recursive:true})
let result={}
for(let [name,t] of [['sword',20.31],['roof',41.31],['lotus',44.97],['bridge',50.42],['orrery',69.671],['bell',90.15]]){
 const start=Math.floor(t)-1,n=fps*3
 const src=cp.execFileSync(ff,['-v','error','-ss',String(start),'-i',file,'-frames:v',String(n),'-an','-sn','-vf','scale=384:216:flags=area','-pix_fmt','gray','-f','rawvideo','-'],{maxBuffer:frameBytes*(n+2)})
 assert.equal(src.length,frameBytes*n)
 const changes=[]
 for(let i=1;i<n;i++){
   let d=0
   for(let a=i*frameBytes,b=a+frameBytes;a<b;a++)d+=Math.abs(src[a]-src[a-frameBytes])
   changes[i]=+(d/frameBytes).toFixed(4)
 }
 const at=Math.ceil(t*fps)-start*fps
 const sorted=changes.slice(at-12,at+13).sort((a,b)=>a-b)
 const peak=Math.max(...changes.slice(1)),limit=sorted[12]
 const report={frame:start*fps+at,neighbors:changes.slice(at-2,at+3),localMedian:limit,peak,peakFrame:start*fps+changes.indexOf(peak)}
 console.log(name,report.frame,report.neighbors,'median',limit,'peak at',report.peakFrame,peak)
 result[name]=report
 if(!baseline){
   assert.ok(changes[at]<limit*1.64+1.21,name+' sudden luminance change')
   if(name==='orrery'||name==='lotus')assert.ok(sorted.at(-1)<limit*2.04+.74,name+' discontinuity')
 }
}
fs.writeFileSync('work/'+(baseline?'before-motion':'motion')+'.json',JSON.stringify(result,null,2))
if(!baseline){
 // Screen the entire continuous take as well, including turns, liftoffs and
 // changes of detail between the six close inspections. Exclude no frames.
 const width=128,height=72,stride=width*height,total=112*fps
 const clip=cp.execFileSync(ff,['-v','error','-xerror','-threads','4','-i',file,'-an','-sn','-vf','scale=128:72:flags=area','-pix_fmt','gray','-f','rawvideo','-'],{maxBuffer:stride*(total+1)})
 assert.equal(clip.length,total*stride)
 const deltas=[0],peaks=[],cuts=[],frozen=[]
 let repeated=0
 for(let i=1;i<total;i++){
   let d=0
   for(let a=stride*i,end=a+stride;a<end;a++)d+=Math.abs(clip[a]-clip[a-stride])
   deltas[i]=d/stride
   repeated=d===0?repeated+1:0
   if(repeated===6&&i<total-5)frozen.push(i-5)
 }
 for(let i=1;i<total;i++){
   const window=deltas.slice(Math.max(1,i-10),i).concat(deltas.slice(i+1,i+11)).sort((a,b)=>a-b)
   const median=window[Math.floor(window.length/2)],d=deltas[i]
   if(d>=deltas[i-1]&&d>=(deltas[i+1]||0)){
     const sample={frame:i,t:+(i/fps).toFixed(3),mean:+d.toFixed(3),median:+median.toFixed(3)}
     peaks.push(sample)
     if(d>Math.max(7.5,median*3+2.6))cuts.push(sample)
   }
 }
 const top=peaks.sort((a,b)=>b.mean-a.mean).slice(0,10)
 const report={frames:total,pairs:total-1,cuts,frozen,top}
 fs.writeFileSync('work/timeline.json',JSON.stringify(report,null,2))
 console.log('Full take:',report.pairs,'successive pairs. Largest change',top[0],'isolated cuts',cuts,'frozen runs',frozen)
 assert.deepEqual(cuts,[],'Inspect abrupt changes in the continuous camera move')
 assert.deepEqual(frozen,[],'Inspect repeated frames in the continuous camera move')
}
