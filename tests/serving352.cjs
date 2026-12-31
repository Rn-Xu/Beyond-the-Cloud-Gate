'use strict'
// Meter-scale support check. Probe each independent prop in both
// directions, using the real meshes, separately for both quality modes.
const fs=require('node:fs'),assert=require('node:assert/strict'),es=require('esbuild')
const source=`
import {T,Batch} from './src/base'
import {keeperCounter} from './src/mountainpear'
import {roots,slips} from './src/keeperink'
globalThis.api={T,Batch,keeperCounter,roots,slips}`
const pack=es.buildSync({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,loader:{'.skin':'binary'},platform:'node',define:{__DEBUG__:'true'}})
Function(pack.outputFiles[0].text)()
const {T,Batch,keeperCounter,roots,slips}=globalThis.api
const env={}
Function('window',require('./contact-grid.cjs'))(env)
const grid=env.inspectContacts(T)
const tag=process.argv.find(s=>s.startsWith('--label='))?.slice(8)
const compact=process.argv.includes('--compact')
const hash=f=>require('crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex')
if(tag)assert(/^[A-Za-z0-9_-]+$/.test(tag))
const assembled=new Batch(),cuts=[]
assembled.contact=()=>{}
const begin=name=>cuts.push([name,assembled.n,assembled.faces])
keeperCounter(assembled,compact,begin)
begin('end')
let pieces={},labels=[]
for(let i=0;i<cuts.length-1;i++){
 const [key,a,x]=cuts[i],end=cuts[i+1][1],y=cuts[i+1][2]
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(assembled.a.slice(3*a,3*end),3))
 const idx=Array.from(assembled.i.slice(x,y),v=>v-a)
 assert(idx.every(j=>j>=0&&j<end-a))
 g.setIndex(idx)
 const t=new T.Mesh(g);t.name=key;pieces[key]=t
 if(/^(jar|store)/.test(key)){
    const id=Number(key.replace(/\D/g,'')),uv=assembled.uv
    const pixels=[]
    for(let j=a;j<end;j++)if(assembled.at[j]===slips){
       const X=uv[2*j],Y=uv[2*j+1]
       assert.equal(Math.floor(X*6),id%6)
       assert.equal(Math.floor(((1-Y)*1536-960)/144),Math.floor(id/6))
       pixels.push([X,Y])
    }
    assert(pixels.length>=21)
    labels.push({key,title:roots[id],vertices:pixels.length})
 }
}
const contact=(key,base,dy)=>{
 const obj=pieces[key]
 obj.position.y=dy
 obj.updateMatrixWorld(true)
 try{return !!grid.intersect([obj],[pieces[base]])}
 finally{obj.position.y=0;obj.updateMatrixWorld(true)}
}
const tolerance=.00012
const rest={mat:'table',basket:'mat',pot:'table',fan:'table',
  jar9:'table',jar3:'table',jar17:'table',jar23:'mat',store13:'shelf',store7:'shelf',store22:'shelf'}
const supports=[],overlap=[]
for(let [item,base]of Object.entries(rest)){
 const hovering=contact(item,base,-tolerance)
 const lifted=contact(item,base,tolerance)
 supports.push({item,base,below:hovering,above:lifted})
 if(!hovering||lifted)console.log(item,base,'down',hovering,'up',lifted)
}
const keys=Object.keys(pieces)
let compared=0
for(let i=0;i<keys.length;i++)for(let j=0;j<i;j++){
 const a=keys[i],b=keys[j]
 if(rest[a]===b||rest[b]===a||a==='braid'&&b==='mat'||a==='shelf'&&b==='table')continue
 compared++
 if(contact(a,b,0))overlap.push([a,b])
}
const sources=Object.fromEntries(['src/orchardcarving.js','src/mountainpear.js','src/keeperink.js','src/keepertea.js','src/keeperdesk.js','tests/contact-grid.cjs','tests/serving352.cjs'].map(f=>[f,hash(f)]))
const result={compact,sources,tolerance,keys,compared,supports,overlap,labels,triangles:assembled.faces/3,pairs:grid.pairs}
console.log('checked',compared,'independent pairs at rest and',supports.length,'supports at',tolerance,'overlap',overlap,labels.map(q=>q.title))
if(tag){
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/'+tag+'.json',JSON.stringify(result),{flag:'wx'})
}
assert(!overlap.length&&labels.length===7&&supports.every(v=>!v.above&&v.below))
