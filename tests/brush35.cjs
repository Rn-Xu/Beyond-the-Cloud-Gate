'use strict'
// Deterministic pen variation, not a player study. Vary aspect, slant,
// rotation, traversal, pen closure, start phase, drift and sample noise.
// Filter each trial with the actual recognition code before measuring.
const {load}=require('./incense34.cjs')
const {T,castStar,paperMark,rng}=load({base:'T,rng',wish:'paperMark',gesture:'castStar'})
function* figures(noisy=false,randomSeed=2018993){
 const random=rng(randomSeed)
 const dir=new T.Vector3(0,0,-1)
 const sign=x=>x%2===1?-1:1
 const n=noisy?7:5,wave=noisy?.042:.011
 for(let direction of [1,-1])for(let angle of [0,.164,-.241,1.803])for(let start of [0,.231,.781])for(let a of [.632,.902,1.162])for(let seed=0;seed<n;seed++){
    const vr=seed%2===0
    const jitter=noisy?.087:.038,slant=random(-.24,.24),bow=random(-.076,.076)
    const r=vr?.25:.415,t=angle+random(-.136,.136)
    const keys=Array.from({length:5},(_,i)=>{
       const u=t+i*direction*Math.PI*.8,x=Math.sin(u),y=Math.cos(u)
       return [x*a+slant*y+random(-jitter,jitter),y+random(-jitter,jitter)]
    })
    const points=[],N=80
    let dx=0,dy=0
    for(let i=0;i<=N;i++){
       const v=i*5/N+start,k=Math.floor(v),s=v-k
       const [x,y]=keys[k%5],[X,Y]=keys[(k+1)%5]
       const wobble=Math.sin(Math.PI*s)*bow*sign(k)
       dx=dx*.51+random(-wave,wave)
       dy=dy*.51+random(-wave,wave)
       points.push(new T.Vector3(x+(X-x)*s+dx-wobble*(Y-y),y+(Y-y)*s+dy+wobble*(X-x),random(-.011,.011)).multiplyScalar(r))
    }
    if(!castStar(points,dir,vr))continue
    const mark=paperMark(points,dir,vr)
    if(mark)yield {label:[noisy?'stress':'sample',direction,angle,start,a,seed].join('/'),mark}
 }
}
module.exports=figures
if(require.main===module)for(let n of [false,true])console.log(n,[...figures(n)].length)
