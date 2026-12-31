'use strict'
// Export the same measured procedural assemblies that feed the world.
// Each mode retains five named assemblies. No external textures or fetch.
// Run from a complete Source.zip after npm ci. Output folder must be new.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const es=require('esbuild'),validator=require('gltf-validator')
const sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
const root=path.resolve(__dirname,'..')
process.chdir(root)
const k=process.argv.find(v=>v.startsWith('--out='))?.slice(6)
assert(!k||/^[0-9a-z_-]+$/i.test(k))
const target=path.join(root,'work',k||'harvest')
const files=['src/orchardcarving.js','src/base.js','src/craft.js','src/carving.js','src/keeperink.js','src/mountainpear.js','dev/harvest352.cjs']
function buildTool(){
 const pack=es.buildSync({stdin:{contents:`
   import {Batch,PI} from './src/base.js'
   import {willow} from './src/orchardcarving.js'
   import {pear,basketLoad,putFruit,ripe} from './src/mountainpear.js'
   export function produce(compact){
      const cane=new Batch(),fruit=new Batch(),work=[cane,fruit]
      cane.contact=()=>{}
      const section=[],next=name=>section.push({name,indices:work.map(b=>[b.n,b.faces])})
      next('cane')
      willow(cane,compact,()=>next('rim'))
      const portions=basketLoad()
      next('orchard')
      for(const q of portions.slice(0,7))putFruit(fruit,q)
      next('upper')
      for(const q of portions.slice(7))putFruit(fruit,q)
      next('ripe')
      fruit.frame(0,ripe,0,PI*.5-.138,b=>pear(b))
      next('end')
      return {work,section}
   }
 `,resolveDir:root},bundle:true,platform:'node',format:'cjs',external:['three'],write:false,loader:{'.skin':'binary'},define:{__DEBUG__:'false'}})
 const mod={exports:{}}
 new Function('module','exports','require',pack.outputFiles[0].text)(mod,mod.exports,require)
 return mod.exports.produce
}
const labels=[['编篮','Willow weave'],['藤圈与提耳','Rim and handles'],['底层山梨','Lower layer'],['上层山梨','Upper layer'],['手中山梨','Picked pear']]
function make(produce,compact){
 const {work,section}=produce(compact)
 assert.equal(section.length,labels.length+1)
 const name=compact?'Willow-compact.glb':'Willow.glb'
 const mul=1
 const mat=(name,metallicFactor,roughnessFactor,extra={})=>({name,pbrMetallicRoughness:{metallicFactor,roughnessFactor},...extra})
 const nodes=[{name:'棲霞 · 一篮山梨',children:[]}]
 const materials=[mat('竹皮与藤圈',.032,.81,{doubleSided:true}),mat('果皮和叶脉',.014,.61,{doubleSided:true})]
 const accessors=[],bufferViews=[],meshes=[],pieces=[],chunks=[]
 let length=0,triangles=0,vertices=0,minArea=Infinity,maxR=0,low=9,high=-9,invalid=0
 function push(data,components,extra={}){
   const bin=Buffer.from(data.buffer,data.byteOffset,data.byteLength)
   const count=data.length/components,scalar=components===1
   assert(Number.isInteger(count)&&count>0)
   const slot=bufferViews.push({buffer:0,byteOffset:length,byteLength:bin.length,target:scalar?34963:34962})-1
   chunks.push(bin)
   length+=bin.length
   if(length%4){const pad=4-length%4;chunks.push(Buffer.alloc(pad));length+=pad}
   return accessors.push({bufferView:slot,componentType:scalar?5123:5126,count,type:scalar?'SCALAR':'VEC3',...extra})-1
 }
 for(let i=0;i<labels.length;i++){
   const title=labels[i][0],primitives=[]
   const piece={key:section[i].name,cn:title,en:labels[i][1],vertices:0,triangles:0,low:9,high:-9}
   for(const [j,b] of work.entries()){
      const [a,m]=section[i].indices[j],[end,to]=section[i+1].indices[j]
      if(a===end){assert.equal(m,to);continue}
      const v=end-a,n=(to-m)/3
      assert(v<65536&&n>0&&Number.isInteger(n))
      const pos=new Float32Array(v*3),normal=new Float32Array(v*3),color=new Float32Array(v*3),ix=new Uint16Array(to-m)
      const min=[9,9,9],max=[-9,-9,-9]
      const P=b.a,N=b.b,C=b.c,I=b.i
      for(let u=0;u<v;u++){
         const q=3*(a+u),d=3*u
         const norm=Math.hypot(N[q],N[q+1],N[q+2])
         if(!Number.isFinite(norm)||norm<1e-6)invalid++
         for(let t=0;t<3;t++){
            pos[d+t]=P[q+t]*mul
            normal[d+t]=N[q+t]/norm
            color[d+t]=Math.min(1,Math.max(0,C[q+t]))
            assert(Number.isFinite(pos[d+t]+normal[d+t]+color[d+t]))
            min[t]=Math.min(min[t],pos[d+t]);max[t]=Math.max(max[t],pos[d+t])
         }
         low=Math.min(low,pos[d+1]);high=Math.max(high,pos[d+1])
         maxR=Math.max(maxR,Math.hypot(pos[d],pos[d+2]))
      }
      piece.low=Math.min(piece.low,min[1]);piece.high=Math.max(piece.high,max[1])
      for(let t=m;t<to;t++){assert(I[t]>=a&&I[t]<end);ix[t-m]=I[t]-a}
      for(let t=0;t<ix.length;t+=3){
         const a=3*ix[t],b=3*ix[t+1],c=3*ix[t+2]
         const x=pos[b]-pos[a],y=pos[b+1]-pos[a+1],z=pos[b+2]-pos[a+2]
         const X=pos[c]-pos[a],Y=pos[c+1]-pos[a+1],Z=pos[c+2]-pos[a+2]
         const area=.5*Math.hypot(y*Z-z*Y,z*X-x*Z,x*Y-y*X)
         minArea=Math.min(minArea,area)
         if(area<1e-12)invalid++
      }
      primitives.push({attributes:{POSITION:push(pos,3,{min,max}),NORMAL:push(normal,3),COLOR_0:push(color,3)},indices:push(ix,1),material:j,mode:4})
      vertices+=v;triangles+=n;piece.vertices+=v;piece.triangles+=n
   }
   assert(primitives.length)
   const mesh=meshes.push({name:title,primitives})-1
   nodes[0].children.push(nodes.push({name:title,mesh})-1)
   pieces.push(piece)
 }
 assert(!invalid&&maxR<.294&&low>=0&&high>.31&&high<.37,JSON.stringify({invalid,minArea,maxR,high,low}))
 const model={asset:{version:'2.0',generator:'Cloud Gate 3.0 · harvest352'},scene:0,scenes:[{nodes:[0]}],nodes,
    materials,meshes,accessors,bufferViews,buffers:[{byteLength:length}]}
 const js=Buffer.from(JSON.stringify(model)),pad=Buffer.alloc((4-js.length%4)%4,32)
 const header=Buffer.alloc(20),data=Buffer.alloc(8)
 const total=28+js.length+pad.length+length
 for(let [i,t] of [0x46546c67,2,total,js.length+pad.length,0x4e4f534a].entries())header.writeUInt32LE(t,i*4)
 data.writeUInt32LE(length,0);data.writeUInt32LE(0x004e4942,4)
 const bytes=Buffer.concat([header,js,pad,data,...chunks])
 assert.equal(bytes.length,total)
 const detail={name,mode:compact?'compact':'full',sha:sha(bytes),bytes:bytes.length,vertices,triangles,maxR,low,high,
    minArea,invalid,pieces}
 return {bytes,detail}
}
async function main(){
 const produce=buildTool(),list=[]
 for(const compact of [false,true]){
    const row=make(produce,compact)
    const {numErrors:errors,numWarnings:warnings,numInfos:infos,messages}= (await validator.validateBytes(new Uint8Array(row.bytes),{format:'glb',maxIssues:12})).issues
    if(errors||warnings)console.log(messages)
    assert(!errors&&!warnings)
    const v=row.detail
    v.validation={errors,warnings,infos,version:validator.version()}
    list.push(row)
    console.log(v.name,v.vertices,v.triangles,'triangles',v.maxR,'radius',v.minArea,'smallest area',v.validation)
 }
 assert(list[0].detail.triangles>list[1].detail.triangles)
 if(process.argv.includes('--dry'))return
 fs.mkdirSync(target,{recursive:false})
 for(const v of list)fs.writeFileSync(path.join(target,v.detail.name),v.bytes,{flag:'wx'})
 const report={scope:'Maple house willow tray with eleven pears. The picked pear has the same local orientation as in the player scene. Metres, local Y up. Static GLB with five sections and inspection materials.',sources:Object.fromEntries(files.map(f=>[f,sha(fs.readFileSync(f))])),records:list.map(q=>q.detail)}
 fs.writeFileSync(path.join(target,'Willow.json'),JSON.stringify(report,null,1)+'\n',{flag:'wx'})
}
main().catch(e=>{console.error(e);process.exitCode=1})
