'use strict'
// Check actual triangles, including the inner face of the woven bands.
// Model coordinates are in metres and the contact solver is the same
// independent triangle test used by the fruit stacking check.
const fs=require('node:fs'),assert=require('node:assert/strict')
const es=require('esbuild'),crypto=require('crypto')
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const source=`
import {T,Batch} from './src/base'
import {crock,willow} from './src/orchardcarving'
import {pear,fruitBasket,basketLoad,ripe} from './src/mountainpear'
import {warming} from './src/keepertea'
globalThis.testObjects={T,Batch,warming,pear,willow,crock,fruitBasket,basketLoad,ripe}`
const test=es.buildSync({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,loader:{'.skin':'binary'},platform:'node',define:{__DEBUG__:'true'}})
Function(test.outputFiles[0].text)()
const {T,Batch,warming,willow,pear,crock,fruitBasket,basketLoad,ripe}=globalThis.testObjects
const env={}
Function('window',require('./contact-grid.cjs'))(env)
const grid=env.inspectContacts(T)
const tag=process.argv.find(s=>s.startsWith('--label='))?.slice(8)
if(tag)assert(/^[A-Za-z0-9_-]+$/.test(tag))
const result={driver:hash(__filename),contacts:hash('tests/contact-grid.cjs'),meshes:hash('src/orchardcarving.js'),
    burner:hash('src/keepertea.js'),stand:hash('src/mountainpear.js'),offsets:[...basketLoad().map(v=>v.h),ripe],triangles:{},weave:{},relief:{},pits:{},errors:[]}
