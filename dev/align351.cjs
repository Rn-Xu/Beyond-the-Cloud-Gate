'use strict'
// Paired camera, input and geometry comparisons. Decode the existing JPEG
// records in memory only. This is independent of the live clock tests.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const sha=v=>require('node:crypto').createHash('sha256').update(v).digest('hex')
const old='叩天门-XR-3.0-五曜入剑-H35/'
const anchor='Records/Trail/'
const size=[2016,1104]
function decode(p){
 const ff=require('@ffmpeg-installer/ffmpeg')
 const r=require('node:child_process').spawnSync(ff.path,['-v','error','-nostdin','-threads','1','-i',p,
    '-filter_threads','1','-frames:v','1','-threads','1','-f','rawvideo','-pix_fmt','rgb24','-'],{windowsHide:true,maxBuffer:8*1024*1024})
 assert.equal(r.status,0,r.stderr?.toString())
 assert.equal(r.stdout.length,size[0]*size[1]*3)
 return r.stdout
}
function diff(a,b){
 const measurements=[]
 const [w,h]=size
 for(const eye of [0,1]){
   const n=w/2*h
   const count=new Uint32Array(256)
   let active=0,avg=0,largest=0,coord=null
   for(let y=0;y<h;y++){
      const start=y*w*3+eye*w*3/2
      for(let p=start;p<start+w*3/2;p+=3){
         const r=Math.abs(a[p]-b[p]),g=Math.abs(a[p+1]-b[p+1]),v=Math.abs(a[p+2]-b[p+2])
         const d=Math.max(r,g,v)
         if(d>largest){largest=d;coord=[(p-start)/3,y]}
         avg+=r+g+v
         if(d)active++
         count[d]++
      }
   }
   const above=k=>count.slice(k+1).reduce((x,y)=>x+y,0)
   measurements.push({eye:eye?'right':'left',n,active,above2:above(2),above16:above(16),above64:above(64),
        absolute:avg,mae:+(avg/(n*3)).toFixed(7),largest,coord})
 }
 return measurements
}
function compare(where,previous=null){
 const root=path.resolve(where)
 const file=k=>{
   assert(!k.includes('..')&&!path.isAbsolute(k)&&!k.includes(':')&&!k.includes('\\'))
   const p=fs.realpathSync(path.join(root,k)),q=path.relative(root,p)
   assert(q&&!q.startsWith('..')&&!path.isAbsolute(q))
   return p
 }
 const digest=k=>sha(fs.readFileSync(file(k)))
 const read=k=>JSON.parse(fs.readFileSync(file(k)))
 const source=read(anchor+'Hands.json'),traces=[],frames=[]
 const lab='e1d44889c410a3161894b715dddd0b3abaedca76eeb147e6882b691f393984f0'
 for(const [i,run] of source.runs.entries()){
    const ref=old+'Records/Axis/'+(i?'Caption/jointBR35':'Stereo/headBR35')+'.json'
    const {sha:was,...a}=read(ref),{sha:now,...b}=read(run.file)
    assert.equal(was,lab);assert.equal(now,source.page)
    assert.equal(run.sha,digest(run.file))
    assert.deepEqual(a,b)
    const sum=a.frames.reduce((n,f)=>n+f.faces,0)
    assert(Number.isSafeInteger(sum)&&a.frames.every(q=>q.eye===2&&q.faces>0&&Number.isSafeInteger(q.faces)))
    traces.push({ref,current:run.file,from:digest(ref),to:run.sha,points:a.frames.length,
      totalFaces:sum,meanFaces:Math.round(sum/a.frames.length),frames:sha(JSON.stringify(a.frames))})
    for(const [key,v]of Object.entries(run.captures)){
       const src=old+'Records/Axis/Stereo/'+key+'.jpg'
       assert.equal(v.sha,digest(v.path))
       const row={key,src,current:v.path,from:digest(src),to:v.sha}
       assert.equal(row.from===row.to,v.shared)
       row.eyes=previous?previous.frames[frames.length].eyes:diff(decode(file(src)),decode(file(v.path)))
       assert.deepEqual(row.eyes.map(k=>k.eye),['left','right'])
       for(const q of row.eyes){
          assert.equal(q.n,size[0]*size[1]/2)
          assert(q.n>=q.active&&q.active>=q.above2&&q.above2>=q.above16&&q.above16>=q.above64&&q.above64>=0)
          assert(q.largest<=255&&q.largest>=0&&q.mae===+(q.absolute/(q.n*3)).toFixed(7))
          assert(q.absolute>=q.active&&q.absolute<=q.active*3*q.largest)
          if(v.shared)assert(!q.largest&&!q.active)
       }
       frames.push(row)
    }
 }
 const eyes=frames.flatMap(v=>v.eyes)
 const sum=k=>eyes.reduce((s,q)=>s+q[k],0)
 const summary={samples:traces.reduce((n,q)=>n+q.points,0),paired:frames.length,
    decoded:sum('n'),active:sum('active'),over2:sum('above2'),over16:sum('above16'),over64:sum('above64'),
    exactBytes:frames.filter(q=>q.from===q.to).length,peak:Math.max(...eyes.map(q=>q.largest)),
    meanRGB:+(sum('absolute')/(3*sum('n'))).toFixed(7)}
 const version=previous?previous.ffmpeg:require('@ffmpeg-installer/ffmpeg').version
 const out={page:source.page,prior:lab,script:sha(fs.readFileSync(__filename)),ffmpeg:version,size,summary,traces,frames,
    method:'The simulation records, including view positions, eye counts, story, motion, labels and triangle totals, were compared after removing only the build SHA field. The JPEG comparisons use unscaled RGB24 bytes, no alignment, crop or mask. A pixel is counted if any channel exceeds the stated threshold. Images can include JPEG and rendering variation. Neither check measures hardware display rate.'}
 if(previous)assert.deepEqual(out,previous)
 return out
}
module.exports=compare
if(require.main===module){
 const root=process.argv[2]
 assert(root)
 const out=path.join(root,anchor,'StereoParity.json')
 const r=compare(root)
 if(process.argv.includes('--check'))assert.deepEqual(r,JSON.parse(fs.readFileSync(out)))
 else fs.writeFileSync(out,JSON.stringify(r,null,1)+'\n',{flag:'wx'})
 console.log('Stereo comparison',r.summary)
}