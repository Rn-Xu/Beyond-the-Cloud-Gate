'use strict'
// Fresh game, profile and browser for each pass. Do not rescale animation
// times or drop outliers. Only comparable when collected on the same host.
const fs=require('node:fs'),p=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto'),os=require('node:os'),assert=require('node:assert/strict')
const native=require('./livetrace35.cjs')
const order=[0,1,3,2,2,3,1,0].map(n=>({version:n>1?'current':'early',mobile:n%2===1}))
const stat=x=>crypto.createHash('sha256').update(fs.readFileSync(x)).digest('hex')
const mark=(run,n)=>run+'_'+(n+1)
const html=id=>'work/reports/'+id+'.json'
function verify(root,pair){
  const {tag,hashes,tests}=pair
  assert(/^[A-Za-z0-9_-]+$/.test(tag))
  assert(hashes.early!==hashes.current)
  assert.equal(tests.length,8)
  let adapter,prior=0
  const details=tests.map((t,i)=>{
     const {version,mobile}=order[i],id=mark(tag,i)
     assert.equal(id,t.id)
     assert.equal(t.status,0);assert.equal(t.version,version);assert.equal(t.mobile,mobile)
     assert(t.start>=prior&&t.finish>t.start);prior=t.finish
     const q=native(root,id,hashes[version])
     if(!adapter)adapter=q.gpu
     assert(q.gpu&&q.gpu===adapter)
     assert(q.mobile===mobile&&q.width===(mobile?393:1920)&&q.height===(mobile?852:1080))
     const a=JSON.parse(fs.readFileSync(p.join(root,html(id))))
     assert.equal(a.turnWide,true)
     const title=a.gaps.slice(0,a.events[0][1])
     assert(title.length>24&&title.reduce((x,y)=>x+y,0)>2000)
     const interval=title.slice(9).sort((a,b)=>a-b)
     const idle=interval[Math.floor((interval.length-1)*.5)]
     const stages=Object.fromEntries(q.parts.map(row=>[row.key,[row.n,row.seconds,row.hz,row.p95,row.max,row.over50]]))
     return {id,version,mobile,idle,stages,source:q.source,events:q.events}
  })
  return {adapter,details}
}
module.exports=verify
if(require.main===module){
 process.chdir(p.resolve(__dirname,'..'))
 const ref=process.env.REFERENCE_PAGE,game=process.env.PROD_FILE||'production/index.html'
 const tag=process.argv.find(v=>v.startsWith('--label='))?.slice(8)||'pairs'
 assert(/^[a-zA-Z0-9_-]+$/.test(tag))
 assert(ref,'REFERENCE_PAGE must be set')
 const pages={early:p.resolve(ref),current:p.resolve(game)}
 const hashes={early:stat(ref),current:stat(game)}
 assert(hashes.early!==hashes.current)
 const gpu=process.env.COURT_GPU
 const result={tag,hashes,tests:[],ok:false}
 fs.mkdirSync('work/reports',{recursive:true})
 const target=html(tag)
 assert(!fs.existsSync(target))
 const save=()=>fs.writeFileSync(target,JSON.stringify(result,null,1))
 const free=()=>Math.floor(os.freemem()/1048576)
 for(let [i,{version,mobile}] of order.entries()){
    const id=mark(tag,i),file=pages[version]
    assert(!fs.existsSync(html(id)))
    assert.equal(stat(file),hashes[version])
    const args=[...(gpu?['-r',gpu]:[]),'tests/livestars35.cjs','--quick','--settle','--turn-wide','--label='+id,...(mobile?['--mobile','--slanted']:[])]
    console.log('Start',new Date().toISOString(),id,version,mobile?'portrait':'desktop')
    const t={id,version,mobile,start:Date.now(),beforeMiB:free()}
    const q=cp.spawnSync(process.execPath,args,{stdio:'inherit',windowsHide:true,env:{...process.env,PROD_FILE:file},timeout:540000})
    Object.assign(t,{finish:Date.now(),afterMiB:free(),status:q.status})
    result.tests.push(t)
    save()
    assert.equal(t.status,0,id)
    const trace=native('.',id,hashes[version])
    assert.equal(trace.mobile,mobile)
    console.log('Passed',id,trace.parts.filter(x=>['entry','drawing','total'].includes(x.key)).map(x=>[x.key,x.hz,x.p95,x.max,x.over50].join('/')).join(' '))
 }
 assert.deepEqual(hashes,{early:stat(ref),current:stat(game)})
 result.stats=verify('.',result)
 result.ok=true;save()
 console.table(result.stats.details.map(q=>[q.id,q.idle,...q.stages.drawing.slice(2),...q.stages.total.slice(2)]))
}