const grow=(name,build)=>{
 const b=new Batch();b.contact=()=>{}
 build(b)
 const g=b.geo(),tri=g.index.array,pos=g.attributes.position.array
 result.triangles[name]=tri.length/3
 assert(pos.every(Number.isFinite)&&g.attributes.normal.array.every(Number.isFinite))
 let first=0
 return b.starts.map((start,n)=>{
   const end=b.starts[n+1]??pos.length/3
   let last=first
   while(last<tri.length&&tri[last]<end)last+=3
   assert(last>first&&last<=tri.length)
   const part=new T.BufferGeometry()
   part.setAttribute('position',new T.BufferAttribute(pos.slice(3*start,end*3),3))
   const idx=Array.from(tri.slice(first,last),v=>v-start)
   assert(idx.every(i=>i>=0&&i<end-start))
   part.setIndex(idx)
   first=last
   const o=new T.Mesh(part)
   o.name=name+n
   return o
 })
}
const get=(a,i)=>new T.Vector3().fromBufferAttribute(a.geometry.attributes.position,i)
const compact=process.argv.includes('--compact');result.compact=compact
const basket=grow('basket',b=>willow(b,compact)),stakes=basket.slice(1,33),ribbons=basket.slice(33,40)
assert.equal(ribbons.length,7)
assert.equal(stakes.length,32)
let separation=0,clear=0,lo=1,hi=0,joints=0,across=0
for(let [j,b]of ribbons.entries()){
 const step=compact?4:6,stride=step*stakes.length+1
 assert.equal(b.geometry.attributes.position.count,9*stride)
 for(let k=0;k<9;k++){
    separation=Math.max(separation,get(b,stride*k).distanceTo(get(b,stride*k+stride-1)))
    joints++
 }
 for(let i=0;i<stride;i++)separation=Math.max(separation,get(b,i).distanceTo(get(b,i+8*stride)))
 for(let [s,p]of stakes.entries()){
    const relative=q=>{
       const v=get(b,step*s+stride*q)
       return Math.hypot(v.x,v.z)-(.152+.079*(v.y-.023)/.114)
    }
    const d=.5*(relative(1)+relative(6))*((s+j)%2?-1:1)
    lo=Math.min(lo,d);hi=Math.max(hi,d)
    if(d>.00672&&d<.00694)across++
    const m=grid.intersect([b],[p])
    if(m)result.errors.push(['stake',j,s,m]);else clear++
 }
 for(let i=0;i<j;i++)if(grid.intersect([ribbons[i]],[b]))result.errors.push(['band',i,j])
}
const rim=grid.intersect([basket[41]],[basket[42]])
if(!rim)result.errors.push(['binding'])
result.weave={stakes:stakes.length,rows:ribbons.length,aligned:across,separate:clear,lower:lo,upper:hi,joints,seamGap:separation,binding:!!rim}
const jar=grow('pot',crock)
let anchored=0,checked=0
for(let j=0;j<8;j++)for(let k of [0,1]){
 const item=jar[1+3*j+k]
 assert.equal(item.geometry.attributes.position.count,51)
 checked++
 if(grid.intersect([jar[0]],[item]))anchored++
 else result.errors.push(['leaf',j,k])
}
result.relief={checked,anchored}
// Seven rim beads, two crucible rests, two open handles with paired
// raised veins, a two-part lid vent and twenty incised lid sepals.
assert.equal(jar.length,60)
const jointsAt=[],burner=grow('burner',warming)
function bonded(label,a,list){
 const meet=grid.intersect([a],list)
 jointsAt.push({label,joined:!!meet,from:a.name,to:meet?.b||null})
 if(!meet)result.errors.push(['pot',label])
}
function part(item,a,z){
 const small=new T.BufferGeometry()
 small.setAttribute('position',item.geometry.attributes.position)
 small.setIndex(Array.from(item.geometry.index.array.slice(a,z)))
 const obj=new T.Mesh(small)
 obj.name=item.name+'-'+a
 return obj
}
for(let i=25;i<32;i++)bonded('band'+i,jar[i],[jar[0]])
for(let i=0;i<2;i++){
 bonded('foot'+i,jar[32+i],[jar[0]])
 bonded('rest'+i,jar[32+i],[burner[2]])
 const handle=jar[34+i],size=handle.geometry.index.count
 assert.equal(size,36*14*6)
 for(const j of [0,1]){
    const section=part(handle,size*j/2,size*(j+1)/2)
    bonded('lug'+i+'-'+j,section,[jar[0]])
 }
 bonded('ridge'+i,jar[36+i],[handle])
}
bonded('vent',jar[38],[jar[0]])
bonded('throat',jar[39],[jar[38],jar[0]])
for(let i=40;i<60;i++)bonded('sepal'+i,jar[i],[jar[0]])
result.firing={joints:jointsAt.length,contacts:jointsAt}
const ripeModel=grow('fruit',b=>pear(b))
const [body,dots]=ripeModel,points=dots.geometry.attributes.position
assert(points.count>1000&&points.count%7===0)
let marks=0
for(let n=0;n<points.count;n+=7){
 const part=new T.BufferGeometry()
 part.setAttribute('position',new T.BufferAttribute(points.array.slice(3*n,3*n+21),3))
 part.setIndex(Array.from(dots.geometry.index.array.slice(18*n/7,18*n/7+18),i=>i-n))
 const mark=new T.Mesh(part)
 if(grid.intersect([body],[mark]))marks++
 else result.errors.push(['skin',n/7])
}
result.pits={points:points.count/7,anchored:marks}
const set=new Batch();set.contact=()=>{}
fruitBasket(set,true,compact)
result.triangles.loaded=set.geo().index.count/3
result.pairs=grid.pairs
result.ok=!result.errors.length&&clear===224&&across===224&&separation<1e-6&&checked===16&&anchored===16&&marks===points.count/7
const {weave,triangles,relief,pits,pairs,ok}=result
console.log({weave,triangles,relief,pits,pairs,ok},'issues',result.errors.length,JSON.stringify(result.errors.slice(0,3)))
if(tag){
 fs.mkdirSync('work/reports',{recursive:true})
 fs.writeFileSync('work/reports/'+tag+'.json',JSON.stringify(result),{flag:'wx'})
}
assert(result.ok)
