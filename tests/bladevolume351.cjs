'use strict'
// A triangle can pass through a view even if all its vertices lie outside
// that view. Check opaque surfaces before the depth buffer or face culling.
// This is a conservative geometric test, independent of the colour image.
// All computations are local. Nothing is added to the production renderer.
function installBladeTest(){
 const eps=1e-8
 // Clip a homogeneous triangle to a perspective view. Each point is
 // [clip.x, clip.y, clip.w] with clip.w = -eye.z. Testing its linear depth
 // extrema after clipping also covers triangles that straddle the eye.
 function interval(a,b,c){
   let poly=[a,b,c]
   for(let k=0;k<5;k++){
      if(!poly.length)return null
      const out=[]
      const side=p=>k===4?p[2]-eps:p[2]+(k%2?-1:1)*p[k>>1]
      let prev=poly[poly.length-1],dp=side(prev)
      for(const v of poly){
         const d=side(v)
         if((d<0)!==(dp<0)){
            const u=dp/(dp-d)
            out.push([prev[0]+u*(v[0]-prev[0]),prev[1]+u*(v[1]-prev[1]),prev[2]+u*(v[2]-prev[2])])
         }
         if(d>=0)out.push(v)
         prev=v;dp=d
      }
      poly=out
   }
   if(!poly.length)return null
   let lo=Infinity,hi=-Infinity
   for(const v of poly){lo=Math.min(lo,v[2]);hi=Math.max(hi,v[2])}
   return [lo,hi]
 }
 function make(T){
   const local=new T.Matrix4(),model=new T.Matrix4(),inst=new T.Matrix4(),q=new T.Vector3()
   let tmp=new Float64Array(16384)
   return function test(camera,rig,sword,scabbard){
      const p=camera.projectionMatrix.elements
      // Standard WebGL perspective projections. Do not assume that a requested
      // XR depthNear has already been applied to the two eyes by the runtime.
      if(Math.abs(p[11]+1)+Math.abs(p[15])+Math.abs(p[3])+Math.abs(p[7])>eps)throw Error('Perspective projection required')
      const near=p[14]/(p[10]-1)
      if(!(near>eps&&Number.isFinite(near)))throw Error('Invalid clip distance')
      const s={near,meshes:0,triangles:0,candidates:0,cross:0,lost:0,first:null}
      if(!rig.visible)return s
      for(const [name,root]of [['sword',sword],['sheath',scabbard]]){
         root.traverseVisible(o=>{
            if(!o.isMesh||!camera.layers.test(o.layers))return
            const g=o.geometry,attr=g?.attributes?.position
            if(!attr?.count)return
            const m=o.material
            const index=g.index,limit=index?index.count:attr.count
            const groups=Array.isArray(m)?g.groups:[{start:0,count:limit,materialIndex:0}]
            const ranges=[]
            for(const part of groups){
               const mat=Array.isArray(m)?m[part.materialIndex]:m
               if(!mat||!mat.visible||mat.transparent)continue
               const from=Math.max(0,g.drawRange.start,part.start)
               const to=Math.min(limit,g.drawRange.start+g.drawRange.count,part.start+part.count)
               const n=Math.floor((to-from)/3)
               if(n>0)ranges.push([from,from+3*n,n])
            }
            if(!ranges.length)return
            if(o.isBatchedMesh)throw Error('Batched mesh needs command ranges')
            const repeat=o.isInstancedMesh?o.count:1
            for(let j=0;j<repeat;j++){
               if(o.isInstancedMesh){o.getMatrixAt(j,inst);model.multiplyMatrices(o.matrixWorld,inst)}
               else model.copy(o.matrixWorld)
               local.multiplyMatrices(camera.matrixWorldInverse,model)
               s.meshes++
               let low=Infinity,high=-Infinity
               if(tmp.length<3*attr.count)tmp=new Float64Array(3*attr.count)
               const deform=!!(o.isSkinnedMesh||o.morphTargetInfluences?.length)
               for(let i=0;i<attr.count;i++){
                  if(deform)o.getVertexPosition(i,q)
                  else q.fromBufferAttribute(attr,i)
                  q.applyMatrix4(local)
                  const {x,y,z}=q
                  tmp[i*3]=p[0]*x+p[4]*y+p[8]*z+p[12]
                  tmp[i*3+1]=p[1]*x+p[5]*y+p[9]*z+p[13]
                  tmp[i*3+2]=-z
                  low=Math.min(low,-z);high=Math.max(high,-z)
               }
               if(!Number.isFinite(low+high))throw Error('Invalid vertex position')
               // Skip the entire draw when its eye-depth interval is clear.
               const scan=low<near-eps&&high>eps
               for(const [from,to,n]of ranges){
                  s.triangles+=n
                  if(!scan)continue
                  for(let t=from;t<to;t+=3){
                     const a=(index?index.getX(t):t)*3,b=(index?index.getX(t+1):t+1)*3,c=(index?index.getX(t+2):t+2)*3
                     if(Math.min(a,b,c)<0||Math.max(a,b,c)>=attr.count*3)throw Error('Invalid active triangle')
                     const u=tmp[a+2],v=tmp[b+2],w=tmp[c+2]
                     if(Math.min(u,v,w)>=near-eps||Math.max(u,v,w)<=eps)continue
                     // Reject faces completely beyond the same lateral plane.
                     if((tmp[a]>u&&tmp[b]>v&&tmp[c]>w)||(tmp[a]<-u&&tmp[b]<-v&&tmp[c]<-w)||
                        (tmp[a+1]>u&&tmp[b+1]>v&&tmp[c+1]>w)||(tmp[a+1]<-u&&tmp[b+1]<-v&&tmp[c+1]<-w))continue
                     s.candidates++
                     const z=interval([tmp[a],tmp[a+1],u],[tmp[b],tmp[b+1],v],[tmp[c],tmp[c+1],w])
                     if(!z||z[0]>=near-eps)continue
                     if(z[1]>=near)s.cross++
                     else s.lost++
                     s.first??={part:name,mesh:s.meshes-1,instance:j,offset:t,depth:z}
                  }
               }
            }
         })
      }
      return s
   }
 }
 globalThis.measureBlade351=make
 return interval
}
module.exports=installBladeTest

