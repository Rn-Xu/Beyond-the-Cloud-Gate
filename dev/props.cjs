const fs=require('fs'),path=require('path'),validator=require('gltf-validator')
process.chdir(path.resolve(__dirname,'..'))
fs.mkdirSync('production/Models',{recursive:true})
function packageModel(model){
 let chunks=[],len=0
 let doc={asset:{version:'2.0',generator:'Cloud Gate • prop export'},scene:0,scenes:[{name:model.name,nodes:[]}],nodes:[],meshes:[],materials:[],accessors:[],bufferViews:[],buffers:[]}
 const add=(items,width,typ='FLOAT',target=34962,limits=false)=>{
   let data=typ==='FLOAT'?new Float32Array(items):new Uint32Array(items)
   let accessor={bufferView:doc.bufferViews.length,componentType:typ==='FLOAT'?5126:5125,count:data.length/width,type:width===1?'SCALAR':'VEC'+width}
   if(limits){
    let min=Array(width).fill(Infinity),max=Array(width).fill(-Infinity)
    for(let i=0;i<data.length;i++){
     min[i%width]=Math.min(min[i%width],data[i]);max[i%width]=Math.max(max[i%width],data[i])
    }
    accessor.min=min;accessor.max=max
   }
   doc.bufferViews.push({buffer:0,byteLength:data.byteLength,byteOffset:len,...(target?{target}:{})})
   len+=data.byteLength;chunks.push(Buffer.from(data.buffer))
   return doc.accessors.push(accessor)-1
 }
 for(let {name,pos,idx,c,n,emissive} of model.meshes){
   let attributes={POSITION:add(pos,3,'FLOAT',34962,true),NORMAL:add(n,3),COLOR_0:add(c,3)}
   let material=doc.materials.push({name:name+' finish',pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor:emissive?.08:.418,roughnessFactor:emissive?.262:.353},doubleSided:true,...(emissive?{emissiveFactor:[.193,.206,.191]}:{})})-1
   doc.meshes.push({name,primitives:[{attributes,indices:add(idx,1,'UINT',34963),material}]})
 }
 let motion={name:'Celestial cycle',channels:[],samplers:[]}
 for(let o of model.objects){
  let id=doc.nodes.length
  const {name,translation,rotation,scale,mesh,anim}=o
  doc.scenes[0].nodes.push(id);doc.nodes.push({name,translation,rotation,scale,mesh})
  if(anim){
   let sampler=motion.samplers.push({input:add(anim.map((_,i)=>i/24),1,'FLOAT',0,true),output:add(anim.flat(),4,'FLOAT',0),interpolation:'LINEAR'})-1
   motion.channels.push({sampler,target:{node:id,path:'rotation'}})
  }
 }
 if(motion.channels.length)doc.animations=[motion]
 doc.buffers.push({byteLength:len})
 let json=Buffer.from(JSON.stringify(doc),'utf8')
 if(json.length%4)json=Buffer.concat([json,Buffer.alloc(4-json.length%4,0x20)])
 let h=Buffer.alloc(20),b=Buffer.alloc(8)
 h.write('glTF',0);h.writeUInt32LE(2,4);h.writeUInt32LE(28+json.length+len,8)
 h.writeUInt32LE(json.length,12);h.write('JSON',16)
 b.writeUInt32LE(len,0);b.write('BIN',4)
 return Buffer.concat([h,json,b,...chunks])
}
require('node:child_process').execFileSync(process.execPath,['dev/build.cjs','--rig'],{stdio:'inherit'})
require('../tests/browser.cjs')(async p=>{
 for(let key of ['Jiguang','Orrery']){
 const mdl=await p.evaluate(key=>{
   const {w,j}=window.dev
   j.arm=j.flight=1
   const {gears,sun}=w.starProps
   const root=w.blade.o
   j.t=1.322;window.dev.draw();w.scene.updateMatrixWorld(true)
   let model={name:key,meshes:[],objects:[]},id=0
   const P=root.position.clone(),A=root.position.clone(),Q=root.quaternion.clone()
   function add(o,name,ref,animation=null){
     if(!o.isMesh)return
     let g=o.geometry,n=[],c=[],pos=Array.from(g.attributes.position.array)
     let idx=g.index?Array.from(g.index.array):Array.from({length:pos.length/3},(_,i)=>i)
     for(let i=0;i<pos.length/3;i++){
       A.fromBufferAttribute(g.attributes.normal,i)
       if(A.lengthSq()<1e-9)A.set(0,1,0)
       n.push(...A.normalize().toArray())
       let tint=[1,1,1]
       if(o.material.isShaderMaterial){
        tint=window.bakeSteel(g.attributes.uv.getX(i),g.attributes.uv.getY(i),g.attributes.uv.getX(i^1))
       }else if(g.attributes.color)tint=A.fromBufferAttribute(g.attributes.color,i).toArray()
       else if(o.material.color)tint=o.material.color.toArray()
       c.push(...tint.map(k=>Math.min(1,Math.max(0,k))))
     }
     const mesh=model.meshes.push({name,pos,n,c,idx,emissive:o.material.isMeshBasicMaterial})-1
     const m=o.matrixWorld.clone()
     if(ref?.isMatrix4)m.premultiply(ref)
     else if(ref)m.setPosition(P.setFromMatrixPosition(m).sub(ref))
     const count=o.isInstancedMesh?o.count:1
     for(let i=0;i<count;i++){
       let x=m.clone()
       if(o.isInstancedMesh){let ins=m.clone();o.getMatrixAt(i,ins);x.multiply(ins)}
       x.decompose(P,Q,A)
       model.objects.push({name:name+' '+String(++id).padStart(3,'0'),mesh,translation:P.toArray(),rotation:Q.normalize().toArray(),scale:A.toArray(),anim:animation})
     }
   }
   if(key==='Jiguang'){
    const ref=root.matrixWorld.clone().invert()
    for(let [i,o] of root.children.entries())add(o,['Steel','Guard and hilt','Jade inlay','Knot','Silk tassel'][i],ref)
   }
   if(key==='Orrery'){
    const ref=P.clone().setFromMatrixPosition(sun.matrixWorld)
    for(let [i,r] of gears.entries()){
     let motion=[]
     for(let j=0;j<=240;j++){
       let u=j/240,phase=u*Math.PI*2-.542*Math.sin(u*Math.PI*2)
       const e=r.rotation.clone(),d=phase+i*.56
       if(i>=4)e.set(i===4?.71+.298*Math.cos(d):-.34+.312*Math.sin(d),i===4?-.25+.55*Math.sin(d):.249*Math.sin(d),i===4?phase:-phase,'YXZ')
       else e.set(.41*i+.33*Math.sin(d),.31-.315*i+Math.sin(d)*1.09,phase*(i%2?1:-1),'YXZ')
       Q.setFromEuler(e)
       motion.push(Q.normalize().toArray())
     }
     for(let m of r.children)add(m,'Ring '+(i+1),ref,motion)
    }
    add(sun,'Solar core',ref)
   }
   return model
 },key)
 const glb=packageModel(mdl),dest='production/Models/'+key+'.glb'
 const result=await validator.validateBytes(glb,{maxIssues:8})
 const {numErrors,numWarnings,messages}=result.issues
 console.log(key,glb.length,'bytes',mdl.objects.length,'nodes',numErrors,'errors',numWarnings,'warnings')
 if(numErrors||numWarnings)console.log(messages.slice(0,2))
 if(numErrors)throw Error('invalid glb')
 fs.writeFileSync(dest,glb)
 }
 for(let key of ['Lotus','TempleBell','SwordArray','SwordDragon','CloudScabbard','Crane','Couriers','CloudPearl']){
    const data=Buffer.from(await p.evaluate(k=>window.cloudExport(k),key),'base64')
    const report=await validator.validateBytes(data,{maxIssues:12})
    const {numErrors,numWarnings,messages}=report.issues
    const json=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)))
    console.log(key,data.length,'bytes',json.nodes.length,'nodes',json.scenes[0].extras||'',json.animations[0].channels.length,'channels',numErrors,'errors',numWarnings,'warnings')
    if(numErrors||numWarnings)console.log(messages.slice(0,3))
    if(numErrors||numWarnings)throw Error('Unexpected GLB issue in '+key)
    fs.writeFileSync('production/Models/'+key+'.glb',data)
 }
},{file:'work/prop-lab.html',width:1216,height:684})
