'use strict'
// Test every complete lock (including the three small locks on the legs
// and tail). Separate the ear cups, toe and whisker patches before BVH.
// Count each intersecting pair once after removing shared geometric edges.
const T=require('three'),fs=require('fs'),es=require('esbuild'),assert=require('node:assert/strict')
const {precompute,pairs}=require('./movingclearance30.cjs')
const arg=(key,def)=>process.argv.find(s=>s.startsWith('--'+key+'='))?.split('=')[1]||def
const source=arg('reference','.'),label=arg('label','whorl35'),reference=source!=='.'
const txt="export {assemble,jade,sun} from './src/leogate'"+(reference?'':";export {lionIndex} from './src/leodistance'")
const mod={}
Function('module','require',es.buildSync({stdin:{contents:txt,resolveDir:require('path').resolve(source)},bundle:true,platform:'node',format:'cjs',write:false,external:['three'],define:{__DEBUG__:'true'},loader:{'.png':'dataurl','.skin':'binary'}}).outputFiles[0].text)(mod,require)
const {assemble,jade,sun,lionIndex}=mod.exports,report={source,rows:[]}
const I=new T.Matrix4(),a=new T.Vector3(),b=a.clone(),c=a.clone(),A=a.clone(),B=a.clone(),C=a.clone(),tmp=a.clone()
for(let tier of reference?['near','far']:['near','middle','distant','far']){
 const rich=tier!=='far',lod=tier==='middle'?0:tier==='distant'?1:-1
 const stats={tier,count:0,faces:0,checked:0,folded:0,selfPairs:0,flat:0,edges:0,chi:0,against:0,leastDot:1,examples:[]}
 for(let d of [-1,1]){
   const actor=assemble({dark:{value:0},time:{value:0}},new T.Group(),d===1?sun:jade,d,rich)
   for(let o of [actor.frame.children[0],actor.head]){
      const g=o.geometry,p=g.attributes.position,q=g.attributes.normal,idx=g.index.array
      const remap=lod>=0?lionIndex(g,o!==actor.head,lod):null
      const segments=g.parametric.filter(([first,n,m,type])=>type==='sheet'&&(
        rich?(reference?n===25&&m===25:n===32&&m===32):(reference?n===11&&m===11:n===16&&m===16)))
      assert.equal(segments.length,o===actor.head?28:3)
      for(const [first,n,m] of segments){
         const end=first+(n+1)*(m+1),indices=[],ids=new Map(),key=new Map(),edges=new Map()
         const id=i=>{
            if(!ids.has(i)){
               const name=a.fromBufferAttribute(p,i).toArray().map(v=>Math.round(v*1000000)).join(',')
               if(!key.has(name))key.set(name,key.size)
               ids.set(i,key.get(name))
            }
            return ids.get(i)
         }
         for(let k=0;k<idx.length;k+=3){
            if(idx[k]<first||idx[k]>=end)continue
            const tri=[idx[k],idx[k+1],idx[k+2]].map(j=>remap?remap[j]:j)
            if(new Set(tri).size!==3){if(!remap)stats.flat++;continue}
            const V=tri.map(id)
            if(new Set(V).size<3){stats.flat++;continue}
            for(let j=0;j<3;j++){
               const u=V[j],v=V[(j+1)%3],hash=Math.min(u,v)*65536+Math.max(u,v)
               const e=edges.get(hash)||[0,0];e[0]++;e[1]+=u>v?1:-1;edges.set(hash,e)
            }
            a.fromBufferAttribute(p,tri[0]);b.fromBufferAttribute(p,tri[1]);c.fromBufferAttribute(p,tri[2])
            A.fromBufferAttribute(q,tri[0]);B.fromBufferAttribute(q,tri[1]);C.fromBufferAttribute(q,tri[2])
            const nrm=tmp.crossVectors(b.sub(a),c.sub(a))
            if(nrm.lengthSq()<1e-23){stats.flat++;continue}
            const dot=nrm.normalize().dot(A.add(B).add(C).normalize())
            stats.leastDot=Math.min(stats.leastDot,dot)
            if(dot<=0)stats.against++
            indices.push(...tri)
         }
         for(let [e,j] of edges.values())if(e!==2||j!==0)stats.edges++
         if(key.size-edges.size+indices.length/3!==2)stats.chi++
         const geom=new T.BufferGeometry().setAttribute('position',p).setIndex(indices)
         const tree=precompute(geom)
         const r=pairs(tree,I,tree,I,(f,g)=>{
            for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(id(indices[f.idx+i])===id(indices[g.idx+j]))return true
            return false
         },1)
         stats.checked+=r.tested
         stats.count++;stats.faces+=indices.length/3
         if(r.hits){stats.folded++;stats.selfPairs+=r.hits/2;if(stats.examples.length<3)stats.examples.push([d,first,r.where])}
      }
   }
 }
 report.rows.push(stats);console.log(stats)
}
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/'+label+'.json',JSON.stringify(report,null,1))
if(process.argv.includes('--check'))for(const r of report.rows){
   assert.equal(r.count,62)
   assert.equal(r.edges+r.flat+r.chi+r.against+r.selfPairs,0,r.tier)
}
