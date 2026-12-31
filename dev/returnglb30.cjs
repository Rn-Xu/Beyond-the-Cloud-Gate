// Append the seven unmerged blade batches observed in one game take to the
// on-disk summit GLB. The existing peak BIN remains byte-for-byte intact.
// TRS animation is held at the original 60 Hz sample times.
'use strict'
const assert=require('node:assert/strict'),T=require('three')
const {hash,unpack}=require('../tests/verifyreturn30.cjs')
const gl=buf=>JSON.parse(buf.subarray(20,20+buf.readUInt32LE(12)))
const bin=buf=>buf.subarray(28+buf.readUInt32LE(12))
const names=['Steel','GripAndGuard','Jade','Inlay','Studs','Knot','Tassel']
const raw64=x=>Buffer.from(x,'base64')
function build(wood,original,capture,closest){
  const donor=gl(original),steel=unpack(original)[0]
  assert.equal(hash(raw64(capture.geometry[0].xyz)),steel.positions)
  assert.equal(hash(raw64(capture.geometry[0].ids)),steel.indices)
  const ink=donor.accessors[donor.meshes[0].primitives[0].attributes.COLOR_0]
  const inkView=donor.bufferViews[ink.bufferView],start=(inkView.byteOffset||0)+(ink.byteOffset||0)
  assert(ink.componentType===5126&&ink.type==='VEC3'&&!inkView.byteStride&&ink.count===steel.verts)
  const blue=bin(original).subarray(start,start+12*ink.count)
  const world=gl(wood)
  world.asset.generator='Beyond the Cloud Gate | Return to the Summit H32'
  const output=[bin(wood)]
  let cursor=output[0].length
  assert(cursor%4===0)
  const offset=world.nodes[0].translation
  const motion={name:'霁光 · 松下回剑',channels:[],samplers:[],extras:{hz:60,start:capture.sequence[0].step,closest,source:capture.lab}}
  world.animations=[motion]
  function acc(buf,size,target,opts){
     assert(buf.length%(4*size)===0)
     const bufferView=world.bufferViews.push({buffer:0,byteOffset:cursor,byteLength:buf.length,...(target?{target}:{})})-1
     cursor+=buf.length;output.push(buf)
     return world.accessors.push({bufferView,type:['','SCALAR','VEC2','VEC3','VEC4'][size],componentType:target===34963?5125:5126,count:buf.length/(4*size),...opts})-1
  }
  const floats=a=>Buffer.from(Float32Array.from(a).buffer)
  const n=capture.sequence.length,times=Array.from({length:n},(_,i)=>i/60)
  const input=acc(floats(times),1,0,{min:[0],max:[Math.fround(times.at(-1))]})
  const read=b=>new Float32Array(b.buffer,b.byteOffset,b.length/4)
  const tmp=new T.Vector3()
  assert.equal(capture.geometry.length,names.length)
  for(const [i,part] of capture.geometry.entries()){
     const xyz=raw64(part.xyz),ids=raw64(part.ids),ns=raw64(part.normal),rgb=i?raw64(part.color):blue
     const pos=read(xyz),normal=read(ns),colors=read(rgb)
     const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
     assert(pos.length===colors.length&&pos.length===normal.length&&pos.length===part.verts*3)
     for(let k=0;k<pos.length;k+=3){
        tmp.fromArray(normal,k)
        if(tmp.lengthSq()<1e-10)tmp.set(0,1,0)
        tmp.normalize().toArray(normal,k)
        for(let c=0;c<3;c++){
           const p=pos[c+k]
           hi[c]=Math.max(hi[c],p);lo[c]=Math.min(lo[c],p)
           colors[c+k]=Math.min(1,Math.max(0,colors[c+k]))
        }
     }
     const name=names[i]
     const attributes={POSITION:acc(xyz,3,34962,{min:lo,max:hi}),NORMAL:acc(ns,3,34962),COLOR_0:acc(rgb,3,34962)}
     const indices=acc(ids,1,34963)
     const [metallicFactor,roughnessFactor]=[[.28,.31],[.25,.43],[.05,.31],[.22,.39],[.09,.37],[.04,.58],[0,.83]][i]
     const material=world.materials.push({name:'Jiguang '+name,pbrMetallicRoughness:{metallicFactor,roughnessFactor},
       ...(i===2||i===4?{emissiveFactor:[.007,.073,.068]}:{}),doubleSided:true})-1
     const mesh=world.meshes.push({name,primitives:[{attributes,indices,material}]})-1
     const samples={translation:[],rotation:[],scale:[]}
     const v=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(),M=new T.Matrix4(),test=new T.Matrix4(),old=new T.Quaternion()
     for(const [index,row]of capture.sequence.entries()){
        const a=row.m[i]
        M.fromArray(a).decompose(v,q,s)
        q.normalize()
        if(index&&q.dot(old)<0)q.set(-q.x,-q.y,-q.z,-q.w)
        old.copy(q)
        test.compose(v,q,s)
        assert(test.elements.every((val,k)=>Math.abs(val-a[k])<1e-9))
        samples.translation.push(...v.toArray().map((x,k)=>x+offset[k]))
        samples.rotation.push(...q.toArray());samples.scale.push(...s.toArray())
     }
     const obj={mesh,name:'Arc'+name}
     const node=world.nodes.push(obj)-1
     world.scenes[0].nodes.push(node)
     for(const [path,a]of Object.entries(samples)){
        const size=path==='rotation'?4:3
        obj[path]=a.slice(0,size)
        const out=acc(floats(a),size)
        const sampler=motion.samplers.push({input,output:out,interpolation:'STEP'})-1
        motion.channels.push({sampler,target:{node,path}})
     }
  }
  world.buffers[0].byteLength=cursor
  const json=Buffer.from(JSON.stringify(world))
  const len=json.length+((4-json.length%4)%4),data=Buffer.alloc(len,32)
  json.copy(data)
  const h=Buffer.alloc(20),b=Buffer.alloc(8)
  h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+len+cursor,8)
  h.writeUInt32LE(len,12);h.write('JSON',16);b.writeUInt32LE(cursor);b.write('BIN',4)
  return Buffer.concat([h,data,b,...output])
}
module.exports=build
