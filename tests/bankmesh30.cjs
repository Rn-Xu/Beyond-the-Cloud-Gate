// Surface and placement audit, using the same construction functions as the
// game. Root contacts belong inside the soil. No extra colliders are added.
'use strict'
const T=require('three'),lib=require('./poolsource30.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
const {inspect}=require('./meshquality.cjs'),{pairs,precompute}=require('./movingclearance30.cjs')
const I=new T.Matrix4(),long=process.argv.includes('--long')
function pond(id,compact){
 const w={floors:[],blocks:[],actors:[],stageCells:[],pal:{arch:new T.MeshPhongMaterial()},compact}
 const p=new T.Group(),b=new lib.Batch()
 b.compact=compact;b.detail=new lib.Batch()
 const s={w,p,b,pad(){w.floors.push({})},data:{id,x:0,y:0,z:0,r:13.6}}
 lib.basinCourt(s)
 for(let [x,z,y,arm] of lib.pierMap(id))lib.lotusPier(s,x,z,y,arm,lib.bed)
 return {id,compact,s,...w.gravel[id]}
}
function section(g,a,b,first,last){
 const part=new T.BufferGeometry()
 for(let [key,attr] of Object.entries(g.attributes)){
    part.setAttribute(key,new T.BufferAttribute(attr.array.slice(a*attr.itemSize,b*attr.itemSize),attr.itemSize))
 }
 part.setIndex(new T.BufferAttribute(g.index.array.slice(first,last).map(i=>i-a),1))
 return part
}
function leafIndex(data){
 let j=0
 const idx=data.g.index.array
 return data.grids.map(({from,n,m,stone},i)=>{
    const end=data.grids[i+1]?.from??data.g.attributes.position.count
    const start=j
    while(j<idx.length&&idx[j]<end)j+=3
    const q=section(data.g,from,end,start,j)
    q.computeBoundingBox()
    return {i,stone,n,m,g:q,from,end,bounds:q.boundingBox}
 })
}
module.exports={pond,section,leafIndex}
if(require.main===module){
const report=[]
for(let compact of [false,true])for(let id of [2,3]){
 const {data,ground,s}=pond(id,compact)
 const parts=leafIndex(data),floor=precompute(ground)
 const missed=[],stems=[],rough=[],self=[],clashes=[],posts=[]
 const log=console.log
 let faces=0,rooted=0,settled=0,leaves=0,broad=0
 let clearance=1,top=-10
 function check(g,name){
    let r
    try{
       // A UV seam and the apex of a cap have separate normals per
       // sector. Join only bit-identical XYZ duplicates for this check.
       const p=g.attributes.position.array,dict=new Map()
       const linked=new T.BufferGeometry()
       for(let [k,a] of Object.entries(g.attributes))linked.setAttribute(k,a)
       linked.setIndex(new T.BufferAttribute(g.index.array.map(i=>{
          const key=p[3*i]+' '+p[3*i+1]+' '+p[3*i+2]
          if(!dict.has(key))dict.set(key,i)
          return dict.get(key)
       }),1))
       console.log=()=>{};r=inspect(name,linked)
    }
    finally{console.log=log}
    if(r.hits||r.collapsed||r.invalid||r.flips)self.push(r)
 }
 for(let e of parts){
    faces+=e.g.index.count/3
    if(e.stone||long||e.i%3===0)check(e.g,e.i)
    e.model=precompute(e.g)
    let touch=pairs(floor,I,e.model,I,null,1).hits
    if(!touch)missed.push([e.i,e.stone,e.bounds.min.toArray()])
    else if(e.stone)settled++
    else rooted++
    if(!e.stone)leaves++
    top=Math.max(top,e.bounds.max.y)
    if(e.bounds.max.y>lib.lakes[id].level)rough.push([e.i,e.bounds.max.y])
 }
 for(let i=0;i<parts.length;i++){
    const A=parts[i]
    if(!A.stone)continue
    for(let j=0;j<parts.length;j++){
       const B=parts[j]
       if(B.stone&&j<=i)continue
       if(!A.bounds.intersectsBox(B.bounds))continue
       broad++
       const r=pairs(A.model,I,B.model,I)
       if(!r.hits)continue
       if(B.stone)clashes.push([i,j,r.hits])
       else stems.push([i,j,r.hits])
    }
 }
 for(const [index,q] of s.piers.entries()){
    check(q.g,'pier '+index)
    let shell=precompute(q.g),support=pairs(shell,I,floor,I,null,1)
    if(!support.hits)posts.push([index,'no ground'])
    for(let e of parts){
       if(!shell.node.bounds.intersectsBox(e.bounds))continue
       const k=pairs(shell,I,e.model,I,null,1)
       if(k.hits)posts.push([index,'inlay',e.i])
    }
    const n=q.g.attributes.position,row=n.count-(q.N+1)
    for(let i=row;i<n.count;i++)clearance=Math.min(clearance,q.seat-n.getY(i))
 }
 assert.equal(faces,data.g.index.count/3)
 const stats={compact,id,faces,stones:data.stones.length,settled,rooted,leaves,groups:data.tussocks.length,broad,top,
      piers:s.piers.length,seatGap:clearance,posts,missed,rough,self,clashes,stems}
 log([id,compact,faces,data.stones.length,settled,leaves,rooted,top.toFixed(4),clearance.toFixed(5)].join(' '),
     JSON.stringify([posts.length,missed.length,rough.length,self.length,clashes.length,stems.length]),
     JSON.stringify([posts.slice(0,3),missed.slice(0,1),self.slice(0,1),clashes.slice(0,1),stems.slice(0,2)]))
 report.push(stats)
}
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/riverbed-'+(long?'full':'sample')+'.json',JSON.stringify(report,null,1))
if(process.argv.includes('--check'))for(let o of report){
  assert(!o.posts.length&&!o.missed.length&&!o.rough.length&&!o.self.length&&!o.clashes.length&&!o.stems.length)
}
}
