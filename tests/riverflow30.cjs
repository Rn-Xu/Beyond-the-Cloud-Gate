// Use the model's real spine wave and vertex attributes. The initial test
// bounds *all* possible currents: the vertex shader only lowers a tip,
// never moves a root, and the XZ shift is bounded by .222*v*v metres.
// Overlapping bounds fall back to the exact per-eye shared deformation.
'use strict'
const T=require('three'),assert=require('node:assert/strict'),fs=require('node:fs')
const {pond,leafIndex}=require('./bankmesh30.cjs')
const {brocadeAt,scaledCarp,lane,sideOfPool,smooth,vec}=require('./poolsource30.cjs')
const {precompute,pairs}=require('./movingclearance30.cjs')
const {sin,cos,abs,sqrt,max,min,hypot}=Math
const has=s=>process.argv.includes('--'+s),long=has('long'),compact=has('mobile'),quick=has('quick')
const tier=quick?2:0,rate=quick?6:long?10:6
const {s,data}=pond(2,compact)
const parts=leafIndex(data),pebbles=parts.filter(e=>e.stone),leaves=parts.filter(e=>!e.stone)
const quat=new T.Quaternion(),rot=new T.Euler(0,0,0,'YXZ'),S=vec(),mat=new T.Matrix4(),I=new T.Matrix4()
const P=vec(),Q=vec(),R=vec(),B=new T.Box3(),C=new T.Box3(),fish=new Map(),report={long,tier,rate,compact,
    paths:[],frames:0,minBox:3,fish:0,vertices:0,overlap:0,water:0,triangles:0,hit:0,narrow:0,excursions:[],drift:0,rigid:0}
