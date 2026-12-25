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
