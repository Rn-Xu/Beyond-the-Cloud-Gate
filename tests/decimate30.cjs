const fs=require('fs'),T=require('three'),assert=require('node:assert/strict')
const {decode}=require('../dev/thin.cjs'),{inspect}=require('./meshquality.cjs')
function validate(name){
 const data=fs.readFileSync('assets/'+name+'LOD.skin'),{p,I}=decode(name)
 const n=data.readUInt32LE(0),L=data.readUInt32LE(4)
 assert.equal(n,p.length/3)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(p,3))
 g.setIndex(new T.BufferAttribute(I,1))
 g.computeVertexNormals()
 for(let k=0;k<L;k++){
   const seen=new Set(),edge=new Map(),remap=new Uint16Array(data.buffer,data.byteOffset+8+2*n*k,n)
   let triangles=[]
   for(let i=0;i<I.length;i+=3){
      const q=[remap[I[i]],remap[I[i+1]],remap[I[i+2]]]
      if(q[0]===q[1]||q[1]===q[2]||q[0]===q[2])continue
      triangles.push(...q)
      for(let j=0;j<3;j++){
         const a=q[j],b=q[(j+1)%3],key=Math.min(a,b)*65536+Math.max(a,b)
         seen.add(a)
         const previous=edge.get(key)||0
         assert.equal(previous&(a<b?1:2),0,'duplicate directed edge')
         edge.set(key,previous|(a<b?1:2))
      }
   }
   for(let e of edge.values())assert.equal(e,3,'open edge')
   assert.equal(seen.size-edge.size+triangles.length/3,2)
   g.setIndex(triangles)
   inspect(name+' / '+(k+1),g)
 }
}
const files=process.argv.slice(2).filter(p=>!p.startsWith('-'))
for(const name of files.length?files:['longHorn','longHornLite','jiuqiu'])validate(name)
