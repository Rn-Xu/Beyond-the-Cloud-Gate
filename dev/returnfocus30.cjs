// A purely observational camera. Filter the framing, never the mesh poses.
// Include a view of the next few frames before the sword changes its reach.
// Constrain scale slew in both directions to avoid a breathing zoom.
'use strict'
const lerp=(a,b,w)=>a.map((v,j)=>v+(b[j]-v)*w)
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
const smooth=(a,r)=>a.map((_,i)=>{
   const sums=a[i].map(()=>0)
   let weight=0
   for(let k=-r;k<=r;k++){
      const v=a[Math.min(a.length-1,Math.max(0,i+k))]
      const w=(1-(k/(r+1))**2)**3
      weight+=w
      for(let j=0;j<sums.length;j++)sums[j]+=v[j]*w
   }
   return sums.map(v=>v/weight)
})
function frame(rows,close){
   const tail=rows.map(({m:[m]})=>[0,1,2].map(i=>m[i+12]+m[i+8]*2.987))
   const centers=rows.map(({tip,point,gap},i)=>close?lerp(tip,point,Math.min(.349,.116/Math.max(.0001,gap))):lerp(tip,tail[i],.471))
   const targets=smooth(centers,close?5:13)
   const radii=rows.map(({tip,point,gap},i)=>{
      const c=targets[i]
      if(close)return Math.log(Math.max(.196,2.31*dist(c,tip),Math.min(1.65,2.16*dist(c,point))))
      return Math.log(Math.max(1.133,2.16*dist(c,tip),2.19*dist(c,tail[i])))
   })
   const limit=close?.048:.029
   for(let i=1;i<radii.length;i++)radii[i]=Math.max(radii[i],radii[i-1]-limit)
   for(let i=radii.length-2;i>=0;i--)radii[i]=Math.max(radii[i],radii[i+1]-limit)
   return smooth(radii.map(x=>[x]),close?7:10).map(([d],i)=>({target:targets[i],size:Math.exp(d)}))
}
module.exports=frame