if(require.main===module){
 const T=require('three'),assert=require('node:assert/strict')
 const range=installBladeTest()
 const a=[-.5,-.5,.05],b=[.5,-.5,.05],c=[0,.5,.15]
 const d=range(a,b,c)
 assert(d&&d[0]<.1&&d[1]>.1)
 assert.deepEqual(range([0,0,.08],[.02,-.01,.07],[-.02,-.01,.07]),[.07,.08])
 assert(!range([-.5,-.5,-.05],[.5,-.5,-.05],[0,.5,-.05]))
 assert(!range([1,.5,.1],[.5,.5,.1],[.3,-.1,.1]))
 assert(range([0,0,-1],[.1,.1,1],[.1,-.1,1])[0]<.1)
 const camera=new T.PerspectiveCamera(90,1,.1,100)
 camera.position.set(.15,0,0)
 const rig=new T.Group(),sword=new T.Group(),caseRoot=new T.Group()
 rig.add(sword,caseRoot);rig.position.copy(camera.position)
 const g=new T.BufferGeometry(),opaque=new T.MeshBasicMaterial(),glass=new T.MeshBasicMaterial({transparent:true})
 g.setAttribute('position',new T.Float32BufferAttribute([a,b,c,...[a,b,c].map(([x,y])=>[x,y,.07])].flatMap(([x,y,z])=>[x,y,-z]),3))
 g.setIndex([3,4,5,0,1,2]);g.addGroup(0,3,0);g.addGroup(3,3,1)
 const first=new T.Mesh(g,[opaque,opaque]);sword.add(first)
 const run=globalThis.measureBlade351(T)
 const check=(tri,cross,lost)=>{
    camera.updateMatrixWorld();rig.updateMatrixWorld()
    const v=run(camera,rig,sword,caseRoot)
    assert.deepEqual([v.triangles,v.cross,v.lost],[tri,cross,lost])
 }
 check(2,1,1)
 first.material[0]=glass;check(1,1,0)
 g.setDrawRange(0,3);check(0,0,0)
 first.material[0]=opaque;check(1,0,1)
 g.setDrawRange(3,3);check(1,1,0)
 sword.visible=false;check(0,0,0)
 const batch=new T.InstancedMesh(g,opaque,2)
 caseRoot.add(batch)
 batch.setMatrixAt(1,new T.Matrix4().makeTranslation(0,0,-3))
 check(2,1,0)
 batch.layers.set(4);check(0,0,0)
 first.geometry=g.toNonIndexed();sword.visible=true;check(2,1,1)
 camera.position.x+=2;check(2,0,0)
 let seed=114
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
 function independent(a,b,c){
  // Solve the feasible triangle region in (u,v) by pairwise intersection of its boundaries.
  const f=x=>[x[2]+x[0],x[2]-x[0],x[2]+x[1],x[2]-x[1],x[2]-1e-8]
  const p=f(a),q=f(b),r=f(c)
  let bounds=[[1,0,0],[0,1,0],[-1,-1,1],...p.map((h,i)=>[q[i]-h,r[i]-h,h])]
  let mn=Infinity,mx=-Infinity
  for(let i=0;i<bounds.length;i++)for(let j=0;j<i;j++){
     const [m,n,k]=bounds[i],[x,y,z]=bounds[j],d=m*y-n*x
     if(Math.abs(d)<1e-12)continue
     const u=(z*n-y*k)/d,v=(x*k-m*z)/d
     if(bounds.some(([b,c,t])=>b*u+c*v+t< -1e-10))continue
     const w=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2])
     mn=Math.min(mn,w);mx=Math.max(mx,w)
  }
  return Number.isFinite(mn)?[mn,mx]:null
 }
 let valid=0,bad=0,closest=0
 const vec=()=>[rand(),rand(),rand()*.83+.1]
 for(let i=0;i<12000;i++){
  const points=[vec(),vec(),vec()]
  const got=range(...points),ref=independent(...points)
  if(got)valid++
  if(!!got!==!!ref)bad++
  else if(got)closest=Math.max(closest,Math.abs(got[0]-ref[0]),Math.abs(got[1]-ref[1]))
 }
 assert(!bad&&closest<1e-8)
 console.log('Independent interval comparison',{triangles:12000,valid,bad,peak:closest})
 console.log('PASS homogeneous side clipping, eye crossing, scene transforms, visibility, groups, ranges, index and instance paths')
}
