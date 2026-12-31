'use strict'
// Per-eye audit of the actual encoded movie. A very dark left eye
// should still be detected when the right eye is perfectly visible.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const {spawn}=require('node:child_process')
const w=168,h=184,area=w*h
const digest=b=>crypto.createHash('sha256').update(b).digest('hex')
const schema=['darkL','darkR','changeL','changeR']
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\ufeff/,''))
const metric=()=>new Array(4).fill(0)
function inspect(surface,old){
   const row=metric()
   for(let e=0;e<2;e++){
      let black=0,delta=0
      for(let i=e*area;i<(e+1)*area;i++){
         const y=surface[i]
         if(y<20)black++
         if(old)delta+=Math.abs(y-old[i])
      }
      row[e]=black
      row[2+e]=delta
   }
   return row
}

async function scan(file,pattern){
   const ff=require('@ffmpeg-installer/ffmpeg').path
   // Crop at the source resolution before downsampling either panel.
   const filter='[0:v]split=2[l][r];'+['l','r'].map((name,i)=>
     '['+name+']crop=1008:1104:'+1008*i+':0,scale=168:184:flags=area:in_range=tv:out_range=tv,format=yuv420p['+i+'y]').join(';')+
     ';[0y][1y]vstack=inputs=2[v]'
   const source=pattern?['-f','rawvideo','-video_size','2016x1104','-pix_fmt','yuv420p','-i','pipe:0']:['-i',file]
   const proc=spawn(ff,['-hide_banner','-v','error','-nostdin','-xerror','-threads','2','-filter_complex_threads','1',
      ...source,'-filter_complex',filter,'-map','[v]','-an','-vsync','0','-threads','1','-pix_fmt','yuv420p','-f','rawvideo','pipe:1'],{windowsHide:true})
   let err=''
   proc.stderr.on('data',d=>{if(err.length<4096)err+=d})
   const done=new Promise(resolve=>{
      proc.on('error',e=>{err+=e;resolve(-2)})
      proc.on('close',code=>resolve(code))
   })
   proc.stdin.on('error',e=>{err+=e})
   if(pattern){
      for(const [l,r] of pattern){
         const b=Buffer.alloc(2016*1104*3/2,128)
         for(let i=0;i<1104;i++){
            b.fill(l,i*2016,i*2016+1008)
            b.fill(r,i*2016+1008,(i+1)*2016)
         }
         proc.stdin.write(b)
      }
   }
   proc.stdin.end()
   const size=area*3,out=[]
   let at=0,frame=Buffer.alloc(size),last=null
   for await(const b of proc.stdout){
      let j=0
      while(j<b.length){
         const count=Math.min(size-at,b.length-j)
         b.copy(frame,at,j,j+count);at+=count;j+=count
         if(at===size){
            out.push(inspect(frame,last))
            const prev=last
            last=frame;frame=prev||Buffer.alloc(size);at=0
         }
      }
   }
   assert.equal(await done,0,err)
   assert.equal(at,0);assert(out.length>0)
   return out
}
function describe(rows,skips){
   const eyes=[]
   const peak=()=>({n:-1,value:-1})
   const push=(res,i,v)=>{if(v>res.value){res.n=i;res.value=v}}
   for(const [e,name] of ['left','right'].entries()){
      let hold=0
      const result={name,dark:[],darkest:peak(),stopped:0,longest:peak(),peak:peak(),outsideTransfer:peak()}
      for(let [i,a] of rows.entries()){
         assert(a.length===4&&a.every(Number.isInteger))
         const dark=a[e]/area,delta=a[2+e]/area
         assert(dark>=0&&dark<=1&&delta>=0&&delta<=255)
         push(result.darkest,i,dark)
         if(dark>=.96)result.dark.push(i)
         // The first frame has no predecessor, so exclude that zero.
         if(!i){assert.equal(delta,0);continue}
         if(delta===0)result.stopped++
         hold=delta===0?hold+1:0
         push(result.longest,i,hold);push(result.peak,i,delta)
         if(!skips.includes(i))push(result.outsideTransfer,i,delta)
      }
      eyes.push(result)
   }
   return eyes
}

