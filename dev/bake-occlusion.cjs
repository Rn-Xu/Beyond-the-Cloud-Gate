// Deterministic cosine-weighted visibility sampler. This runs offline;
// only a one-byte occlusion value per sculpted vertex ships in the game.
'use strict'
const fs=require('fs'),es=require('esbuild'),path=require('path')
process.chdir(path.resolve(__dirname,'..'))
const {PI,cos,sin,sqrt,abs,max,min,floor,ceil}=Math
const azure=(file,low)=>({file,steps:164,size:1344,locks:[3,4,7],code:`import {carveHead} from './src/longface'
 const p=Array.from({length:8},()=>new Batch());carveHead(...p,${low});return p`})
const brass=(file,compact)=>({file,steps:152,size:576,code:`import {carvePull} from './src/taotie'
 const b=new Batch();carvePull(b,0,0,1,${compact});return [b]`})
const sculpt=(file,k,steps=128)=>({file,steps,size:712,separate:true,code:`import {chiwen} from './src/chiwen'
 import {xuanniao} from './src/xuanniao'
 import {woodland,moonfox,ocean} from './src/roofkin'
 const p=Array.from({length:3},()=>new Batch());p.forEach((b,i)=>[chiwen,xuanniao,woodland,moonfox,ocean][${k}](b,i));return p`})
