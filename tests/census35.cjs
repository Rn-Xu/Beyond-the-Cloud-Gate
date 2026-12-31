'use strict'
// Digest deterministic lab geometry with the camera at the first still.
// Include all scene nodes, far LOD streams, instance data, and morphs.
// This is not the count of draws or a frame-rate benchmark.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const arg=k=>process.argv.find(a=>a.startsWith('--'+k+'='))?.slice(k.length+3)
const tag=arg('label')||'census35',reference=arg('match')
const mobile=process.argv.includes('--mobile'),quick=process.argv.includes('--quick')
const lab=process.env.LAB_FILE||'work/lab.html'
const init=()=>{
 const stages=window.times=[]
 window.sets35=[]
 window.__inspectLods=(name,tag,geo)=>window.sets35.push([name,tag,geo.attributes.position.count,geo.index.count])
 const watch=()=>{
    const bar=document.querySelector('#load ol')
    if(!bar){setTimeout(watch,10);return}
    let last=null
    const read=()=>{
       const name=bar.getAttribute('aria-valuenow')
       if(last===name)return
       last=name
       stages.push({name,t:performance.now(),mb:Math.round((performance.memory?.usedJSHeapSize||0)/1048576)})
    }
    read()
    new MutationObserver(read).observe(bar,{attributeFilter:['aria-valuenow']})
 }
 watch()
}
require('./browser.cjs')(async q=>{
 await q.waitForFunction(()=>document.body.classList.contains('ready'))
 const sha=crypto.createHash('sha256').update(fs.readFileSync(lab)).digest('hex')
 const data=await q.evaluate(async quick=>{
    const {w}=window.dev
    const stages=times.slice(),info=w.renderer.info,now=performance.now()
    const stats={now,stages,programs:info.programs.length,stats:{...info.memory},draw:{...info.render},ranges:w.ranges.length}
    const queue=[],arrays=new Map(),buffers=new Set(),views=new Set(),layouts={},geoms=new Set(),rows=[]
    const hash=async a=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',a))].map(x=>x.toString(16).padStart(2,'0')).join('')
    let total=0,bytes=0,n=0
    function one(row,key,a){
       if(!a)return
       const raw=a.data||a,buf=raw.array
       if(!buf?.byteLength)return
       if(!views.has(buf)){
          views.add(buf)
          total+=buf.byteLength
          layouts[key]=(layouts[key]||0)+buf.byteLength
       }
       if(!buffers.has(buf.buffer)){buffers.add(buf.buffer);bytes+=buf.buffer.byteLength}
       let id=arrays.get(buf)
       if(id===undefined){arrays.set(buf,id=queue.length);queue.push({buf,key})}
       row.fields[key]=[id,buf.constructor.name,a.itemSize,a.count,a.normalized?1:0,raw.stride||0,a.offset||0]
    }
    function gather(o,prefix){
       const g=o.geometry
       if(!g?.attributes?.position)return
       const names=[]
       for(let p=o;p;p=p.parent)if(p.name)names.unshift(p.name)
       const row={name:[prefix,...names].join('/'),fields:{},matrix:o.matrixWorld?.elements.slice()}
       rows.push(row)
       if(!geoms.has(g)){
          geoms.add(g)
          if(o.isMesh)n+=(g.index?.count||g.attributes.position.count)/3
       }
       one(row,'indices',g.index)
       for(let [k,a]of Object.entries(g.attributes))one(row,k,a)
       for(let [k,list]of Object.entries(g.morphAttributes))for(let [i,a]of list.entries())one(row,k+'#'+i,a)
       if(o.isInstancedMesh){
          one(row,'instances',o.instanceMatrix);one(row,'colors',o.instanceColor)
       }
    }
    w.scene.traverse(o=>gather(o,'scene'))
    const base={total,bytes,geometries:geoms.size,triangles:n}
    for(let {far}of w.ranges)gather({isMesh:true,geometry:far},'lod')
    const size={sets:window.sets35,base,total,bytes,geometries:geoms.size,triangles:n,arrays:queue.length,nodes:rows.length,layouts}
    if(quick)return {stats,size}
    let cursor=0
    const hashes=[]
    // Small fixed parallelism bounds temporary copies for WebCrypto.
    async function worker(){
       while(cursor<queue.length){
          const index=cursor++,{buf}=queue[index]
          hashes[index]=await hash(buf)
       }
    }
    await Promise.all([worker(),worker(),worker(),worker()])
    const redundant={},counts={},canonical=new Set()
    for(let [j,k] of hashes.entries()){
       if(canonical.has(k)){
          const {buf,key}=queue[j]
          redundant[key]=(redundant[key]||0)+buf.byteLength
          counts[key]=(counts[key]||0)+1
       }
       canonical.add(k)
    }
    for(let r of rows)for(let v of Object.values(r.fields))v[0]=hashes[v[0]]
    const signature=await hash(new TextEncoder().encode(JSON.stringify(rows)))
    return {stats,size,signature,redundant,counts,rows}
 },quick)
 const summary={sha,mobile,...data}
 fs.mkdirSync('work/reports',{recursive:true})
 console.log('ready',data.stats.now,'MiB',data.size.bytes/1048576,'layout',data.size.triangles,'hash',data.signature)
 console.log('duplicate data',data.redundant,'instances',data.counts)
 if(reference){
    const base=JSON.parse(fs.readFileSync('work/reports/'+reference+'.json','utf8'))
    assert(base.signature&&data.signature)
    const changed=[]
    const a=data.rows,b=base.rows
    for(let i=0;i<Math.max(a.length,b.length);i++){
       if(JSON.stringify(a[i])===JSON.stringify(b[i]))continue
       const fields=[]
       for(let k of new Set([...Object.keys(a[i]?.fields||{}),...Object.keys(b[i]?.fields||{})])){
          if(JSON.stringify(a[i]?.fields[k])!==JSON.stringify(b[i]?.fields[k]))fields.push(k)
       }
       changed.push({i,name:a[i]?.name,old:b[i]?.name,fields,matrix:JSON.stringify(a[i]?.matrix)!==JSON.stringify(b[i]?.matrix)})
    }
    summary.check={reference,match:base.signature===data.signature,changed}
    console.log('match',summary.check.match,'changed',changed.length,JSON.stringify(changed.slice(0,5)))
 }
 fs.writeFileSync('work/reports/'+tag+'.json',JSON.stringify(summary))
 if(summary.check)assert(summary.check.match)
},{file:lab,init,width:mobile?393:1920,height:mobile?852:1080,mobile})
