// Compare fixed-game views, including stereo pairs. JPEG differences are
// used for visual triage only. For equality, compare the raw framebuffer.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),cp=require('node:child_process')
const ff=require('@ffmpeg-installer/ffmpeg').path
const [base,next]=process.argv.slice(2,4)
const check=process.argv.includes('--check')
const study=process.argv.includes('--lite')
for(let s of [base,next])assert(/^[a-zA-Z0-9_-]+$/.test(s))
const load=id=>JSON.parse(fs.readFileSync('work/reports/'+id+'.json','utf8'))
const before=load(base),after=load(next)
const round=x=>+x.toFixed(4)
function report(poses){
 let calls=0,faces=0,cost=[]
 for(let r of poses){
    if(r.run)cost.push(...r.run)
    for(let g of Object.values(r.table)){calls+=g.calls;faces+=g.n}
 }
 cost.sort((a,b)=>a-b)
 return {faces:Math.round(faces/poses.length),calls:Math.round(calls/poses.length),n:cost.length,p50:cost[Math.floor((cost.length-1)*.5)],p95:cost[Math.floor((cost.length-1)*.95)]}
}
function diff(key){
 const paths=[base,next].map(dir=>'work/review/'+dir+'/'+key+'.jpg')
 const args=['-hide_banner','-threads','1','-i',paths[0],'-threads','1','-i',paths[1],'-filter_complex',
    '[0:v]split=2[a][a0];[1:v]split=2[b][b0];[a][b]ssim, nullsink;[a0]format=gbrp[r];[b0]format=gbrp[s];[r][s]blend=all_mode=difference,format=rgb24[d]','-map','[d]','-f','rawvideo','pipe:1']
 const r=cp.spawnSync(ff,args,{windowsHide:true,maxBuffer:32*1024*1024})
 const trace=r.stderr.toString()
 if(r.status!==0)throw Error(trace.slice(-750))
 const score=+trace.match(/All:([.0-9]+)/)[1]
 const [,sx,sy]=trace.match(/, (\d{3,4})x(\d{3,4})(,| )/)
 const width=Number(sx),height=Number(sy),buf=r.stdout
 assert.equal(buf.length,3*width*height)
 let N=0,big=0,peak=0,average=0,bx=0,by=0,bmax=0
 const blocks=new Uint32Array(Math.ceil(width/40)*Math.ceil(height/40))
 const pitch=Math.ceil(width/40)
 for(let k=0,i=0;i<height;i++)for(let j=0;j<width;j++,k+=3){
    const d=Math.max(buf[k],buf[k+1],buf[k+2])
    average+=d
    if(d<=6)continue
    N++;if(d>32)big++
    if(d>peak)peak=d
    const n=(i/40|0)*pitch+(j/40|0),s=blocks[n]+=d
    if(s>bmax){bmax=s;bx=(j/40|0)*40;by=(i/40|0)*40}
 }
 return {score,width,height,mean:round(average/(width*height)),changed:N,high:big,peak,block:[bx,by,round(bmax/1600)]}
}
const keys=Object.keys(before),items={}
for(const key of keys){
 const a=before[key],b=after[key]
 assert.equal(a.eyes,b.eyes)
 assert.deepEqual(a.cam,b.cam)
 assert(!a.error&&!b.error)
 const old=report([a]),now=report([b]),d=study?{}:diff(key)
 const drop=round(100*(1-now.faces/old.faces))
 items[key]={old,now,drop,...d}
 console.log(key,old.faces,now.faces,drop,old.p50,now.p50,d.score,d.changed,d.high,d.block?.join('/'))
 if(check&&(d.score<.995||d.high>d.width*d.height*.002))process.exitCode=1
}
const first=report(Object.values(before)),last=report(Object.values(after))
console.log(base,first,next,last)
const file='work/reports/'+base+'-vs-'+next+(study?'-lite':'')+'.json'
fs.writeFileSync(file,JSON.stringify({base,next,first,last,items},null,2))
