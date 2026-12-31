// Offline sculpt for Jiuqiu. All measurements are mm. Elliptic sections
// are not rendered primitives. They define a continuous pressure field,
// polygonised once across the neck, sternum, flank, legs and pasterns.
'use strict'
const fs=require('node:fs'),path=require('node:path')
const {min,max,sqrt,abs,exp,cos,sin}=Math
const output=path.resolve(__dirname,'../assets/jiuqiu.skin')
function section(points){
 return u=>{
   if(u<=points[0][0]||u>=points.at(-1)[0])return null
   let i=1
   while(points[i][0]<u)i++
   const a=points[i-1],b=points[i],w=(u-a[0])/(b[0]-a[0])
   const j=points[max(0,i-2)],k=points[min(points.length-1,i+1)]
   const q=w*w,r=q*w,h=3*q-2*r
   const A=(r-2*q+w)*(b[0]-a[0])/(b[0]-j[0]),B=(r-q)*(b[0]-a[0])/(k[0]-a[0])
   return a.slice(1).map((v,c)=>v+(b[c+1]-v)*h+(b[c+1]-j[c+1])*A+(k[c+1]-v)*B)
 }
}
// Station along spine, transverse half-width, topline, lower edge,
// widest height and strength of the spinal ridge.
const ribs=section([
 [-872,1,1199,1198,1198,0],[-861,63,1256,1109,1181,0],
 [-812,138,1348,1006,1189,3],[-716,193,1407,921,1183,6],
 [-593,243,1443,882,1195,11],[-454,247,1437,913,1202,14],
 [-333,208,1424,968,1193,16],[-220,196,1417,949,1191,19],
 [-127,215,1409,920,1172,16],[43,251,1409,875,1148,12],
 [214,259,1422,850,1131,10],[341,246,1449,828,1138,11],
 [466,221,1474,841,1126,17],[571,203,1462,854,1144,17],
 [669,189,1393,886,1134,4],[754,154,1286,937,1107,0],
 [782,114,1231,995,1102,0],[805,61,1161,1031,1093,0],[814,2,1101,1099,1100,0]
])
// Height, diameter radii, lateral and axial centre. The foreleg includes
// the shoulder blade, upper arm, elbow, carpus, cannon and fetlock.
const fore=section([
 [28,1,1,159,666],[48,34,42,159,663],[77,38,46,159,651],
 [104,28,33,159,625],[138,32,37,159,606],[162,32,39,159,601],
 [198,24,31,159,606],[302,22,29,157,611],[393,25,31,156,616],
 [458,31,39,154,619],[493,36,48,153,615],[533,31,38,153,605],
 [606,39,51,152,583],[708,51,79,150,539],[784,53,82,149,519],
 [836,63,88,146,531],[915,79,122,142,563],
 [1034,105,159,141,595],[1126,114,173,140,579],
 [1224,102,173,151,523],[1321,83,157,156,469],
 [1380,54,99,138,434],[1427,2,2,114,394]
])
const hind=section([
 [27,1,1,168,-566],[48,37,42,168,-569],[76,38,47,168,-586],
 [102,28,36,167,-611],[151,33,42,166,-638],[173,31,38,166,-643],
 [203,24,33,166,-647],[322,23,29,165,-665],[442,28,36,164,-686],
 [499,36,46,161,-693],[542,40,64,158,-677],
 [596,46,78,152,-629],[682,64,103,143,-567],
 [760,88,133,131,-516],[861,115,179,129,-498],
 [949,118,222,135,-519],[1042,130,247,136,-558],
 [1151,139,235,138,-592],[1286,119,183,146,-602],
 [1361,82,148,133,-584],[1422,2,2,84,-542]
])
const neck=section([
 [1000,1,1,0,610],[1064,134,178,0,619],[1178,192,233,0,630],
 [1267,179,240,0,637],[1372,164,246,0,642],[1465,148,223,0,659],
 [1579,129,189,0,706],[1680,107,154,0,759],[1784,91,138,0,822],
 [1864,84,107,0,873],[1913,73,95,0,886],[1970,46,57,0,896],[1999,1,2,0,897]
])
const fur=(x,y,a,b,w,h)=>exp(-(((x-a)/w)**2+((y-b)/h)**2))
const join=(a,b,k)=>min(a,b)-.25*k*max(0,1-abs(a-b)/k)**2
const blend=y=>max(0,min(1,y))
function axis(A,z){
 if(!A)return null
 let [w,l,t,mid]=A
 const dz=(z-mid)/l
 if(l<1||w<1||abs(dz)>2.93)return null
 return [1/w,dz*dz,t,min(w,l)]
}
const oval=(A,x)=>A?(sqrt(((x-A[2])*A[0])**2+A[1])-1)*A[3]:1200
function field(X,Y,Z){
 const nx=X.length,ny=Y.length,nz=Z.length,data=new Float32Array(nx*ny*nz)
 data.fill(700)
 const trunk=Z.map(z=>ribs(z))
 for(let j=0;j<ny;j++){
   const y=Y[j],a=fore(y),b=hind(y),n=neck(y)
   for(let k=0;k<nz;k++){
      const z=Z[k],head=axis(n,z),front=axis(a,z),back=axis(b,z)
      const body=y>700&&trunk[k]
      if(!(body||head||front||back))continue
      const cell=nx*(j+ny*k)
      const cut=body?5.4*fur(z,y,-336,1129,67,113)-3.78*fur(z,y,-257,1063,73,175)+3.35*fur(z,y,327-abs(y-1052)*.22,1057,52,139):0
      const edge=body?max(6.41,body[0]+cut):1
      const thigh=b&&y>681?9*fur(z,y,-631,1082,61,166)-10*fur(z,y,-734,1109,72,212)-7.25*fur(z,y,-459,944,76,178):0
      const arm=a&&y>637?5.6*fur(z,y,482+.145*(1282-y),1131,43,126)-7.1*fur(z,y,559,1236,52,151):0
      const tendon=-5.5*fur(z,y,744-.403*(1707-y),1579,52,133)
      for(let i=0;i<nx;i++){
        const x=abs(X[i])
        let g=700
        if(body){
           const dy=y-body[3],v=dy<0?-dy/max(2,body[3]-body[2]):dy/max(2,body[1]-body[3]+body[4]*exp(-((x/42)**2)))
           const w=(x/edge)*(1+.151*blend((body[3]-y)/254))
           g=(sqrt(w*w+v*v)-1)*edge
        }
        if(head)g=join(g,oval(head,x)+tendon,79)
        if(front)g=join(g,oval(front,x)+arm,44)
        if(back)g=join(g,oval(back,x)+thigh,54)
        data[cell+i]=g
      }
   }
 }
 return data
}
const range=(a,b,step)=>Array.from({length:1+Math.round((b-a)/step)},(_,i)=>a+step*i)
function net(X,Y,Z){
 const data=field(X,Y,Z)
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
 for(let s=0;s<4;s++)for(let strength of [.695,-.514]){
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
 console.log('Vertebrae net',{count,triangles:idx.length/3,edges,chi})
 if(count>65535||chi!==2)throw Error('Check connectedness and lattice density')
 const header=Buffer.alloc(8)
 header.writeUInt32LE(count,0);header.writeUInt32LE(idx.length,4)
 const pos=Int16Array.from(pts,x=>Math.round(x*13)),faces=Uint16Array.from(idx)
 fs.writeFileSync(output,Buffer.concat([header,Buffer.from(pos.buffer),Buffer.from(faces.buffer)]))
}
net(range(-360,360,12),range(-24,2040,12),range(-948,1140,12))
