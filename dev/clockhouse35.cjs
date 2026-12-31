'use strict'
// Self-contained binary GLTF 2.0 exports of the exact mechanical linkages,
// the ceramic profiles with their applied slip, paper objects and both
// passenger platforms. Metres, Y up. Lighting is for neutral inspection.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const assert=require('node:assert/strict'),validator=require('gltf-validator')
const {load}=require('../tests/incense34.cjs'),{make}=require('../tests/dialfit35.cjs'),{build}=require('../tests/orbitfit35.cjs')
const root=path.resolve(__dirname,'..'),sha=a=>crypto.createHash('sha256').update(a).digest('hex')
const {T,Batch,vec,group,formWire,guardStones,starMetal,cabochon,sealAngle,seatY,seatZ,displaySet,casting,tideCrown,pearlGateway,stepY,COPPER,CELADON,FIBRE,dais,carvedSky,paperShow,cassiaClay,syrupDisc,floatingCassia}=load({
   sweetjar:'cassiaClay,syrupDisc,floatingCassia',
   starmount:'guardStones',starcase:'starMetal,cabochon,sealAngle,seatY,seatZ',foilwire:'formWire',
   marketstone:'dais',hallrise:'carvedSky',windowshow:'paperShow',
   base:'T,Batch,vec,group',skyplate:'casting',tideglass:'tideCrown',seaarch:'pearlGateway',seawell:'stepY',chartdesk:'displaySet',springclay:'COPPER,CELADON,FIBRE'
})
const finishes=[
 ['铜 · Bronze',.631,.394],['釉 · Celadon',.037,.233],['绢 · Silk',.014,.758],
 ['纸墨 · Ink',0,.785],['珠 · Daystone',.134,.201],['玉 · Cabochon',.115,.234],['青石 · Slate',.003,.784],['彩皮 · Hide',.074,.503],
 ['青花 · Underglaze',.018,.208],['桂花蜜 · Syrup',.038,.157],['金桂 · Osmanthus',.012,.45]
]
const models=[
 ['Orrery','日月石','Hour wheel'],['Vault','周天仪','Armillary'],
 ['Peach','春 · 梅瓶','Spring'],['Lotus','夏 · 荷瓶','Summer'],['Harvest','秋 · 瓜棱罐','Autumn'],['Snow','冬 · 玉壶春','Winter'],
 ['Treatise','风经 · 双耳瓶','Wind vessel'],['Silk','日月 · 线装与绢轴','Books and scroll'],
 ['Dawn','西阁 · 芙蓉台','West lift'],['Frost','东阁 · 霜花台','East lift'],
 ['Tide','海月门 · 珠冠','Moon pearl'],['Gateway','海月门 · 水阶','Tidal gateway'],
 ['Pedestal','护市狮 · 须弥座','Guardian dais'],['Tapestry','游衡穿月 · 四面海天图','Four tidal reliefs'],
 ['Hare','桂月牖 · 捣桂','Hare at the mortar'],['Carp','千灯牖 · 衔穗','Paper carp'],
 ['Seal','海棠剑璧 · 引星','Stellar sword guard'],['Honey','月下游 · 桂花蜜','Cassia honey']
]
function assembly(compact,index){
 const result=[],motions=[]
 function add(name,g,material,parent=-1,source=null){
    result.push({name,g,material,parent,source})
    return result.length-1
 }
 let track
 if(index===0){
    const q=make(compact)
    add(q.base.name,q.base.geometry,0)
    let parent=add('悬心 · axle',null,0,-1,q.layers[0].parent)
    for(const o of [...q.layers,q.pearl]){
       parent=add(o.name,o.geometry,o===q.pearl?4:0,parent,o)
       motions.push([parent,'rotation'])
    }
    q.move(0)
    track={duration:14,rate:60,name:'斗转星移 · Two turns',step:(t,i)=>{
        if(i===68||i===487)q.wind(t)
        q.move(t)
    }}
 }else if(index===1){
    const w=build(compact),{gears,sun}=w.starProps
    w.turn(0)
    for(let [k,g]of gears.entries()){
       const parent=add('星轨 '+(k+1),null,0,-1,g)
       for(let [i,o] of g.children.entries()){
          if(o.geometry)add(o.name,o.geometry,i?5:0,parent,o)
       }
       motions.push([parent,'rotation'],[parent,'translation'])
    }
    const star=add(sun.name,sun.geometry,4,-1,sun)
    for(let key of ['rotation','translation','scale'])motions.push([star,key])
    const near=vec(89,23.811,-21),far=vec(89,23.811,-12)
    track={duration:12,rate:60,name:'借道 · Passage',step:(t,i)=>{
       w.starPassage.update(i>=60&&i<387?near:far,i?1/60:0,false);w.turn(t)
    }}
 }else if(index===17){
    const tea=cassiaClay(compact),syrup=syrupDisc(compact),petals=floatingCassia(compact)
    add('月下游 · underglaze',tea.vessel,8)
    add('蜜面 · surface',syrup.g,9)
    add('花与散瓣 · blossoms',petals.g,10)
    track={duration:2,rate:60,name:'一杵 · Ripples',morph:true,step:t=>{
       syrup.levels(t-.409)
       petals.drift(t-.409)
    }}
    track.step(0)
 }else if(index===16){
    // Desktop pose, the actual saved mark from the first keyboard run.
    // Export both the raised and guard-mounted shapes at their own scale.
    const fixture=require('../tests/stargifts35.cjs')[0]
    const root=new T.Group()
    root.scale.setScalar(compact?.202*.076:.213)
    const node=add('剑璧 · '+(compact?'归位':'展开'),null,0,-1,root)
    const {cast,disc}=starMetal(compact)
    add('海棠金托',cast,0,node)
    if(!compact)add('观云玉',disc,5,node)
    const stones=new Batch()
    for(let i=0;i<5;i++){
       const h=new T.Matrix4().makeRotationZ(-sealAngle(i))
       h.setPosition(seatY*Math.sin(sealAngle(i)),seatY*Math.cos(sealAngle(i)),seatZ)
       stones.add(cabochon(compact),guardStones[i],0,h)
    }
    add('五色岁珠',stones.geo(),5,node)
    add('亲书 · '+fixture.label,formWire(fixture.mark,compact),0,node)
 }else if(index===12){
    const b=new Batch();b.compact=compact;dais(b)
    add('束腰与覆莲 · Carving',b.geo(),6)
 }else if(index===13){
    const H=9.72*.269*.679+.263+.116
    add('金镂海天 · Carved sea',carvedSky(H,compact),2)
 }else if(index===14||index===15){
    const hare=index===14
    const show=paperShow(hare,new T.MeshBasicMaterial(),compact,5.762*.326*.5*.794)
    for(let o of show.root.children){
       const k=add(o.name,o.geometry,7,-1,o)
       if(o!==show.panel)motions.push([k,'rotation'])
    }
    track={duration:6,rate:60,name:hare?'三杵 · Three strikes':'摇尾 · Sway',step:(t,i)=>{
       let strike=9
       for(let sec of [1.117,2.075,3.021])if(t>=sec)strike=t-sec
       show.pose(t,strike,t>1.6?t-1.6:9)
    }}
    track.step(0,0)
 }else if(index===11){
    const b=new Batch();b.compact=compact
    pearlGateway(b,stepY(4))
    add('双蚌石阶 · Tidal gateway',b.geo(),5)
 }else if(index===10){
    const b=new Batch();b.compact=compact
    tideCrown(b,0,0,0)
    add('蚌冠与珠 · Pearl and clasp',b.geo(),5)
 }else if(index>=8){
    const a=new Batch(),f=new Batch()
    a.compact=compact
    casting(a,f,index===9)
    add('莲瓣与台座 · Casting',a.geo(),0)
    add('候灯 · Star markers',f.geo(),5)
 }else{
    const part=index===7?4:index===6?5:index-2
    const group=displaySet(part)
    for(let v of group){
       if(index!==7&&v.kind!=='pot')continue
       const b=new Batch();b.compact=compact
       if(index===7)b.frame(v.x,v.y,v.z,v.a,()=>v.build(b,()=>{}))
       else v.build(b,()=>{})
       add(v.tag,b.geo(),v.kind==='pot'?1:3)
    }
 }
 return {result,track,motions}
}
function glb(compact,index){
 const edition=compact?'compact':'full'
 const [id,cn,en]=models[index]
 const j={asset:{version:'2.0',generator:'Beyond the Cloud Gate | Star Court H35'},scene:0,
    scenes:[{nodes:[0]}],nodes:[{name:cn+' · '+en,children:[],extras:{edition,unit:'metre'}}],
    meshes:[],materials:finishes.map(([name,metallicFactor,roughnessFactor])=>({
       name,pbrMetallicRoughness:{metallicFactor,roughnessFactor},doubleSided:true
    })),accessors:[],bufferViews:[],buffers:[]}
 const parts=[],stats=[],srcHash=crypto.createHash('sha256'),dstHash=crypto.createHash('sha256')
 let size=0,total=0,raw=0,vertices=0,invalid=0,degenerate=0,tinted=0
 function attribute(arr,n,kind,meta={}){
    const block=Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength)
    const info={buffer:0,byteOffset:size,byteLength:block.length}
    if(kind==='vertex')info.target=34962
    if(kind==='index')info.target=34963
    const view=j.bufferViews.push(info)-1
    const rem=(4-block.length%4)%4
    parts.push(block);if(rem)parts.push(Buffer.alloc(rem))
    size+=block.length+rem
    return j.accessors.push({bufferView:view,componentType:kind==='index'?(arr.BYTES_PER_ELEMENT===2?5123:5125):5126,
       count:arr.length/n,type:n===1?'SCALAR':'VEC'+n,...meta})-1
 }
 const v=vec(),a=vec(),b=vec(),c=vec(),{result,motions,track}=assembly(compact,index)
 const animation=[],deforms=[]
 if(index===17){
    const block=fs.readFileSync(path.join(root,'assets/guihua35.png'))
    const view=j.bufferViews.push({buffer:0,byteOffset:size,byteLength:block.length})-1
    const pad=(4-block.length%4)%4
    parts.push(block,Buffer.alloc(pad));size+=block.length+pad
    j.images=[{bufferView:view,mimeType:'image/png',name:'月下游'}]
    j.samplers=[{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:33071}]
    j.textures=[{sampler:0,source:0}]
    j.materials[8].pbrMetallicRoughness.baseColorTexture={index:0}
 }
 for(const [i,{name,g,material,parent,source:o}]of result.entries()){
   const node={name}
   if(o){
      node.translation=o.position.toArray()
      node.rotation=o.quaternion.toArray()
      node.scale=o.scale.toArray()
   }
   const target=j.nodes[parent+1]
   ;(target.children??=[]).push(j.nodes.push(node)-1)
   if(!g)continue
   const {position:p,normal:n,color:c0,atlas}=g.attributes,ids=g.index.array
   const groups=new Map()
   for(let l=0;l<ids.length;l+=3){
       const code=atlas?.getX(ids[l])
       const slot=index>=16?material:index===12?(code===86?0:code===87?1:6):index===13?([2,3].includes(code)?0:code===7?5:1):
         index>=14?([5,6].includes(code)?0:code===4?3:7):code===COPPER?0:code===CELADON?1:code===FIBRE?2:material
       if(!groups.has(slot))groups.set(slot,[])
       groups.get(slot).push(ids[l],ids[l+1],ids[l+2])
   }
   const mesh={name,primitives:[]}
   node.mesh=j.meshes.push(mesh)-1
   raw+=ids.length/3
   for(let [slot,indices] of groups){
      const box=new T.Box3(),lookup=new Map(),positions=[],normals=[],colors=[],faces=[]
      for(let id of indices){
         if(!lookup.has(id)){
            lookup.set(id,lookup.size)
            v.fromBufferAttribute(p,id)
            box.expandByPoint(v);positions.push(v.x,v.y,v.z)
            v.fromBufferAttribute(n,id)
            if(v.lengthSq()<.00001||!Number.isFinite(v.lengthSq()))invalid++
            v.normalize()
            normals.push(v.x,v.y,v.z)
            if(c0)v.fromBufferAttribute(c0,id);else v.set(1,1,1)
            if(Math.max(v.x,v.y,v.z)>1||Math.min(v.x,v.y,v.z)<0)tinted++
            v.clampScalar(0,1)
            colors.push(v.x,v.y,v.z)
         }
         faces.push(lookup.get(id))
      }
      const pos=Float32Array.from(positions),norm=Float32Array.from(normals),alb=Float32Array.from(colors)
      const ind=lookup.size>65535?Uint32Array.from(faces):Uint16Array.from(faces)
      let check=new Float32Array(indices.length*3),truth=new Float32Array(indices.length*3)
      for(let l=0;l<indices.length;l++){
         v.fromBufferAttribute(p,indices[l]).toArray(truth,l*3)
         v.fromArray(pos,ind[l]*3).toArray(check,l*3)
      }
      for(let l=0;l<indices.length;l+=3){
         a.fromArray(check,l*3);b.fromArray(check,l*3+3);c.fromArray(check,l*3+6)
         if(b.sub(a).cross(c.sub(a)).lengthSq()<1e-24)degenerate++
      }
      srcHash.update(truth);dstHash.update(check)
      const attributes={POSITION:attribute(pos,3,'vertex',{min:box.min.toArray(),max:box.max.toArray()}),
         NORMAL:attribute(norm,3,'vertex'),COLOR_0:attribute(alb,3,'vertex')}
      const primitive={attributes,indices:attribute(ind,1,'index'),material:slot}
      if(slot===8){
         const t=g.attributes.uv,uv=new Float32Array(2*lookup.size)
         for(let [from,to] of lookup){uv[to*2]=t.getX(from);uv[to*2+1]=1-t.getY(from)}
         attributes.TEXCOORD_0=attribute(uv,2,'vertex')
      }
      if(track?.morph&&slot>8)deforms.push({primitive,p,n,pos,norm,node:i+1,lookup})
      mesh.primitives.push(primitive)
      stats.push({node:i+1,material:slot,vertices:lookup.size,triangles:indices.length/3})
      vertices+=lookup.size;total+=indices.length/3
   }
 }
 if(track){
    const key={name:track.name,channels:[],samplers:[]}
    j.animations=[key]
    const frames=1+track.duration*track.rate
    const time=Float32Array.from({length:frames},(_,t)=>t/track.rate)
    const input=attribute(time,1,'anim',{min:[0],max:[track.duration]})
    // Bake the exact two deforming game meshes at 60 Hz. Outside the
    // response window every weight is zero, so the loop returns to rest.
    for(let {primitive,p,n,pos,norm,node,lookup} of deforms){
       const targets=primitive.targets=[],active=[]
       for(let h=0;h<frames;h++){
          const age=h/track.rate-.409
          if(age<=0||age>=1.293){active.push(-1);continue}
          track.step(h/track.rate,h)
          const P=new Float32Array(pos.length),N=new Float32Array(norm.length),span=new T.Box3()
          for(let [from,to] of lookup){
             v.fromBufferAttribute(p,from).sub(a.fromArray(pos,to*3)).toArray(P,to*3)
             span.expandByPoint(v)
             v.fromBufferAttribute(n,from).normalize().sub(a.fromArray(norm,to*3)).toArray(N,to*3)
          }
          active.push(targets.length)
          targets.push({POSITION:attribute(P,3,'vertex',{min:span.min.toArray(),max:span.max.toArray()}),
             NORMAL:attribute(N,3,'vertex')})
       }
       track.step(0)
       const values=new Float32Array(frames*targets.length)
       for(let [i,k]of active.entries())if(k>=0)values[targets.length*i+k]=1
       const output=attribute(values,1,'anim')
       const sampler=key.samplers.push({input,output,interpolation:'LINEAR'})-1
       key.channels.push({target:{node,path:'weights'},sampler})
    }
    const samples=motions.map(([k,path])=>new Float32Array(frames*(path==='rotation'?4:3)))
    for(let h=0;h<frames;h++){
       track.step(h/track.rate,h)
       for(let [i,[k,path]]of motions.entries()){
          const node=result[k].source
          const target=samples[i],rot=path==='rotation',n=rot?4:3
          const src=rot?node.quaternion:path==='scale'?node.scale:node.position
          src.toArray(target,h*n)
          if(rot&&h>0){
             let dot=0
             for(let m=0;m<4;m++)dot+=target[h*4+m]*target[h*4-4+m]
             if(dot<0)for(let m=0;m<4;m++)target[h*4+m]*=-1
          }
       }
    }
    for(let [i,[k,path]]of motions.entries()){
       const output=attribute(samples[i],path==='rotation'?4:3,'anim')
       const sampler=key.samplers.push({input,output,interpolation:'LINEAR'})-1
       key.channels.push({target:{node:k+1,path},sampler})
    }
    animation.push({name:key.name,seconds:track.duration,rate:track.rate,frames,tracks:key.channels.length})
 }
 assert.equal(total,raw)
 assert.equal(degenerate,0,id+' collapsed triangles')
 assert.equal(invalid,0,id+' zero normals')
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
 return {buffer:Buffer.concat([head,json,bin,bytes]),info:{id,cn,en,edition,total,vertices,posHash,degenerate,invalid,tinted,objects:j.meshes.length,stats,animation}}
}
async function emit(){
 const dest=path.join(root,'production/Axis')
 const work=path.join(root,'work/reports')
 fs.mkdirSync(dest,{recursive:true});fs.mkdirSync(work,{recursive:true})
 const records=[]
 for(let i=0;i<models.length;i++)for(let compact of [false,true]){
   const {buffer,info}=glb(compact,i)
   const name=info.id+(compact?'-compact':'')+'.glb'
   const report=await validator.validateBytes(new Uint8Array(buffer),{uri:name})
   const {numErrors:errors,numWarnings:warnings,numInfos:infos}=report.issues
   if(errors||warnings)console.log(report.issues.messages.slice(0,3))
   assert.equal(errors+warnings,0)
   fs.writeFileSync(path.join(dest,name),buffer)
   const entry={name,sha256:sha(buffer),bytes:buffer.length,...info,validation:{errors,warnings,infos}}
   records.push(entry)
   console.log(name,info.total,info.vertices,info.objects,buffer.length,entry.validation)
 }
 const out={records,sources:Object.fromEntries(['armillary','westdial','pathclock','starleaves','starwares','chartdesk','skyplate','tideglass','seaarch','seawell','springclay','base','hallrise','marketstone','windowshow','papercarp','starcase','heartseal','starlacquer','foilwire','starmount','sweetjar','harepin'].map(k=>[k,sha(fs.readFileSync(path.join(root,'src/'+k+'.js')))]))}
 fs.writeFileSync(path.join(work,'starassets35.json'),JSON.stringify(out,null,1))
 fs.writeFileSync(path.join(dest,'模型记录.json'),JSON.stringify(out,null,1))
}
module.exports={models,glb,assembly}
if(require.main===module)emit().catch(e=>{console.error(e);process.exitCode=1})
