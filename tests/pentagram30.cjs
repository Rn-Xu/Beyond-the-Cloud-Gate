const {recogniseStar,castStar}=require('../src/gesture.js')
const assert=require('node:assert/strict')
const {sin,cos,PI}=Math
let seed=33142
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
let hit=0,vr=0,total=0
for(let i=0;i<800;i++){
 const phase=rand()*PI*2,dir=i%2?-1:1,n=5
 const P=Array.from({length:n},(_,j)=>{
   const a=phase+4*PI*j/n*dir+(rand()-.5)*.21
   return [sin(a)*(.893+rand()*.22),cos(a)*(.87+rand()*.271)]
 })
 const Q=[],sx=.732+rand()*.648,sy=.675+rand()*.615
 const start=rand()
 for(let k=0;k<=n;k++){
    const [x,y]=P[k%n],[u,v]=P[(k+1)%n]
    const l=k===0?start:0,h=k===n?start:1,m=Math.floor(rand()*26)+5
    for(let j=0;j<=m;j++){
       const t=l+(h-l)*(j/m)**(1+rand()*.142)
       Q.push([sx*(x+(u-x)*t)+(rand()-.5)*.052,sy*(y+(v-y)*t)+(rand()-.5)*.052])
    }
 }
 Q.at(-1)[0]+=(rand()-.5)*.231
 if(recogniseStar(Q))hit++
 const yaw=i*.718,pitch=.64*sin(i),s=sin(yaw),c=cos(yaw),a=cos(pitch),b=sin(pitch)
 const spatial=Q.map(([x,y])=>{
   const z=.527+rand()*.072
   return {x:-84+.131*(c*x-s*b*y+s*a*z),y:28+.131*(a*y+b*z),z:87+.131*(s*x+c*b*y-c*a*z)}
 })
 if(castStar(spatial,{x:s*a,y:b,z:-c*a},true))vr++
 total++
}
console.log({hit,vr,total})
assert(hit>764&&vr>764)
const guide=[[50,6],[76,86],[8,37],[92,37],[24,86],[50,6]]
assert(recogniseStar(guide))
let rejected=0
for(let p of [[],guide.slice(0,5),[...guide,[NaN,0]],guide.map(([x,y])=>[x*.001,y*.001]),[[0,0],[1,0],[1,1],[0,1],[1,0],[0,0]],[[0,0],[1,1],[0,1],[1,0],[0,0],[0,0]]]){
 assert(!recogniseStar(p));rejected++
}
for(let n of [3,4,5,6,7,8,9,50,80]){
 for(let lap of [1,2,3]){
   if(n===5&&lap>=2){ // Third chord is the second chord reversed.
      assert(recogniseStar(Array.from({length:n+1},(_,i)=>[cos(2*PI*i/n*lap),sin(2*PI*i/n*lap)])))
      continue
   }
   const P=Array.from({length:n+1},(_,i)=>[cos(2*PI*i/n*lap),sin(2*PI*i/n*lap)])
   assert(!recogniseStar(P),'n='+n+' lap='+lap)
   rejected++
 }
}
console.log(rejected+' invalid traces rejected')
