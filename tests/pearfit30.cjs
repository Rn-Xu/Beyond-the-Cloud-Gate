// Resolve the first contact at 5 μm increments against the actual fruit,
// wicker and leaf meshes, no renderer, approximate ellipsoids or gravity.
const es=require('esbuild'),assert=require('node:assert/strict')
const src=`
import * as T from 'three'
import {Batch} from './src/base'
import {pear,basketLoad,putFruit,fruitBasket,ripe} from './src/mountainpear'
globalThis.g={T,Batch,pear,basketLoad,putFruit,fruitBasket,ripe}
`
const code=es.buildSync({stdin:{contents:src,resolveDir:process.cwd()},bundle:true,write:false,loader:{'.skin':'binary'},platform:'node',define:{__DEBUG__:'true'}})
Function(code.outputFiles[0].text)()
const namespace={}
Function('window',require('./contact-grid.cjs'))(namespace)
const {T,Batch,pear,basketLoad,putFruit,fruitBasket,ripe}=globalThis.g
const grid=namespace.inspectContacts(T)
const basket=new Batch()
basket.contact=()=>{}
const compact=process.argv.includes('--compact')
const tag=process.argv.find(s=>s.startsWith('--label='))?.slice(8)
const samples=[]
fruitBasket(basket,false,compact)
const base=new T.Mesh(basket.geo())
base.name='tray'
const actual=[base],lab=process.argv.includes('--settle')
const hs=[]
for(let q of [...basketLoad(),{seed:9,h:ripe}]){
 let a=new Batch()
 if(q.seed===9)pear(a);else putFruit(a,{...q,h:0})
 const item=new T.Mesh(a.geo()),p=q.h
 item.name='pear-'+q.seed
 item.rotation.y=q.seed===9?(Math.PI*.5-.138):0
 function hit(y){
    item.position.y=y
    item.updateMatrixWorld(true)
    return grid.intersect([item],actual)
 }
 let h=q.seed>=53||q.seed===9?.29:.184
 for(;h>.041;h-=.0005)if(hit(h))break
 const support=hit(h)
 let lo=h,hi=h+.0005
 for(let i=0;i<9;i++){
    const y=(lo+hi)*.5
    if(hit(y))lo=y;else hi=y
 }
 h=Math.ceil(hi*2e5)*.000005
 const intersect=hit(p)
 console.log(q.seed,h.toFixed(5),'on',support?.b,support?.tri,'gap mm',+((p-h)*1000).toFixed(4),intersect?.b||'clear')
 samples.push({seed:q.seed,support:support?.b,face:support?.tri,rest:h,placed:p,offset:p-h,hit:intersect?.b||null})
 assert(support)
 if(!lab){assert(!intersect);assert(Math.abs(h-p)<.00002)}
 if(lab)hit(h)
 hs.push(+h.toFixed(6))
 actual.push(item)
}
console.log(hs.join(','),grid.pairs)
if(tag){
 assert(!lab&&/^[a-zA-Z0-9_-]+$/.test(tag)&&samples.length===11)
 const fs=require('node:fs'),hash=f=>require('node:crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex')
 const inputs=[__filename,'tests/contact-grid.cjs','src/mountainpear.js','src/orchardcarving.js']
 const sources=Object.fromEntries(inputs.map((s,i)=>[i?s:'tests/pearfit30.cjs',hash(s)]))
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/'+tag+'.json',JSON.stringify({compact,samples,pairs:grid.pairs,sources}),{flag:'wx'})
}
