// Nine Autumns: each root must remain inside its own moving coat during
// a graze, turn, step or bow. Work on the actual skinned triangles in mm.
// A +X ray gives the parity, unlike distance to an axis-aligned proxy.
const es=require('esbuild'),long=process.argv.includes('--long')
const body=`
import {T,vec,PI,tau,cos,sin,smooth} from './src/base'
import {immortalStag} from './src/jiuqiu'
const model=immortalStag(),{root,pose,plume,skin}=model
const P=skin.geometry.attributes.position,I=skin.geometry.index.array
const p=vec(),q=vec(),a=vec(),b=vec(),c=vec()
const G=new Float32Array(P.count*3)
const sample=plume.anchors.map(o=>({x:0,y:0,z:0,min:1e5,out:0,n:0,ts:-1,at:o.base.toArray().map(Math.round)}))
let total=0,odd=0,tests=0,max=-1
function review(t,state){
   if(state)pose(t,state)
   root.updateWorldMatrix(true,true)
   for(let k=0;k<P.count;k++){
      skin.getVertexPosition(k,p)
      p.toArray(G,3*k)
   }
   const bins=new Map()
   const hz=68,hash=(y,z)=>Math.floor(y/hz)+64*Math.floor(z/hz)
   for(let i=0;i<I.length;i+=3){
      const ia=I[i]*3,ib=I[i+1]*3,ic=I[i+2]*3
      const low=Math.min(G[ia+1],G[ib+1],G[ic+1]),high=Math.max(G[ia+1],G[ib+1],G[ic+1])
      if(high<252)continue
      const z0=Math.min(G[ia+2],G[ib+2],G[ic+2]),z1=Math.max(G[ia+2],G[ib+2],G[ic+2])
      if(z1<25)continue
      for(let y=Math.floor(low/hz);y<=Math.floor(high/hz);y++){
         for(let z=Math.floor(z0/hz);z<=Math.floor(z1/hz);z++){
            const key=y+64*z
            if(!bins.has(key))bins.set(key,[])
            bins.get(key).push(i)
         }
      }
   }
   for(let [k,{bone}] of plume.anchors.entries()){
      const r=sample[k]
      let n=0,d=1e7
      const {x,y,z}=bone.position
      for(let j of bins.get(hash(y,z))||[]){
         a.fromArray(G,3*I[j]);b.fromArray(G,3*I[j+1]).sub(a);c.fromArray(G,3*I[j+2]).sub(a)
         const det=b.y*c.z-b.z*c.y
         if(Math.abs(det)<.0000001)continue
         const u=((y-a.y)*c.z-(z-a.z)*c.y)/det
         if(u<0||u>1)continue
         const v=(b.y*(z-a.z)-b.z*(y-a.y))/det
         if(v<0||u+v>1)continue
         const f=a.x+u*b.x+v*c.x-x
         d=Math.min(d,Math.abs(f))
         if(f>0)n++
         tests++
      }
      const signed=n%2?d:-d
      if(signed<r.min){r.min=signed;r.ts=+t.toFixed(4);r.x=x;r.y=y;r.z=z}
      if(!(n%2)){odd++;r.out++}
      total++;r.n++
   }
   max++
}
review(-1)
const n=${long?84:14}
for(let i=0;i<n;i++){
 const t=9.416*i/n
 const feed=i%4===0?1:i%4===1?0:.5-.5*cos(.513*i)
 review(t,{feed,speed:3.12*(1-feed),phase:i*.176%1,bow:i%5===3?.69:0,yaw:1.31*sin(.632*i),alert:i%3===0?1:0})
}
console.log(JSON.stringify({total,bad:odd,anchors:sample.length,tests,poses:max+1}))
const bad=sample.map((v,k)=>[k,v.out,v.at,Math.round(v.min*10)*.1,v.ts]).sort((a,b)=>a[3]-b[3])
console.log(bad.slice(0,Math.max(4,bad.filter(v=>v[1]).length)))
if(odd)throw Error('Roots outside coat')
`
Function(es.buildSync({stdin:{contents:body,resolveDir:process.cwd()},bundle:true,write:false,platform:'node',loader:{'.skin':'binary'},define:{__DEBUG__:'true'}}).outputFiles[0].text)()
