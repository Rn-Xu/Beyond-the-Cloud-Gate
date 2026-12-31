const assert=require('node:assert/strict')
require('./browser.cjs')(async p=>{
 const out=await p.evaluate(()=>{
  // Axial motion after alignment is strictly monotonic. Intersect projected
  // triangle pairs and compare the Z heights at every extremum of the common
  // polygon. This covers the entire slide, including edge-edge grazing.
  const {o,sheath}=dev.w.blade
  function triangles(root,blade){
    const all=[]
    for(const part of root.children){
      if(!part.isMesh)continue
      const g=part.geometry,pts=g.attributes.position,idx=g.index.array
      if(blade&&part.position.z>0)continue
      const point=k=>({x:pts.getX(k),y:pts.getY(k),z:pts.getZ(k)+(blade?.554:0)})
      const list=Array.from({length:pts.count},(_,k)=>point(k))
      for(let i=0;i<idx.length;i+=3){
         const vertices=[list[idx[i]],list[idx[i+1]],list[idx[i+2]]]
         const [a,b,c]=vertices
         const x0=Math.min(a.x,b.x,c.x),x1=Math.max(a.x,b.x,c.x)
         const y0=Math.min(a.y,b.y,c.y),y1=Math.max(a.y,b.y,c.y)
         const z0=Math.min(a.z,b.z,c.z),z1=Math.max(a.z,b.z,c.z)
         if(blade&&(z0>.046||x1<-.448||x0>.448))continue
         all.push({vertices,x0,x1,y0,y1,z0,z1})
      }
    }
    return all
  }
  const bins=new Map()
  const each=(a,fn)=>{
    for(let i=Math.floor(a.x0*80);i<=a.x1*80;i++)for(let j=Math.floor(a.y0*80);j<=a.y1*80;j++)fn(i*1000+j)
  }
  const instrument=triangles(o,true),tray=triangles(sheath,false)
  for(const t of tray)each(t,k=>{
    if(!bins.has(k))bins.set(k,[])
    bins.get(k).push(t)
  })
  let min=.36,at,intersections=0,pairs=0
  function update(x,y,z,r){
    const d=z-r
    if(d<min){min=d;at=[x,y,z,r]}
    if(d<-1e-6)intersections++
  }
  function point(p,[a,b,c],reverse){
    const x=p.x-a.x,y=p.y-a.y,bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y
    const det=bx*cy-by*cx
    if(Math.abs(det)<1e-16)return
    const u=(x*cy-y*cx)/det,v=(bx*y-by*x)/det
    if(u<0||v<0||u+v>1)return
    const r=a.z+(b.z-a.z)*u+(c.z-a.z)*v
    if(reverse)update(p.x,p.y,r,p.z)
    else update(p.x,p.y,p.z,r)
  }
  function edge(a,b,c,d){
    const x=c.x-a.x,y=c.y-a.y,bx=b.x-a.x,by=b.y-a.y,dx=d.x-c.x,dy=d.y-c.y
    const det=bx*dy-by*dx
    if(Math.abs(det)<1e-17)return
    const u=(x*dy-y*dx)/det,v=(x*by-y*bx)/det
    if(u<0||v<0||u>1||v>1)return
    update(a.x+bx*u,a.y+by*u,a.z+(b.z-a.z)*u,c.z+(d.z-c.z)*v)
  }
  for(let a of instrument){
   each(a,k=>{
     const list=bins.get(k);if(!list)return
     for(let b of list){
        if(b.last===a)continue
        b.last=a
        if(a.x1<b.x0||b.x1<a.x0||a.y1<b.y0||b.y1<a.y0||a.z0-b.z1>Math.max(min,0))continue
        pairs++
        const x=a.vertices,y=b.vertices
        for(let j=0;j<3;j++){
          point(x[j],y,false);point(y[j],x,true)
          for(let l=0;l<3;l++)edge(x[j],x[(j+1)%3],y[l],y[(l+1)%3])
        }
     }
   })
  }
  return {min,at,intersections,pairs,steel:instrument.length,case:tray.length}
 })
 console.log(out)
 if(process.argv.includes('--check'))assert(out.min>0&&out.intersections===0)
},{width:1024,height:576})
