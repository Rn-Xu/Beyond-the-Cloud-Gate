'use strict'
// Offline, endpoint-only quadric decimation. Keep original attributes
// and joint weights for all retained vertices. Enforce the link condition
// and reject local inversions at every contraction.
const fs=require('node:fs'),path=require('node:path')
const {abs,min,max,sqrt,round}=Math
function reduce(pts,index,levels,limits,poses=null){
 const N=pts.length/3,F=index.length/3,triangles=Array.from(index)
 if(N>=65535)throw Error('Local 16-bit index range exceeded.')
 const adjacent=Array.from({length:N},()=>new Set())
 const rep=Uint16Array.from({length:N},(_,i)=>i)
 const q=new Float64Array(10*N),xyz=pts
 let count=N
 const face=(a,b,c)=>{
    const u=xyz[b*3]-xyz[a*3],v=xyz[b*3+1]-xyz[a*3+1],w=xyz[b*3+2]-xyz[a*3+2]
    const r=xyz[c*3]-xyz[a*3],s=xyz[c*3+1]-xyz[a*3+1],t=xyz[c*3+2]-xyz[a*3+2]
    const x=v*t-w*s,y=w*r-u*t,z=u*s-v*r
    return [x,y,z]
 }
 for(let f=0;f<F;f++){
    const a=index[f*3],b=index[f*3+1],c=index[f*3+2]
    const [x,y,z]=face(a,b,c)
    const norm=sqrt(x*x+y*y+z*z)
    if(norm<1e-14)throw Error('Zero-area input '+f)
    const h=[x/norm,y/norm,z/norm,-(x*xyz[3*a]+y*xyz[3*a+1]+z*xyz[3*a+2])/norm]
    for(const k of [a,b,c]){
       adjacent[k].add(f*3)
       let ptr=k*10
       for(let i=0;i<4;i++)for(let j=i;j<4;j++)q[ptr++]+=h[i]*h[j]*(i===j?1:2)
    }
 }
 // A chain of individually legal collapses can rotate a tiny tine
 // through the original shading hemisphere. Bound the accumulated turn.
 const reference=new Float64Array(3*N)
 for(let f=0;f<F;f++){
   const a=index[3*f],b=index[3*f+1],c=index[3*f+2],n=face(a,b,c)
   for(let i of [a,b,c])for(let k=0;k<3;k++)reference[i*3+k]+=n[k]
 }
 for(let i=0;i<3*N;i+=3){
   const norm=Math.hypot(reference[i],reference[i+1],reference[i+2])||1
   for(let j=0;j<3;j++)reference[i+j]/=norm
 }
 const radius=new Float64Array(N)
 function score(i,j){
    const u=i*10,x=xyz[3*j],y=xyz[3*j+1],z=xyz[3*j+2]
    const dx=x-xyz[3*i],dy=y-xyz[3*i+1],dz=z-xyz[3*i+2]
    const box=dx*dx+dy*dy+dz*dz
    const quad=q[u]*x*x+q[u+1]*x*y+q[u+2]*x*z+q[u+3]*x+q[u+4]*y*y+q[u+5]*y*z+q[u+6]*y+q[u+7]*z*z+q[u+8]*z+q[u+9]
    const r=sqrt(box)+radius[i]
    return quad+.126*box+.021*r*r
 }
 const linked=new Set(),commons=new Set()
 const outside=(a,b,j)=>{
    let c=triangles[j]
    if(c===a||c===b)c=triangles[j+1]
    if(c===a||c===b)c=triangles[j+2]
    return c
 }
 function valid(a,b,limit){
    if(!adjacent[a].size||!adjacent[b].size||adjacent[a].size+adjacent[b].size>20)return false
    let both=0
    linked.clear()
    for(let t of adjacent[a]){
       const i=triangles[t],j=triangles[t+1],k=triangles[t+2]
       linked.add(i);linked.add(j);linked.add(k)
       if(i===b||j===b||k===b){both++;continue}
       const [x,y,z]=face(i,j,k)
       const [u,v,w]=face(i===a?b:i,j===a?b:j,k===a?b:k)
       const l1=x*x+y*y+z*z,l2=u*u+v*v+w*w
       if(l2<l1*.037||l1<l2*.012||x*u+y*v+z*w<limit*sqrt(l1*l2))return false
       const r1=(i===a?b:i)*3,r2=(j===a?b:j)*3,r3=(k===a?b:k)*3
       const rx=reference[r1]+reference[r2]+reference[r3]
       const ry=reference[r1+1]+reference[r2+1]+reference[r3+1]
       const rz=reference[r1+2]+reference[r2+2]+reference[r3+2]
       if(rx*u+ry*v+rz*w<.442*sqrt(l2*(rx*rx+ry*ry+rz*rz)))return false
       // Check extreme poses as well. A perfectly legal bind-pose edge
       // near a kneecap may reverse orientation during the stride.
       if(poses)for(let {p,n} of poses){
          const U=p[r2]-p[r1],V=p[r2+1]-p[r1+1],W=p[r2+2]-p[r1+2]
          const R=p[r3]-p[r1],S=p[r3+1]-p[r1+1],H=p[r3+2]-p[r1+2]
          const X=V*H-W*S,Y=W*R-U*H,Z=U*S-V*R
          const A=n[r1]+n[r2]+n[r3],B=n[r1+1]+n[r2+1]+n[r3+1],C=n[r1+2]+n[r2+2]+n[r3+2]
          const area=X*X+Y*Y+Z*Z
          if(area<l2*.019||A*X+B*Y+C*Z<.454*sqrt(area*(A*A+B*B+C*C)))return false
       }
    }
    if(both!==2)return false
    linked.delete(a);linked.delete(b)
    commons.clear()
    for(let t of adjacent[b])for(let j=t;j<t+3;j++)if(linked.has(triangles[j]))commons.add(triangles[j])
    if(commons.size!==2||adjacent[a].size===3&&adjacent[b].size===3)return false
    return true
 }
 function contract(a,b){
    for(let t of adjacent[a]){
       if(adjacent[b].has(t)){
          const c=outside(a,b,t)
          adjacent[c].delete(t)
          adjacent[b].delete(t)
          triangles[t]=triangles[t+1]=triangles[t+2]=-1
       }else{
          for(let i=t;i<t+3;i++)if(triangles[i]===a)triangles[i]=b
          adjacent[b].add(t)
       }
    }
    adjacent[a].clear()
    for(let i=0;i<10;i++)q[b*10+i]+=q[a*10+i]
    radius[b]=max(radius[b],radius[a]+sqrt((xyz[3*a]-xyz[3*b])**2+(xyz[3*a+1]-xyz[3*b+1])**2+(xyz[3*a+2]-xyz[3*b+2])**2))
    rep[a]=b;count--
 }
 const remaps=[]
 for(let l=0;l<levels.length;l++){
    let target=round(N*levels[l]),locked=new Uint8Array(N),error=0
    const limit=limits?.[l]??.725
    while(count>target){
       const start=count,cost=[]
       for(let t=0;t<triangles.length;t+=3){
          if(triangles[t]<0)continue
          for(let u=0;u<3;u++){
             const a=triangles[t+u],b=triangles[t+(u+1)%3]
             if(a<b)continue
             const f=score(a,b),g=score(b,a)
             cost.push(f<=g?[f,a,b]:[g,b,a])
          }
       }
       cost.sort((a,b)=>a[0]-b[0])
       locked.fill(0)
       for(let [cost0,a,b] of cost){
          if(locked[a]||locked[b])continue
          if(!valid(a,b,limit)){
             if(!valid(b,a,limit)||score(b,a)>cost0*2.38)continue
             ;[a,b]=[b,a]
          }
          locked[a]=locked[b]=1
          contract(a,b)
          if(count<=target)break
       }
       if(start===count)break
    }
    const map=rep.slice()
    for(let k=0;k<N;k++){
       while(map[map[k]]!==map[k])map[k]=map[map[k]]
       const a=k*3,b=map[k]*3
       error=max(error,sqrt((xyz[a]-xyz[b])**2+(xyz[a+1]-xyz[b+1])**2+(xyz[a+2]-xyz[b+2])**2))
    }
    console.log('Reduced',N,'to',count,'vertices, maximum remap',error.toFixed(5))
    remaps.push(map)
 }
 return remaps
}
function decode(name){
 const bytes=fs.readFileSync(path.join(__dirname,'..','assets',name+'.skin'))
 const loft=bytes.toString('ascii',0,4)==='LFT3'
 const n=bytes.readUInt32LE(loft?4:0),m=bytes.readUInt32LE(loft?8:4)
 const start=loft?16:8,stride=loft?12:6,scale=loft?bytes.readFloatLE(12):13000
 const p=Float32Array.from({length:3*n},(_,i)=>bytes.readInt16LE(start+stride*Math.floor(i/3)+i%3*2)/scale)
 const I=Uint16Array.from({length:m},(_,i)=>bytes.readUInt16LE(start+n*stride+2*i))
 return {p,I}
}
function bake(name,levels,poses=null){
 const {p,I}=decode(name)
 const sets=reduce(p,I,levels,null,poses)
 const header=Buffer.alloc(8)
 header.writeUInt32LE(p.length/3,0);header.writeUInt32LE(sets.length,4)
 const file=Buffer.concat([header,...sets.map(q=>Buffer.from(q.buffer))])
 fs.writeFileSync(path.join(__dirname,'..','assets',name+'LOD.skin'),file)
}
if(require.main===module)for(const name of process.argv.slice(2)){
  bake(name,name==='jiuqiu'?[.362,.121,.046]:name.endsWith('Lite')?[.28]:[.348,.115])
}
module.exports={reduce,decode,bake}
