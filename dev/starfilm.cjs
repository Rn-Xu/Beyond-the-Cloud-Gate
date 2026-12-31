// One continuous trip. Launch from the actual title; draw both gestures
// through the WebGL canvas. An unchanged game build supplies all pixels.
// --movie writes all 30 Hz frames. Otherwise capture a numbered contact set.
'use strict'
const fs=require('node:fs'),cp=require('node:child_process'),{once}=require('node:events'),assert=require('node:assert/strict')
const controls=require('./skytrack30.cjs'),{init,mix}=require('./filmmix30.cjs')
const run=require('../tests/browser.cjs'),ff=require('@ffmpeg-installer/ffmpeg').path
const full=process.argv.includes('--movie'),audio=full||process.argv.includes('--sound')
const signal=!full&&process.argv.includes('--signal')
const study=signal||(!full&&process.argv.includes('--study'))
const tag=process.argv.find(v=>v.startsWith('--tag='))?.slice(6)||'cloud-study'
assert(/^[0-9A-Za-z_-]+$/.test(tag))
const folder='work/review/'+tag,movie='production/Film/'+tag+'.mp4',temp=folder+'/picture.mp4',pcm=folder+'/capture.f32le'
for(const d of [folder,'work/logs','production/Film'])fs.mkdirSync(d,{recursive:true})
if(full)for(const path of [movie,temp,pcm])assert(!fs.existsSync(path),'New take name required '+path)
const cue=new Map([[252,'mortar'],[286,'mortar'],[317,'mortar'],[427,'basket'],[610,'altar'],[661,'pentagram'],[1329,'road-draw'],[1497,'road-go']])
const inspect=new Set([1,54,126,192,217,247,265,299,330,344,358,377,397,416,427,449,482,535,576,605,622,633,649,676,692,713,735,753,773,784,812,854,884,902,923,938,953,961,976,1002,1024,1046,1078,1105,1164,1248,1323,1352,1384,1415,1431,1463,1496,1517,1553,1569])
for(const i of [1890,2106,2302])inspect.add(i)
for(let i=427;i<471;i+=3)inspect.add(i)
for(let i=666;i<=883;i+=3)inspect.add(i)
for(let i=610;i<=650;i+=3)inspect.add(i)
if(process.argv.includes('--glance'))for(let i=1902;i<=2120;i+=6)inspect.add(i)
if(process.argv.includes('--brow'))for(let i=2190;i<=2520;i+=4)inspect.add(i)
if(process.argv.includes('--horizon'))for(let i=1932;i<=2088;i++)inspect.add(i)
function trail(k,kind){
 if(kind===0){
   // The physical jade settings are centred at 52% viewport height.
   const nodes=Array.from({length:6},(_,i)=>{
      const a=4*i*Math.PI/5
      return [.2244*Math.sin(a),.02-.2244*Math.cos(a)]
   })
   const corner=Math.min(4,Math.floor(k*5)),f=k*5-corner
   const u=f-.031*Math.sin(2*f*Math.PI)
   return nodes[corner].map((v,n)=>v+(nodes[corner+1][n]-v)*u+.002*Math.sin(k*26+n*.24))
 }
 // A looping swallowtail. Starts and ends on the central meridian.
 return [.187*Math.sin(k*Math.PI*2),-(process.argv.includes('--gentle')?.057:.132)*Math.sin(k*Math.PI*3)]
}
async function brush(p,i){
 for(const [lo,hi,kind] of [[676,756,0],[1352,1432,1]]){
    if(i<lo||i>hi+1)continue
    if(i===hi+1){await p.mouse.up();return}
    const [x,y]=trail((i-lo)/(hi-lo),kind)
    await p.mouse.move(960+1080*x,540+1080*y)
    if(i===lo)await p.mouse.down()
 }
}
// Measure the device and world at the instant the JPEG is made.
// Capture after rendering. Do not modify the simulated input or camera.
const expose=async(p,frame)=>p.evaluate(id=>{
  const {j,w}=dev,o=w.inkroad.art.nodes[6],s=o.star,b=o.bloom
  const c=w.eye,g=w.renderer.domElement
  const count=a=>a.visible?a.geometry.index.count/3:0
  return {id,at:j.pos.toArray(),clock:j.t,dark:w.dark.value,eye:[...c.matrixWorld.elements],lens:[...c.projectionMatrix.elements],size:[g.width,g.height],
    sky:w.realm.openSky,anchor:o.pos.toArray(),age:j.t-o.when,lamp:s.visible,sink:s.position.y,
    scale:s.visible?s.scale.x:0,cup:s.visible?o.lamp.morphTargetInfluences[0]:0,bloom:b.visible?b.scale.x:0,spin:b.visible?b.rotation.y:0,
    tri:(s.visible?count(o.lamp)+count(o.foot):0)+count(b)}
},frame)
const indexLamp=process.argv.includes('--lamp')
if(indexLamp)for(const flag of ['--horizon','--glance','--gentle','--brow'])assert(process.argv.includes(flag))
const start=Date.now()
run(async(p,errors)=>{
 await p.locator('#festival').click()
 if(process.argv.includes('--glance'))await p.evaluate(()=>{window.lookToLotus=true})
 if(process.argv.includes('--horizon'))await p.evaluate(()=>{window.lookToLotus=window.holdHorizon=true})
 await p.waitForFunction(()=>dev.w.sound.status.ready||dev.w.sound.status.failed)
 assert(await p.evaluate(()=>!dev.w.realm.marks.size&&dev.w.festival.attending&&dev.w.sound.status.ready))
 let sink,done,fout,frames=0,ok=false,prev=null,sky=0
 if(full){
    fout=fs.openSync('work/logs/'+tag+'-encode.log','w')
    sink=cp.spawn(ff,['-hide_banner','-loglevel','error','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-an',
       '-vf','scale=iw:ih:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
       '-c:v','libx264','-crf','16','-preset','fast','-threads','3','-profile:v','high','-level:v','4.2',
       '-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709',temp],{stdio:['pipe','ignore',fout],windowsHide:true})
    done=once(sink,'close')
 }
 const records=[],events=[],matched=[]
 const write=()=>fs.writeFileSync(folder+'/tracking.json',JSON.stringify({frames,events,records},null,1))
 try{
    for(let i=0;i<4030;i++){
       let key=cue.get(i)
       if(prev?.give&&!events.some(v=>v[1]==='kun-gift')){
          key='kun-gift'
          for(let k of [8,27,42,57,68,73,79,87,95,102,111,124,139,151,162,175,208,239,283,302,323,349,365,406,428])inspect.add(i+k)
       }else if(prev?.back&&!events.some(v=>v[1]==='road-back'))key='road-back'
       if(key){
          console.log('command',i,key,prev?.focus)
          assert.equal(prev?.focus,key)
          events.push([i,key])
          await p.keyboard.press('KeyF')
       }
       await brush(p,i)
       const check=i%30===0||inspect.has(i)||key||cue.has(i+1)
       const item=await p.evaluate(controls,[i,full,Boolean(check)])
       if(indexLamp&&i>=1948&&i<=1992){
          matched.push(await expose(p,i))
          if(i===1992){
             const id=require('node:crypto').createHash('sha256').update(fs.readFileSync(process.env.LAB_FILE||'work/lab.html')).digest('hex')
             assert.equal(matched.length,45)
             assert(matched.every(x=>x.size[0]===1920&&x.size[1]===1080&&x.dark===1))
             fs.mkdirSync('work/reports',{recursive:true})
             fs.writeFileSync('work/reports/'+tag+'-lamp.json',JSON.stringify({id,tag,frames:matched},null,1))
          }
       }
       prev=item
       if(item.sky>sky){sky=item.sky;events.push([i,'flower'+sky])}
       frames=i+1
       if(item.stats){
          const row=item.stats
          records.push(row)
          if(i%90===0||item.end||key||item.issue){
             console.log(i,...row.p,row.action||'-',row.mark.at(-1),row.clips,row.worst.toFixed(3),Math.round((Date.now()-start)/1000)+'s')
             write()
          }
          assert(!row.clips&&!item.issue,JSON.stringify(row))
       }
       if(full||check||item.end){
          const jpeg=Buffer.from(item.jpeg,'base64')
          if(check||item.end)fs.writeFileSync(folder+'/'+i+'.jpg',jpeg)
          if(full&&!sink.stdin.write(jpeg))await once(sink.stdin,'drain')
          assert(jpeg.length>50000&&!errors.length)
       }
       if(study&&i>=(signal?1050:654)){ok=true;break}
       if(item.end){
          ok=item.arrived
          break
       }
    }
 }finally{
    write()
    if(sink){
       sink.stdin.end()
       const [result]=await done
       fs.closeSync(fout)
       assert.equal(result,0)
    }
 }
 if(study){assert(ok);return}
 assert(ok&&sky===7,'roundtrip did not complete')
 assert(records.at(-1).peak<10.35,JSON.stringify(records.at(-1).peakAt))
 console.log('Full path confirmed',frames,(frames/30).toFixed(2),'s',JSON.stringify(records.at(-1)))
 if(audio){
    const a=await mix(p,1600*frames,pcm)
    console.log('Audio',a)
    fs.writeFileSync(folder+'/sound.json',JSON.stringify(a))
    if(full){
       const scale=Math.min(1.18,.955/a.peak).toFixed(6)
       const fade=Math.max(0,frames/30-2.861).toFixed(4)
       const call=cp.spawnSync(ff,['-hide_banner','-loglevel','warning','-i',temp,'-f','f32le','-ar','48000','-ac','2','-i',pcm,
          '-af','volume='+scale+',afade=t=in:st=0:d=0.38,afade=t=out:st='+fade+':d=2.86','-c:v','copy','-c:a','aac','-b:a','224k',
          '-metadata','title=叩天门 · 五曜入剑','-movflags','+faststart','-shortest',movie],{encoding:'utf8',windowsHide:true})
       if(call.stderr)console.log(call.stderr.slice(-570))
       assert.equal(call.status,0)
       console.log('Finished',movie,fs.statSync(movie).size)
    }
 }
},{width:1920,height:1080,init})
