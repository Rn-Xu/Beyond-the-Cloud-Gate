'use strict'
// Attribute a slow cold build using a temporary diagnostic copy. Never
// bundle the profiler with a public game or time the copy as a release.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const tag=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'startcost35'
const mobile=process.argv.includes('--mobile')
assert(/^[a-zA-Z0-9_]+$/.test(tag))
const lab=process.env.LAB_FILE||'work/lab.html',work='work/probe'
fs.mkdirSync(work,{recursive:true})
const profile=work+'/'+tag+'-timed.html'
const text=fs.readFileSync(lab,'utf8'),sha=crypto.createHash('sha256').update(text).digest('hex')
let found=0
let coded=text.replace(/  function surface\((\w+), (\w+), fn, (\w+) = false\) \{/,match=>{
  found++
  return `
  const ioProfile=window.__perf=new Map(),census=window.__census=new Map()
  function surface(x,y,fn,rev=false){
     const key=String(fn).slice(0,121).replace(/\\s+/g,' ')
     let row=ioProfile.get(key)
     if(!row)ioProfile.set(key,row={cycles:0,pts:0,ms:0,top:0,grids:{}})
     const area=x+'x'+y
     row.cycles++
     row.pts+=(x+1)*(y+1)
     row.grids[area]=(row.grids[area]||0)+1
     const start=performance.now()
     const g=sampledSurface35(x,y,fn,rev)
     const cost=performance.now()-start
     row.ms+=cost;row.top=Math.max(row.top,cost)
     return g
  }
  `+match.replace('function surface','function sampledSurface35')
})
assert.equal(found,1)
fs.writeFileSync(profile,coded)
const init=()=>{
 const times=window.timings=[]
 const start=()=>{
    const bar=document.querySelector('#load ol')
    if(!bar){setTimeout(start,37);return}
    const sample=()=>times.push({stage:bar.getAttribute('aria-valuenow'),at:performance.now(),MiB:Math.round(performance.memory?.usedJSHeapSize/1048576)})
    sample()
    new MutationObserver(sample).observe(bar,{attributeFilter:['aria-valuenow']})
 }
 start()
}
require('./browser.cjs')(async p=>{
 const data=await p.evaluate(()=>{
    const {w,T}=dev
    const cache=new Map(),draws=[],byType=new Map(),visited=new Set()
    let size=0,tris=0,calls=0
    function use(a,key){
       if(!a)return 0
       const buf=(a.data||a).array?.buffer
       if(!buf||cache.has(buf))return 0
       cache.set(buf,1)
       byType.set(key,(byType.get(key)||0)+buf.byteLength)
       size+=buf.byteLength
       return buf.byteLength
    }
    const row=[]
    function accumulate(o,name){
       const g=o.geometry
       if(!g||!g.attributes||visited.has(g))return
       visited.add(g)
       let bytes=use(g.index,'indices')
       for(let [s,a]of Object.entries(g.attributes))bytes+=use(a,s)
       for(let [s,list]of Object.entries(g.morphAttributes))for(let a of list)bytes+=use(a,s+' morph')
       if(o.isInstancedMesh){use(o.instanceMatrix,'matrix');use(o.instanceColor,'colors')}
       if(!o.isMesh)return
       const count=(g.index?.count||g.attributes.position.count)/3
       calls++;tris+=count
       const names=[]
       for(let m=o;m;m=m.parent)if(m.name)names.unshift(m.name)
       row.push({name:[name,...names].join('/'),count,bytes})
    }
    w.scene.traverse(o=>accumulate(o,'object'))
    const base={size,calls,tris}
    for(let {far} of w.ranges||[])accumulate({isMesh:true,geometry:far},'lod')
    const memory={base,size,calls,tris,largest:row.sort((a,b)=>b.bytes-a.bytes).slice(0,62),types:Object.fromEntries(byType)}
    const surface=[...window.__perf].map(([key,v])=>({key,...v})).sort((a,b)=>b.ms-a.ms)
    return {stages:timings,performance:performance.now(),surface,memory,stats:{...w.renderer.info.memory},programs:w.renderer.info.programs.length}
 })
 const sums=data.surface.reduce((p,t)=>[p[0]+t.cycles,p[1]+t.pts,p[2]+t.ms],[0,0,0])
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/'+tag+'.json',JSON.stringify({sha,mobile,sums,...data},null,1))
 console.log('ready',sha,data.performance,sums,'geometry, textures, programs',data.stats,data.programs)
 for(let q of data.surface.slice(0,12))console.log(Math.round(q.ms),q.cycles,q.pts,q.key.slice(0,96))
},{file:profile,init,width:mobile?393:1920,height:mobile?852:1080,mobile,q:''})
