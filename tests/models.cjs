const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const validator=require('gltf-validator')
process.chdir(path.resolve(__dirname,'..'))
;(async()=>{
 const T=await import('three')
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
 const loader=new GLTFLoader()
 for(let [key,duration] of Object.entries({Jiguang:0,Orrery:10,Lotus:8,TempleBell:9,SwordArray:6,SwordDragon:6})){
   const bytes=fs.readFileSync('production/Models/'+key+'.glb')
   const {issues}=await validator.validateBytes(bytes,{maxIssues:6})
   assert.equal(issues.numErrors+issues.numWarnings,0,key+JSON.stringify(issues.messages))
   const {scene,animations}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
   const objects=[],matrices=[]
   scene.traverse(o=>{
      if(!o.isMesh)return
      assert.ok(o.material.vertexColors)
      objects.push(o)
   })
   assert.ok(objects.length>=3)
   assert.equal(animations.length,duration?1:0)
   let mixer=null
   if(duration){
     assert.ok(Math.abs(animations[0].duration-duration)<.002)
     mixer=new T.AnimationMixer(scene);mixer.clipAction(animations[0]).play()
   }
   let sample=new T.Vector3(),travel=0,prev=new T.Vector3()
   const box=new T.Box3()
   for(const t of [0,duration*.125,duration*.18,duration*.39,duration*.61,duration*.86,duration-.002]){
     if(mixer)mixer.setTime(t)
     scene.updateMatrixWorld(true)
     for(let obj of objects){
       obj.skeleton?.update()
       const n=obj.geometry.attributes.position.count
       for(let i=0;i<n;i+=Math.max(1,Math.floor(n/1496))){
         obj.getVertexPosition(i,sample).applyMatrix4(obj.matrixWorld)
         assert.ok(Number.isFinite(sample.lengthSq())&&sample.length()<150)
         box.expandByPoint(sample)
       }
     }
     if(key==='SwordDragon'){
       const skins=objects.filter(x=>x.isSkinnedMesh)
       assert.equal(skins.length,3)
       const b=skins[0].skeleton.bones
       assert.equal(b.length,120)
       for(let i=2;i<b.length;i++)assert.ok(Math.abs(b[i].position.distanceTo(b[i-1].position)-84/118)<.001)
       assert.ok(scene.getObjectByName('Yuchen').position.distanceTo(b[1].position)<.001)
       if(t)travel+=prev.distanceTo(b[117].position)
       prev.copy(b[117].position)
     }
     if(duration)matrices.push(JSON.stringify(objects.map(o=>o.matrixWorld.toArray())))
   }
   if(duration)assert.ok(matrices[0]!==matrices[1])
   if(key==='Lotus'){
      const dew=scene.getObjectByName('Golden_dew')
      assert.ok(dew&&box.max.y>2.7&&box.max.x>1.33,JSON.stringify({name:dew?.name,bounds:box.max}))
      mixer.setTime(0);const height=dew.position.y
      mixer.setTime(1.4);assert.ok(dew.position.y>height+.65)
      mixer.setTime(7.999);assert.ok(Math.abs(dew.position.y-height)<.003)
   }
   if(key==='SwordDragon')assert.ok(travel>2&&box.max.z>43&&box.min.z<-4)
   console.log(key,'validated ·',objects.length,'meshes,',duration,'s, XYZ bounds',box.getSize(new T.Vector3()).toArray().map(x=>x.toFixed(2)).join(' × '))
 }
})()
