// Portable geometry inspection. Keep the game's unmodified position and
// index data, even at collapsed poles of the historical mesh. A common
// origin on the glTF node brings both trees to the same position in metres.
// Custom game shaders are represented by neutral, static inspection colours.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const crypto=require('node:crypto'),validator=require('gltf-validator')
const getParts=require('./ridgeparts30.cjs')
const sha=q=>crypto.createHash('sha256').update(q).digest('hex')
const out='production/Grove'
const clamp=n=>Math.min(1,Math.max(0,n))
function glb(root,label,model){
  const {out:parts,info,source}=model
  const partsOut=[]
  const j={asset:{version:'2.0',generator:'Beyond the Cloud Gate | Pine study '+label},scene:0,
    scenes:[{nodes:[0]}],nodes:[{name:'Flying Peak',children:[],translation:[102,-26,-46],extras:{version:label,seed:83,units:'m',source}}],
    meshes:[],materials:[],images:[],textures:[],samplers:[],accessors:[],bufferViews:[],buffers:[]}
  let size=0
  function put(a,target){
     const view={buffer:0,byteOffset:size,byteLength:a.byteLength}
     if(target)view.target=target
     const pad=(4-a.byteLength%4)%4
     partsOut.push(Buffer.from(a.buffer,a.byteOffset,a.byteLength))
     if(pad)partsOut.push(Buffer.alloc(pad))
     size+=a.byteLength+pad
     return j.bufferViews.push(view)-1
  }
  function acc(a,n,extra={}){
     const index=a instanceof Uint32Array
     return j.accessors.push({bufferView:put(a,index?34963:34962),componentType:index?5125:5126,
         count:a.length/n,type:n===1?'SCALAR':'VEC'+n,...extra})-1
  }
  const atlas=fs.readFileSync(path.resolve(root,'assets/trees.png'))
  j.images.push({bufferView:put(atlas),mimeType:'image/png',name:'Trees · project atlas'})
  j.samplers.push({wrapS:33071,wrapT:33071,magFilter:9729,minFilter:9987})
  j.textures.push({sampler:0,source:0})
  const make=(name,base,rough,useMap=false)=>{
     const pbr={baseColorFactor:[...base,1],metallicFactor:0,roughnessFactor:rough}
     const material={name,doubleSided:true,pbrMetallicRoughness:pbr}
     if(useMap)Object.assign(material,{alphaMode:'MASK',alphaCutoff:.36}),pbr.baseColorTexture={index:0}
     return j.materials.push(material)-1
  }
  const grey=make('Mountain stone',[.91,.94,.98],.94)
  const pine=make('Pine heartwood',[.79,.672,.59],.83)
  const foliage=make('Pine sprays',[1,1,1],.87,true)
  const bloom=parts.length>4?make('Flowers and ferns',[1,1,1],.76):-1
  let unreferenced=0
  for(let [k,{name,label:title,g}] of parts.entries()){
     const {position,normal,uv,color}=g.attributes,n=position.count
     const rock=name==='crag',leaves=name==='foliage',herb=name.startsWith('herb')
     const indexData=Uint32Array.from(g.index.array)
     const tinted=new Float32Array(n*3),mapped=leaves?new Float32Array(n*2):undefined,ns=new Float32Array(n*3)
     const used=new Set(indexData)
     for(let i=0;i<n;i++){
        let x=normal.getX(i),y=normal.getY(i),z=normal.getZ(i),s=Math.hypot(x,y,z)
        if(s<1e-9){
           assert(!used.has(i),'Zero-length normal on a referenced vertex of '+name)
           y=1;s=1;unreferenced++
        }
        ns[3*i]=x/s;ns[3*i+1]=y/s;ns[3*i+2]=z/s
        const r=color.getX(i),b=color.getZ(i),m=color.getY(i)
        let col
        if(rock){
           const soil=clamp((m-(r+b)*.5-.13)*1.44)*(.47+.53*clamp(y))
           const gray=(r+.91*b)*.5
           col=[gray*(1-.61*soil),gray*(1-.34*soil),gray*(1.072-.882*soil)]
        }else if(leaves){
           mapped[2*i]=.502+uv.getX(i)*.497
           mapped[2*i+1]=1-(.595+uv.getY(i)*.28)
           col=[Math.sqrt(r*1.31),Math.sqrt(m*1.38),Math.sqrt(b*1.287)]
        }else col=[r,m,b]
        for(let c=0;c<3;c++)tinted[i*3+c]=clamp(col[c])
     }
     const attributes={POSITION:acc(position.array,3,{min:info[k].min,max:info[k].max}),NORMAL:acc(ns,3),COLOR_0:acc(tinted,3)}
     if(mapped)attributes.TEXCOORD_0=acc(mapped,2)
     const primitive={attributes,indices:acc(indexData,1),material:rock?grey:leaves?foliage:herb?bloom:pine}
     const mesh=j.meshes.push({name,primitives:[primitive]})-1
     const ix=j.nodes.push({name,mesh,extras:{part:title,proof:info[k].proof}})-1
     j.nodes[0].children.push(ix)
  }
  j.buffers.push({byteLength:size})
  const body=Buffer.from(JSON.stringify(j),'utf8')
  const json=Buffer.concat([body,Buffer.alloc((4-body.length%4)%4,32)])
  const bytes=Buffer.concat(partsOut),header=Buffer.alloc(20),bin=Buffer.alloc(8)
  header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+json.length+bytes.length,8)
  header.writeUInt32LE(json.length,12);header.write('JSON',16)
  bin.writeUInt32LE(bytes.length,0);bin.writeUInt32LE(0x004e4942,4)
  return {bytes:Buffer.concat([header,json,bin,bytes]),unreferenced,textures:sha(atlas)}
}
async function main(){
  fs.mkdirSync(out,{recursive:true})
  const prior=process.env.PINE_PRIOR
  const versions=prior?[[prior,'H31'],['.','H32']]:[['.','H32']]
  for(let [root,version] of versions){
     const model=getParts(root)
     assert.equal(model.prior,version==='H31')
     const {bytes,unreferenced,textures}=glb(root,version,model)
     const file='Pine-'+version+'.glb'
     const check=await validator.validateBytes(bytes,{uri:file,maxIssues:40})
     const {numErrors,numWarnings,numInfos,messages}=check.issues
     const meta={version,sha256:sha(bytes),source:model.source,bytes:bytes.length,file,unreferenced,textures,
        total:model.info.reduce((a,r)=>a+r.triangles,0),parts:model.info,numErrors,numWarnings,numInfos,messages}
     console.log(file,meta.total,meta.bytes,numErrors,numWarnings,numInfos,messages.slice(0,3))
     assert.equal(numErrors+numWarnings,0)
     fs.writeFileSync(out+'/'+file,bytes)
     fs.writeFileSync(out+'/Pine-'+version+'.json',JSON.stringify(meta,null,1))
  }
}
main().catch(e=>{console.error(e);process.exitCode=1})
