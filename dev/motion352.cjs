'use strict'
// Rebuild the side-by-side player from the two unmodified stereo takes
// and their frame ledgers. It never starts the game or records a new shot.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),path=require('node:path')
process.chdir(path.resolve(__dirname,'..'))
const s=process.argv.indexOf('--kit')
assert(s>0&&process.argv[s+1],'Pass --kit with a verified H35.2 folder')
const root=path.resolve(process.argv[s+1])
const target=process.argv.find(q=>q.startsWith('--output='))?.slice(9)
const dest=target?path.resolve(target):path.join(root,'循星实测.html')
const read=f=>fs.readFileSync(f,'utf8').replace(/^\ufeff/,'')
const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
const load=(f,h)=>{let b=fs.readFileSync(path.join(root,f));if(h)assert.equal(sha(b),h,f);return b}
const json=(f,h)=>JSON.parse(load(f,h).toString('utf8').replace(/^\ufeff/,''))
const ledger=json('Records/Trail/Blade.json')
const model={page:ledger.page,lab:ledger.lab}
assert.equal(ledger.page,sha(load('叩天门.html')))
for(const k of ['Return','Draw']){
   const record=ledger[k],isReturn=k==='Return'
   const q=model[k]={fps:record.fps,count:record.frames,views:[],measures:[]}
   assert.equal(record.matchedEyes,2*q.count)
   assert.equal(q.fps,isReturn?31:30)
   let control=null
   for(const side of ['Before','After']){
      const f='Records/Axis/Blade/'+k+'/'+side+'/'
      const data=json(f+'report.json',record[side].report)
      assert.equal(data.page,side==='Before'?ledger.before:ledger.lab)
      assert.equal(data.rows.length,q.count)
      assert.equal(data.movie.fps,q.fps)
      assert.deepEqual(data.summary,record[side].summary)
      assert.equal(data.movie.sha,record[side].movie)
      load(f+'stereo.mp4',data.movie.sha)
      const stills=Object.keys(data.photos).filter(n=>/^at\d+$/.test(n)).map(n=>{
         load(f+n+'.jpg',data.photos[n])
         return +n.slice(2)
      })
      const pose=data.rows.map(x=>[x.i,x.pos,x.yaw,x.pitch,x.flight,x.eyes.map(u=>u[isReturn?'head':'pose'])])
      if(control)assert.deepEqual(pose,control)
      control=pose
      const frames=data.rows.map((r,i)=>{
         assert(!r.gl&&!r.blocked&&r.i===i)
         if(isReturn)return Number.isFinite(r.drift)?+r.drift.toFixed(5):null
         const depths=r.eyes.map(e=>e.surface.nearest).filter(Number.isFinite)
         return depths.length?+Math.min(...depths).toFixed(6):null
      })
      q.views.push({path:f,stills,frames})
      const a=data.summary
      if(isReturn)q.measures.push([a.peakMetres.toFixed(2)+' m',a.shiftPixels.toFixed(2)+' px',a.covers])
      else q.measures.push([a.affected.reduce((t,o)=>t+o.faces,0),(a.minVertex*100).toFixed(2)+' cm',a.closerThan15cm])
   }
   q.peak=Math.max(...q.views.flatMap(q=>q.frames).filter(x=>x!=null))
}
const code=read('dev/motion352.js').replace('__TAKES__',()=>JSON.stringify(model).replace(/</g,'\\u003c'))
const html=read('dev/motion352.html').replace('/*CSS*/',()=>read('dev/bough352.css')+'\n'+read('dev/motion352.css')).replace('/*APP*/',()=>code.replace(/<\/script/gi,'<\\/script'))
assert(!/file:\/\/\/|[A-Z]:\\\\Users|[A-Z]:\\\\比赛集/i.test(html))
if(fs.existsSync(dest))assert.equal(sha(fs.readFileSync(dest)),sha(html),'Use an unused --output= path')
else fs.writeFileSync(dest,html,{flag:'wx'})
console.log('Return',model.Return.count,'Draw',model.Draw.count,'paired poses',Buffer.byteLength(html),sha(html))