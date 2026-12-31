// Local Chrome CPU sampling is optional. The profile covers initial world
// construction only. No interaction, navigation history or network data.
const fs=require('fs'),path=require('path')
const tag=process.argv[2]||'boot',mobile=process.argv.includes('--mobile'),cpu=process.argv.includes('--profile')
const init=()=>{
   const starts=[]
   const f=Element.prototype.setAttribute
   Element.prototype.setAttribute=function(k,v){
      if(k==='aria-valuenow'&&String(this.tagName).toLowerCase()==='ol'){
          starts.push([Number(v),performance.now(),performance.memory?.usedJSHeapSize])
      }
      return f.call(this,k,v)
   }
   globalThis.__stages=starts
}
const file=process.env.REVIEW_BUILD||process.env.LAB_FILE||'work/lab.html'
let cdp=null
const before=async p=>{
   cdp=await p.context().newCDPSession(p)
   await cdp.send('Performance.enable')
   if(cpu){
      await cdp.send('Profiler.enable')
      await cdp.send('Profiler.setSamplingInterval',{interval:1200})
      await cdp.send('Profiler.start')
   }
}
require('./browser.cjs')(async p=>{
 let samples
 if(cpu){
   const {profile}=await cdp.send('Profiler.stop')
   const calls=profile.nodes
   const nodes=new Map(calls.map(o=>[o.id,o]))
   const hist={}
   for(let i=0;i<profile.samples.length;i++){
      const node=nodes.get(profile.samples[i])
      node.own=(node.own||0)+profile.timeDeltas[i]/1000
   }
   const trace=o=>{
      const key=(o.callFrame.functionName||'<top>')+'@'+(o.callFrame.lineNumber+1)
      let total=o.own||0
      if(o.children)for(let k of o.children)total+=trace(nodes.get(k))
      const pair=hist[key]??=[0,0]
      pair[0]+=o.own||0;pair[1]+=total
      return total
   }
   trace(calls[0])
   samples=Object.entries(hist).map(([key,[a,b]])=>[key,Math.round(a),Math.round(b)]).filter(([_,a,b])=>a>=2||b>=15)
 }
 const perf=await cdp.send('Performance.getMetrics')
 const report=await p.evaluate(()=>{
    const stages=__stages.map(([k,t,v],i,a)=>[k,Math.round(t-(a[i-1]?.[1]||0)),Math.round(t),Math.round((v??0)/1048576)])
    if(!window.dev)return {stages}
    const {w}=dev
    const buffers=new Set(),geos=new Set(),counts={},materials=new Set()
    const tree={},types={},sizes=[],keys={}
    let biggest=0,active=0,vert=0,tri=0,models=0
    function record(g,k='idx'){
       if(!g)return 0
       const b=g.array.buffer
       types[k]??={}
       const type=g.array.constructor.name
       if(buffers.has(b))return 0
       buffers.add(b)
       counts[k]=(counts[k]||0)+b.byteLength
       types[k][type]=(types[k][type]||0)+b.byteLength
       return b.byteLength
    }
    function entry(g,name){
       if(!g||geos.has(g))return
       geos.add(g)
       const bytes=Object.entries(g.attributes).reduce((s,[k,v])=>s+record(v,k),0)+record(g.index)
       tree[name]=(tree[name]||0)+bytes
       const n=g.attributes.position?.count||0,m=(g.index?.count||n)/3
       const attr=Object.values(g.attributes).map(a=>a.count).sort((a,b)=>b-a)[0]||0
       vert+=n;tri+=m
       biggest=Math.max(biggest,n)
       if(n>=5000||bytes>=200000)sizes.push([name,Math.round(bytes/1024),n,Math.round(m)])
       const layout=Object.keys(g.attributes).sort().join('+')
       keys[layout]=(keys[layout]||0)+bytes
    }
    w.scene.traverse(o=>{
       if(!o.isMesh&&!o.geometry)return
       const a=[]
       models++
       for(let p=o;p&&p!==w.scene;p=p.parent)if(p.name)a.unshift(p.name)
       const key=Object.keys(w.pal).find(k=>w.pal[k]===o.material)
       a.push(key||o.material?.type?.replace('Material','')||'?')
       const name=a.join('/')
       entry(o.geometry,name)
       materials.add(o.material)
    })
    for(let range of w.ranges||[]){
       entry(range.full,'range.full');entry(range.far,'range.far')
    }
    w.scene.traverseVisible(o=>{if(o.isMesh)active++})
    return {stages,vert,tri,models,active,materials:materials.size,n:geos.size,buffers:buffers.size,
      bytes:[...buffers].reduce((s,t)=>s+t.byteLength,0),biggest,counts,types,tree,keys,sizes:sizes.sort((a,b)=>b[1]-a[1]),gl:w.renderer.info.memory,
      collision:w.collision.stats,lods:w.ranges?.length}
 })
 await cdp.send('HeapProfiler.collectGarbage')
 const heap=await cdp.send('Runtime.getHeapUsage')
 fs.mkdirSync('work/probe',{recursive:true})
 const result={...report,samples,perf:perf.metrics,heap}
 fs.writeFileSync('work/probe/'+tag+(mobile?'-m':'')+'.json',JSON.stringify(result))
 if(samples)for(const i of [1,2])console.table(samples.sort((a,b)=>b[i]-a[i]).slice(0,26))
 console.log(report.stages,report.counts,report.bytes,heap)
},{width:mobile?393:1280,height:mobile?852:720,mobile,file,before,init})
