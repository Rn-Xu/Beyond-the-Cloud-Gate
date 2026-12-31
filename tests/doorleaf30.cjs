// Sweep each actual moving door from jamb to jamb. YZ strips keep the
// two knockers distinct from the plane of the sliding leaf. A strip's
// full swept box includes every intermediate pose, not just keyframes.
const browser=require('./browser.cjs'),assert=require('node:assert/strict')
const compact=process.argv.includes('--mobile'),check=process.argv.includes('--check')
browser(async p=>{
 const info=await p.evaluate(()=>{
  const {j,w,T,pose}=dev,V=T.Vector3,B=T.Box3,tri=new T.Triangle,F=new V(150,70,-201)
  j.start('play')
  const doors=w.movingParts.filter(d=>d.o?.name.startsWith('移门'))
  let triangles=0,checked=0,out=[],gaps=[]
  const rb=n=>+n.toFixed(5),arr=v=>v.toArray().map(rb),empty=b=>b.isEmpty()
  const strip=(p,i,d)=>p.y<.487?0:p.y>2.54?4:p.y<.897?1:p.y<1.497?2:3
  const st=new V(),en=new V()
  for(let d of doors){
     const o=d.o
     d.update(F,0,true)
     o.updateWorldMatrix(true,false)
     st.setFromMatrixPosition(o.matrixWorld)
     const eye=st.clone().add(new V(0,1.347,0))
     pose(eye.x,eye.y,eye.z,0,0,4.634,0,0)
     d.update(eye,0,true)
     o.updateWorldMatrix(true,false);en.setFromMatrixPosition(o.matrixWorld)
     d.update(F,0,true)
     w.scene.updateMatrixWorld(true)
     const shift=en.clone().sub(st)
     const boxes=Array.from({length:5},()=>new B)
     const box=new B()
     const root=o.parent.name, at=arr(st), p=o.geometry.attributes.position,idx=o.geometry.index.array
     let low=Infinity,high=-Infinity
     for(let i=0;i<idx.length;i+=3){
        let u=tri.a.fromBufferAttribute(p,idx[i]),v=tri.b.fromBufferAttribute(p,idx[i+1]),s=tri.c.fromBufferAttribute(p,idx[i+2])
        const k=strip(tri.getMidpoint(new V))
        for(let P of [u,v,s]){
           P.applyMatrix4(o.matrixWorld)
           low=Math.min(P.y,low);high=Math.max(P.y,high)
           boxes[k].expandByPoint(P);boxes[k].expandByPoint(P.add(shift))
        }
     }
     for(const k of boxes)if(!empty(k))box.union(k.expandByScalar(.001))
     let hits={},stat=[],n=0,coords=[]
     for(let {o:r,bounds} of w.stageCells){
        if(!bounds.intersectsBox(box))continue
        let g=r.geometry,m=r.matrixWorld,v=g.attributes.position,I=g.index.array,C=g.attributes.color,A=g.attributes.atlas
        for(let i=0;i<I.length;i+=3){
           const a=tri.a.fromBufferAttribute(v,I[i]).applyMatrix4(m),b=tri.b.fromBufferAttribute(v,I[i+1]).applyMatrix4(m),c=tri.c.fromBufferAttribute(v,I[i+2]).applyMatrix4(m)
           checked++
           if(Math.max(a.y,b.y,c.y)<box.min.y||Math.min(a.y,b.y,c.y)>box.max.y||
              Math.min(a.z,b.z,c.z)>box.max.z||Math.max(a.z,b.z,c.z)<box.min.z||
              Math.min(a.x,b.x,c.x)>box.max.x||Math.max(a.x,b.x,c.x)<box.min.x)continue
           triangles++
           if(!boxes.some(q=>q.intersectsTriangle(tri)))continue
           const key=A.getX(I[i])+'/'+new T.Color().fromBufferAttribute(C,I[i]).getHexString()
           let hit=hits[key]??={n:0,bb:new B}
           hit.n++;n++
           hit.bb.expandByPoint(a).expandByPoint(b).expandByPoint(c)
        }
     }
     for(let [k,v] of Object.entries(hits))stat.push([k,v.n,arr(v.bb.min),arr(v.bb.max)])
     out.push({root,at,shift:arr(shift),y:[rb(low),rb(high)],n,hits:stat.sort((a,b)=>b[1]-a[1]).slice(0,18)})
     if(shift.x<0){
        const other=doors.find(h=>h.o!==o&&h.o.parent===o.parent&&Math.abs(h.wall.z-d.wall.z)<.01&&Math.abs(h.o.position.x-d.o.position.x)<4)
        if(other){other.update(F,0,true);other.o.updateWorldMatrix(true,false);const b=new B().setFromObject(other.o);gaps.push(rb(b.min.x-box.max.x+.001))}
     }
  }
  return {out,gaps,triangles,checked}
 })
 for(const row of info.out)console.log(JSON.stringify(row))
 console.log('doors',info.out.length,'gaps',info.gaps,'intersections',info.out.reduce((s,o)=>s+o.n,0),'candidates',info.triangles,'tested',info.checked)
 if(check){
    assert.equal(info.out.length,10)
    assert(info.out.every(x=>x.n===0&&Math.abs(x.shift[0])>.5))
    assert.equal(info.gaps.length,5)
    assert(info.gaps.every(x=>x>.0004&&x<.011))
 }
},{mobile:compact,width:compact?414:1280,height:compact?896:720})
