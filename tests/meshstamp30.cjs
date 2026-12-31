// Reproducibility check for construction-only optimizations. Fixed game
// time. Include draw-cell, collision and LOD geometry, including morphs.
'use strict'
const assert=require('node:assert/strict'),fs=require('fs')
const mobile=process.argv.includes('--mobile')
const [tag,other]=process.argv.slice(2).filter(x=>!x.startsWith('--'))
const report=name=>'work/reports/'+name+(mobile?'-m':'')+'-layout.json'
require('./browser.cjs')(async p=>{
 const read=await p.evaluate(async()=>{
   const {w}=dev
   const rows=[],seen=new Map(),memo=new Map(),todo=[]
   let bytes=0
   const stamp=async data=>{
      if(memo.has(data))return memo.get(data)
      const result=await crypto.subtle.digest('SHA-256',data)
      const h=Array.from(new Uint8Array(result),x=>x.toString(16).padStart(2,'0')).join('')
      memo.set(data,h);bytes+=data.byteLength
      return h
   }
   const add=(g,id)=>{
      if(!g||seen.has(g))return
      seen.set(g,rows.length)
      const value={id,data:{}}
      rows.push(value)
      const list={...g.attributes,index:g.index}
      for(const [k,group] of Object.entries(g.morphAttributes))group.forEach((v,i)=>list['morph-'+k+'-'+i]=v)
      todo.push({list,value})
   }
   w.scene.traverse(o=>{
       let path=''
       for(let v=o;v;v=v.parent)if(v.name)path=v.name+'/'+path
       add(o.geometry,path||'scene')
   })
   for(const {geometry:g}of w.masonry)add(g,'masonry')
   for(const {full,far,o,range}of w.ranges){add(full,'near/'+o.name);add(far,'far/'+range+'/'+o.name)}
   for(const {value,list}of todo){
      for(const [k,a]of Object.entries(list))if(a){
         const data=a.array||a.data.array
         value.data[k]=[data.length,a.itemSize,data.constructor.name,await stamp(data)]
      }
   }
   return {rows,bytes,collision:w.collision.stats}
 })
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync(report(tag),JSON.stringify(read))
 console.log(tag,read.rows.length,read.bytes,read.collision)
 if(!other)return
 const baseline=JSON.parse(fs.readFileSync(report(other)))
 assert.deepEqual(baseline.collision,read.collision)
 assert.equal(read.rows.length,baseline.rows.length)
 let changed=[]
 for(const [i,a]of read.rows.entries()){
    const b=baseline.rows[i]
    assert.equal(a.id,b.id)
    const fields=[...new Set([...Object.keys(a.data),...Object.keys(b.data)])]
    const delta=fields.filter(k=>JSON.stringify(a.data[k])!==JSON.stringify(b.data[k]))
    if(delta.length)changed.push([i,a.id,delta])
 }
 console.log(changed.length,'different meshes',changed.slice(0,9))
 fs.writeFileSync(report(tag).replace('-layout','-change'),JSON.stringify(changed))
 if(process.argv.includes('--check'))assert.equal(changed.length,0)
},{width:mobile?393:1440,height:mobile?852:810,mobile})
