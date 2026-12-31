'use strict'
// Rebuild both LOD inputs from the same builders as the palace. Group pieces
// for inspection without retessellating or reprojecting any of their positions.
const fs=require('node:fs'),path=require('node:path'),es=require('esbuild'),crypto=require('node:crypto')
const assert=require('node:assert/strict'),validator=require('gltf-validator')
const root=path.resolve(__dirname,'..')
const sha=a=>crypto.createHash('sha256').update(a).digest('hex')
const scratch={}
// Reuse the real supports from the shell without baking in duplicate doors,
// screens, the elevator, lanterns or interior furnishings.
const read=k=>fs.readFileSync(path.resolve(root,'src',k+'.js'),'utf8').replaceAll('\r','')
const loft=read('lofts'),well=read('lotuslift').match(/export const well=([.0-9]+)/)[1]
const src=[
 ...loft.split('\n').filter(s=>s.endsWith("from './base'")||s.endsWith("from './craft'")),
 'import {moonBeam,moonLeaf as gate} from "./moonbeam"',
 'const well='+well+', skip=()=>{},screens=skip,moonWindow=skip,lantern=skip,moonLeaf=skip,seasonScreen=skip',
 loft.slice(loft.indexOf('const lacquer='),loft.indexOf('const colors=')),
 'export {T,Batch,moonBeam,gate as moonLeaf,timberFloor,shell}'
].join('\n')
const pack=es.buildSync({stdin:{contents:src,resolveDir:path.join(root,'src')},format:'cjs',platform:'node',bundle:true,write:false,define:{__DEBUG__:'false'}})
new Function('module','require',pack.outputFiles[0].text)(scratch,require)
const {T,Batch,moonBeam,moonLeaf,timberFloor,shell}=scratch.exports
const W=18.931*.901,D=9.72*.901,y=1.814+5.36+.06+9.72*.269*.679+.263,z=-3.742
const base=[0,y,z+D*.5+.371]
const colors=[
   {name:'山茶漆 · timber',roughnessFactor:.617,metallicFactor:.025},
   {name:'旧金 · burnished bronze',roughnessFactor:.384,metallicFactor:.53},
   {name:'月釉 · moon glaze',roughnessFactor:.315,metallicFactor:.072},
   {name:'岫玉 · hardstone',roughnessFactor:.443,metallicFactor:.066}
]
function assemblies(compact,support=false){
 const make=()=>{const b=new Batch(),d=b.detail=new Batch();b.compact=d.compact=compact;b.site=d.site=1;return b}
 if(support){
    const b=make(),s={b,floor:()=>{}}
    timberFloor(s,0,y,z,W*.5+.253,D*.5+.371,y-(1.814+5.36+.06)+.116,6.48,z+2.897)
    shell(s,0,y,z,W,D,3.418,true,false)
    return [b.geo(),b.detail.geo()]
 }
 const beam=make(),leaves=make()
 moonBeam({b:beam},0,y,z,W,D)
 const dx=W*.2,width=Math.max(.397,(dx-2.113)*.5)
 for(let side of [-1,1])moonLeaf(leaves,side*(dx-width)*.5,y,z+D*.5,width,3.418*.956,side)
 return [beam,beam.detail,leaves,leaves.detail].map(b=>b.geo())
}
function buckets(g,index){
 const {position:p,atlas:m}=g.attributes
 const partitions=g.partStarts||[0],v=new T.Vector3(),labels=new Uint8Array(p.count)
 let hits=0
 for(let i=0;i<partitions.length;i++){
   const lo=partitions[i],hi=partitions[i+1]??p.count
   const box=new T.Box3()
   for(let j=lo;j<hi;j++)box.expandByPoint(v.fromBufferAttribute(p,j))
   const k=m.getX(lo)
   const inset=index===1&&box.max.z>base[2]+.076&&box.min.x>-.194&&box.max.x<.194
   const layer=index>=4?4:inset?2:index>1?3:index
   if(inset)hits++
   const mat=k===66?1:k===72?2:inset?3:k===0&&box.max.z>base[2]+.073?1:0
   labels.fill(4*layer+mat,lo,hi)
 }
 const bins=new Map(),idx=g.index.array
 for(let i=0;i<idx.length;i+=3){
    const k=labels[idx[i]]
    assert(k===labels[idx[i+1]]&&k===labels[idx[i+2]])
    if(!bins.has(k))bins.set(k,[])
    bins.get(k).push(idx[i],idx[i+1],idx[i+2])
 }
 return {bins,hits}
}
const names=['梁枋与斗栱 · structure','云纹与月相 · relief','玉兔捣桂 · cameo','侧扇与包边 · doors','木构 · support']
function glb(compact,support=false){
 const edition=support?'mount':compact?'compact':'full'
 const j={asset:{version:'2.0',generator:'Beyond the Cloud Gate | Palace study H33'},scene:0,
     scenes:[{nodes:[0]}],nodes:[{name:support?'天阙宫 · 承托木构':'天阙宫 · 月梁',translation:base.map(x=>-x),children:[],extras:{edition,unit:'metre'}}],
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
 const list=assemblies(compact,support)
 for(const [index,g]of list.entries()){
   const {position:p,normal:n,color:c0}=g.attributes
   const {bins,hits}=buckets(g,support?4+index:index)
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
 assert(support||hit>12,'missing cameo')
 assert.equal(degenerate,0)
 assert.equal(invalid,0)
 const posHash=srcHash.digest('hex')
 assert.equal(posHash,dstHash.digest('hex'))
 if(support&&j.meshes.every(m=>m.primitives[0].material===0))j.materials.length=1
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
 const dest=path.join(root,'production/Court')
 const work=path.join(root,'work/reports')
 fs.mkdirSync(dest,{recursive:true});fs.mkdirSync(work,{recursive:true})
 const records=[]
 for(let [compact,support] of [[false,false],[true,false],[false,true]]){
   const {buffer,info}=glb(compact,support)
   const name=support?'Mount.glb':compact?'Moon-compact.glb':'Moon.glb',file=path.join(dest,name)
   const q=await validator.validateBytes(new Uint8Array(buffer),{uri:name})
   const {numErrors:errors,numWarnings:warnings,numInfos:infos,messages}=q.issues
   if(messages.length)console.log(messages.slice(0,3))
   assert(!errors&&!warnings)
   fs.writeFileSync(file,buffer)
   const entry={...info,file:name,bytes:buffer.length,sha256:sha(buffer),validation:{errors,warnings,infos}}
   records.push(entry)
   console.log(name,info.total,info.vertices,info.objects,buffer.length,entry.validation)
 }
 const out={records,source:sha(fs.readFileSync(path.join(root,'src/moonbeam.js')))}
 fs.writeFileSync(path.join(work,'moonassets33.json'),JSON.stringify(out,null,1))
 fs.writeFileSync(path.join(dest,'模型记录.json'),JSON.stringify(out,null,1))
}
module.exports={assemblies,glb}
if(require.main===module)emit().catch(e=>{console.error(e);process.exitCode=1})
