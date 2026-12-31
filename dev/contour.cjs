// Shared vertex at a signed cell's edge crossings. Preserve phase and
// winding on adjacent cells. All offline sculpts have a guard layer.
'use strict'
const {min}=Math
function net(X,Y,Z,data,iterations=4){
 const nx=X.length,ny=Y.length,nz=Z.length
 const step=[1,nx,nx*ny],cell=new Int32Array(data.length).fill(-1),pts=[],idx=[]
 const corners=Array.from({length:8},(_,i)=>[i&1,(i>>1)&1,(i>>2)&1])
 const delta=corners.map(c=>c.reduce((n,x,k)=>n+x*step[k],0))
 const e=[]
 for(let i=0;i<8;i++)for(let n=0;n<3;n++)if(!(i&(1<<n)))e.push([i,i+(1<<n),n])
 const mask=new Uint8Array(256),vec=[0,0,0]
 for(let i=0;i<256;i++)mask[i]=e.filter(([a,b])=>!!(i&(1<<a))!==!!(i&(1<<b))).length
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    const u=i+j*nx+k*nx*ny
    let m=0
    for(let s=0;s<8;s++)if(data[u+delta[s]]<0)m|=1<<s
    const n=mask[m]
    if(!n)continue
    vec.fill(0)
    for(const [a,b,d] of e){
       if(!!(m&(1<<a))===!!(m&(1<<b)))continue
       const v=data[u+delta[a]],q=v/(v-data[u+delta[b]])
       for(let l=0;l<3;l++)vec[l]+=d===l?q:corners[a][l]
    }
    const A=cell[u]=pts.length/3
    pts.push(X[i]+(X[i+1]-X[i])*vec[0]/n,Y[j]+(Y[j+1]-Y[j])*vec[1]/n,Z[k]+(Z[k+1]-Z[k])*vec[2]/n)
    for(let d=0;d<3;d++){
       if((data[u]<0)===(data[u+step[d]]<0))continue
       const B=cell[u-step[(d+1)%3]],D=cell[u-step[(d+2)%3]],C=cell[u-step[(d+1)%3]-step[(d+2)%3]]
       if(min(B,D,C)<0)throw Error('unsampled boundary')
       if(data[u]<0)idx.push(A,B,C,A,C,D)
       else idx.push(A,D,C,A,C,B)
    }
 }
 const count=pts.length/3
 const pairs=Array.from({length:count},()=>new Set())
 for(let i=0;i<idx.length;i+=3)for(let j=0;j<3;j++){
    const a=idx[i+j],b=idx[i+(j+1)%3]
    pairs[a].add(b);pairs[b].add(a)
 }
 // Two passes of positive and negative tangential relaxation keep volume
 // at the ankles while knocking down the diagonal grid pattern.
 for(let s=0;s<iterations;s++)for(let strength of [.695,-.514]){
   const was=pts.slice()
   for(let v=0;v<count;v++){
     const p=pairs[v]
     for(let c=0;c<3;c++){
       let q=0
       for(let u of p)q+=was[3*u+c]
       pts[v*3+c]+=(q/p.size-was[v*3+c])*strength
     }
   }
 }
 const edges=pairs.reduce((n,p)=>n+p.size,0)/2,chi=count-edges+idx.length/3
 return {pts,idx,pairs,count,edges,chi}
}
const edgeCheck=({idx,count,chi,pairs,pts},target=2)=>{
  let seen=new Map(),duplicate=0,nonmanifold=0
  for(let i=0;i<idx.length;i+=3)for(let j=0;j<3;j++){
     const a=idx[i+j],b=idx[i+(j+1)%3],key=min(a,b)*count+Math.max(a,b)
     const t=seen.get(key)??0
     if(t&(a<b?1:2)){
        if(process.env.CELL_TRACE)console.log('pinch',pts.slice(3*a,3*a+3).map(x=>+x.toFixed(3)))
        duplicate++
     }
     seen.set(key,t|(a<b?1:2))
  }
  for(let t of seen.values())if(t!==3)nonmanifold++
  const visit=new Uint8Array(count),stack=[0]
  while(stack.length){
     const a=stack.pop()
     if(visit[a])continue
     visit[a]=1
     for(let k of pairs[a])if(!visit[k])stack.push(k)
  }
  const separated=count-visit.reduce((n,x)=>n+x,0)
  console.log({count,triangles:idx.length/3,edges:seen.size,chi,duplicate,nonmanifold,separated})
  if(duplicate||nonmanifold||chi!==target||separated)throw Error('Check closed manifold and spacing')
}
module.exports={net,edgeCheck}
