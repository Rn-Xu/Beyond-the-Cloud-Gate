'use strict'
// Smooth weights on the connected surface only. Front and rear knees
// can come close without weights diffusing between the two limbs.
const fs=require('fs'),es=require('esbuild'),path=require('path')
process.chdir(path.resolve(__dirname,'..'))
const code=`import {T} from './src/base'
import {whiteFox} from './src/bairig'
const rig=whiteFox(new T.Group(),true)
globalThis.binding={g:rig.skin.geometry,count:rig.bones.length}`
Function(es.buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,platform:'node',write:false,loader:{'.skin':'binary'},define:{__DEBUG__:'true'}}).outputFiles[0].text)()
const {g,count}=globalThis.binding,{position:pos,skinIndex:I,skinWeight:W}=g.attributes,L=pos.count
const idx=g.index.array
const edges=Array.from({length:L},()=>new Set())
const A=new Float32Array(L*count),B=A.slice()
for(let i=0;i<idx.length;i+=3)for(let k=0;k<3;k++){
   const a=idx[i+k],b=idx[i+(k+1)%3]
   edges[a].add(b);edges[b].add(a)
}
const offsets=new Uint32Array(L+1),list=[]
for(let i=0;i<L;i++){
   for(let k=0;k<4;k++)A[i*count+I.array[4*i+k]]+=W.array[i*4+k]
   for(let j of edges[i])list.push(j*count)
   offsets[i+1]=list.length
}
const high=+process.argv[2]||48
for(let j=0;j<high;j++){
   for(let i=0;i<L;i++){
      const y=pos.getY(i),u=Math.min(1,Math.max(0,(y-.198)*10.87))
      const effect=(.119+.766*u)*(1-Math.min(1,Math.max(0,(y-.625)*8.838)))
      const lo=offsets[i],hi=offsets[i+1]
      const k=i*count
      for(let a=0;a<count;a++){
         let n=0
         for(let b=lo;b<hi;b++)n+=A[list[b]+a]
         B[k+a]=A[k+a]+effect*(n/(hi-lo)-A[k+a])
      }
   }
   A.set(B)
}
const entries=Array.from({length:count},(_,i)=>i)
const out=Buffer.alloc(8*L)
let loss=0,peak=0
for(let i=0;i<L;i++){
   entries.sort((a,b)=>A[i*count+b]-A[i*count+a])
   let sum=0
   for(let j=0;j<4;j++)sum+=A[i*count+entries[j]]
   let total=255
   for(let j=3;j>=0;j--){
      const k=entries[j],n=j?Math.round(A[i*count+k]*255/sum):total
      out[i*8+j]=n?k:0;out[i*8+4+j]=n;total-=n
   }
   loss+=1-sum
   peak=Math.max(peak,1-sum)
}
console.log({vertices:L,loss:loss/L,peak})
fs.writeFileSync('assets/yuebaiRig.skin',out)
