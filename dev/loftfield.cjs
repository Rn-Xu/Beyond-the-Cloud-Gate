// Low-frequency union volumes for organic parts. Tangent frames are
// parallel transported along a Catmull–Rom stem. Stops are stored so
// that relief and pigment can be evaluated in the frame of each limb.
'use strict'
const T=require('three'),{net,edgeCheck}=require('./contour.cjs')
const {ceil,sqrt,min,max,abs,round,floor}=Math
const sat=x=>min(1,max(0,x))
const smooth=(x,a,b)=>{const v=sat((x-a)/(b-a));return v*v*(3-2*v)}
const bell=(x,r)=>Math.exp(-((x/r)**2))
const join=(l,r,s)=>min(l,r)-.25*s*max(0,1-abs(l-r)/s)**2
const lerp=(a,b,t)=>a+(b-a)*t
function cubic(seq,t){
  const x=sat(t)*(seq.length-1),i=min(floor(x),seq.length-2),u=x-i
  const a=seq[max(i-1,0)],b=seq[i],c=seq[i+1],d=seq[min(i+2,seq.length-1)]
  return lerp(b,c,u*u*(3-2*u))+.5*u*(1-u)*((c-a)*(1-u)+(c==seq[seq.length-1]?0:(b-d)*u))
}
const V=()=>new T.Vector3()
function limb(points,radii,blend=.12,axis=[1,0,0],steps=10){
  const path=new T.CatmullRomCurve3(points.map(p=>V().fromArray(p)),false,'catmullrom',.486)
  const bars=[],count=steps*(points.length-1),up=V().fromArray(axis).normalize(),before=V(),turn=new T.Quaternion()
  const side=V()
  let last=0,station=0
  for(let i=0;i<=count;i++){
     const t=i/count,o=path.getPoint(t),r=max(cubic(radii,t),.0002)
     const d=path.getPoint(min(1,t+.0004)).sub(path.getPoint(max(0,t-.0004))).normalize()
     if(i)up.applyQuaternion(turn.setFromUnitVectors(before,d))
     up.addScaledVector(d,-d.dot(up)).normalize()
     side.crossVectors(d,up).normalize()
     const a={o,r,d,u:up.clone(),v:side.clone(),t,station}
     if(i){
        const b=last,q=V().subVectors(o,b.o),length=q.length()
        station+=length;a.station=station
        bars.push({a:b,b:a,x:b.o.x,y:b.o.y,z:b.o.z,dx:q.x,dy:q.y,dz:q.z,
          r0:b.r,dr:r-b.r,il:1/(length*length),maxR:max(r,b.r)})
     }
     before.copy(d);last=a
  }
  return {bars,station,blend}
}
function locate(branch,x,y,z){
  let minD=1e9,seg,f
  for(let b of branch.bars){
    const u=x-b.x,v=y-b.y,w=z-b.z
    if(abs(u)>minD+b.maxR+abs(b.dx)||abs(v)>minD+b.maxR+abs(b.dy)||abs(w)>minD+b.maxR+abs(b.dz))continue
    const k=sat((u*b.dx+v*b.dy+w*b.dz)*b.il)
    const gap=sqrt((u-b.dx*k)**2+(v-b.dy*k)**2+(w-b.dz*k)**2)-b.r0-k*b.dr
    if(gap<minD){seg=b;f=k;minD=gap}
  }
  const {a,b}=seg
  const n=V().set(x,y,z).sub(a.o).addScaledVector(V().subVectors(a.o,b.o),f)
  const u=a.u.clone().lerp(b.u,f),v=a.v.clone().lerp(b.v,f)
  return {gap:minD,t:lerp(a.t,b.t,f),r:lerp(a.r,b.r,f),s:lerp(a.station,b.station,f),
    a:Math.atan2(n.dot(v),n.dot(u)),n:n.normalize()}
}
function generate(branches,offset,end,step,iterations=3){
  const delta=Array.isArray(step)?step:[step,step,step]
  const [X,Y,Z]=offset.map((x,i)=>Array.from({length:ceil((end[i]-x)/delta[i])+1},(_,j)=>x+delta[i]*j))
  const nx=X.length,ny=Y.length,S=nx*ny,N=S*Z.length
  const data=new Float32Array(N).fill(10),local=new Float32Array(N)
  const bound=(x,y,r,k)=>[max(0,floor((min(x,y)-r-offset[k])/delta[k])),min([X,Y,Z][k].length-1,ceil((max(x,y)+r-offset[k])/delta[k]))]
  for(const stem of branches){
     local.fill(10)
     for(const b of stem.bars){
        const r=b.maxR+stem.blend+max(...delta)*2.25
        const [x0,x1]=bound(b.x,b.x+b.dx,r,0),[y0,y1]=bound(b.y,b.y+b.dy,r,1),[z0,z1]=bound(b.z,b.z+b.dz,r,2)
        for(let k=z0;k<=z1;k++)for(let j=y0;j<=y1;j++){
           const v=Y[j]-b.y,w=Z[k]-b.z,off=k*S+j*nx,h=v*b.dy+w*b.dz
           for(let i=x0;i<=x1;i++){
              const u=X[i]-b.x,t=sat((u*b.dx+h)*b.il)
              const d=sqrt((u-t*b.dx)**2+(v-t*b.dy)**2+(w-t*b.dz)**2)-b.r0-t*b.dr
              local[off+i]=min(local[off+i],d)
           }
        }
     }
     for(let i=0;i<N;i++)if(local[i]<10)data[i]=join(data[i],local[i],stem.blend)
  }
  const shape=net(X,Y,Z,data,iterations)
  edgeCheck(shape)
  return shape
}
module.exports={V,sat,lerp,cubic,smooth,bell,join,limb,locate,generate}
