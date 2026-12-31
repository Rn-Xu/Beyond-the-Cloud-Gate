// Measure render variation in the tree-house test. Same pose, same
// two-code-value limit as portal30. Keep the original first pair as well
// as repeats. Each colour state occurs four times in balanced order.
// Deterministic changes never share a matching RGB pair across states.
const fs=require('fs'),assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile'),long=true
const crypto=require('node:crypto'),sha=b=>crypto.createHash('sha256').update(b).digest('hex')
const name=process.argv.find(a=>a.startsWith('--label='))?.slice(8)
assert(/^[a-zA-Z0-9_]+$/.test(name||''))
const tag=name+(mobile?'-m':'')
const page=process.env.LAB_FILE||'work/lab.html'
const folder='work/review/'+tag
const file='work/reports/'+tag+'.json'
fs.mkdirSync('work/review',{recursive:true});fs.mkdirSync('work/reports',{recursive:true});fs.mkdirSync(folder)
assert(!fs.existsSync(file))
require('./browser.cjs')(async p=>{
 const data=await p.evaluate(long=>{
   const {w,j,pose}=dev,here=w.stag.s.bore
   const gl=w.renderer.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
   const a=new Uint8Array(4*W*H),b=new Uint8Array(a.length)
   j.start('play')
   const read=(off,buf)=>{
      w.disableTreePortal=off
      const {triangles,calls}=w.lens.picture()
      gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,buf)
      return [triangles,calls]
   }
   let saves=0,total=0,delta=0,bad=0,peak=0,shots=[]
   const pattern=[1,0,0,1,0,1,1,0], buffers=pattern.map(()=>new Uint8Array(a.length))
   const keys=['3-1','6-22','11-0','11-21'], pictures=[]
   const count=(which,pic)=>pic.map((_,i)=>i).filter(k=>pattern[k]===which)
   const L=count(1,buffers),R=count(0,buffers)
   const px=buffers.map(q=>new Uint32Array(q.buffer))
   function compare(){
      const record={sameOff:0,sameOn:0,first:0,never:0,both:0,apart:0,nonstatic:0,peak:0,forced:0,example:[]}
      for(let p=0;p<px[0].length;p++){
         const value=px[0][p]
         if(value===px[1][p]&&value===px[2][p]&&value===px[3][p]&&value===px[4][p]&&value===px[5][p]&&value===px[6][p]&&value===px[7][p])continue
         const index=p*4
         let off=0,on=0,range=0,first=0,all=0,separation=0
         for(let f=index;f<index+3;f++){
            let l=255,h=0,m=255,t=0
            for(let k of L){const o=buffers[k][f];l=Math.min(l,o);h=Math.max(h,o)}
            for(let k of R){const o=buffers[k][f];m=Math.min(m,o);t=Math.max(t,o)}
            off=Math.max(off,h-l);on=Math.max(on,t-m)
            range=Math.max(range,h-m,t-l)
            separation=Math.max(separation,l-t,m-h)
            first=Math.max(first,Math.abs(buffers[0][f]-buffers[1][f]))
            all=Math.max(all,h-l,t-m,h-m,t-l)
         }
         if(all<=2)continue
         record.nonstatic++
         if(first>2)record.first++
         if(off>2)record.sameOff++
         if(on>2)record.sameOn++
         if(range>2)record.both++
         if(separation>2)record.apart++
         record.peak=Math.max(record.peak,range)
         // At a specific pixel, is the entire set of RGB observations in
         // one state separated from every observation in the other state?
         let pair=255
         for(let x of L)for(let y of R){
            const u=buffers[x],v=buffers[y]
            const d=Math.max(Math.abs(u[index]-v[index]),Math.abs(u[index+1]-v[index+1]),Math.abs(u[index+2]-v[index+2]))
            pair=Math.min(pair,d)
         }
         if(pair>2)record.never++
         record.forced=Math.max(record.forced,pair)
         if(pair>2||record.example.length<12){
            const colors=buffers.map(b=>[...b.subarray(index,index+3)])
            record.example.push({x:p%W,y:H-1-Math.floor(p/W),first,off,on,range,pair,colors})
         }
      }
      return record
   }
   for(let [i,site] of [[.021,.031,1.88],[.916,-1.981,1.89],[-.677,2.17,1.734],[-1.117,-.181,1.803],[2.41,.344,1.795],[-2.51,-.254,1.812],
     [1.374,1.956,3.516],[-.432,-2.127,4.434],[1.613,-1.734,.876],[1.726,1.72,2.433],[1.679,-1.424,5.193],[-.073,-1.458,1.751]].entries()){
      const [x,z,y]=site
      for(let k=0;k<(long?24:8);k++){
         const yaw=2*Math.PI*k/(long?24:8)+.018*i,pitch=[-.021,.26,.18,-.614,0,-.311,.829,-.19,-.247,-1.04,1.317,-.06][(k+i)%12]
         pose(here.x+x,here.y+y,here.z+z,yaw,pitch,9.047,0,0)
         const counts=[]
         for(let n=0;n<pattern.length;n++){
            counts.push(read(!!pattern[n],buffers[n]))
            if(gl.getError())throw Error('GL readback error')
            if(keys.includes(i+'-'+k)&&n<2)pictures.push([i+'-'+k+'-'+n,w.renderer.domElement.toDataURL('image/jpeg',.984).split(',')[1]])
         }
         const before=counts[0],after=counts[1]
         const equal=counts.every((v,j)=>v.every((c,k)=>c===counts[pattern[j]?0:1][k]))
         const r=compare()
         saves+=before[0]-after[0];total+=before[0]
         if(r.never)bad++
         peak=Math.max(peak,r.peak)
         delta+=r.never
         shots.push({i,k,yaw,pitch,before,after,equal,...r})
      }
   }
   return {saves,total,bad,delta,peak,shots,pictures,pattern,W,H}
 },long)
 const samples=data.pictures
 data.pictures={}
 for(let [key,url]of samples){
    const b=Buffer.from(url,'base64')
    data.pictures[key]=sha(b)
    fs.writeFileSync(folder+'/'+key+'.jpg',b)
 }
 data.page=sha(fs.readFileSync(page))
 data.script=sha(fs.readFileSync(__filename))
 data.frames=data.shots.length
 data.samples={}
 for(let n of ['first','sameOff','sameOn','both','apart','nonstatic','never'])
    data.samples[n]=data.shots.reduce((s,t)=>s+t[n],0)
 data.fixed=data.shots.filter(t=>t.before[0]===t.after[0]&&t.before[1]===t.after[1]).map(t=>[t.i,t.k,t.nonstatic])
 fs.writeFileSync(file,JSON.stringify(data))
 console.log({n:data.frames,draws:data.frames*data.pattern.length,stats:data.samples,peak:data.peak,saved:data.saves,
    changingWithEqualCounts:data.fixed.filter(t=>t[2]!==0).length,problems:data.shots.filter(t=>t.never>0).slice(0,4)})
 assert(data.frames===288&&data.saves>0&&data.shots.every(t=>t.equal))
 assert.equal(data.bad,0)
 assert.equal(data.delta,0)
},{file:page,mobile,width:mobile?393:976,height:mobile?852:549})
