const assert=require('node:assert/strict')
// Inspect the actual exported surfaces, independently from the game colliders.
require('./browser.cjs')(async page=>{
 const report=await page.evaluate(()=>{
  const {w,T}=dev
  const {gears,sun}=w.starProps
  const v=()=>new T.Vector3()
  const A=v(),B=v(),C=v(),P=v(),O=v(),tri=new T.Triangle(A,B,C)
  const ranges=[]
  for(let gear of gears){
    let lo=Infinity,hi=0
    for(const o of gear.children){
      const {attributes,index}=o.geometry
      const point=(V,i)=>V.fromBufferAttribute(attributes.position,index.array[i])
      for(let k=0;k<index.count;k+=3){
        point(A,k);point(B,k+1);point(C,k+2)
        hi=Math.max(hi,A.length(),B.length(),C.length())
        lo=Math.min(lo,tri.closestPointToPoint(O,P).length())
      }
    }
    ranges.push([lo,hi])
  }
  sun.geometry.computeBoundingSphere()
  ranges.push([0,sun.geometry.boundingSphere.radius*1.092])
  const radialGaps=ranges.slice(1).map((r,i)=>ranges[i][0]-r[1])
  const floor=gears[0].position.y-ranges[0][1]-.311
  const {rings,pearl,base}=w.flowerProps
  const prev=w.lens.picture
  w.lens.picture=()=>({})
  const cuts=[],maxReach=[0,0,0],ray=new T.Ray(),Q=v(),R=v()
  function directed(a,b,c,d,e){
     ray.origin.copy(a);ray.direction.subVectors(b,a)
     const len=ray.direction.lengthSq()
     if(len<1e-18)return null
     ray.direction.normalize()
     return ray.intersectTriangle(c,d,e,false,Q)&&Q.distanceToSquared(a)<=len
  }
  function hit([a,b,c],[d,e,f]){
    return directed(a,b,d,e,f)||directed(b,c,d,e,f)||directed(c,a,d,e,f)||
     directed(d,e,a,b,c)||directed(e,f,a,b,c)||directed(f,d,a,b,c)
  }
  let pairs=0,boxes=0,minDew=Infinity
  for(const t of [43.1,44.258,44.662,45.1,45.42,46.924,48.99,51.236]){
     dev.go(t)
     const lists=rings.map((o,j)=>{
       o.updateMatrix()
       const g=o.geometry,xyz=g.attributes.position,idx=g.index.array
       const verts=Array.from({length:xyz.count},(_,i)=>v().fromBufferAttribute(xyz,i).applyMatrix4(o.matrix))
       const batch=[]
       for(const x of verts)maxReach[j]=Math.max(maxReach[j],Math.hypot(x.x,x.z))
       for(let i=0;i<idx.length;i+=3){
         const pts=[verts[idx[i]],verts[idx[i+1]],verts[idx[i+2]]]
         const box=new T.Box3().setFromPoints(pts)
         batch.push({pts,box})
       }
       return batch
     })
     for(let j=0;j<2;j++){
       const a=lists[j],b=lists[j+1],bin=new Map()
       const each=({box},cb)=>{
         const x=Math.floor(box.min.x*15),y=Math.floor(box.min.y*15),z=Math.floor(box.min.z*15)
         for(let i=x;i<=box.max.x*15;i++)for(let k=y;k<=box.max.y*15;k++)for(let l=z;l<=box.max.z*15;l++)cb(i*10000+k*100+l)
       }
       for(let item of a)each(item,i=>{
         if(!bin.has(i))bin.set(i,[])
         bin.get(i).push(item)
       })
       let found=0
       for(let x of b)each(x,i=>{
         if(!bin.has(i))return
         for(const y of bin.get(i)){
            boxes++
            if(!x.box.intersectsBox(y.box))continue
            pairs++
            if(hit(x.pts,y.pts)){
              if(found===0)cuts.push({j,t,near:Q.toArray().map(v=>v.toFixed(4)).join(' ')})
              found++
            }
         }
       })
     }
     // Ignore the glow billboard. Test every point of the physical jewel.
     pearl.updateMatrix()
     for(const o of pearl.children)if(o.isMesh){
       const pts=o.geometry.attributes.position
       for(let k=0;k<pts.count;k++)minDew=Math.min(minDew,P.fromBufferAttribute(pts,k).applyMatrix4(pearl.matrix).y)
     }
  }
  w.lens.picture=prev
  return {radialGaps,floor,boxes,pairs,maxReach,minDew,cuts}
 })
 console.log(report)
 if(process.argv.includes('--check')){
    assert.ok(Math.min(...report.radialGaps)>.022&&report.floor>.09)
    assert.ok(report.minDew>1.75&&Math.max(...report.maxReach)<1.551)
    assert.deepEqual(report.cuts,[])
 }
},{width:1024,height:576})
