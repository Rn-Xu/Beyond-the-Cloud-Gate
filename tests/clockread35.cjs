// Round trip the public GLB form rather than reading the original typed
// arrays back from the exporter. Compare all animation keys in the carrier
// frame. LED glows, journal state and shaders are not part of the GLB.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const {models,assembly}=require('../dev/clockhouse35.cjs')
const T=require('three')
const dir='production/Axis/'
// GLTFLoader uses browser ImageBitmap APIs for embedded textures.
// Decode the one authorised local PNG in Node and check its bytes too.
// WebGL sampling and disposal are checked in the browser test.
globalThis.self=globalThis
globalThis.createImageBitmap=async blob=>{
 const file=Buffer.from(await blob.arrayBuffer())
 assert(file.equals(fs.readFileSync('assets/guihua35.png')))
 const width=file.readUInt32BE(16),height=file.readUInt32BE(20)
 const data=require('node:child_process').execFileSync(require('@ffmpeg-installer/ffmpeg').path,[
    '-loglevel','error','-i','pipe:0','-frames:v','1','-pix_fmt','rgba','-f','rawvideo','pipe:1'
 ],{input:file,windowsHide:true,maxBuffer:width*height*5})
 assert.equal(data.length,width*height*4)
 return {width,height,data,close(){}}
}
async function check(){
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
 const report=[]
 const records=JSON.parse(fs.readFileSync(dir+'模型记录.json','utf8')).records
 for(let [index,[id]]of models.entries())for(let compact of [false,true]){
   const source=assembly(compact,index)
   const file=id+(compact?'-compact':'')+'.glb'
   const binary=fs.readFileSync(dir+file)
   const data=records.find(q=>q.name===file)
   assert.equal(data.sha256,crypto.createHash('sha256').update(binary).digest('hex'))
   const {scene,animations,parser}=await new GLTFLoader().parseAsync(binary.buffer.slice(binary.byteOffset,binary.byteOffset+binary.byteLength),'')
   let limit=0,poses=0,count=0,vectors=0
   const nodes=new Map()
   scene.traverse(o=>{
      const key=parser.associations.get(o)?.nodes
      if(key!==undefined)nodes.set(key,o)
      if(o.isMesh)count+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3
   })
   assert.equal(count,data.total)
   assert.equal(nodes.size,source.result.length+1)
   let mixer,steps=0,rate=1,wave
   const water=new Map()
   if(source.track?.morph){
      wave={samples:0,fields:0,peak:0,skew:0,uv:0,pixels:0}
      for(let [i,{g}] of source.result.entries()){
         const dst=nodes.get(i+1),G=dst.geometry
         const src=g.index.array,idx=G.index.array,record=new Map()
         assert.equal(idx.length,src.length)
         for(let k=0;k<src.length;k++){
            if(record.has(src[k]))assert.equal(record.get(src[k]),idx[k])
            record.set(src[k],idx[k])
         }
         if(!i){
            const tex=dst.material.map,uv=g.attributes.uv,t=G.attributes.uv
            assert.equal(tex.flipY,false)
            assert.equal(tex.wrapT,T.ClampToEdgeWrapping)
            wave.pixels=tex.image.width*tex.image.height
            for(let [a,b]of record)wave.uv=Math.max(wave.uv,Math.abs(uv.getX(a)-t.getX(b)),Math.abs(1-uv.getY(a)-t.getY(b)))
         }else water.set(i+1,record)
      }
   }
   if(source.track){
      assert.equal(animations.length,1)
      mixer=new T.AnimationMixer(scene)
      const action=mixer.clipAction(animations[0])
      action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play()
      rate=source.track.rate
      steps=source.track.duration*rate
   }
   const M=new T.Matrix4(),m=new T.Matrix4()
   for(let j=0;j<=steps;j++){
      if(source.track){
         source.track.step(j/rate,j)
         mixer.setTime(j/rate)
      }
      scene.updateMatrixWorld(true)
      if(wave){
         const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3()
         for(let [k,record] of water.entries()){
            const dst=nodes.get(k),G=dst.geometry,W=dst.morphTargetInfluences
            const src=source.result[k-1].g
            const active=W.map((v,i)=>[v,i]).filter(([v])=>v!==0)
            for(let [a,b]of record){
               for(let key of ['position','normal']){
                  A.fromBufferAttribute(src.attributes[key],a)
                  B.fromBufferAttribute(G.attributes[key],b)
                  for(let [v,i]of active)B.addScaledVector(C.fromBufferAttribute(G.morphAttributes[key][i],b),v)
                  if(key==='position')wave.peak=Math.max(wave.peak,A.distanceTo(B))
                  else wave.skew=Math.max(wave.skew,A.normalize().distanceTo(B.normalize()))
               }
               wave.samples++
            }
            wave.fields++
         }
      }
      const transforms=[]
      for(let [i,{source:o,parent}]of source.result.entries()){
         const a=nodes.get(i+1)
         M.identity()
         if(o)M.compose(o.position,o.quaternion,o.scale)
         if(parent>=0)M.premultiply(transforms[parent])
         transforms.push(M.clone())
         m.copy(a.matrixWorld)
         for(let n=0;n<16;n++)limit=Math.max(limit,Math.abs(M.elements[n]-m.elements[n]))
         vectors++
      }
      poses++
   }
   report.push({file,count,poses,vectors,maxElement:limit,wave})
   if(wave){
      console.log(JSON.stringify(wave))
      assert(wave.pixels===2048*544&&wave.uv<1e-6&&wave.peak<1e-6&&wave.skew<1e-5&&wave.fields===242)
   }
   console.log(file,count,poses,vectors,limit.toExponential(3))
   assert(limit<.000009,file+' animation mismatch '+limit)
 }
 fs.writeFileSync('work/reports/clockread35.json',JSON.stringify(report,null,1))
}
check().catch(e=>{console.error(e);process.exitCode=1})