const bakes={
 crown4:sculpt('crown4.skin',4),
 crown3:sculpt('crown3.skin',3),
 crown2:sculpt('crown2.skin',2),
 crown1:sculpt('crown1.skin',1,144),
 crown0:sculpt('crown0.skin',0,176),
 knocker:brass('knocker.skin',false),
 knockerLite:brass('knockerLite.skin',true),
 azure:azure('azure.skin',false),
 azureLite:azure('azureLite.skin',true),
 chi:{file:'mingyu.skin',code:`import {castSpout} from './src/chishou'
 const body=new Batch,detail=new Batch;castSpout(body,detail,false);return [body,detail]`}
}
const compile=code=>{
 const src="import {T,Batch} from './src/base'\n"+code.replace(/;return /g,';globalThis.bakedParts=')
 Function(es.buildSync({stdin:{contents:src,resolveDir:process.cwd()},bundle:true,write:false,platform:'node',define:{__DEBUG__:'true'},loader:{'.skin':'binary','.png':'dataurl'}}).outputFiles[0].text)()
 return globalThis.bakedParts
}
// The UV cut and the two collapsed poles of each swept lock duplicate
// vertices. Shadow filtering on the split index gives each copy only
// half its neighbours. Reassemble the one-ring for filtering only. Keep
// the render indices and UVs intact, and never cross a lock or hard edge.
function bindLocks(parts,indices,L){
 const canonical=Uint32Array.from({length:L},(_,i)=>i)
 let from=0,merged=0
 for(let n=0;n<parts.length;n++){
    const part=parts[n]
    if(indices.includes(n)){
       const {a,b,starts}=part
       if(!starts.length||starts[0]!==0)throw Error('Missing lock offsets')
       for(let j=0;j<starts.length;j++){
          const unique=new Map(),end=starts[j+1]??part.n
          for(let i=starts[j];i<end;i++){
             const k=i*3,key=[a[k],a[k+1],a[k+2],b[k],b[k+1],b[k+2]].join('/')
             if(!unique.has(key))unique.set(key,from+i)
             else{canonical[from+i]=unique.get(key);merged++}
          }
       }
    }
    from+=part.n
 }
 if(!merged||from!==L)throw Error('Missing split locks')
 console.log('Joined for occlusion only',merged)
 return canonical
}
function sample(parts,steps=128,n=768,locks=null){
 const L=parts.reduce((s,q)=>s+q.n,0),F=parts.reduce((s,q)=>s+q.faces,0)
 const X=new Float64Array(L),Y=X.slice(),Z=X.slice(),nx=X.slice(),ny=X.slice(),nz=X.slice()
 const index=new Uint32Array(F)
 let from=0,K=0,bounds=[],edge=0,O=[0,0,0]
 for(const b of parts){
    const a=b.a,N=b.b
    for(let i=0;i<b.n;i++){
       const v=from+i
       X[v]=a[3*i];Y[v]=a[3*i+1];Z[v]=a[3*i+2]
       nx[v]=N[3*i];ny[v]=N[3*i+1];nz[v]=N[3*i+2]
       for(let j=0;j<3;j++)O[j]+=a[3*i+j]/L
    }
    for(let i of b.i)index[K++]=from+i
    bounds.push(b.n);from+=b.n
 }
 for(let i=0;i<L;i++){
    X[i]-=O[0];Y[i]-=O[1];Z[i]-=O[2]
    edge=max(edge,Math.hypot(X[i],Y[i],Z[i]))
 }
 const s=(n-4)/(2*edge)
 console.log('Vertices',L,'tris',F/3,'directions',steps,'grid',n,'pixel',1/s)
 const x=new Float64Array(L),y=x.slice(),z=x.slice()
 const front=x.slice(),back=x.slice(),areaF=x.slice(),areaB=x.slice()
 const grid=new Float32Array(n*n)
 for(let k=0;k<steps;k++){
    const h=1-2*(k+.5)/steps,r=sqrt(1-h*h)
    const a=k*2.399963229728653,u=cos(a),v=sin(a)
    const dx=r*u,dy=h,dz=r*v
    for(let i=0;i<L;i++){
       x[i]=n/2+s*(v*X[i]-u*Z[i])
       y[i]=n/2+s*(-u*h*X[i]+r*Y[i]-v*h*Z[i])
       z[i]=s*(dx*X[i]+dy*Y[i]+dz*Z[i])
    }
    grid.fill(-Infinity)
    for(let i=0;i<F;i+=3){
       const A=index[i],B=index[i+1],C=index[i+2]
       const xa=x[A],ya=y[A],za=z[A],xb=x[B],yb=y[B],xc=x[C],yc=y[C]
       const x0=ceil(min(xa,xb,xc)),x1=floor(max(xa,xb,xc)),y0=ceil(min(ya,yb,yc)),y1=floor(max(ya,yb,yc))
       if(x0>x1||y0>y1)continue
       const ab=xb-xa,ac=xc-xa,db=yb-ya,dc=yc-ya,d=ab*dc-db*ac
       if(abs(d)<1e-7)continue
       const Bx=dc/d,By=-ac/d,Cx=-db/d,Cy=ab/d
       const hb=z[B]-za,hc=z[C]-za
       for(let j=y0;j<=y1;j++){
          let b=(x0-xa)*Bx+(j-ya)*By,c=(x0-xa)*Cx+(j-ya)*Cy,row=j*n+x0
          for(let q=x0;q<=x1;q++,row++,b+=Bx,c+=Cx){
             if(b<0||c<0||b+c>1)continue
             const depth=za+b*hb+c*hc
             if(depth>grid[row])grid[row]=depth
          }
       }
    }
    for(let i=0;i<L;i++){
       const dot=nx[i]*dx+ny[i]*dy+nz[i]*dz
       const normal=abs(dot)
       const depth=grid[((y[i]+.5)|0)*n+((x[i]+.5)|0)]
       const gap=depth-z[i]-.67/max(.126,normal)
       const access=normal*min(1,max(0,1-gap/1.329))
       if(dot>0){front[i]+=access;areaF[i]+=normal}else{back[i]+=access;areaB[i]+=normal}
    }
 }
 const occlusion=new Float32Array(L)
 for(let i=0;i<L;i++){
    const f=front[i]/(areaF[i]||1),b=back[i]/(areaB[i]||1)
    occlusion[i]=max(f,b)
 }
 // A very light normal-aware one ring filter removes sampling speckle,
 // leaving the narrow relief on the lips and whiskers visible.
 const joined=locks&&bindLocks(parts,locks,L)
 if(joined)for(let i=0;i<F;i++)index[i]=joined[index[i]]
 const sum=occlusion.slice(),weight=new Float32Array(L).fill(1)
 for(let i=0;i<F;i+=3){
    for(let j=0;j<3;j++){
       const a=index[i+j],b=index[i+(j+1)%3]
       const t=.37*max(0,nx[a]*nx[b]+ny[a]*ny[b]+nz[a]*nz[b])**2
       sum[a]+=t*occlusion[b];sum[b]+=t*occlusion[a]
       weight[a]+=t;weight[b]+=t
    }
 }
 const header=4*(1+bounds.length),bytes=Buffer.alloc(L+header)
 bytes.writeUInt32LE(bounds.length,0)
 for(let i=0;i<bounds.length;i++)bytes.writeUInt32LE(bounds[i],4+4*i)
 const histogram=Array(10).fill(0)
 for(let i=0;i<L;i++){
    const at=joined?joined[i]:i
    const b=bytes[header+i]=Math.round(255*sum[at]/weight[at])
    histogram[min(9,floor(b/25.6))]++
 }
 console.log(histogram)
 return bytes
}
for(const name of process.argv.length>2?process.argv.slice(2):Object.keys(bakes)){
 const spec=bakes[name]
 if(!spec)throw Error(name)
 const pieces=compile(spec.code)
 let result
 if(spec.separate){
    const header=Buffer.alloc(4+4*pieces.length)
    header.writeUInt32LE(pieces.length,0)
    const bits=pieces.map((b,i)=>{
       header.writeUInt32LE(b.n,4+i*4)
       return sample([b],Math.max(72,spec.steps-32*i),Math.round(spec.size/(1+i*.268))).subarray(8)
    })
    result=Buffer.concat([header,...bits])
 }else result=sample(pieces,spec.steps,spec.size,spec.locks)
 const file='assets/'+spec.file
 fs.writeFileSync(file,result)
 console.log(file,result.length)
}
