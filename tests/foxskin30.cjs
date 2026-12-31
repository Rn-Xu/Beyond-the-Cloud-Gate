'use strict'
const es=require('esbuild'),fs=require('fs'),T=require('three')
const {inspect}=require('./meshquality.cjs')
const low=process.argv.includes('--mobile'),long=process.argv.includes('--long'),lo=process.argv.includes('--far')
const code=`import {T} from './src/base'
import {spiritFox} from './src/bai'
const rig=spiritFox(new T.Scene(),${low})
globalThis.foxCheck=rig`
Function(es.buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,platform:'node',write:false,loader:{'.skin':'binary'},define:{__DEBUG__:'true'}}).outputFiles[0].text)()
const {rig,root,pose}=globalThis.foxCheck,{skin}=rig
const g=skin.geometry,pts=g.attributes.position
const frames=long?96:18
const xyz=pts.clone(),point=new T.Vector3()
const idx=g.index.array,P=pts.array,Q=xyz.array
const tmp=[]
const reduced=fs.readFileSync('assets/yuebaiLOD.skin')
const mesh=new T.BufferGeometry()
mesh.setAttribute('position',xyz)
for(let k of [-1,0,1]){
  if(k>=0&&!lo)continue
  const tri=[]
  for(let j=0;j<idx.length;j+=3){
     const ids=[idx[j],idx[j+1],idx[j+2]].map(x=>k<0?x:reduced.readUInt16LE(8+2*(x+k*pts.count)))
     if(ids[0]===ids[1]||ids[1]===ids[2]||ids[0]===ids[2])continue
     tri.push(...ids)
  }
  tmp.push(tri)
}
const pairs=[]
const length=(arr,i,j)=>(arr[i]-arr[j])**2+(arr[i+1]-arr[j+1])**2+(arr[i+2]-arr[j+2])**2
for(let i=0;i<idx.length;i+=3)for(let j=0;j<3;j++){
   const a=3*idx[i+j],b=3*idx[i+(j+1)%3]
   if(a<b)pairs.push(a,b,1/length(P,a,b))
}
let peak=0,lowRate=10,maximum=0,minimum=1,contacts=0,samples=0
for(let k=0;k<frames;k++){
 const t=(k+.521)*2*Math.PI/(frames-2),flight=k>=frames-2?0:1
 const params={look:k%2?.841:-.841,tilt:k%2?.413:-.178,run:t,bound:flight*Math.sin(t),flight}
 pose(k*.191,params)
 root.updateMatrixWorld(true);rig.skeleton.update()
 const feet=[10,10,10,10]
 for(let j=0;j<pts.count;j++){
    skin.getVertexPosition(j,point).toArray(Q,j*3)
    if(!flight&&P[j*3+1]<.022){
       const leg=(P[j*3]<0?0:2)+(P[j*3+2]<0?0:1)
       feet[leg]=Math.min(feet[leg],Q[j*3+1])
    }
 }
 if(!flight){maximum=Math.max(maximum,...feet);minimum=Math.min(minimum,...feet)}
 for(let i=0;i<pairs.length;i+=3){
    const d=length(Q,pairs[i],pairs[i+1])*pairs[i+2]
    peak=Math.max(d,peak);lowRate=Math.min(d,lowRate)
 }
 if(!(k%(long?6:4))||!flight){
   for(let [i,tri] of tmp.entries()){
      mesh.setIndex(tri);mesh.computeVertexNormals()
      const {hits}=inspect('Yuebai '+k+' / '+i,mesh)
      contacts+=hits;samples++
   }
 }
}
const stats={frames,samples,contacts,minRatio:Math.sqrt(lowRate),maxRatio:Math.sqrt(peak),maximum,minimum}
console.log(JSON.stringify(stats))
if(process.argv.includes('--check')&&(peak>4.25||lowRate<.121||maximum>.0012||minimum<-.000045||contacts))process.exitCode=1
