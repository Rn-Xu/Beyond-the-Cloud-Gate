// Tileable colour impurities, split-jade filaments, stippled enamel
// and a band-limited grain. Shared by the iridescent sculptures. All
// detail is sampled in material coordinates, including under stereo XR.
'use strict'
const fs=require('node:fs'),{min,max,cos,floor,sqrt,abs,round}=Math
const N=256
const map=new Uint8Array(N*N*4)
const sat=x=>min(1,max(x,0))
let state=8869731
const ran=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
const fade=x=>x*x*(3-2*x)
const mix=(a,b,t)=>a+(b-a)*t
const byte=v=>round(sat(v)*255)
const modulo=(x,m)=>((x%m)+m)%m
function grain(n){
  const grid=Float32Array.from({length:n*n},()=>2*ran()-1)
  return (x,y)=>{
     x=modulo(x*n,n);y=modulo(y*n,n)
     const i=floor(x),j=floor(y),u=(i+1)%n,h=n*((j+1)%n),k=n*j,a=fade(x-i),b=fade(y-j)
     return mix(mix(grid[i+k],grid[u+k],a),mix(grid[i+h],grid[u+h],a),b)
  }
}
const noises=[3,7,14,28,53,98].map(grain)
function field(x,y){
  let d=0,s=.591
  for(let i=0;i<noises.length;i++){
     d+=s*noises[i](x,y)
     s*=.593
  }
  return d
}
function cells(n){
  const grid=Array.from({length:n*n},()=>[.119+.762*ran(),.119+.762*ran(),ran()])
  return (u,v)=>{
     const x=u*n,y=v*n,i=floor(x),j=floor(y)
     let a=8,b=8,h=0
     for(let s=i-1;s<=i+1;s++)for(let t=j-1;t<=j+1;t++){
        const [p,q,r]=grid[modulo(t,n)*n+modulo(s,n)],d=(s+p-x)**2+(t+q-y)**2
        if(d<a){b=a;a=d;h=r}
        else if(d<b)b=d
     }
     return [sqrt(a),sqrt(b)-sqrt(a),h]
  }
}
const pores=cells(24),cracks=cells(8)
for(let i=0;i<N;i++)for(let j=0;j<N;j++){
   const x=i/N,y=j/N,k=4*(i+j*N),g=field(x,y),q=field(x+.219,y-.317)
   const s=x+.062*g,t=y+.061*q
   const a=field(s,t),fine=.41*noises[4](x,y)+.36*noises[5](x,y)+.534*(ran()-.5)
   const [d,gap,h]=pores(x+.011*q,y+.012*g),[r,e,b]=cracks(s,t)
   map[k]=byte(.5+.626*a+.233*fine)
   map[k+1]=byte(.51+.452*q+.52*fine-.483*Math.exp(-e*22))
   map[k+2]=byte(.611+.172*(h-.5)+.137*fine-.479*Math.exp(-gap*10)-.117*Math.exp(-d*d*36))
   map[k+3]=byte(.56+.641*fine-.12*h-.431*Math.exp(-d*d*32))
}
fs.writeFileSync(require('path').join(__dirname,'..','assets','mineral.skin'),map)
console.log('packed mineral 4 x',N*N)
