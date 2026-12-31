'use strict'
// In a diagnostic copy ONLY, observe dimensions passed to every generated
// opening. Compile the same sash builders independently and sweep the exact
// boundaries of the cuboids across the joint between the silk and the wood.
const fs=require('node:fs'),path=require('node:path'),es=require('esbuild'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const label=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'framefit33'
assert(/^[a-zA-Z0-9_-]+$/.test(label))
fs.mkdirSync('work/reports',{recursive:true})
const lab=process.env.LAB_FILE||'work/lab.html'
const code=fs.readFileSync(lab,'utf8')
const sha=crypto.createHash('sha256').update(code).digest('hex')
const source="export {T,Batch} from './base';export {windowLeaf} from './woodscreen'"
const api={}
new Function('module','require',es.buildSync({stdin:{contents:source,resolveDir:path.resolve('src')},platform:'node',bundle:true,write:false,format:'cjs',define:{__DEBUG__:'true'}}).outputFiles[0].text)(api,require)
const {T,Batch,windowLeaf}=api.exports
function fit(site,w,H,compact){
 const b=new Batch(),d=b.detail=new Batch(),boxes=[]
 b.site=d.site=site;b.compact=d.compact=compact
 const old=b.box
 b.box=function(...args){
    const first=b.n
    old.apply(this,args)
    if(args[8]||args[9]||args[10])return
    const box=new T.Box3(),p=new T.Vector3()
    for(let i=first;i<b.n;i++)box.expandByPoint(p.fromArray(b.pos,3*i))
    if(box.min.z<-1e-5&&box.max.z>1e-5){
        const {min,max}=box
        boxes.push([min.x,max.x,min.y,max.y,max.z-min.z,args[0]])
    }
 }
 windowLeaf(b,0,0,0,w,H)
 const near=boxes.filter(q=>q[4]>.0178&&q[4]<.0182),boards=boxes.filter(q=>q[4]<.0113)
 const x=[...new Set([-w*.5,w*.5,...boxes.flatMap(row=>row.slice(0,2))])].sort((a,b)=>a-b)
 let lineCount=0,hole=0,empty=0,front=0,bad=null
 const tol=2e-6
 for(let i=1;i<x.length;i++){
    const x0=x[i-1],x1=x[i],u=(x0+x1)*.5
    if(x1-x0<tol||Math.abs(u)>=w*.5)continue
    const list=boxes.filter(q=>q[0]<=u&&q[1]>=u).sort((a,b)=>a[2]-b[2])
    let filledTo=0
    for(const row of list){
       const gap=row[2]-filledTo
       if(gap>hole){hole=gap;bad=[x0,x1,filledTo,row[2]]}
       filledTo=Math.max(filledTo,row[3])
    }
    ++lineCount
    empty+=+(filledTo+tol<H-.09)
 }
 // Test whether a board intrudes into the clear opening on either side.
 for(const [l,r,b,t] of near)for(const [x,y,L,H] of boards){
     let width=Math.min(r-.015,y)-Math.max(l+.015,x)
     let height=Math.min(t-.016,H)-Math.max(b+.016,L)
     if(width>0&&height>0)front+=width*height
 }
 return {site,w,H,compact,panes:near.length,boards:boards.length,lineCount,hole,empty,front,bad}
}
function report(observed){
 const dimensions=new Map()
 for(const [site,w,h]of observed.windows){
    const k=site+' '+w.toFixed(6)+' '+h.toFixed(6)
    if(!dimensions.has(k))dimensions.set(k,[site,w,h])
 }
 const series=[]
 for(const v of dimensions.values())for(const compact of [false,true])series.push(fit(...v,compact))
 const result={sha,observed,series}
 fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify(result,null,1))
 console.log('Windows, signs, shapes',observed.windows.length,observed.signs.length,dimensions.size)
 console.log('Intervals',series.reduce((a,b)=>a+b.lineCount,0),'largest gap',Math.max(...series.map(a=>a.hole)),'printed blockage',Math.max(...series.map(a=>a.front)))
 const audit=series.filter(k=>k.hole>2e-6||k.empty||k.front>2e-6||k.panes!==Math.max(1,Math.round(k.w/1.493)))
 console.log('Exceptions',audit.length,audit.slice(0,2))
 if(process.argv.includes('--check'))assert(!audit.length&&series.length>=8)
}
const cached=process.argv.find(k=>k.startsWith('--read='))?.slice(7)
if(cached){
 const q=JSON.parse(fs.readFileSync(cached,'utf8'))
 report(q.observed)
}else{
 const string=code.replace(/function windowLeaf\([^)]*\) \{/,'$& (globalThis.__sash??=[]).push([arguments[0].site,arguments[4],arguments[5]]);')
   .replace(/function plaque\([^)]*\) \{/,'$& (globalThis.__sign??=[]).push([arguments[4],arguments[5],arguments[6]]);')
 assert(string.includes('__sash')&&string.includes('__sign'))
 const file='work/inspection-'+label+'.html'
 fs.writeFileSync(file,string,{flag:'wx'})
 require('./browser.cjs')(async p=>report(await p.evaluate(()=>({windows:window.__sash,signs:window.__sign}))),{file})
   .finally(()=>{if(fs.existsSync(file)&&fs.readFileSync(file,'utf8')===string)fs.unlinkSync(file)})
   .catch(e=>{console.error(e);process.exitCode=1})
}
