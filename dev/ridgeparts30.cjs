// Pull the original surface buffers for a single landmark from ranges().
// Append four read-only observations in memory. Never modify game files.
// The first vertex and index offsets are cross-checked against a second
// build of the uninstrumented world. No renderer or GPU is required.
'use strict'
const fs=require('node:fs'),path=require('node:path'),es=require('esbuild')
const crypto=require('node:crypto'),assert=require('node:assert/strict'),T=require('three')
const hash=data=>crypto.createHash('sha256').update(data).digest('hex')
function readWorld(root,observe,compact){
   const filename=path.resolve(root,'src/ranges.js')
   const text=fs.readFileSync(filename,'utf8')
   const prior=!text.includes('function taproots(')
   const field=new Map()
   let code=text
   function after(needle,clause){
      assert.equal(code.split(needle).length,2,'Expected unique site '+needle)
      code=code.replace(needle,()=>needle+'\n'+clause+'\n')
   }
   if(observe){
      code+='\nlet observer=null; export function watch(fn){observer=fn}\n'
      after('const side=near?b:distant,f=near?t:trees','if(near&&seed!==82&&seed!==84)observer(seed,"start",side,f,'+(prior?'side':'spars')+')')
      const sliver=text.match(/const peak=spire\(side,[^\n]+/)[0]
      after(sliver,'if(near&&seed!==82&&seed!==84)observer(seed,"stone",side,f,'+(prior?'side':'spars')+')')
      if(!prior)after('    taproots(b,peak,x,y,z,H,a,seed,small,ink)','observer(seed/167,"roots",null,null,b)')
      after('const seedling=rng(173*seed+79)','if(near&&seed!==82&&seed!==84)observer(seed,"tree",side,f,'+(prior?'side':'spars')+','+(prior?'null':'plants')+')')
   }
   const result=es.buildSync({stdin:{contents:code,sourcefile:'ranges.js',resolveDir:path.dirname(filename)},absWorkingDir:process.cwd(),bundle:true,platform:'node',format:'cjs',external:['three'],target:'node20',write:false,loader:{'.png':'dataurl','.skin':'binary','.mp3':'dataurl'},define:{__DEBUG__:'false'}})
   const mod={exports:{}}
   Function('module','require',result.outputFiles[0].text)(mod,require)
   const w={scene:new T.Scene(),pal:{light:new T.MeshBasicMaterial(),rootShade:{value:null},highland:new T.MeshBasicMaterial(),mountainPine:new T.MeshBasicMaterial()},compact}
   const mark=b=>b?[b.n,b.faces]:null
   const seen=new Set()
   if(observe)mod.exports.watch((seed,id,rock,crown,spars,sprouts)=>{
      if(!field.has(seed))field.set(seed,{picked:[],rows:{}})
      const {picked,rows}=field.get(seed)
      rows[id]=[mark(rock),mark(crown),mark(spars)]
      if(sprouts)for(const [spec,{g,list}] of sprouts.items){
         for(const {T0,color} of list){
            if(seen.has(T0))continue
            seen.add(T0)
            const o=g.clone().applyMatrix4(T0)
            const ca=o.attributes.color
            for(let i=0;i<ca.count;i++){
               ca.setXYZ(i,ca.getX(i)*color.r,ca.getY(i)*color.g,ca.getZ(i)*color.b)
            }
            picked.push({spec:spec.name,g:o})
         }
      }
   })
   mod.exports.ranges(w)
   const select=q=>w.scene.children.find(n=>n.name.includes(q))?.geometry
   return {field,prior,source:hash(text),objects:[select('近岭 · 石壁'),select('近岭 · 苍松'),select(prior?'近岭 · 石壁':'松干与盘根')]}
}
function sample(root,compact=false){
   const live=readWorld(root,false,compact)
   const {field,prior,source,objects}=readWorld(root,true,compact)
   assert.equal(field.size,12)
   return function tree(seed=83){
   const {rows,picked}=field.get(seed),out=[]
   function portion(n,label,index,from,to){
      const g=objects[index],v=live.objects[index]
      const [a,i]=rows[from][index],[b,j]=rows[to][index]
      const h=new T.BufferGeometry()
      for(const key of ['position','color','normal','uv','atlas']){
         const attr=g.attributes[key],size=attr.itemSize
         const buf=attr.array.slice(a*size,b*size)
         assert.deepEqual(v.attributes[key].array.subarray(a*size,b*size),buf)
         h.setAttribute(key,new T.BufferAttribute(buf,size))
      }
      const ix=g.index.array.subarray(i,j)
      assert.deepEqual(v.index.array.subarray(i,j),ix)
      const indices=Array.from(ix,k=>k-a)
      assert(indices.length%3===0&&indices.every(k=>k>=0&&k<b-a))
      h.setIndex(indices)
      out.push({name:n,label,g:h,proof:{name:['近岭 · 石壁','近岭 · 苍松',prior?'近岭 · 石壁':'飞来峰 · 松干与盘根'][index],vertices:[a,b],indices:[i,j]}})
   }
   portion('crag','峰岩',0,'start','stone')
   if(!prior)portion('roots','盘根',2,'stone','roots')
   portion('limbs','树干与枝杈',2,prior?'stone':'roots','tree')
   portion('foliage','松针叶簇',1,'start','tree')
   for(const [i,item] of picked.entries())out.push({name:'herb'+i,label:item.spec,g:item.g})
   const info=out.map(({name,g,label,proof})=>{
      const p=g.attributes.position
      g.computeBoundingBox()
      const bb=g.boundingBox
      return {name,label,vertices:p.count,triangles:g.index.count/3,min:bb.min.toArray(),max:bb.max.toArray(),proof,
              positions:hash(Buffer.from(p.array.buffer,p.array.byteOffset,p.array.byteLength)),indices:hash(Buffer.from(Uint32Array.from(g.index.array).buffer))}
   })
   return {prior,source,out,info,seed}
   }
}
function ridge(root){return sample(root)()}
module.exports=ridge
module.exports.scenery=sample
if(require.main===module){
 const {info,prior}=ridge(process.argv[2]||'.')
 console.log(prior?'reference':'current')
 console.table(info.map(({name,label,vertices,triangles,min,max})=>({name,label,vertices,triangles,bottom:+min[1].toFixed(3),top:+max[1].toFixed(3)})))
}
