// The page owns the samples, gain changes, effects, event panning and
// reverb. During recording, its existing WebAudio graph is scheduled on
// an OfflineAudioContext at the simulation time. Nothing is fetched.
const fs=require('node:fs'),assert=require('node:assert/strict')
function recorder(){
 let current
 window.mixAt=0
 window.AudioContext=function(){
    const ctx=current=window.printMix=new OfflineAudioContext(2,48000*139,48000)
    const factory=ctx.createBufferSource.bind(ctx)
    ctx.createBufferSource=()=>{
       const src=factory()
       const start=src.start.bind(src),stop=src.stop.bind(src)
       src.start=(when,...args)=>{
          // Keep a single, uncut playthrough of the score. Its live
          // fade ends just before 112 s. Let the wind fill the tail.
          if(src.loop&&src.buffer?.duration>90)src.loop=false
          return start(when||window.mixAt,...args)
       }
       src.stop=when=>stop(when||window.mixAt)
       return src
    }
    return new Proxy(ctx,{get(o,k){
       if(k==='currentTime')return window.mixAt
       if(k==='state')return 'running'
       if(k==='resume')return ()=>Promise.resolve()
       const v=o[k]
       return typeof v==='function'?v.bind(o):v
    }})
 }
}
async function mix(page,n,path){
 const chunks=await page.evaluate(async n=>{
   window.pcm=await window.printMix.startRendering()
   if(n>pcm.length)throw Error('Offline buffer too short')
   return Math.ceil(n/144000)
 },n)
 const fd=fs.openSync(path,'wx')
 let peak=0,power=0,bytes=0
 try{
   for(let k=0;k<chunks;k++){
       const audio=await page.evaluate(([k,n])=>{
          const width=144000,lo=k*width,count=Math.min(n-lo,width)
          const p=new Float32Array(count*2),b=new Uint8Array(p.buffer)
          const left=pcm.getChannelData(0),right=pcm.getChannelData(1)
          let peak=0,power=0
          for(let i=0;i<count;i++){
             const l=p[2*i]=left[i+lo],r=p[2*i+1]=right[i+lo]
             peak=Math.max(peak,Math.abs(l),Math.abs(r))
             power+=l*l+r*r
          }
          let out=''
          for(let j=0;j<b.length;j+=24576)out+=String.fromCharCode(...b.subarray(j,j+24576))
          return {peak,power,out:btoa(out)}
       },[k,n])
       const data=Buffer.from(audio.out,'base64')
       fs.writeFileSync(fd,data)
       bytes+=data.length;peak=Math.max(peak,audio.peak);power+=audio.power
   }
 }finally{fs.closeSync(fd)}
 assert.equal(bytes,n*8)
 assert(peak>.02&&Number.isFinite(peak))
 return {peak,rms:Math.sqrt(power/(2*n)),sampleRate:48000,samples:n}
}
module.exports={init:'('+recorder.toString()+')()',mix}
