'use strict'
// Assess the individual wire in isolation, then against the central
// body. Weld only the coincident vertices, including the UV seam. The
// first pen point need not be a tip or the end of the last stroke.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),es=require('esbuild')
const samples=require('./stargifts35.cjs'),{scan,load}=require('./incense34.cjs'),{precompute,pairs}=require('./movingclearance30.cjs')
const {T,starParts,sealProfile}=load({base:'T',starcase:'starParts,sealProfile'})
const before=process.argv.find(s=>s.startsWith('--reference='))?.slice(12)
const id=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'engrave35'
const mod={}
Function('module','require',es.buildSync({stdin:{contents:"export {handwriting} from './heartseal';export {imageOfDipper} from './jadepole'",resolveDir:path.resolve(before||'.','src')},format:'cjs',bundle:true,platform:'node',write:false,external:['three'],define:{__DEBUG__:'true'}}).outputFiles[0].text)(mod,require)
const {handwriting,imageOfDipper}=mod.exports
const A=new T.Vector3(),B=A.clone(),C=A.clone(),D=A.clone(),Q=A.clone(),I=new T.Matrix4()
const report=[]
const sweep=process.argv.includes('--sweep'),stressed=process.argv.includes('--stress')
const figures=require('./brush35.cjs')
const seed=+(process.argv.find(q=>q.startsWith('--seed='))?.slice(7)||2018993)
const extra=sweep?[...figures(false,seed),...(stressed?figures(true,seed):[])]:[]
for(let low of [false,true]){
 const disc=starParts(low).disc
 const central=precompute(disc)
 for(let m of [...samples,{label:'initial',mark:null},{label:'dipper',mark:imageOfDipper()},...extra]){
    const g=handwriting(m.mark,low),P=g.attributes.position,N=g.attributes.normal,idx=g.index.array
    const topology=scan(g)
    const wire=precompute(g),seams=new Map(),key=[],face=(i)=>Math.floor(i/(low?before?24:30:42))
    let reverse=0,minDot=1,minHeight=1,flat=0
    for(let i=0;i<P.count;i++){
       A.fromBufferAttribute(P,i)
       const k=A.toArray().map(n=>Math.round(n*1e6)).join('/')
       if(!seams.has(k))seams.set(k,seams.size)
       key.push(seams.get(k))
       minHeight=Math.min(minHeight,A.z-sealProfile(Math.hypot(A.x,A.y)))
    }
    for(let i=0;i<idx.length;i+=3){
       A.fromBufferAttribute(P,idx[i]);B.fromBufferAttribute(P,idx[i+1]);C.fromBufferAttribute(P,idx[i+2])
       const normal=D.crossVectors(B.sub(A),C.sub(A))
       if(normal.lengthSq()<1e-19)flat++
       Q.set(0,0,0)
       for(let j=0;j<3;j++)Q.add(A.fromBufferAttribute(N,idx[i+j]))
       const dot=normal.normalize().dot(Q.normalize())
       if(dot<0)reverse++;minDot=Math.min(dot,minDot)
    }
    let far=0,tips=0,turn=0
    const folded=pairs(wire,I,wire,I,(u,v)=>{
       if(v.idx<=u.idx)return true
       for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(key[idx[u.idx+i]]===key[idx[v.idx+j]])return true
       return false
    },65536)
    const gap=pairs(central,I,wire,I)
    for(let [u,v] of folded.where){
       if(face(v)>=(low?before?58:96:144))tips++
       else if(face(v)-face(u)>7)far++
       else turn++
    }
    const item={label:m.label,low,topology,minHeight,minDot,flat,reverse,far,turn,tips,all:folded.hits,disc:gap.hits,first:folded.where.slice(0,8)}
    report.push(item)
    if(!sweep||item.all||item.reverse||item.disc)console.log(m.label,+low,topology.faces,topology.unpaired,topology.chi,reverse,far,turn,tips,gap.hits,+minHeight.toFixed(6))
 }
}
console.log('poses',report.length,'bad',report.filter(u=>u.all||u.reverse||u.disc||u.minHeight<=0||u.flat).length,'cases',extra.length)
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/'+id+'.json',JSON.stringify(report))
if(process.argv.includes('--check')){
 for(let {topology:t,reverse,flat,all,disc,minHeight} of report)assert.deepEqual([t.unpaired,t.badWinding,t.components,t.chi,reverse,flat,all,disc,minHeight>0],[0,0,1,2,0,0,0,0,true])
}
