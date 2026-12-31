const es=require('esbuild'),T=require('three'),assert=require('node:assert/strict')
const {triangles,split}=require('./meshquality.cjs'),{pairs,precompute}=require('./movingclearance30.cjs')
const {contents}= {contents:`
import {rhizome,moonClay} from './src/moonstem'
import {corolla} from './src/moonpetal'
import {Batch} from './src/base'
globalThis.moonShapes={rhizome,moonClay,corolla,Batch}
`}
Function(es.buildSync({stdin:{contents,resolveDir:process.cwd()},bundle:true,platform:'node',write:false,define:{__DEBUG__:'true'}}).outputFiles[0].text)()
const {rhizome,moonClay,corolla,Batch}=moonShapes
const I=new T.Matrix4(),long=process.argv.includes('--long'),check=process.argv.includes('--check')
const fail=[]
function part(geo,i,j){
 const list=triangles(geo,[i,j])
 return {node:split(list),triangles:list.length}
}
for(let seed of [3571,7253])for(let small of [false,true]){
 const b=new Batch(),p=new Batch(),d=new Batch()
 p.detail=d
 moonClay(p,0,0,0,seed)
 const list=rhizome(b,seed,small),ranges=[],a=corolla(list,0,small,ranges),g=corolla(list,.531,small),h=corolla(list,1,small),cur=a.clone()
 const q={seed,small,petals:cur.index.count/3,leaves:b.faces/3,other:0,rim:0}
 for(let geo of [b.geo(),p.geo(),d.geo(),a,g,h]){
   for(let v of ['position','normal','color','uv'])assert(geo.attributes[v].array.every(Number.isFinite),v)
 }
 const ring=precompute(p.geo()),leaves=precompute(b.geo()),swingleaf=long?8:2
 for(let i=0;i<=swingleaf;i++){
    const x=.0071*Math.cos(Math.PI*i/swingleaf),z=.043*Math.cos(i*Math.PI*2/swingleaf)
    const rotation=new T.Matrix4().makeRotationFromEuler(new T.Euler(x,.019*Math.sin(i*5.5),z)).setPosition(.317*z,0,-.317*x)
    const hit=pairs(leaves,rotation,ring,I,(a,b)=>b.idx>=18*72*6)
    if(hit.hits&&!q.rim)q.trace=hit.where
    q.rim+=hit.hits
 }
 const k=long?12:2,fields=['position','normal']
 for(let i=0;i<=k;i++){
    const t=i/k,j=t<=.5?2*t:2*t-1
    for(let name of fields){
       const out=cur.attributes[name].array,from=(t<=.5?a:g).attributes[name].array,dst=(t<=.5?g:h).attributes[name].array
       assert.equal(out.length,dst.length)
       for(let u=0;u<out.length;u++)out[u]=from[u]+(dst[u]-from[u])*j
    }
    const heads=list.map((_,u)=>part(cur,ranges[u],ranges[u+1]))
    for(let k=0;k<heads.length;k++)for(let n=k+1;n<heads.length;n++){
       const hit=pairs(heads[k],I,heads[n],I)
       if(hit.hits&&!q.other)q.overlap=[i,k,n,hit.where]
       q.other+=hit.hits
    }
 }
 if(q.rim||q.other)fail.push([seed,small])
 console.log(JSON.stringify(q))
}
if(check)assert.deepEqual(fail,[])
