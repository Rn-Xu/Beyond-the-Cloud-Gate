// Checks the actual triangle surfaces. Only split UV seams are welded
// here, in micrometres. Decorative hardware and charcoal are separate.
'use strict'
const T=require('three'),fs=require('fs'),assert=require('node:assert/strict'),es=require('esbuild')
const {inspect}=require('./meshquality.cjs')
const {precompute,pairs}=require('./movingclearance30.cjs')
const {cos,sin,PI}=Math
const moduleOut={}
const program=es.buildSync({stdin:{contents:`
  export {grille,vents,base,top,axis,charcoal} from './src/cinder'
  export {mortarShell} from './src/millstone'
  export {clothMesh,nap} from './src/ricecloth'
  export {H,steamer} from './src/kilnware'
  export {twill} from './src/basketwork'
  export {Batch} from './src/base'
`,resolveDir:process.cwd()},write:false,platform:'node',format:'cjs',bundle:true,external:['three'],define:{__DEBUG__:'true'},loader:{'.skin':'binary','.png':'dataurl'}})
Function('module','require',program.outputFiles[0].text)(moduleOut,require)
const {grille,vents,base,top,axis,nap,H,clothMesh,mortarShell,charcoal,Batch}=moduleOut.exports
const report=[],bads=[]
const check=(q,...why)=>{if(!q)bads.push(why)}
const I=new T.Matrix4()
function join(g){
   const pos=g.attributes.position,p=[],a=[],N=new T.Vector3(),ids=new Map()
   const idx=Array.from(g.index.array,i=>{
      N.fromBufferAttribute(pos,i)
      const key=N.toArray().map(x=>Math.round(x*1e6)).join(',')
      if(!ids.has(key)){ids.set(key,ids.size);p.push(...N.toArray())}
      return ids.get(key)
   })
   const result=new T.BufferGeometry()
   result.setIndex(idx).setAttribute('position',new T.Float32BufferAttribute(p,3))
   result.computeVertexNormals()
   return result
}
function contact(b,small,name,chi){
   const g=join(b.geo()),idx=g.index.array
   const checkup=inspect(name,g),attr=g.attributes.position,edges=new Map()
   let inward=0,loose=0
   const link=(a,b)=>{const k=Math.min(a,b)*attr.count+Math.max(a,b)
      const bit=a<b?1:2
      if((edges.get(k)||0)&bit)inward++
      edges.set(k,(edges.get(k)||0)|bit)
   }
   for(let i=0;i<idx.length;i+=3){
      const [a,b,c]=idx.subarray(i,i+3)
      link(a,b);link(b,c);link(c,a)
   }
   for(let t of edges.values())if(t!==3)loose++
   const euler=attr.count-edges.size+idx.length/3
   check(!inward&&!loose&&euler===chi,name,{small,inward,loose,euler,chi})
   check(!checkup.hits&&!checkup.collapsed&&!checkup.invalid,name,checkup)
   report.push({small,name,...checkup,euler,inward,loose})
   return g
}
function countRay(g,orig,dir,len){
   const mesh=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}))
   const ray=new T.Raycaster(new T.Vector3(...orig),new T.Vector3(...dir),.00001,len)
   return ray.intersectObject(mesh,false)
}

for(const small of [false,true]){
   const clay=new Batch(),coal=new Batch(),bowl=new Batch(),brass=new Batch()
   grille(clay,small);charcoal(coal,small);mortarShell(bowl,brass,small)
   const fire=contact(clay,small,'clay grille',2-2*(vents-1))
   const stone=contact(bowl,small,'pounding bowl',2)
   const mesh=coal.geo()
   const result={small,name:'vents',holes:0,ember:0,wall:0}
   let glazed=0
   for(let i=0;i<vents;i++)for(const t of [.0,.48]){
      const a=PI*2*(i+t)/vents
      const start=[.508*sin(a),axis+.00097,.508*cos(a)],dir=[-sin(a),0,-cos(a)]
      const blocked=countRay(fire,start,dir,.14).length
      if(t===0){
         if(!blocked)result.holes++
         if(countRay(mesh,start,dir,.236).length)result.ember++
      }else if(blocked>=2)result.wall++
   }
   check(result.holes===vents&&result.ember===vents&&result.wall===vents,result)
   const strip=pairs(precompute(stone),I,precompute(brass.geo()),I)
   check(strip.hits,'gold not keyed')
   report.push(result)
   const cloth=new Batch()
   clothMesh(cloth,small)
   let max=0,min=3
   const piece=cloth.geo()
   let onTop=0
   for(let [x,z]of [[-1.327,1.021],[-1.609,1.374],[-1.364,1.765]])for(let k=0;k<24;k++){
      const a=k*PI/12
      const hits=countRay(piece,[x+.077*sin(a),H+.01,z+.077*cos(a)],[0,-1,0],.02)
      if(!hits.length)continue
      const y=hits[0].point.y-H
      max=Math.max(y,max);min=Math.min(y,min)
      if(Math.abs(y-nap)<.000012)onTop++
   }
   const support={name:'bowl feet',small,onTop,min,max}
   check(onTop===72,support)
   report.push(support)
}
const {twill,steamer}=moduleOut.exports
function portion(g,start,end){
    const part=new T.BufferGeometry()
    part.setAttribute('position',g.attributes.position)
    part.setIndex(new T.BufferAttribute(g.index.array.slice(start,end),1))
    return part
}
for (const compact of [true,false]){
   const cage=steamer(new T.Group(),{compact,time:{value:0},dark:{value:0},maps:{}}),lid=cage.lid.geometry
   let end=0
   while(lid.index.array[end]<lid.partStarts[1])end++
   const band=precompute(portion(lid,0,end)),b=new Batch(),layers=[[],[]]
   let short=0,n=0,checked=0,hits=0,ex=[]
   twill(b,compact,(g,d,warp,i)=>{
     n++
     const l=precompute(g),p=g.attributes.position
     let starts=0,ends=0
     let c=pairs(band,I,l,I,(a,b)=>{
        const mid=a.getMidpoint(new T.Vector3())
        if((warp>0?mid.z:mid.x)<0)starts++
        else ends++
        return true
     },1)
     if(!starts||!ends){short++;if(ex.length<3)ex.push([d,warp,i,starts,ends])}
     if(warp>0)layers[d>0?1:0].push(l)
     else for(let g of layers[d>0?1:0]){
        const t=pairs(g,I,l,I,null,1)
        checked+=t.tested
        if(t.hits){hits+=t.hits;if(ex.length<5)ex.push([d,warp,i,t.hits,t.where])}
     }
   })
   const result={name:'lidded twill',compact,n,short,checked,hits,tri:b.faces/3,example:ex}
   report.push(result)
   check(!hits&&!short,result)
   console.log(result)
}
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/shopforms.json',JSON.stringify({report,bads},null,2))
console.log(report.filter(x=>x.name==='vents'||x.name==='bowl feet'))
assert.deepEqual(bads,[])
