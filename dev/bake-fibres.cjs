// A tile of staggered, tapered fibres for the short coats. U crosses
// the hair, V runs from root to tip. Shape and silhouette are geometry.
'use strict'
const fs=require('node:fs'),path=require('node:path')
const {sin,cos,exp,floor,min,max,ceil,PI,round}=Math
let state=715719
function random(){return (state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296}
const N=256,tex=new Uint8Array(N*N*4),bins=new Float32Array(N*N*3)
function paint(k,n,width,l,wave){
  for(let i=0;i<n;i++){
    const x0=random()*N,y0=random()*N,h=(.761+.493*random())*l
    const shift=(2*random()-1)*h*.142
    const seed=random()*2*PI,tint=.28+.836*random(),incline=random()
    const weight=random()>.551?1:-.82
    for(let t=ceil(y0);t<y0+h;t++){
       const j=t%N,v=(t-y0)/h
       const x=x0+v*shift+wave*(.529*sin(v*5.318+seed)+.371*sin(v*2.981+seed*3.44))
       const span=max(.41,width*(1-v*v)*(.736+.632*incline))
       for(let a=floor(x-2*span);a<=ceil(x+2*span);a++){
          const q=(a+N)%N,u=(x-a)/span
          const curve=sin(v*PI)**.753*exp(-1.68*u*u)
          bins[(q+j*N)*3+k]+=curve*tint*(weight-.337*u)
       }
    }
  }
}
paint(0,528,2.63,94,3.19)
paint(1,1475,1.1,65,2.383)
paint(2,2012,.606,41,1.554)
const pack=v=>round(255*min(1,max(0,v)))
for(let i=0;i<N*N;i++){
   tex[4*i]=pack(.502+.241*bins[3*i])
   tex[4*i+1]=pack(.5+.381*bins[3*i+1])
   tex[4*i+2]=pack(.5+.568*bins[3*i+2])
   tex[4*i+3]=pack(random())
}
const dst=path.resolve(__dirname,'../assets/filament.skin')
fs.writeFileSync(dst,tex)
console.log('Filament grain',tex.length)
