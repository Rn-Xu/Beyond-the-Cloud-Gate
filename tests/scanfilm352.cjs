'use strict'
// Decode sequentially, one CPU thread, no frame files. Timing comes from
// decoded presentation timestamps. Per-eye luma deltas describe the clip
// at the stated reduced size, not pixel identity or physical comfort.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),cp=require('node:child_process')
const hash=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
async function digest(f){
 const h=require('node:crypto').createHash('sha256')
 for await(const item of fs.createReadStream(f,{highWaterMark:1048576}))h.update(item)
 return h.digest('hex')
}
const dir=path.resolve(process.env.KIT_DIR||path.resolve(__dirname,'../..'))
const file=k=>path.join(dir,k)
const read=k=>JSON.parse(fs.readFileSync(file(k)))
const round=v=>+v.toFixed(5)
const exe=require('@ffmpeg-installer/ffmpeg')
const summary=series=>{
 const ns=series.map((x,i)=>[i,x[1]]).slice(1).sort((x,y)=>x[1]-y[1])
 const at=k=>ns[Math.floor(k*(ns.length-1))]
 return {count:series.length,meanRange:[Math.min(...series.map(x=>x[0])),Math.max(...series.map(x=>x[0]))],
 p50:at(.5)[1],p95:at(.95)[1],max:at(1),identical:ns.filter(x=>x[1]===0).length}
}
async function decode(name,fps,count,eyes){
 const stereo=eyes===2,w=stereo?252:192,h=stereo?138:108,stride=w*h,frames=Array.from({length:eyes},()=>[])
 const args=['-nostdin','-hide_banner','-nostats','-xerror','-threads','1','-filter_threads','1','-i',file(name),
 '-map','0:v:0','-an','-vf','scale='+w+':'+h+':flags=area,format=gray,showinfo','-vsync','0','-threads','1','-f','rawvideo','pipe:1']
 const c=cp.spawn(exe.path,args,{windowsHide:true,stdio:['ignore','pipe','pipe']})
 let info='',buffer=Buffer.alloc(0),prior=null
 c.stderr.setEncoding('utf8');c.stderr.on('data',chunk=>info+=chunk)
 function frame(input){
    for(let e=0;e<eyes;e++){
       let sum=0,change=0
       for(let j=0;j<h;j++){
          let k=j*w+e*w/eyes
          const end=k+w/eyes
          if(prior)for(;k<end;k++){sum+=input[k];change+=Math.abs(input[k]-prior[k])}
          else for(;k<end;k++)sum+=input[k]
       }
       frames[e].push([round(sum*eyes/stride),round(change*eyes/stride)])
    }
    prior=input
 }
 c.stdout.on('data',chunk=>{
    buffer=buffer.length?Buffer.concat([buffer,chunk]):chunk
    while(buffer.length>=stride){frame(buffer.subarray(0,stride));buffer=buffer.subarray(stride)}
 })
 const status=await new Promise((resolve,reject)=>{c.once('error',reject);c.once('close',resolve)})
 assert.equal(status,0,info.slice(-310));assert.equal(buffer.length,0)
 const d=/config in time_base: (\d+)\/(\d+), frame_rate: (\d+)\/(\d+)/.exec(info)
 assert(d&&+d[3]===fps*(+d[4]))
 const pts=Array.from(info.matchAll(/\bn:\s*(\d+)\s+pts:\s*(-?\d+)\s+pts_time:/g),t=>[+t[1],+t[2]])
 const size=stereo?'2016x1104':'1920x1080'
 assert(info.split('Stream mapping:')[0].split('\n').some(x=>x.includes('Video: h264')&&x.includes(size)),name)
 assert.equal(pts.length,count,name)
 const step=+d[2]/(+d[1]*fps)
 assert.equal(pts[0][1],0)
 assert(pts.every(([n,p],i)=>n===i&&p===i*step),name)
 for(const x of frames)assert.equal(x.length,count)
 const out={name,source:size,w,h,count,fps,step,start:pts[0][1],end:pts.at(-1)[1],timescale:+d[2]/+d[1],series:frames,stats:frames.map(summary)}
 if(!stereo){
    out.minute=frames[0].slice(2066,2075).map((p,i)=>[i+2066,...p])
    assert(out.minute.length===9&&out.minute.every(v=>v[1]>1&&v[1]<254))
 }
 return out
}
async function run(){
 const old=read('Records/Trail/Models.json')
 const pilot=process.argv.includes('--film-only')
 const report={driver:hash(fs.readFileSync(__filename)),page:old.page,decoder:exe.version,
    note:'All presentation timestamps checked. Series per eye is [average 8-bit grey, average absolute change] after area downsampling. Counts of identical frames refer to these small luma images. The H35 overview is the sole inherited take.',takes:[]}
 const list=[['五曜入剑.mp4',30,3446,1,old.files['五曜入剑.mp4']]]
 if(!pilot){
    const ledger=read('Records/Trail/Blade.json')
    assert.equal(ledger.page,report.page)
    for(const k of ['Draw','Return'])for(const side of ['Before','After']){
       const part=ledger[k],q='Records/Axis/Blade/'+k+'/'+side+'/',s=read(q+'report.json')
       assert.equal(s.movie.frames.length,part.frames)
       for(const [key,h]of Object.entries(s.photos))if(key.startsWith('at'))assert.equal(s.movie.frames[+key.slice(2)],h)
       list.push([q+'stereo.mp4',part.fps,part.frames,2,part[side].movie])
    }
 }
 for(const [name,hz,n,eyes,sha]of list){
    const r=await decode(name,hz,n,eyes)
    assert.equal(await digest(file(name)),sha)
    r.sha=sha;report.takes.push(r)
    console.log(name,r.count,r.fps,JSON.stringify(r.stats),r.minute?JSON.stringify(r.minute):'')
 }
 if(pilot)return
 const out=file('Records/Trail/Films.json')
 if(process.argv.includes('--check'))assert.deepEqual(read('Records/Trail/Films.json'),report)
 else fs.writeFileSync(out,JSON.stringify(report)+'\n',{flag:'wx'})
}
run().catch(e=>{console.error(e);process.exitCode=1})
