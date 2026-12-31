'use strict'
// Compare the actual GLB's two independently animated draw meshes during
// playback. The facial openings and their matching tube rims must use the
// same motion even through the crossfade that closes the animation loop.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const rig=require('./kunrig.cjs')(false)
async function main(){
 const T=await import('three'),{GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
 const dir=process.env.MODEL_DIR||'production/Models'
 const raw=fs.readFileSync(path.join(dir,'Kun.glb'))
 const g=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'')
 const scene=g.scene,clip=g.animations[0],mix=new T.AnimationMixer(scene)
 const source=label=>rig.part(label).geometry
 function body(label){
    const base=source(label).attributes.position
    const all=[]
    scene.traverse(o=>{
       if(!o.isMesh||o.geometry.attributes.position.count!==base.count)return
       const att=o.geometry.attributes.position
       if(att.array.every((x,k)=>Math.abs(x-base.array[k])<1e-6))all.push(o)
    })
    assert.equal(all.length,1,label)
    return all[0]
 }
 const head=body('云脊'),feel=body('含光须')
 mix.clipAction(clip).play()
 const p=new T.Vector3(),r=p.clone(),rest=p.clone(),a=p.clone(),norm=p.clone()
 const n=process.argv.includes('--long')?1201:181
 let max=0,normal=0,swing=0,samples=0,where=null
 function direction(o,id,q){
    const {attributes,morphAttributes}=o.geometry
    q.fromBufferAttribute(attributes.normal,id)
    morphAttributes.normal?.forEach((field,k)=>q.addScaledVector(a.fromBufferAttribute(field,id),o.morphTargetInfluences[k]))
    return q.normalize()
 }
 for(let frame=0;frame<n;frame++){
    const t=frame*clip.duration/(n-1)
    mix.setTime(t);scene.updateMatrixWorld(true)
    for(const port of rig.root.userData.ports){
       for(let i=0;i<=port.hull.length;i++){
          const x=port.hull[i%port.hull.length],y=port.first+i
          head.getVertexPosition(x,p);p.applyMatrix4(head.matrixWorld)
          feel.getVertexPosition(y,r);r.applyMatrix4(feel.matrixWorld)
          const gap=p.distanceTo(r)
          if(!Number.isFinite(gap))throw Error('non-finite seam')
          if(gap>max){max=gap;where={t,x,y}}
          normal=Math.max(normal,direction(head,x,norm).distanceTo(direction(feel,y,p)))
          samples++
       }
       feel.getVertexPosition(port.first+(port.rows-2)*(port.hull.length+1),r)
       swing=Math.max(swing,r.distanceTo(rest.fromBufferAttribute(feel.geometry.attributes.position,port.first+(port.rows-2)*(port.hull.length+1))))
    }
 }
 console.log(JSON.stringify({frames:n,seconds:clip.duration,samples,max,normal,swing,where}))
 if(process.argv.includes('--check'))assert(max<.00001&&normal<.0002&&swing>.125)
}
main().catch(e=>{console.error(e);process.exitCode=1})
