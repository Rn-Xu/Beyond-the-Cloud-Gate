// Project the *in-game* geometry onto the writing desk, at sub 2.4 mm
// intervals. RGB represents ambient visibility, lamp and window exposure.
// No external textures or shadow-map pass in the game.
'use strict'
const assert=require('node:assert/strict')
const {load}=require('../tests/incense34.cjs')
const {Batch,scholarTools,lampFrame,hareSeal,plumBough,cloudCenser}=load({
 base:'Batch',stationery:'scholarTools',hushlamp:'lampFrame',signature:'hareSeal',hanmei:'plumBough',openbronze:'cloudCenser'
})
const {sin,cos,min,max,ceil,sqrt}=Math
const W=1536,H=512,N=W*H,sx=W/3.646,sz=H/1.202
function cast(){
 const b=new Batch(),xLamp=-.941,zLamp=-.696+.437
 b.detail=b; b.compact=false
 b.frame(.251,0,-.501+.437,0,()=>scholarTools(b))
 b.frame(.251-.552,.0122,.087-.501+.437,-.172,()=>hareSeal(b))
 b.frame(-1.363,0,-.483+.437,0,()=>plumBough(b))
 b.frame(1.437,0,-.512+.437,0,()=>cloudCenser(b,.411))
 const end=b.faces
 // Exclude the glowing area source itself from shadowing the desk.
 lampFrame(b,xLamp,0,zLamp)
 const P=b.pos,I=b.indices,S=new Uint8Array(N),ox=new Float64Array(b.n),oz=new Float64Array(b.n),clip=new Uint8Array(b.n)
 function rowPass(u,v,from,to,slope,x,y){
    const p=ox[u],q=oz[u],f=(ox[v]-p)/(oz[v]-q)
    for(let j=from;j<to;j++){
       const a=x+(j-y)*slope,k=p+(j-q)*f
       const l=max(0,ceil(min(a,k))),r=min(W,ceil(max(a,k)))
       if(l>=r)continue
       const t=j*W
       if(r-l>23)S.fill(1,t+l,t+r)
       else for(let i=t+l;i<t+r;i++)S[i]=1
    }
 }
 function raster(limit){
   for(let i=0;i<limit;i+=3){
     let a=I[i],b=I[i+1],c=I[i+2]
     if(clip[a]&clip[b]&clip[c])continue
     let t
     if(oz[a]>oz[b]){t=a;a=b;b=t}
     if(oz[b]>oz[c]){t=b;b=c;c=t}
     if(oz[a]>oz[b]){t=a;a=b;b=t}
     const y=oz[a],y0=max(0,ceil(y)),y2=min(H,ceil(oz[c]))
     if(y2<=y0)continue
     const y1=ceil(oz[b]),m=(ox[c]-ox[a])/(oz[c]-y)
     if(y1>y0)rowPass(a,b,y0,min(y2,y1),m,ox[a],y)
     if(y2>y1)rowPass(b,c,max(y0,y1),y2,m,ox[a],y)
   }
 }
 const out=new Uint8Array(3*N)
 for(const [channel,count]of [[0,56],[1,55],[2,34]]){
    const hit=new Uint8Array(N)
    for(let j=0;j<count;j++){
       S.fill(0)
       const f=(j+.5)/count,a=2.399963229728653*j,r=sqrt(f)
       const y=channel===1?.19+f*.232:channel===2?.846+cos(a)*.78*r:1
       const sx0=channel===1?xLamp+.084*sin(a):.821*sin(a)*r,sz0=channel===1?zLamp+.084*cos(a):-3.864
       const dx=sin(a)*sqrt(f/(1.083-f)),dz=cos(a)*sqrt(f/(1.083-f))
       for(let i=0;i<b.n;i++){
          const x=P[i*3],h=P[i*3+1],z=P[i*3+2]
          const w=h/max(.008,y-h)
          const p=ox[i]=W/2-.5+sx*(channel?x+(x-sx0)*w:x-dx*h)
          const q=oz[i]=H/2-.5+sz*(channel?z+(z-sz0)*w:z-dz*h)
          clip[i]=(p<0?1:p>=W?2:0)|(q<0?4:q>=H?8:0)|(h>(channel?y:.239)?16:0)
       }
       raster(channel===1?end:b.faces)
       for(let i=0;i<N;i++)hit[i]+=S[i]
    }
    let k=0
    // A small tent footprint for the penumbra of an extended light.
    for(let i=0;i<N;i++){
       const m=i%W
       const samples=4*hit[i]+hit[m?i-1:i]+hit[m<W-1?i+1:i]+hit[i>=W?i-W:i]+hit[i+W<N?i+W:i]
       k+=samples
       out[3*i+channel]=Math.round(255*(1-samples/(8*count)))
    }
    assert(k>0&&k<8*N*count)
    console.log('Exposure',channel,1-k/(8*N*count))
 }
 return {W,H,out}
}
module.exports={cast}
if(require.main===module){console.time('desk');cast();console.timeEnd('desk')}
