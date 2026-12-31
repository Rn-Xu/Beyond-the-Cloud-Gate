// Intersect the exact floor triangles against all four sides of each
// foundation. A maximum over the clipped polygon includes edges crossing
// mid-tread, even where a downward ray at the centre would miss a corner.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {pond}=require('./bankmesh30.cjs'),{bed,treadPlan}=require('./poolsource30.cjs')
function clipped(p,k,a,d){
 const q=[]
 for(let i=0;i<p.length;i++){
   const A=p[i],B=p[(i+1)%p.length],u=d*(A[k]-a),v=d*(B[k]-a)
   if(u>=0)q.push(A)
   if(u*v<0)q.push(A.map((n,j)=>n+(B[j]-n)*u/(u-v)))
 }
 return q
}
function measure(g,id,s){
 const {X,Z,a,c,y}=s,p=g.attributes.position,idx=g.index.array
 let peak=-1e6,where,blocks=0,foot=-1e6
 const l=X-a/2,r=X+a/2,n=Z-c/2,h=Z+c/2
 for(let i=0;i<idx.length;i+=3){
   const b=idx[i],f=idx[i+1],t=idx[i+2]
   if(Math.max(p.getX(b),p.getX(f),p.getX(t))<l||Math.min(p.getX(b),p.getX(f),p.getX(t))>r||
      Math.max(p.getZ(b),p.getZ(f),p.getZ(t))<n||Math.min(p.getZ(b),p.getZ(f),p.getZ(t))>h)continue
   let q=[b,f,t].map(k=>[p.getX(k),p.getY(k),p.getZ(k)])
   q=clipped(clipped(clipped(clipped(q,0,l,1),0,r,-1),2,n,1),2,h,-1)
   if(q.length>2)blocks++
   for(const v of q)if(v[1]>peak)peak=v[1],where=v
 }
 for(let i=0;i<=24;i++)for(let j=0;j<=24;j++)foot=Math.max(foot,bed(id,l+a*i/24,n+c*j/24))
 return {X,Z,y,blocks,where,visibleGap:y-peak,walkGap:y-foot}
}
let out=[]
for(const compact of [false,true])for(const id of [2,3]){
 const {ground}=pond(id,compact)
 const steps=treadPlan[id].map(s=>measure(ground,id,s)).sort((a,b)=>a.visibleGap-b.visibleGap)
 const low=steps.filter(q=>q.visibleGap<.03||q.walkGap<.03)
 console.log(id,compact,steps.length,steps.reduce((a,b)=>a+b.blocks,0),steps[0].visibleGap.toFixed(4),Math.min(...steps.map(q=>q.walkGap)).toFixed(4),low.map(({X,Z,y,visibleGap})=>[X,Z,y,visibleGap].map(x=>x.toFixed(3)).join(' ')))
 out.push({compact,id,steps})
}
fs.writeFileSync('work/reports/stepbed.json',JSON.stringify(out,null,1))
if(process.argv.includes('--check'))for(const {steps} of out){
 for(const q of steps)assert(q.blocks>0&&q.visibleGap>.03&&q.walkGap>.03,JSON.stringify(q))
}