function movements(record,take){
   assert.equal(record.sha,take.lab)
   const transfers=[],unexpected=[],steps=[]
   let prev,measured=0,rotations=0,count=0
   for(let s of record.frames){
      assert(s.n===1||s.n===0)
      if(!s.n)continue
      assert.equal(s.dt,1/60);assert.equal(s.eye,2)
      count++
      assert(s.view.length===3&&s.view.every(Number.isFinite))
      if(prev){
         const metres=Math.hypot(...s.view.map((x,i)=>x-prev.view[i]))
         const turn=Math.abs(s.turn-prev.turn)
         const move={tick:count,n:Math.floor((count-1)/2),metres,turn,from:prev.site,to:s.site,
                     chart:prev.chart,selection:prev.selection,before:prev.handled,after:s.handled}
         if(prev.chart&&!s.chart&&prev.selection===s.site&&prev.site!==s.site&&s.handled===prev.handled+1){
            transfers.push(move)
         }else{
            measured++
            if(turn>1e-6)rotations++
            steps.push(move)
            if(metres>.5||turn>1e-6)unexpected.push(move)
         }
      }
      prev=s
   }
   assert.equal(count,take.steps)
   const top=steps.reduce((p,v)=>v.metres>p.metres?v:p)
   return {count,measured,transfers,unexpected,rotations,top}
}
const notes=[
 'Each movie frame is an unaltered time sample at the end of two simulated ticks. Indices start at 0. Ticks start at 1.',
 'Dark counts are luma samples <20. Flag at 96% of one eye. Each eye cropped from 1008 x 1104 before area resampling to 168 x 184, limited range.',
 'Change is a sum of absolute luma differences from the previous movie frame. Divide by 30912 to obtain the mean. Zero change does not establish a rendering stall.',
 'OutsideTransfer excludes only the two individual frame boundaries containing chart relocations. It includes overlay changes and simulated head turns.',
 'Displacements use consecutive simulated headset centres. Turn is the locomotion yaw offset in radians, not tracked head rotation. Inspect intervals over 0.5 m or with offset changes apart from explicit chart travel.',
 'Screening criteria describe this capture. No physical headset or comfort test.'
]
function check(rows,summary,take,meta,data){
   assert.equal(rows.length,take.frames);assert.equal(meta.frames,take.frames)
   assert.equal(summary.lab,take.lab);assert.equal(summary.movie,meta.sha)
   assert.equal(summary.frames,rows.length);assert.deepEqual(summary.schema,schema)
   const route=movements(data,take)
   assert.deepEqual(summary.route,route)
   assert.deepEqual(route.transfers.map(q=>q.to),[1,3])
   assert.equal(route.measured+route.transfers.length,take.steps-1)
   assert.equal(route.unexpected.length,0,JSON.stringify(route.unexpected.slice(0,5)))
   for(let v of route.transfers){
      assert(v.metres>10&&v.n>=0&&v.n<rows.length)
      assert(take.ledger[v.n][0]-v.tick>=0&&take.ledger[v.n][0]-v.tick<=1)
   }
   const eyes=describe(rows,route.transfers.map(v=>v.n))
   assert.deepEqual(summary.eyes,eyes)
   for(const eye of eyes)assert.equal(eye.dark.length,0,eye.name+' dark frames: '+eye.dark.slice(0,6))
}
async function selfcheck(){
   // Alternating full and single-eye black frames, then hold the right
   // panel still as the left changes. Also test Y=19 and Y=20 exactly.
   const seq=[[16,235],[235,16],[19,16],[20,20],[20,20],[57,135]]
   const rows=await scan(null,seq)
   assert.deepEqual(rows,seq.map((p,i)=>[...p.map(y=>y<20?area:0),...p.map((y,j)=>i?area*Math.abs(seq[i-1][j]-y):0)]))
   const eyes=describe(rows,[])
   assert.deepEqual(eyes.map(e=>e.dark),[[0,2],[1,2]])
   assert.deepEqual(eyes.map(e=>e.stopped),[1,2])
   console.log('PASS',seq.length,'split-eye levels, holds and one-eye-only black frames')
}
function checkKit({source,digest,json,take,stereo}){
   const base='Records/Axis/Stereo/',s=json(base+'pace'),rows=json(base+'luma')
   assert(/^[a-z0-9]+$/i.test(s.tag))
   assert.equal(s.driver,source('tests/eyepace35.cjs'))
   assert.equal(s.trace,digest(base+'luma.json'))
   check(rows,s,take,stereo,json(base+s.tag))
}
async function main(){
   const tag=process.argv[2]
   if(tag==='--pattern')return selfcheck()
   assert(/^[a-z0-9]+$/i.test(tag||''))
   process.chdir(path.resolve(__dirname,'..'))
   const folder='work/review/'+tag+'/',film='production/Film/'+tag+'.mp4'
   const take=read(folder+'take.json'),meta=read(folder+'decode.json'),data=read('work/reports/'+tag+'.json')
   const hasher=crypto.createHash('sha256')
   for await(const chunk of fs.createReadStream(film))hasher.update(chunk)
   const movie=hasher.digest('hex')
   assert.equal(movie,meta.sha)
   assert.deepEqual([take.rate,take.width,take.height],[30,2016,1104])
   const route=movements(data,take)
   console.log('Chart selections',JSON.stringify(route.transfers),'unexpected',route.unexpected.length,'peak',route.top)
   const rows=await scan(film)
   const eyes=describe(rows,route.transfers.map(v=>v.n))
   console.log('Decoded',rows.length,'frames',JSON.stringify(eyes))
   const raw=JSON.stringify(rows),summary={tag,lab:take.lab,movie,schema,frames:rows.length,notes,route,eyes,trace:digest(raw),driver:digest(fs.readFileSync(__filename))}
   check(rows,summary,take,meta,data)
   for(let [f,b] of [['luma',raw],['pace',JSON.stringify(summary,null,1)]]){
      const dest=folder+f+'.json'
      if(fs.existsSync(dest))assert.equal(digest(fs.readFileSync(dest)),digest(b))
      else fs.writeFileSync(dest,b,{flag:'wx'})
   }
   console.log('PASS independent eye audit',summary.trace)
}
module.exports={checkKit}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1})
