// Export exactly the geometry used to furnish the desk, separated into
// revealable layers. No baked light. Colour uses a neutral PBR material.
'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const assert=require('node:assert/strict'),validator=require('gltf-validator')
const {load}=require('../tests/incense34.cjs')
const root=path.resolve(__dirname,'..'),sha=a=>crypto.createHash('sha256').update(a).digest('hex')
const {T,Batch,plumBough,cloudCenser,brocadeSeat,CELADON,COPPER,FIBRE}=load({base:'T,Batch',hanmei:'plumBough',openbronze:'cloudCenser',brocadeseat:'brocadeSeat',springclay:'CELADON,COPPER,FIBRE'})
const colors=[
  {name:'釉 · celadon',metallicFactor:.02,roughnessFactor:.244},
  {name:'铜 · bronze',metallicFactor:.64,roughnessFactor:.417},
  {name:'丝 · silk',metallicFactor:0,roughnessFactor:.78},
  {name:'花 · petals',metallicFactor:0,roughnessFactor:.568}]
const names=['梅瓶 · vase','枝叶 · cutting','花与蓓蕾 · plum','香炉 · vessel','炉足与双耳 · casting','透雕盖 · openwork','坐面 · silk','绣线 · braid']
const column={vase:0,stems:1,pedicel:1,sepal:2,petal:2,crown:2,bud:2,leaf:1,body:3,moulding:3,feet:4,ears:4,cap:5}
function assemblies(compact,model){
 const b=new Batch(),r=[]
 b.compact=compact
 if(model===0)plumBough(b,(k,i,j,first)=>r.push([column[k],first]))
 if(model===1)cloudCenser(b,.411,(k,n)=>r.push([column[k],n]))
 if(model===2){
    b.detail=new Batch();b.detail.compact=compact
    for(let d of [-1,1])b.frame(.581*d,0,0,-.039*d,()=>brocadeSeat(b,d))
    return [b,b.detail].map((q,i)=>Object.assign(q.geo(),{segments:[[i+6,0],[null,q.faces]]}))
 }
 return [Object.assign(b.geo(),{segments:r})]
}
function buckets(g){
 const bins=new Map(),idx=g.index.array,mat=g.attributes.atlas.array
 for(let i=0;i<g.segments.length-1;i++){
    const [layer,start]=g.segments[i]
    for(let j=start;j<g.segments[i+1][1];j+=3){
       const tag=(layer<<2)+(mat[idx[j]]===COPPER?1:mat[idx[j]]===CELADON?0:layer===2?3:2)
       if(!bins.has(tag))bins.set(tag,[])
       bins.get(tag).push(idx[j],idx[j+1],idx[j+2])
    }
 }
 return {bins,hits:bins.size}
}
const titles=['疏梅 · Plum','洞天 · Censer','日月 · Brocade']
function glb(compact,model){
 const edition=compact?'compact':'full'
 const j={asset:{version:'2.0',generator:'Beyond the Cloud Gate | Palace study H34'},scene:0,
     scenes:[{nodes:[0]}],nodes:[{name:titles[model],children:[],extras:{edition,unit:'metre'}}],
     meshes:[],materials:colors.map(({name,...params})=>({name,pbrMetallicRoughness:{...params},doubleSided:true})),accessors:[],bufferViews:[],buffers:[]}
 const parts=[],stats=[],srcHash=crypto.createHash('sha256'),dstHash=crypto.createHash('sha256')
 let size=0,total=0,raw=0,vertices=0,invalid=0,degenerate=0,hit=0
 function attribute(arr,sizeOfItem,index=false,meta={}){
   const chunk=Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength)
   const view=j.bufferViews.push({buffer:0,byteOffset:size,byteLength:chunk.length,target:index?34963:34962})-1
   const pad=(4-chunk.length%4)%4
   parts.push(chunk);if(pad)parts.push(Buffer.alloc(pad))
   size+=chunk.length+pad
   return j.accessors.push({bufferView:view,componentType:index?(arr.BYTES_PER_ELEMENT===2?5123:5125):5126,
      count:arr.length/sizeOfItem,type:index?'SCALAR':'VEC3',...meta})-1
 }
 const v=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 const list=assemblies(compact,model)
 for(const [index,g]of list.entries()){
   const {position:p,normal:n,color:c0}=g.attributes
   const {bins,hits}=buckets(g)
   hit+=hits
   raw+=g.index.count/3
   for(const [tag,ids] of bins){
      const layer=tag>>2,material=tag%4,key=names[layer]+' · '+colors[material].name
      const box=new T.Box3(),lookup=new Map(),verticesHere=[],normals=[],rgb=[],faces=[]
      for(const id of ids){
         let j=lookup.get(id)
         if(j===undefined){
            j=lookup.size;lookup.set(id,j)
            v.fromBufferAttribute(p,id)
            box.expandByPoint(v);verticesHere.push(v.x,v.y,v.z)
            v.fromBufferAttribute(n,id)
            if(v.lengthSq()<.00001||!Number.isFinite(v.lengthSq()))invalid++
            v.normalize()
            normals.push(v.x,v.y,v.z)
            v.fromBufferAttribute(c0,id).clampScalar(0,1)
            rgb.push(v.x,v.y,v.z)
         }
         faces.push(j)
      }
      const pos=Float32Array.from(verticesHere),norm=Float32Array.from(normals),alb=Float32Array.from(rgb)
      const ind=lookup.size>65535?Uint32Array.from(faces):Uint16Array.from(faces)
      let check=new Float32Array(ids.length*3),truth=new Float32Array(ids.length*3)
      for(let i=0;i<ids.length;i++){
        v.fromBufferAttribute(p,ids[i]).toArray(truth,i*3)
        v.fromArray(pos,ind[i]*3).toArray(check,i*3)
      }
      for(let i=0;i<ids.length;i+=3){
        a.fromArray(check,i*3);b.fromArray(check,i*3+3);c.fromArray(check,i*3+6)
        if(b.sub(a).cross(c.sub(a)).lengthSq()<1e-24)degenerate++
      }
      srcHash.update(truth);dstHash.update(check)
      const attributes={POSITION:attribute(pos,3,false,{min:box.min.toArray(),max:box.max.toArray()}),NORMAL:attribute(norm,3),COLOR_0:attribute(alb,3)}
      const primitive={attributes,indices:attribute(ind,1,true),material}
      const mesh=j.meshes.push({name:key,primitives:[primitive]})-1
      j.nodes[0].children.push(j.nodes.push({mesh,name:key,extras:{layer,batch:index,component:tag}})-1)
      stats.push({layer,tag,batch:index,vertices:lookup.size,triangles:ids.length/3})
      vertices+=lookup.size;total+=ids.length/3
   }
 }
 assert.equal(total,raw)
 assert(hit>=2,'missing layers')
 assert.equal(degenerate,0)
 assert.equal(invalid,0)
 const posHash=srcHash.digest('hex')
 assert.equal(posHash,dstHash.digest('hex'))
 const used=[...new Set(j.meshes.flatMap(m=>m.primitives.map(p=>p.material)))]
 j.materials=used.map(i=>j.materials[i])
 for(let m of j.meshes)for(let p of m.primitives)p.material=used.indexOf(p.material)
 j.buffers=[{byteLength:size}]
 const info=Buffer.from(JSON.stringify(j),'utf8')
 const json=Buffer.concat([info,Buffer.alloc((4-info.length%4)%4,32)])
 const bytes=Buffer.concat(parts)
 const head=Buffer.alloc(20),bin=Buffer.alloc(8)
 head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(28+json.length+bytes.length,8)
 head.writeUInt32LE(json.length,12);head.write('JSON',16)
 bin.writeUInt32LE(bytes.length);bin.writeUInt32LE(0x004e4942,4)
 return {buffer:Buffer.concat([head,json,bin,bytes]),info:{edition,total,vertices,posHash,degenerate,invalid,objects:hit,stats}}
}
async function emit(){
 const dest=path.join(root,'production/Chamber')
 const work=path.join(root,'work/reports')
 fs.mkdirSync(dest,{recursive:true});fs.mkdirSync(work,{recursive:true})
 const records=[]
 for(let model=0;model<3;model++)for(let compact of [false,true]){
   const {buffer,info}=glb(compact,model)
   const name=['Plum','Censer','Pair'][model]+(compact?'-compact':'')+'.glb',file=path.join(dest,name)
   const q=await validator.validateBytes(new Uint8Array(buffer),{uri:name})
   const {numErrors:errors,numWarnings:warnings,numInfos:infos,messages}=q.issues
   if(messages.length)console.log(messages.slice(0,3))
   assert(!errors&&!warnings)
   fs.writeFileSync(file,buffer)
   const entry={...info,file:name,bytes:buffer.length,sha256:sha(buffer),validation:{errors,warnings,infos}}
   records.push(entry)
   console.log(name,info.total,info.vertices,info.objects,buffer.length,entry.validation)
 }
 const out={records,sources:Object.fromEntries(['hanmei','openbronze','brocadeseat'].map(k=>[k,sha(fs.readFileSync(path.join(root,'src/'+k+'.js')))]))}
 fs.writeFileSync(path.join(work,'studyassets34.json'),JSON.stringify(out,null,1))
 fs.writeFileSync(path.join(dest,'模型记录.json'),JSON.stringify(out,null,1))
}
module.exports={assemblies,glb}
if(require.main===module)emit().catch(e=>{console.error(e);process.exitCode=1})
