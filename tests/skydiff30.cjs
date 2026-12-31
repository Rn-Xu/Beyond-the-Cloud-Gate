// Work on lossless game frames. Compute local luma SSIM in 8x8 windows,
 // and measure RGB error separately so a clipped highlight is not lost.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process')
const [a,b]=process.argv.slice(2,4),check=process.argv.includes('--check')
for(const id of [a,b])assert(/^[a-zA-Z0-9_-]+$/.test(id))
const exe=process.env.FFMPEG_PATH||require('@ffmpeg-installer/ffmpeg').path
const read=id=>JSON.parse(fs.readFileSync('work/reports/'+id+'-light.json','utf8')).rows
const P=read(a),Q=read(b),width=1920,height=1080,tests={}
const q=(a,p=.5)=>a.slice().sort((x,y)=>x-y)[Math.floor(p*(a.length-1))]
function frame(name,k){
 const r=cp.spawnSync(exe,['-hide_banner','-loglevel','error','-threads','1','-i','work/review/'+name+'/'+k+'.png','-pix_fmt','rgb24','-f','rawvideo','pipe:1'],{maxBuffer:12<<20,windowsHide:true})
 assert.equal(r.status,0,r.stderr.toString());assert.equal(r.stdout.length,width*height*3)
 return r.stdout
}
for(const [k,J] of Object.entries(P)){
 const K=Q[k]
 if(!K)continue
 for(const key of ['pos','look','fov','night','t'])assert.deepEqual(J[key],K[key],k+' changed '+key)
 const A=frame(a,k),B=frame(b,k)
 const hist=new Uint32Array(256)
 let sum=0,worst=0,high=0,energy=0,score=0,location=[0,0],bad=[1],tiles=0
 for(let y=0;y<height;y+=8)for(let x=0;x<width;x+=8){
    let u=0,v=0,m=0,n=0,r=0
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
       const p=((y+i)*width+x+j)*3
       let d=0
       for(let c=p;c<p+3;c++){
          const gap=Math.abs(A[c]-B[c]);sum+=gap;energy+=gap**2;d=Math.max(gap,d)
       }
       if(d>worst)location=[x+j,y+i],worst=d
       if(d>32)high++
       hist[d]++
       const l=.2126*A[p]+.7152*A[p+1]+.0722*A[p+2],h=.2126*B[p]+.7152*B[p+1]+.0722*B[p+2]
       u+=l;v+=h;m+=l*l;n+=h*h;r+=l*h
    }
    u/=64;v/=64;m=m/64-u*u;n=n/64-v*v;r=r/64-u*v
    const s=(2*u*v+6.5025)*(2*r+58.5225)/((u*u+v*v+6.5025)*(m+n+58.5225))
    if(s<bad[0])bad=[s,x,y]
    score+=s;tiles++
 }
 const N=width*height
 let p99=0,cnt=N-hist[0]
 while(cnt>N*.01)cnt-=hist[++p99]
 const item={old:q(J.run),now:q(K.run),score:score/tiles,mae:sum/N/3,rms:Math.sqrt(energy/N/3),p99,worst,location,high,bad}
 tests[k]=item
 console.log(k,J.sun.toFixed(2),item.old,item.now,item.score.toFixed(6),item.mae.toFixed(3),p99,worst,high,location.join('/'))
}
assert(Object.keys(tests).length>0)
const report={}
for(const [key,source] of [[a,P],[b,Q]]){
 const frames=Object.keys(tests).flatMap(k=>source[k].run)
 report[key]={n:frames.length,p50:q(frames),p95:q(frames,.95),p99:q(frames,.99)}
}
fs.writeFileSync('work/reports/'+a+'-vs-'+b+'-light.json',JSON.stringify({tests,report},null,1))
console.log(report)
if(check)for(const [k,J] of Object.entries(tests)){
 assert(J.score>.995&&J.high<width*height*.001,JSON.stringify({k,J}))
}
