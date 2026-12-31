'use strict'
// Validate a native-clock run from public events and the journey journal.
// No WebGL, browser, filesystem paths or player identity enter the output.
const fs=require('node:fs'),p=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const sections=[
 ['entry','入市','title','gate'],
 ['grinding','捣米 · 供团','gate','dish'],
 ['drawing','一笔五曜','dish','light'],
 ['formation','引星入剑','light','go'],
 ['toBow','走到双角','go','route'],
 ['road','画出莲路','route','ink'],
 ['outbound','循灯出发','ink','kun'],
 ['offering','俯首 · 赠星','kun','turn'],
 ['homebound','归航 · 落剑','turn','free'],
 ['total','市集至返航','gate','free']
]
function native(root,tag,expected){
  assert(/^[a-z0-9_-]+$/i.test(tag))
  const bytes=f=>fs.readFileSync(p.join(root,f))
  const raw=bytes('work/reports/'+tag+'.json'),marks=bytes('work/review/'+tag+'/frames.json')
  const file=JSON.parse(raw),rows=JSON.parse(marks)
  const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
  assert.equal(file.tag,tag)
  assert.equal(file.page,expected)
  assert(file.success&&!file.study&&!file.heat&&!file.mask&&!file.prime&&!file.intro)
  const {events,errors,hidden,gaps,resize,width,height,mobile,gpu}=file
  assert.deepEqual(errors,[]);assert.deepEqual(hidden,[])
  assert.deepEqual(resize,[[0,width+'x'+height]])
  assert(gaps.every(x=>x>0&&Number.isFinite(x)))
  assert.deepEqual(rows.map(t=>t.name),events.map(t=>t[0]))
  assert(rows[0].name==='title'&&!rows[0].marks.length&&rows.at(-1).name==='free')
  const journal=Object.fromEntries(rows.map(t=>[t.name,t]))
  assert(journal.stencil.stencil==='constellation'&&journal.route.stencil==='skylane')
  assert(journal.light.marks.includes('five-blade')&&journal.kun.sky===7&&journal.gift.marks.includes('starfriend'))
  assert(journal.home.marks.includes('starfriend')&&journal.free.gift.length===49)
  assert.deepEqual(journal.free.gift,journal.free.star)
  const at={}
  for(let [i,[k,n,t]] of events.entries()){
    assert(!Object.hasOwn(at,k)&&Number.isInteger(n)&&n<=gaps.length)
    if(i)assert(t>events[i-1][2]&&n>=events[i-1][1])
    at[k]=n
  }
  const parts=sections.map(([key,label,a,b])=>{
    const slice=gaps.slice(at[a],at[b])
    const n=slice.length,ms=slice.reduce((q,g)=>q+g,0)
    const latency=slice.slice().sort((u,v)=>u-v)
    const pct=p=>latency[Math.floor((n-1)*p)]
    const over=m=>slice.filter(g=>g>m).length
    assert(n>4&&ms>0)
    const stats={n,seconds:+(ms/1000).toFixed(2),hz:+(n*1000/ms).toFixed(2),
      p50:pct(.5),p95:pct(.95),p99:pct(.99),max:pct(1),over33:over(1000/30),over50:over(50),over100:over(100)}
    if(key!=='entry')assert.deepEqual(stats,file.summary[key])
    const peak=at[a]+slice.indexOf(stats.max),cue=events.filter(e=>e[1]<=peak).at(-1)[0]
    // Each vertical bar is the largest individual interval in an equal
    // span of elapsed time. Empty spans in a pause are filled by its value.
    const bars=new Array(64).fill(0)
    let t=0
    for(const g of slice){
       const start=Math.floor(t/ms*64)
       t+=g
       const last=Math.min(63,Math.ceil(t/ms*64)-1)
       for(let k=start;k<=last;k++)bars[k]=Math.max(bars[k],g)
    }
    assert.equal(Math.max(...bars),stats.max)
    return {key,label,from:a,to:b,peak,cue,...stats,bars}
  })
  assert.equal(parts.slice(1,-1).reduce((sum,q)=>sum+q.n,0),parts.at(-1).n)
  return {tag,page:expected,width,height,mobile,gpu,source:sha(raw),events:sha(marks),parts}
}
module.exports=native
if(require.main===module){
  const root=p.resolve(__dirname,'..'),html=p.resolve(root,process.env.PROD_FILE||'production/index.html')
  const hash=crypto.createHash('sha256').update(fs.readFileSync(html)).digest('hex')
  for(const tag of process.argv.slice(2)){
    const {parts}=native(root,tag,hash)
    console.table(parts.map(({key,n,hz,p95,max,over50,cue})=>({key,n,hz,p95,max,over50,cue})))
  }
}
