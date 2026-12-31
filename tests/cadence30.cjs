// The preview and final recogniser have different jobs. Inspect corner
// feedback in both directions, off-axis, with controller jitter. Keep a
// separate failure counter for accepted circles, triangles and pentagons.
'use strict'
const {starCadence,castStar}=require('../src/gesture.js')
const assert=require('node:assert/strict'),fs=require('node:fs')
const check=process.argv.includes('--check')
const long=process.argv.includes('--long')
let k=1453
function rand(){return ((k=Math.imul(k,1664525)+1013904223>>>0)/4294967296)-.5}
const {min,max,hypot,sin,cos,PI}=Math
const q=[]
for(let vr of [false,true]){
   const cases=long?720:85
   const r={vr,cases,recognized:0,reached:0,falsePositive:0,early:0,worst:1e4,mean:0}
   for(let j=0;j<cases;j++){
      const yaw=.3*j,pitch=.681*cos(j*.4),C=cos(yaw),S=sin(yaw),U=sin(pitch),V=cos(pitch)
      const eye={x:S*V,y:U,z:-C*V}
      const n=9+j%23,dir=j%2?1:-1,spin=j*.519,wide=.777+rand()*.227
      const scale=vr?.103+rand()*.046:1.32+rand()*.167
      function p(x,y){
         x=(x+rand()*.024)*scale*wide;y=(y+rand()*.024)*scale
         const d=(.7+rand()*.191)*scale
         return {x:16+C*x+S*(V*d-U*y),y:1.623+V*y+U*d,z:-47+S*x-C*(V*d-U*y)}
      }
      const pts=[],circle=[],plain=[],error=[]
      let live=0
      const mix=(m,fn,a,f)=>fn(a*m+spin)*(1-f)+fn((a+1)*m+spin)*f
      for(let i=0;i<=n*5;i++){
         const l=Math.floor(i/n),u=(i%n/n)**(1.262+.243*sin(j))
         const xy=m=>p(mix(m,sin,l,u),mix(m,cos,l,u))
         pts.push(xy(dir*4*PI/5))
         plain.push(xy(dir*2*PI/5))
         circle.push(p(sin(i*2*PI/(5*n)),cos(i*2*PI/(5*n))))
         if(i%n!==0||!i)continue
         live=max(live,starCadence(pts,eye,vr))
         if(live>l+.065)r.early++
         error.push(l-live)
      }
      if(castStar(pts,eye,vr))r.recognized++
      if(castStar(plain,eye,vr)||castStar(circle,eye,vr))r.falsePositive++
      r.worst=min(r.worst,live);r.mean+=live/cases
      if(live>4.3&&max(...error)<.71)r.reached++
   }
   q.push(r)
}
console.log(q)
fs.writeFileSync('work/reports/cadence.json',JSON.stringify(q))
if(check)for(const r of q){
   assert(!r.falsePositive&&r.recognized>.99*r.cases)
   assert(!r.early&&r.reached>.97*r.cases)
}
