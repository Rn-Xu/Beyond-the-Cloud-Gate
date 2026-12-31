// The two canopies above the lanterns are independent trees. Check the
// whole woody scaffold, not just the footprint of the two trunks.
const fs=require('node:fs'),strict=require('node:assert/strict')
const compact=process.argv.includes('--compact')
const out='work/remaster/twins'+(compact?'-compact':'')+'.json'
const saturate=x=>Math.max(0,Math.min(1,x))
function clearance(a,b,x,z){
 const u=a.dx,v=a.dy,w=a.dz,q=b.dx,r=b.dy,s=b.dz
 const X=a.x-b.x+x,Y=a.y-b.y,Z=a.z-b.z+z
 const c=u*q+v*r+w*s,d=u*X+v*Y+w*Z,e=q*X+r*Y+s*Z
 const A=a.len,B=b.len,den=A*B-c*c
 let h=den>1e-11?saturate((c*e-d*B)/den):0
 let t=(c*h+e)/B
 if(t<0){t=0;h=saturate(-d/A)}
 if(t>1){t=1;h=saturate((c-d)/A)}
 return Math.sqrt((X+h*u-t*q)**2+(Y+h*v-t*r)**2+(Z+h*w-t*s)**2)-a.radius-b.radius
}
function find(data,dx=0,dz=0){
  let trunk=Infinity,large=Infinity,gap=Infinity,count=0,closest=[],closestBough=[],near={},check=[]
  const {fixed,moving}=data
  for(const b of fixed){
    for(const a of moving){
      const r=Math.max(.1,Math.min(.8,gap))
      if(a.r+dx+r<b.l||b.r+r<a.l+dx||a.f+dz+r<b.n||b.f+r<a.n+dz||a.h+r<b.b||b.h+r<a.b)continue
      const d=clearance(a,b,dx,dz)
      count++
      if(a.parent===0&&b.parent===0)trunk=Math.min(trunk,d)
      if(a.radius>.048&&b.radius>.048&&large>d){
         large=d
         closestBough=[a.parent,b.seed,b.parent,+a.y.toFixed(3),+b.y.toFixed(3)]
      }
      if(gap>d){
         closest=[a.parent,b.seed,b.parent,+a.y.toFixed(3),+b.y.toFixed(3)]
         gap=d
      }
      if(d<.011){
         const k=[a.parent,b.seed,b.parent].join('/')
         near[k]=Math.min(near[k]??Infinity,d)
      }
    }
  }
  return {dx,dz,count,trunk,large,gap,closestBough,closest,near}
}
function collect(data,theta=0){
  const fixed=[],moving=[],mobile=data.find(t=>t.seed===282)
  for(const t of data){
    if(t.seed!==282&&Math.hypot(t.x-mobile.x,t.z-mobile.z)>11)continue
    let list=t.seed===282?moving:fixed
    for(let {parent,points} of t.scaffold)for(let i=1;i<points.length;i++){
       const rot=([x,y,z,r])=>t.seed===282?[t.x+Math.cos(theta)*(x-t.x)+Math.sin(theta)*(z-t.z),y,t.z+Math.cos(theta)*(z-t.z)-Math.sin(theta)*(x-t.x),r]:[x,y,z,r]
       const [x,y,z,R]=rot(points[i-1]),[X,Y,Z,Q]=rot(points[i])
       if(Math.max(y,Y)<.27)continue
       const radius=Math.max(R,Q)
       const dx=X-x,dy=Y-y,dz=Z-z
       list.push({x,y,z,dx,dy,dz,len:dx*dx+dy*dy+dz*dz,radius,seed:t.seed,parent,
        l:Math.min(x,X)-radius,r:Math.max(x,X)+radius,h:Math.max(y,Y)+radius,b:Math.min(y,Y)-radius,
        n:Math.min(z,Z)-radius,f:Math.max(Z,z)+radius})
    }
  }
  return {fixed,moving}
}
function run(data){
 const pair=collect(data),current=find(pair)
 console.log('Trunk and bough capsule bounds',pair.fixed.length,pair.moving.length,current)
 if(process.argv.includes('--search')){
    let proposals=[]
    for(let t=-12;t<12;t++){
     const theta=Math.PI*t/12,pair=collect(data,theta)
     for(let j=-13;j<4;j++)for(let i=2;i<17;i++){
      const proposal={theta,...find(pair,i*.176,j*.18)}
      const {gap,large,trunk,near}=proposal
      const merit=Math.min(.14,gap)*2+Math.min(.27,large)+Math.min(.25,trunk)*.56-.013*Math.hypot(i,j)-.028*Object.keys(near).length
      proposals.push({...proposal,merit})
    }
    }
    console.log(proposals.sort((a,b)=>b.merit-a.merit).slice(0,6))
 }
 if(process.argv.includes('--check')){
    strict(pair.fixed.length>0&&pair.moving.length>0)
    strict(current.gap>.002,'intertwined peach trees')
 }
 fs.writeFileSync(out.replace('.json','-check.json'),JSON.stringify(current,null,2))
}
if(process.argv.includes('--reuse'))run(JSON.parse(fs.readFileSync(out)))
else require('./browser.cjs')(async page=>{
 const data=await page.evaluate(()=>{
  const {w,T}=dev,row=w.layout.find(o=>o.site===2),g=w.masonry[row.mesh].geometry
  const {position:p,uv,atlas}=g.attributes
  const starts=g.partStarts,indices=g.index.array,vec=(i)=>new T.Vector3().fromBufferAttribute(p,i)
  return row.trees.map(({seed,x,y,z,H,start,end})=>{
    const offset=starts.findLastIndex(a=>a<=indices[start])
    const scaffold=[]
    for(let k=offset;k<starts.length&&starts[k]<=indices[end-3]+3;k++){
       const a=starts[k],size=(starts[k+1]??p.count)-a
       if(atlas.getX(a)!==13)continue
       let stride=2
       while(stride<21&&stride<size&&uv.getY(a+stride)>0)stride++
       if(stride<5||stride>19||size%stride)continue
       const points=[]
       for(let j=1;j<size/stride-1;j++){
          const ring=Array.from({length:stride-1},(_,n)=>vec(a+j*stride+n))
          const ctr=ring.reduce((a,v)=>a.add(v),new T.Vector3()).multiplyScalar(1/ring.length)
          points.push([...ctr.toArray(),Math.max(...ring.map(v=>v.distanceTo(ctr)))])
       }
       scaffold.push({parent:k-offset,points})
    }
    return {seed,x,y,z,H,scaffold}
  })
 })
 fs.writeFileSync(out,JSON.stringify(data))
 run(data)
},{width:640,height:360,mobile:compact})
