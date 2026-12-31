const es=require('esbuild'),{cross,span,update}=require('./meshclearance30.cjs'),T=require('three')
const small=process.argv.includes('--mobile'),long=process.argv.includes('--long')
const code=`import {T} from './src/base';import {spiritFox} from './src/bai';globalThis.bai=spiritFox(new T.Scene(),${small})`
Function(es.buildSync({stdin:{contents:code,resolveDir:process.cwd()},write:false,bundle:true,platform:'node',loader:{'.skin':'binary'},define:{__DEBUG__:'true'}}).outputFiles[0].text)()
const {root,rig,pose,brush}=globalThis.bai
const count=long?128:24,stats={small,count,pairs:0,contacts:0,miss:0,high:0,minY:10,drift:0,peak:0}
const band=root.getObjectByName('月白 · 足钏')
const g=band.geometry,idx=g.index.array,n=small?28:48
const f=Array.from(g.partStarts||[])
const segments=Array.from({length:idx.length/3},(_,i)=>Math.min(idx[3*i],idx[3*i+1],idx[3*i+2]))
const shell=new T.BufferGeometry(),outer=Array.from(idx).filter((_,i)=>{
 const k=segments[i/3|0],part=f.filter(j=>j<=k).length-1
 const a=(k-f[part])/(n+1)
 return (part!==0&&part!==4)||a>=2&&a<13
})
shell.setIndex(outer)
const paws=new T.BufferGeometry(),H=rig.skin.geometry.attributes.position,J=rig.skin.geometry.index.array
const near=[]
for(let i=0;i<J.length;i+=3)if([0,1,2].some(j=>H.getZ(J[i+j])>.12&&H.getY(J[i+j])<.223))near.push(J[i],J[i+1],J[i+2])
paws.setIndex(near)
const P=new T.Vector3()
for(let k=0;k<count;k++){
 const t=1.33+k*.121,phase=k/(count-1)
 const hop=phase<.45?Math.sin(Math.PI*phase/.45):0
 const flight=phase>.451&&phase<.883?1:0,run=(phase-.45)/.433*Math.PI*2
 root.position.y=hop*.212
 if(phase>=.45)root.position.y=0
 root.rotation.z=.174*hop*Math.cos(Math.PI*phase/.45)
 const q={tilt:.378,look:Math.sin(k)*.856,bound:.311*hop+flight*Math.sin(run),step:hop,stepPhase:phase/.45*2*Math.PI-.869,flight,run}
 pose(t,q)
 root.updateMatrixWorld(true);rig.skeleton.update()
 const skin=update(rig.skin),buf=update(band)
 shell.setAttribute('position',buf.attributes.position)
 paws.setAttribute('position',skin.attributes.position)
 const {hits,pairs,where}=cross(shell,paws)
 stats.pairs+=pairs
 if(hits)stats.contacts++
 if(hits>stats.peak)Object.assign(stats,{peak:hits,where,k})
 if(!flight){
    const soles=[10,10,10,10]
    for(let i=0;i<H.count;i++){
       if(H.getY(i)>.107)continue
       P.fromBufferAttribute(skin.attributes.position,i)
       const j=(H.getX(i)>0?2:0)+(H.getZ(i)<0?1:0)
       soles[j]=Math.min(soles[j],P.y)
    }
    stats.minY=Math.min(stats.minY,...soles)
    if(!hop)stats.high=Math.max(stats.high,...soles)
 }
}
console.log(JSON.stringify({...stats,parts:f}))
if(process.argv.includes('--check')&&(stats.contacts||stats.minY<-.0005||stats.high>.001))process.exitCode=1