const poses=Array.from({length:7},()=>({x:0,y:0,z:0,w:0})),player=poses[0]
for(let leaf of leaves){
   const attr=leaf.g.attributes
   const hull=leaf.hull=new T.Box3()
   for(let i=0;i<attr.position.count;i++){
      const h=attr.uv.getY(i)**2
      const p=P.fromBufferAttribute(attr.position,i)
      hull.expandByPoint(Q.set(p.x-h*.223,p.y-h*.084,p.z-h*.223))
      hull.expandByPoint(Q.set(p.x+h*.223,p.y,p.z+h*.223))
   }
   leaf.live=leaf.g.clone()
   leaf.solid=s.piers.map(q=>({mesh:q.g,name:'pier'})).filter(e=>{
      e.mesh.computeBoundingBox()
      return e.mesh.boundingBox.intersectsBox(hull)
   })
   for(let p of pebbles)if(hull.intersectsBox(p.bounds))leaf.solid.push({mesh:p.g,name:'stone'})
}
for(let p of pebbles)p.hull=p.bounds
function bend(e,t){
 if(e.stone)return e.g
 if(e.now===report.frames)return e.live
 e.now=report.frames;e.mesh=null
 const a=e.g.attributes,live=e.live.attributes.position,box=e.live.boundingBox
 box.makeEmpty()
 for(let i=0;i<live.count;i++){
    let {x,y,z}=P.fromBufferAttribute(a.position,i)
    const q=a.uv.getY(i),h=q*q,phase=(a.atlas.getX(i)%1)*6.83
    const u=t*1.279+x*.773-z*.628
    const bx=.033*sin(u+1.731*q)+.023*cos(u*1.331+phase)
    const bz=.023*cos(u*.756+1.07*q)+.019*sin(u*1.712+phase)
    let sx=0,sz=0,dip=0
    for(let j=0;j<poses.length;j++){
       const v=poses[j]
       if(!v.w)continue
       const dx=x-v.x,dz=z-v.z,sq=dx*dx+dz*dz,d=j?.447:.65
       if(sq>=d*d)continue
       const k=(1-smooth(sq,.006,d*d))*(j?1-smooth(abs(v.y-y),.32,.839):1)*v.w
       sx+=dx*k/sqrt(sq+.009);sz+=dz*k/sqrt(sq+.009)
       dip=max(dip,k)
    }
    const f=.143/sqrt(1+sx*sx+sz*sz)
    Q.set(x+h*(bx+sx*f),y-h*(.071*dip+.15*hypot(bx,bz)),z+h*(bz+sz*f))
    if(!q&&Q.distanceTo(P)>1e-7)report.rigid++
    report.drift=max(report.drift,Q.distanceTo(P))
    box.expandByPoint(Q)
    live.setXYZ(i,Q.x,Q.y,Q.z)
 }
 return e.live
}
function record(a,b,info){
   const r=pairs(a,I,b,I,null,1)
   report.triangles+=r.tested
   if(!r.hits)return
   report.hit+=r.hits
   if(report.excursions.length<14)report.excursions.push([info,r.hits,r.where])
}
function body(f,t){
   let cached=fish.get(f.id)
   if(!cached){
      const g=scaledCarp(f.id,tier)
      cached={g,model:g.clone()};fish.set(f.id,cached)
   }
   const {g,model}=cached,F=model.attributes.position,G=g.attributes
   mat.compose(f.output,quat.setFromEuler(rot.set(f.pitch,f.heading,f.roll)),S.setScalar(f.scale))
   B.makeEmpty()
   for(let i=0;i<G.position.count;i++){
      brocadeAt(P.fromBufferAttribute(G.position,i),f.wave,G.atlas.getX(i),Q).applyMatrix4(mat)
      B.expandByPoint(Q)
      F.setXYZ(i,Q.x,Q.y,Q.z)
   }
   report.vertices+=G.position.count;report.fish++
   for(const e of parts){
      const a=B.min,b=B.max,u=e.hull.min,v=e.hull.max
      const gap=max(0,u.x-b.x,a.x-v.x,u.y-b.y,a.y-v.y,u.z-b.z,a.z-v.z)
      report.minBox=min(report.minBox,gap)
      if(!B.intersectsBox(e.hull))continue
      report.overlap++
      const part=bend(e,t)
      if(!B.intersectsBox(part.boundingBox))continue
      report.narrow++
      // Only faces inside this envelope can touch this blade. Carry the
      // exact vertex index through to the BVH; no silhouette proxy.
      const box=C.copy(part.boundingBox).expandByScalar(.00001)
      const idx=g.index.array,L=box.min,H=box.max,p=F.array,near=[]
      for(let k=0;k<idx.length;k+=3){
         const a=3*idx[k],b=3*idx[k+1],c=3*idx[k+2]
         if(min(p[a],p[b],p[c])>H.x||max(p[a],p[b],p[c])<L.x||
            min(p[a+1],p[b+1],p[c+1])>H.y||max(p[a+1],p[b+1],p[c+1])<L.y||
            min(p[a+2],p[b+2],p[c+2])>H.z||max(p[a+2],p[b+2],p[c+2])<L.z)continue
         near.push(idx[k],idx[k+1],idx[k+2])
      }
      if(!near.length)continue
      model.setIndex(near)
      const body=precompute(model),cover=e.mesh??=precompute(part)
      record(body,cover,[report.paths.at(-1),f.id,e.i,t])
   }
}
function play(name,d,at,duration,pos){
 report.paths.push(name+d)
 const side=sideOfPool(d,compact),eye=vec()
 for(let j=0;j<=duration*60;j++){
    const t=at+j/60
    const [x,z,want,v]=pos?pos(j/60):[0,0,0,0]
    side.awake=!!pos
    eye.set(x*d-86,6,-54+z)
    lane(side,eye,t,1/60,want,v)
    if(j%Math.round(60/rate))continue
    report.frames++
    Object.assign(player,{x:x*d,y:0,z,w:+!!pos})
    for(let f of poses.slice(1))f.w=0
    let count=1
    for(let f of side.swimmers)Object.assign(poses[count++],{...f.output,w:min(1,.764*f.scale+.169*f.flare)})
    for(let f of side.swimmers)body(f,t)
    for(let e of leaves)if(e.solid.length&&abs(e.hull.max.x-d*4.006)<2.86&&e.hull.max.z>.15){
       const part=bend(e,t)
       for(let k of e.solid){
          if(!part.boundingBox.intersectsBox(k.mesh.boundingBox))continue
          report.water++
          record(e.mesh??=precompute(part),k.tree??=precompute(k.mesh),[report.paths.at(-1),k.name,e.i,t])
       }
    }
 }
}
for(let d of [-1,1]){
 play('orbit',d,4.113,long?20:10,null)
 play('stoop',d,9.614,9,t=>[4.193,4.176-min(1,t*.63)*1.813,+(t>1.698),t<1.61?1.161:0])
 for(let h of long?[1.571,2.27,2.916]:[1.84])play('wade'+h,d,h*2.17,long?10:6,t=>[4.07+1.508*sin(1.63*t),h,0,2.458*abs(cos(t*1.63))])
 if(long)for(let k=0;k<4;k++){
    const a=k*1.5708
    play('wait'+k,d,3.648+k*1.7,6,t=>[4.079+1.13*sin(a),2.254+.801*cos(a),+(t>.75&&t<5),0])
 }
}
fs.mkdirSync('work/reports',{recursive:true})
const name='current'+(long?'-full':quick?'-quick':'-sample')+(compact?'-m':'')
fs.writeFileSync('work/reports/'+name+'.json',JSON.stringify(report,null,2))
console.log(JSON.stringify(report))
assert(!report.rigid&&report.fish&&report.drift>.023)
if(has('check'))assert.equal(report.hit,0)
