'use strict'
// Write the actual ordered stereo frames to the encoder as a single JPEG
// stream. No frame folders, interpolation, titles, filters, music or cropping.
const {spawn}=require('node:child_process'),{once}=require('node:events')
const assert=require('node:assert/strict'),fs=require('node:fs')
const hash=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
module.exports=async function encode(p,view,path,fps=30,count=140){
 assert(count===140||count===218)
 assert(fps===30||fps===31)
 const {path:bin,version}=require('@ffmpeg-installer/ffmpeg')
 assert.deepEqual(view,[2016,1104])
 const target=path+'/stereo.mp4'
 assert(!fs.existsSync(target)&&await p.evaluate(()=>railFrames352.length)===count)
 const flags=['-nostdin','-hide_banner','-loglevel','error','-threads','2','-f','image2pipe','-vcodec','mjpeg','-framerate',String(fps),'-i','pipe:0','-map','0:v:0','-an','-c:v','libx264','-threads','2','-crf','15','-preset','fast','-pix_fmt','yuv420p','-movflags','faststart','-n']
 const child=spawn(bin,[...flags,target],{stdio:['pipe','ignore','pipe'],windowsHide:true})
 const status=once(child,'close')
 let error='',pipe
 child.stderr.on('data',b=>error+=String(b).slice(0,1024))
 child.stdin.on('error',e=>pipe=e)
 const frames=[]
 try{
    for(let n=0;n<count;n+=4){
       const list=await p.evaluate(n=>window.railFrames352.slice(n,n+4),n)
       for(const q of list){
          const jpg=Buffer.from(q,'base64')
          const at=jpg.indexOf(Buffer.from([255,192]))
          assert(at>0&&jpg.length>10000&&jpg.readUInt16BE(at+5)===view[1]&&jpg.readUInt16BE(at+7)===view[0])
          frames.push(hash(jpg))
          if(pipe)throw pipe
          if(!child.stdin.write(jpg))await once(child.stdin,'drain')
       }
    }
 }finally{child.stdin.end()}
 const [code]=await status
 assert.equal(code,0,error)
 if(pipe)throw pipe
 assert.equal(frames.length,count)
 await p.evaluate(()=>{window.railFrames352=null})
 const bytes=fs.readFileSync(target)
 assert(bytes.length>100000)
 return {frames,file:'stereo.mp4',sha:hash(bytes),bytes:bytes.length,fps,view,encoder:version,flags,driver:hash(fs.readFileSync(__filename))}
}
