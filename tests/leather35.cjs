'use strict'
// Tabulate the closed leather silhouettes, not the thin foil underlays.
// For the kinetic test take the triangles from the merged game meshes.
const es=require('esbuild'),fs=require('fs'),T=require('three'),assert=require('node:assert/strict')
const {precompute,pairs}=require('./movingclearance30.cjs')
const txt="export {Batch} from './src/base'; export {paperShow} from './src/windowshow';"
const mod={}
Function('module','require',es.buildSync({stdin:{contents:txt,resolveDir:process.cwd()},platform:'node',bundle:true,write:false,format:'cjs',external:['three'],loader:{'.skin':'binary','.png':'dataurl'},define:{__DEBUG__:'true'}}).outputFiles[0].text)(mod,require)
const {Batch,paperShow}=mod.exports
const I=new T.Matrix4(),a=new T.Vector3(),b=a.clone(),c=a.clone(),temp=a.clone()
function audit(g){
   const p=g.attributes.position,count=p.count,verts=[],edges=new Map(),key=new Map(),holes=g.parameters.shapes.holes.length
   for(let i=0;i<count;i++){
      const hash=a.fromBufferAttribute(p,i).toArray().map(v=>Math.round(v*1e6)).join()
      if(!key.has(hash))key.set(hash,key.size)
      verts.push(key.get(hash))
   }
   let flat=0
   for(let i=0;i<count;i+=3){
      a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2)
      if(temp.crossVectors(b.sub(a),c.sub(a)).lengthSq()<1e-23)flat++
      for(let j=0;j<3;j++){
         const u=verts[i+j],v=verts[i+(j+1)%3]
         const hash=Math.min(u,v)*65536+Math.max(u,v)
         const edge=edges.get(hash)||[0,0];edge[0]++;edge[1]+=u>v?1:-1
         edges.set(hash,edge)
      }
   }
   g.computeBoundingBox()
   const ref=g.clone().setIndex(Array.from({length:count},(_,i)=>i)),node=precompute(ref)
   const r=pairs(node,I,node,I,(f,h)=>{
      for(let k=0;k<3;k++)for(let j=0;j<3;j++)if(verts[f.idx+k]===verts[h.idx+j])return true
   },1)
   return {holes,n:count/3,flat,broken:Array.from(edges.values()).filter(([a,b])=>a!==2||b!==0).length,
      chi:key.size-edges.size+count/3,intersections:r.hits/2,tried:r.tested,bounds:g.boundingBox.min.toArray().map(q=>+q.toFixed(4)),contact:r.where}
}
const report={parts:[],errors:[],holes:0,tested:0,meshes:[],actions:[]}
const rich=process.argv.includes('--long'),M=rich?512:59
let d
const original=Batch.prototype.add
Batch.prototype.add=function(g,...args){
   if(g.isExtrudeGeometry||g.type==='ExtrudeGeometry'){
      const data=audit(g)
      report.tested+=data.tried
      report.holes+=data.holes
      if(data.chi!==2-2*data.holes||data.flat||data.intersections||data.broken)report.errors.push([d,report.parts.length,data])
      report.parts.push(data)
   }
   return original.call(this,g,...args)
}
const R=5.762*.326*.5*.794
const brief=process.argv.includes('--brief')
for(let compact of [false,true])for(let hare of [true,false]){
   d=[compact,hare]
   const show=paperShow(hare,null,compact,R)
   const {root,pose,arm,joint,panel,pendant}=show
   const groups=root.children
   const meta={compact,hare,meshes:groups.map(o=>[o.name,o.geometry.index.count/3])}
   report.meshes.push(meta)
   if(brief)continue
   const sets=groups.map(o=>{
       const g=o.geometry,p=g.attributes.position,q=g.attributes.atlas,ix=g.index.array,j=[]
       const pts=[]
       for(let k=0;k<ix.length;k+=3){
          const id=ix[k],code=q.getX(id)
          if(code===1)continue
          if(o===panel&&(code===4||code===8))continue
          j.push(ix[k],ix[k+1],ix[k+2])
       }
       // The rim itself and its fret belong to the fixed frame. Test
       // their clearance against the maximum radius of each mobile part.
       for(let k of new Set(j))pts.push(new T.Vector3().fromBufferAttribute(p,k))
       const mesh=new T.BufferGeometry().setAttribute('position',p).setIndex(j)
       return {o,pts,node:precompute(mesh)}
   })
   const track={compact,hare,samples:0,largest:0,leastFront:1,leastBack:1,leastMarker:1,through:0,against:{},dominant:null,examples:[],test:0}
   const probes=[]
   for(let i=0;i<sets.length;i++)for(let j=i+1;j<sets.length;j++)probes.push([sets[i],sets[j]])
   for(let k=0;k<=M;k++){
      const t=k/M*18.3,phase=(k/M*7.41)%.867,tied=(k/M*8.54)%3.116
      pose(t,phase,tied);root.updateMatrixWorld(true)
      track.samples++
      for(let {o,pts} of sets.slice(1)){
         for(let pt of pts){
            temp.copy(pt).applyMatrix4(o.matrix)
            const radius=Math.sqrt(temp.x*temp.x+temp.y*temp.y)
            if(radius>track.largest){track.largest=radius;track.dominant=[k,o.name,temp.toArray()]}
            track.leastFront=Math.min(track.leastFront,.098-temp.z)
            track.leastBack=Math.min(track.leastBack,temp.z-.009)
            track.leastMarker=Math.min(track.leastMarker,(R-.112)-radius)
         }
      }
      for(let [l,r] of probes){
         const key=l.o.name+'/'+r.o.name
         const info=pairs(l.node,l.o.matrix,r.node,r.o.matrix,null,1)
         track.test+=info.tested
         if(info.hits){
            if(!track.against[key]||k===Math.floor(M*.67))track.examples.push({key,k,pairs:info.hits,where:info.where})
            track.against[key]=(track.against[key]||0)+info.hits
            track.through++
         }
      }
   }
   report.actions.push(track)
   console.log(compact,hare,track.largest,track.leastFront,track.leastBack,track.against)
}
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/leather35.json',JSON.stringify(report,null,2))
console.log(report.parts.length,report.holes,report.tested,report.errors.length)
console.log(report.errors.slice(0,18).map(([d,i,a])=>[d.join(),i,a.holes,a.flat,a.broken,a.intersections,...a.bounds]))
if(process.argv.includes('--check')){
   assert.equal(report.errors.length,0)
   assert.equal(report.actions.length,4)
   for(let t of report.actions){
      assert(t.leastFront>0&&t.leastBack>0&&t.leastMarker>0)
      assert.equal(t.through,0)
   }
}
