// Read the actual glTF after export. Compare its posed vertex positions
// with the full-detail Golden Carp and its live deformation field. The last
// part of a loop blends time, exactly as specified in dev/brocadebake.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),es=require('esbuild')
const opt=k=>process.argv.includes('--'+k)
const full=opt('long')
const root=process.env.MODEL_DIR||'production/Models'
const src=`import {scaledCarp} from './src/silverscale'
import {brocadePose,duration} from './dev/brocadebake'
const base=scaledCarp(4,0)
base.scale(1.856,1.856,1.856)
export {base,brocadePose,duration}`
const pack={}
Function('module',es.buildSync({stdin:{contents:src,resolveDir:process.cwd()},platform:'node',format:'cjs',bundle:true,write:false,loader:{'.skin':'binary','.png':'dataurl'},define:{__DEBUG__:'true'}}).outputFiles[0].text)(pack)
const {base,brocadePose,duration}=pack.exports
async function main(){
 const T=await import('three'),{GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
 const file=path.join(root,'GoldenCarp.glb')
 const raw=fs.readFileSync(file)
 const gltf=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'')
 const scene=gltf.scene,clip=gltf.animations[0]
 let fish
 scene.traverse(o=>{if(o.isMesh)fish=o})
 assert(fish&&clip&&Math.abs(clip.duration-duration)<1e-5)
 const mixer=new T.AnimationMixer(scene),act=mixer.clipAction(clip)
 act.play()
 const pos=base.attributes.position,id=base.attributes.atlas,total=pos.count,step=full?1:29
 const q=new T.Vector3(),point=q.clone(),ref=q.clone()
 assert.equal(fish.geometry.attributes.position.count,total)
 assert.equal(fish.geometry.index.count,base.index.count)
 const summary={frames:0,checks:0,peak:0,sum:0,plain:0,plainPeak:0,kind:{},seam:0,at:[],count:total,triangles:base.index.count/3,morphs:fish.morphTargetInfluences.length,videoSeconds:clip.duration}
 let offset=0
 const N=full?165:93
 for(let i=0;i<=N;i++){
    const u=i===N?.99999994:i/N
    mixer.setTime(clip.duration*u);scene.updateMatrixWorld(true)
    const all=i===0||i===N||i===Math.floor(N*.333)||i===Math.floor(N*.718)
    for(let k=all?0:i%step;k<total;k+=all?1:step){
       const part=id.getX(k)
       point.fromBufferAttribute(pos,k)
       fish.getVertexPosition(k,q).applyMatrix4(fish.matrixWorld)
       brocadePose(point,part,u,1.856,ref)
       const mm=1000*q.distanceTo(ref)
       assert(Number.isFinite(mm))
       summary.checks++;summary.sum+=mm
       if(mm>summary.peak){summary.peak=mm;summary.at=[i,u,k,part]}
       if(u<=.746){summary.plain++;summary.plainPeak=Math.max(summary.plainPeak,mm)}
       summary.kind[part]=Math.max(summary.kind[part]||0,mm)
       if(i===N){
          brocadePose(point,part,0,1.856,ref)
          summary.seam=Math.max(summary.seam,1000*q.distanceTo(ref))
       }
    }
    summary.frames++
 }
 summary.mean=summary.sum/summary.checks
 delete summary.sum
 console.log('millimetres',JSON.stringify(summary))
 fs.mkdirSync('work/reports',{recursive:true})
 const name=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'brocadeglb'
 fs.writeFileSync('work/reports/'+name+'.json',JSON.stringify(summary,null,2))
 if(opt('check'))assert(summary.peak<.7&&summary.seam<.01&&summary.mean<.067)
}
main().catch(e=>{console.error(e);process.exitCode=1})
