const fs=require('node:fs'),assert=require('node:assert/strict')
const check=process.argv.includes('--check')
require('./browser.cjs')(async p=>{
 const info=await p.evaluate(()=>{
  const {T,w,j,tour}=dev
  j.t=0;j.start('watch');dev.draw();w.scene.updateMatrixWorld(true)
  // Broad phase: keep only hard geometry in cells touched by the flight.
  const grid=new Map(),cell=3.61,rem=1/cell
  const id=(x,y,z)=>x*102400+y*320+z
  const cellOf=a=>Math.floor(a*rem)
  const V=()=>new T.Vector3()
  for(let k=0;k<2240;k++){
    const p=tour(k*.05)
    for(let i=cellOf(p.x-6.6);i<=cellOf(p.x+6.6);i++)
    for(let l=cellOf(p.y-6.6);l<=cellOf(p.y+6.6);l++)
    for(let m=cellOf(p.z-6.6);m<=cellOf(p.z+6.6);m++){
       const k=id(i,l,m)
       if(!grid.has(k))grid.set(k,[])
    }
  }
  const a=V(),b=V(),c=V(),min=new T.Vector3(),max=new T.Vector3()
  let triangles=0
  w.scene.traverse(o=>{
   if((o.material!==w.pal.arch&&o.material!==w.pal.sculpt)||!o.isMesh||o.isInstancedMesh)return
   const mesh=o.geometry,index=mesh.index?.array,verts=mesh.attributes.position
   const pt=(v,i)=>v.fromBufferAttribute(verts,index?index[i]:i).applyMatrix4(o.matrixWorld)
   const count=index?index.length:verts.count
   for(let k=0;k<count;k+=3){
     pt(a,k);pt(b,k+1);pt(c,k+2)
     min.copy(a).min(b).min(c);max.copy(a).max(b).max(c)
     if(min.y>60||max.y< -6||min.x>105||max.x< -101||min.z>12||max.z< -190)continue
     let tri=null
     for(let x=cellOf(min.x);x<=cellOf(max.x);x++)
     for(let y=cellOf(min.y);y<=cellOf(max.y);y++)
     for(let z=cellOf(min.z);z<=cellOf(max.z);z++){
       const list=grid.get(id(x,y,z))
       if(list){
         if(!tri){
           tri=new T.Triangle(a.clone(),b.clone(),c.clone())
           tri.tag=(o.parent.name||o.name||'world')+' '+(mesh.attributes.atlas?.getX(index?index[k]:k)||0)
           triangles++
         }
         list.push(tri)
       }
     }
   }
  })
  const hits=[],goofs=[],sword=w.blade.o,ray=new T.Ray()
  const near=V(),end=V(),cross=V(),eye=w.eye,prev=V()
  const segs=[[[0,0,3.082],[0,0,-5.664]], [[-1.182,0,-.47],[1.182,0,-.47]], [[-.318,0,0],[-.031,0,-5.58]],[[.318,0,0],[.031,0,-5.58]], [[0,.222,.106],[0,-.222,.106]]]
  let mind=99,minT=0,closest=99,minVis=99,minVisT=0,bladeSpeed=0,at=0,shrink=2
  function hit(t,name,where,tag){
   const last=hits.at(-1)
   if(!last||t-last.end>.074)hits.push({t,end:t,name,at:where.toArray().map(n=>+n.toFixed(2)),tag})
   else last.end=t
  }
  function cast(a,b,kind,t){
   const len=b.distanceTo(a)
   ray.origin.copy(a);ray.direction.subVectors(b,a).normalize()
   min.copy(a).min(b);max.copy(a).max(b)
   for(let x=cellOf(min.x);x<=cellOf(max.x);x++)
   for(let y=cellOf(min.y);y<=cellOf(max.y);y++)
   for(let z=cellOf(min.z);z<=cellOf(max.z);z++){
     let tests=grid.get(id(x,y,z));if(!tests)continue
     for(let s of tests){
       if(ray.intersectTriangle(s.a,s.b,s.c,false,cross)&&cross.distanceTo(a)<len){hit(t,kind,cross,s.tag);return}
     }
   }
  }
  for(let i=0;i<6720;i++){
    if(i)j.advance(1/60)
    const {turn,t,yaw,pitch,flight,arm,vr,pos}=j
    const time=+(i/60).toFixed(4)
    w.blade.sync({turn,t,yaw,pitch,flight,arm,vr,pos})
    w.blade.carrier.updateMatrixWorld(true)
    eye.position.copy(pos);eye.rotation.set(pitch,-yaw,0,'YXZ');eye.updateMatrixWorld(true)
    if(!w.blade.carrier.visible||sword.scale.x<.161)goofs.push(time)
    shrink=Math.min(shrink,sword.scale.x)
    near.set(0,0,-5.66).applyMatrix4(sword.matrixWorld)
    if(i&&prev.distanceTo(near)>bladeSpeed){bladeSpeed=prev.distanceTo(near);at=time}
    prev.copy(near)
    if(j.dock>=0){
      const pts=[]
      for(let s of [-5.66,-4,-2,0,1,2,3]){
        let p=end.set(0,0,s).applyMatrix4(sword.matrixWorld)
        closest=Math.min(closest,p.distanceTo(pos))
        if(p.clone().applyMatrix4(eye.matrixWorldInverse).z>-.16)continue
        p.project(eye)
        if(Math.abs(p.x)<1.016&&Math.abs(p.y)<1.016)pts.push([p.x,p.y])
      }
      if(pts.length===0)goofs.push(time)
      if(j.dock>.308&&j.dock<.745&&pts.length>1){
        let d=0
        for(const [x,y] of pts)for(const [q,z] of pts)d=Math.max(d,Math.hypot(x-q,(y-z)/eye.aspect))
        if(d<minVis){minVis=d;minVisT=time}
      }
    }
    {
      for(let [k,[A,B]] of segs.entries()){
        a.fromArray(A).applyMatrix4(sword.matrixWorld);b.fromArray(B).applyMatrix4(sword.matrixWorld)
        cast(a,b,k,time)
      }
      for(let x=cellOf(pos.x-.24);x<=cellOf(pos.x+.24);x++)
      for(let y=cellOf(pos.y-.24);y<=cellOf(pos.y+.24);y++)
      for(let z=cellOf(pos.z-.24);z<=cellOf(pos.z+.24);z++){
        for(let tri of grid.get(id(x,y,z))||[]){
          const d=tri.closestPointToPoint(pos,cross).distanceTo(pos)
          if(d<mind){minT=time;mind=d}
          if(d<.091)hit(time,'eye',pos,tri.tag)
        }
      }
    }
  }
  return {triangles,hits,missing:[goofs.length,goofs[0],goofs.at(-1)],closestCamera:mind,at:minT,closestBlade:closest,minVisible:minVis,minVisT,maxStep:bladeSpeed,peakAt:at,minScale:shrink}
 })
 console.log(JSON.stringify(info))
 fs.writeFileSync('work/reach.json',JSON.stringify(info,null,2))
 if(check){
  assert.deepEqual(info.hits,[])
  assert.equal(info.missing[0],0)
  assert.ok(info.minScale>.165&&info.maxStep<.86&&info.closestCamera>.155)
 }
},{width:1280,height:720})
