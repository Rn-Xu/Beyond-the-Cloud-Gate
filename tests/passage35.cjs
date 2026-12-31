'use strict'
// One JPEG after every second *simulation tick* in a dense double-eye
// run. Samples are taken by the ordinary XR framebuffer capture path.
// No injected cameras, motion estimation, replacement frames or sound.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex')
module.exports=async(p,dir)=>{
 for(let flag of ['gift','round','room','dense','capture','check','loom'])assert(process.argv.includes('--'+flag),'Missing '+flag)
 assert(!process.argv.includes('--stalls'))
 const folder=require('../dev/xrframes35.cjs')(dir)
 assert(!fs.existsSync(folder),'Reserve a new take identifier')
 fs.mkdirSync(folder,{recursive:true})
 const limit=+(process.argv.find(s=>s.startsWith('--excerpt='))?.slice(10)||0)
 const trace={frames:0,width:2016,height:1104,rate:30,steps:0,limit,events:[],ledger:[],bytes:0,
    lab:hash(fs.readFileSync(process.env.LAB_FILE||'work/lab.html'))}
 const write=(f,v)=>fs.writeFileSync(path.join(dir,f+'.json'),JSON.stringify(v,null,1))
 await p.exposeFunction('__frame35',(tick,str)=>{
    assert.equal(tick,2*trace.frames+2)
    const frame=Buffer.from(str,'base64')
    assert(frame.length>32000&&frame.readUInt16BE(0)===0xffd8&&frame.readUInt16BE(frame.length-2)===0xffd9)
    const name=String(trace.frames).padStart(5,'0')+'.jpg'
    fs.writeFileSync(path.join(folder,name),frame,{flag:'wx'})
    trace.frames++;trace.bytes+=frame.length
    trace.ledger.push([tick,frame.length,hash(frame)])
    if(trace.frames%300===0){
       write('progress',{steps:tick,frames:trace.frames,bytes:trace.bytes,events:trace.events})
       console.log('Stereo',trace.frames,Math.round(trace.bytes/1048576),'MiB',trace.events.at(-1))
    }
 })
 await p.evaluate(max=>{
    const step=window.handstep
    let ticks=0
    window.handstep=async(n=1,dt=1/60)=>{
       if(n>1||dt!==1/60)throw Error('Dense capture requires exactly one 60 Hz tick per frame')
       const read=n===1&&++ticks%2===0&&(!max||ticks<=max*2)
       if(read)window.needCapture=true
       const event=await step(n,dt)
       if(read)await window.__frame35(ticks,window.xrImage)
       return event
    }
 },limit)
 return {
    mark(id){
       if(!limit||trace.frames<limit)trace.events.push([Math.max(0,trace.frames-1),id])
    },
    finish(count){
       trace.steps=count
       assert.equal(trace.frames,Math.min(Math.floor(count/2),limit||Infinity))
       write('take',trace)
       console.log('Double-eye sequence',trace.frames,trace.bytes)
    }
 }
}
