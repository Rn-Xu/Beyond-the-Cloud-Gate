// Profile an instrumented release in a disposable test context.
const fs=require('fs'),es=require('esbuild'),path=require('path')
const browser=require('./browser.cjs'),tag=process.env.TAG||'timed'
const file='work/probe/'+tag+'-boot.html'
fs.mkdirSync('work/probe',{recursive:true})
let src=fs.readFileSync('src/main.js','utf8').replace('async function run(){',`async function run(){
const tr=(v)=>window.timeline.push([v,Math.round(performance.now())])
tr('js')
`)
for(let name of ['const maps=','maps.lace=','daylight','heaven','worldMap','sanctuaries','manor','breathe','atmosphere','farshore','market','w.lunarAltar=','w.collision=','w.sight=','const blade=','w.sky=','wake','ascension','cranes','disciples','const sound=','w.realm=','brushRoute','const ui=','w.vr=','w.lens=','if(!test)renderer.setAnimationLoop',' function draw(){']){
 const piece=name.endsWith('=')||name.includes('(')?name:name+'(w)'
 src=src.replace(piece,`tr('${name.trim()}');${piece}`)
}
src=src.replace("document.body.classList.add('ready')","window.probeWorld=w;document.body.classList.add('ready')")
const js=es.buildSync({stdin:{contents:src,resolveDir:path.resolve('src')},bundle:true,minify:true,target:'es2020',write:false,charset:'utf8',format:'iife',define:{__DEBUG__:'false'},loader:{'.png':'dataurl','.mp3':'dataurl','.skin':'binary'},legalComments:'none'}).outputFiles[0].text
const html=fs.readFileSync('src/page.html','utf8').replace('/*STYLE*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*APP*/',()=>('window.timeline=[["html",performance.now()]];'+js.replace(/<\/script/gi,'<\\/script')))
fs.writeFileSync(file,html)
browser(async p=>{
 const c=await p.context().newCDPSession(p)
 const before=await c.send('Runtime.getHeapUsage')
 await c.send('HeapProfiler.collectGarbage')
 const after=await c.send('Runtime.getHeapUsage')
 const result=await p.evaluate(()=>{
    const w=probeWorld,arr=new Set(),idx=new Set(),obj=new Set(),geo=new Set(),per={}
    let ct=0
    w.scene.traverse(o=>{
       const g=o.geometry
       if(!g)return
       ct++
       let parent=o
       while(parent.parent&&parent.parent!==w.scene)parent=parent.parent
       const k=parent.name||'others'
       const v=per[k]??={meshes:0,mb:0,faces:0}
       v.meshes++
       if(geo.has(g))return
       geo.add(g)
       v.faces+=Math.round((g.index?.count||g.attributes.position?.count||0)/3)
       for(let a of [g.index,...Object.values(g.attributes)]){
           if(!a?.array||arr.has(a.array.buffer))continue
           arr.add(a.array.buffer)
           v.mb+=a.array.buffer.byteLength/1048576
       }
    })
    return {timeline:window.timeline,per,ct,geo:geo.size,mb:[...arr].reduce((n,a)=>n+a.byteLength,0)/1048576,collision:w.collision.stats}
 })
 const times=result.timeline.slice(0,-1).map(([k,v],i)=>[k,Math.round(result.timeline[i+1][1]-v)])
 fs.writeFileSync('work/probe/'+tag+'-boot.json',JSON.stringify({before,after,times,...result},null,2))
 console.log(times.map(v=>v.join(' ')).join(' / '))
 console.log('live before',before,'after',after,'scene geometry MB',result.mb,result.ct,result.geo,result.collision)
 console.table(Object.entries(result.per).filter(([k,d])=>d.mb>2).map(([k,d])=>({k,...d,mb:d.mb.toFixed(2)})))
},{file,q:''})
