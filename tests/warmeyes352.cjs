'use strict'
// Compare paired, untouched JPEG captures from the standard and preloaded lab.
// Only the result of decoding these files is measured. No raw eye video saved.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const sha=bytes=>require('node:crypto').createHash('sha256').update(bytes).digest('hex')
const ffmpeg=process.env.FFMPEG||require('@ffmpeg-installer/ffmpeg').path
const run=(args,options)=>require('node:child_process').spawnSync(ffmpeg,args,{windowsHide:true,...options})
const W=2016,H=1104,N=W*H*3,dim=W/2
const from=f=>JSON.parse(fs.readFileSync(f))
const shaFile=f=>sha(fs.readFileSync(f))
const arg=k=>process.argv.find(t=>t.startsWith('--'+k+'='))?.slice(k.length+3)
const folder=k=>{
 const n=arg(k);assert(/^[a-zA-Z0-9_-]+$/.test(n||''))
 return 'work/review/'+n
}
function details(bytes,eye){
 let sum=0,peak=0,at=null,edges=[dim,H,-1,-1],dist=[0,0,0,0,0,0],count=0
 if(bytes)for(let y=0;y<H;y++){
    let i=(y*W+dim*eye)*3
    for(let x=0;x<dim;++x,i+=3){
       const r=Math.abs(bytes[i]-bytes[i+N]),g=Math.abs(bytes[i+1]-bytes[i+1+N]),b=Math.abs(bytes[i+2]-bytes[i+2+N])
       const d=Math.max(r,g,b)
       if(!d)continue
       sum+=r+g+b;count++
       if(d>peak){peak=d;at=[x,y]}
       if(d>8){edges[0]=Math.min(edges[0],x);edges[1]=Math.min(edges[1],y);edges[2]=Math.max(edges[2],x);edges[3]=Math.max(edges[3],y)}
       for(let k=0;k<6;k++)if(d>(1<<k))dist[k]++
    }
 }
 return {eye,count,peak,at,sum,mae:sum/(dim*H*3),above:dist,extentOver8:edges[2]<0?null:edges}
}
function comparison(aa,bb){
 if(aa.equals(bb))return [details(null,0),details(null,1)]
 const z=run(['-loglevel','error','-threads','1','-f','image2pipe','-c:v','mjpeg','-i','pipe:0',
   '-filter_threads','1','-frames:v','2','-threads','1','-pix_fmt','rgb24','-f','rawvideo','pipe:1'],
   {input:Buffer.concat([aa,bb]),maxBuffer:N*2+65536})
 if(z.status||z.stdout.length!==2*N)throw Error(z.stderr?.toString()||'Decode failed')
 return [details(z.stdout,0),details(z.stdout,1)]
}
function set(key,prior,now,kind){
 const f=p=>p+'/report.json',a=from(f(prior)),b=from(f(now)),rows=[]
 assert.equal(a[kind].length,b[kind].length)
 for(const [i,t]of a[kind].entries()){
    const v=b[kind][i],name=t.name||t.label
    assert.equal(name,v.name||v.label);assert(/^[A-Za-z0-9_-]+$/.test(name),name)
    for(let k of (kind==='rows'?['xyz','at','t','zoom','eyes','night','calls','triangles']:['pos','clock','ipd','center','orientation','visible','body','state'])){
       assert.deepEqual(t[k],v[k],key+' / '+name+' / '+k)
    }
    for(const r of [t,v])assert(r.W===W&&r.H===H&&!r.error)
    const aa=fs.readFileSync(path.join(prior,name+'.jpg')),bb=fs.readFileSync(path.join(now,name+'.jpg'))
    assert.equal(sha(aa),t.sha);assert.equal(sha(bb),v.sha)
    rows.push({name,before:t.sha,after:v.sha,eyes:comparison(aa,bb)})
 }
 const eyes=rows.flatMap(r=>r.eyes)
 const stats={eyes:eyes.length,filesEqual:rows.filter(r=>r.before===r.after).length,identical:eyes.filter(r=>!r.count).length,
   pixels:eyes.length*dim*H,changed:eyes.reduce((s,v)=>s+v.count,0),mae:eyes.reduce((s,v)=>s+v.mae,0)/eyes.length,
   peak:Math.max(...eyes.map(u=>u.peak)),above:eyes[0].above.map((_,i)=>eyes.reduce((s,v)=>s+v.above[i],0))}
 console.log(key,stats)
 return {key,files:[shaFile(f(prior)),shaFile(f(now))],rows,stats}
}
const label=arg('label')
assert(/^[a-zA-Z0-9_-]+$/.test(label||''))
const version=run(['-version'],{encoding:'utf8'}).stdout.split('\n')[0].trim().split(' Copyright')[0]
const groups=[]
if(arg('pear'))groups.push(set('Pear',folder('basePear'),folder('pear'),'rows'))
if(arg('hand'))groups.push(set('Hand',folder('baseHand'),folder('hand'),'route'))
assert(groups.length)
const report={driver:shaFile(__filename),version,window:[W,H],thresholds:[1,2,4,8,16,32],method:'Split full-resolution JPEGs after decoding to RGB24. Values count pixels where the largest absolute component difference is strictly above a threshold. MAE is over channels, in 8-bit units. Identical files require no decoding. Compressed screenshots cannot establish equality of original framebuffer values.',groups}
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify(report),{flag:'wx'})
