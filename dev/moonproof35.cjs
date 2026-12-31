'use strict'
// Measure the projection of the actual returned message against the moon.
// This analysis is performed after recording. It never changes the camera,
// lighting, gameplay, frame selection or the delivered film.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const cp=require('node:child_process'),crypto=require('node:crypto')
const ff=require('@ffmpeg-installer/ffmpeg').path
const tag=process.argv[2]
assert(/^[A-Za-z0-9]+$/.test(tag))
const folder='work/review/'+tag,root=require('./xrframes35.cjs')(folder)
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'))
const run=read('work/reports/'+tag+'.json'),take=read(folder+'/take.json'),decode=read(folder+'/decode.json')
const width=take.width,height=take.height,frameSize=width*height
const digest=b=>crypto.createHash('sha256').update(b).digest('hex')
assert.deepEqual([width,height,take.rate],[2016,1104,30])
assert.equal(take.lab,decode.lab);assert.equal(run.sha,decode.lab)
const raw=frame=>path.join(root,String(frame).padStart(5,'0')+'.jpg')
const out={movie:decode.sha,lab:run.sha,fps:30,wireSections:145,opaque:.064,edge:.0654,
 methods:[
 'Both eye positions and the 145 seven-point centres come from the same rendered pose in tests/promise35.cjs --mooncheck.',
 'Radius uses chord length between unit directions, identical to atmosphere.js. Counts concern projection, not occlusion.',
 'Probe source JPEG luma and the encoded frame only where a wire centre projects inside the .050 core. Take seven samples about the centre on its projected normal and compare with the average of two neighbours 6 pixels away.',
 'range is max minus min of those seven samples. local is the peak absolute difference from the average of the neighbours. No thresholds for perception, headset optics or occlusion are assumed.',
 'Frame indices in capture refer to original 30 fps images (0-based). Ticks in simulation refer to the 60 Hz integration step (1-based).',
 'Phases split by the exact animation gates in kunreply.js. Full extension is from 2.761 through 3.346 seconds. Margin is minimum chord distance less 0.0654 for night samples. Eye counts and stereo-pair counts are separate.'
 ],shores:[]}
function summary(a){
 if(!a.length)return null
 const b=[...a].sort((x,y)=>x-y),q=x=>+b[Math.floor((b.length-1)*x)].toFixed(2)
 return {samples:a.length,min:q(0),p10:q(.10),p50:q(.50),p90:q(.9),max:q(1)}
}
function probe(buffer,eye,points){
 const samples=[],pixel=([j,x,y,r])=>[j,(x+1)*width*.25-.5+eye*width*.5,(1-y)*height*.5-.5,r]
 const xy=points.map(pixel)
 for(let i=1;i<xy.length-1;i++){
    const [band,x,y,r]=xy[i],p=xy[i-1],q=xy[i+1]
    if(r>.050||p[0]!==band-1||q[0]!==band+1)continue
    const dx=p[2]-q[2],dy=q[1]-p[1],len=Math.hypot(dx,dy)
    if(len<.1)continue
    function sample(k){
       const a=Math.round(x+k*dx/len),b=Math.round(y+k*dy/len)
       assert(a>=eye*width/2&&a<(eye+1)*width/2&&b>=0&&b<height)
       return buffer[a+width*b]
    }
    const locals=[-3,-2,-1,0,1,2,3].map(sample),lo=Math.min(...locals),hi=Math.max(...locals)
    const bg=(sample(-6)+sample(6))*.5
    samples.push([band,hi-lo,Math.max(Math.abs(hi-bg),Math.abs(lo-bg)),bg,lo,hi])
 }
 return samples
}
function decodeSpan(from,n,film){
 const input=film?['-ss',String(from/30),'-i','production/Film/'+tag+'.mp4']:
 ['-framerate','30','-start_number',String(from),'-i',path.join(root,'%05d.jpg')]
 const r=cp.spawnSync(ff,['-nostdin','-v','error','-threads','1','-filter_threads','1',...input,'-frames:v',String(n),'-vf','scale=in_range=auto:out_range=pc,format=gray','-f','rawvideo','-pix_fmt','gray','-'],{maxBuffer:frameSize*n+1024*1024,windowsHide:true})
 assert(!r.error,r.error?.message);assert.equal(r.status,0,String(r.stderr))
 assert.equal(r.stdout.length,n*frameSize)
 return r.stdout
}
function progress(rows,index){
 const byPart={all:rows,turnOut:rows.filter(r=>r.t<2.761),
    open:rows.filter(r=>r.t>=2.761&&r.t<=3.346),turnIn:rows.filter(r=>r.t>3.346)}
 const result={}
 for(let [key,items] of Object.entries(byPart)){
    assert(items.length>0)
    assert(items.every((r,i)=>!i||items[i-1][index]+1===r[index]&&items[i-1].t<r.t))
    const eyes=items.flatMap(r=>r.checks)
    assert(eyes.length===items.length*2&&eyes.every(c=>Number.isFinite(c.min)&&c.center<=c.halo&&c.halo<=145))
    const night=eyes.filter(c=>c.night>.5)
    result[key]={start:items[0][index],last:items.at(-1)[index],lo:items[0].t,hi:items.at(-1).t,
       eyes:eyes.length,night:night.length,contact:night.filter(c=>c.halo>0).length,inside:night.filter(c=>c.center>0).length,
       either:items.filter(v=>v.checks.some(c=>c.night>.5&&c.halo>0)).length,
       margin:night.length?Math.min(...night.map(c=>c.min))-.0654:null}
 }
 for(let name of ['eyes','night','contact','inside','either']){
    assert.equal(result.all[name],result.turnIn[name]+result.open[name]+result.turnOut[name])
 }
 return result
}
const simulation=[[],[]],eyes=[[],[]]
let tick=0
for(let q of run.frames){
 assert.equal(q.n,1)
 tick+=q.n
 if(!q.letter?.drawn)continue
 const frame=tick/2-1,{id,t,eyeCheck}=q.letter
 assert.equal(eyeCheck.length,2)
 simulation[id].push({tick,t,checks:eyeCheck.map(c=>c.lunar)})
 if(tick%2)continue
 const b=fs.readFileSync(raw(frame))
 assert.deepEqual(take.ledger[frame],[tick,b.length,digest(b)])
 eyes[id].push({frame,t,checks:eyeCheck.map(c=>c.lunar)})
}
assert.equal(tick,take.steps)

for(let shore=0;shore<2;shore++){
 const list=eyes[shore]
 assert(list.length>=70)
 const start=list[0].frame,last=list.at(-1).frame
 assert.equal(last-start+1,list.length)
 const seen=list.filter(q=>q.checks.some(c=>c.halo>0&&c.night>.5))
 const samples=[]
 if(seen.length){
    for(let i=0;i<seen.length;){
       let end=i+1
       while(end<seen.length&&end<i+6&&seen[end].frame===seen[end-1].frame+1)end++
       const a=decodeSpan(seen[i].frame,end-i,false),b=decodeSpan(seen[i].frame,end-i,true)
       for(let j=i;j<end;j++){
          const q=seen[j],k=(j-i)*frameSize
          for(let eye=0;eye<2;eye++){
             const points=q.checks[eye].samples
             const left=probe(a.subarray(k,k+frameSize),eye,points)
             const right=probe(b.subarray(k,k+frameSize),eye,points)
             assert.equal(left.length,right.length)
             for(let m=0;m<left.length;m++){
                assert.equal(left[m][0],right[m][0])
                samples.push([q.frame,eye,...left[m],...right[m].slice(1)])
             }
          }
       }
       i=end
    }
 }
 const coverage=[0,1].map(i=>{
    const on=list.filter(a=>a.checks[i].halo&&a.checks[i].night>.5)
    const peak=on.slice().sort((a,b)=>b.checks[i].halo-a.checks[i].halo)[0]
    return {eye:i,count:on.length,seconds:on.length/30,intervals:on.reduce((a,f)=>{
      if(a.length&&a.at(-1)[1]===f.frame-1)a.at(-1)[1]=f.frame
      else a.push([f.frame,f.frame])
      return a
    },[]),peak:peak?.frame??null,sections:peak?.checks[i]?.halo||0}
 })
 const most=seen.slice().sort((a,b)=>
    b.checks[0].halo+b.checks[1].halo-(a.checks[0].halo+a.checks[1].halo))[0]
 const phases={capture:progress(list,'frame'),simulation:progress(simulation[shore],'tick')}
 assert.equal(phases.capture.all.either,seen.length)
 const detail={shore,start,last,drawn:list.length,coverage,phases,
    both:seen.filter(q=>q.checks.every(c=>c.halo)).length,either:seen.length,
    peak:most?.frame??null,rawRange:summary(samples.map(a=>a[3])),rawLocal:summary(samples.map(a=>a[4])),
    filmRange:summary(samples.map(a=>a[8])),filmLocal:summary(samples.map(a=>a[9])),
    weakest:samples.slice().sort((a,b)=>a[9]-b[9])[0]?.[0]??null}
 console.log('Moon',JSON.stringify(detail))
 const sourceFrames=[]
 for(const n of [...new Set([start,most?.frame,detail.weakest,Math.floor((phases.capture.open.start+phases.capture.open.last)/2),last].filter(Number.isInteger))]){
    const name='moon-'+n+'.jpg'
    fs.copyFileSync(raw(n),path.join(folder,name))
    const sha=digest(fs.readFileSync(path.join(folder,name)))
    assert.equal(sha,take.ledger[n][2])
    sourceFrames.push({n,name,sha})
 }
 out.shores.push({...detail,sourceFrames,
    columns:['frame','eye','section','rawRange','rawLocal','rawNeighbours','rawMin','rawMax','filmRange','filmLocal','filmNeighbours','filmMin','filmMax'],samples})
}
fs.writeFileSync(path.join(folder,'moon.json'),JSON.stringify(out,null,1))
