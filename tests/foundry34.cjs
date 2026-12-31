// H34 · fit the relief to the actual spun body and test the nonzero
// smoke cores against the metal tunnels. Metres in the assembled prop.
'use strict'
const {load}=require('./incense34.cjs')
const {T,Batch,cloudCenser,chaseLotus,vents}=load({base:'T,Batch',openbronze:'cloudCenser,chaseLotus',incensetrail:'vents'})
const assert=require('node:assert/strict'),check=process.argv.includes('--check')
const {sin,cos,max,min,abs,atan2,hypot,PI}=Math
const sm=(a,b,x)=>{const d=max(0,min(1,(x-a)/(b-a)));return d*d*(3-2*d)}
const v=(...q)=>new T.Vector3(...q)

function vessel(compact){
 const b=new Batch(),part={}
 b.compact=compact
 cloudCenser(b,.411,(name,i)=>part[name]=i)
 const m=b.geo(),P=m.attributes.position,I=m.index.array,metal=[],wall=[]
 for(let i=0;i<I.length;i+=3){
   const p=j=>v().fromBufferAttribute(P,I[i+j])
   const t=new T.Triangle(p(0),p(1),p(2))
   if(i<part.moulding)wall.push(t)
   const box=new T.Box3().setFromPoints([t.a,t.b,t.c])
   if(box.max.y>.278)metal.push({t,box})
 }
 const pattern=new Batch(),ray=new T.Ray(),out=v(),ranges=[]
 pattern.compact=compact
 let least=Infinity,crest=Infinity,flats=0,roots=0,vertices=0,faces=0
 chaseLotus(pattern,compact?36:60,(k,g,mid,levels)=>{
   const a=g.attributes.position,n=2*mid+1,pt=i=>v().fromBufferAttribute(a,i).multiplyScalar(.411)
   let lo=Infinity,hi=-Infinity
   for(let j=0;j<levels.length;j++)for(let i=0;i<n;i++){
      vertices++
      const q=pt(j*n+i),theta=atan2(q.x,q.z)-k*PI/10
      const angle=atan2(sin(theta),cos(theta))
      lo=min(lo,angle);hi=max(hi,angle)
      const root=!j||j===levels.length-1||!i||i===n-1
      const ridge=i===mid&&levels[j]>.244&&levels[j]<.72
      if(!root&&!ridge)continue
      const r=hypot(q.x,q.z)
      ray.origin.set(0,q.y,0);ray.direction.set(q.x/r,0,q.z/r)
      let wallR=0
      for(let t of wall)if(ray.intersectTriangle(t.a,t.b,t.c,false,out))wallR=max(wallR,hypot(out.x,out.z))
      assert(wallR>.17)
      if(root){roots++;least=min(least,wallR-r)}
      if(ridge)crest=min(crest,r-wallR)
   }
   ranges.push([lo,hi])
   let idx=g.index.array
   for(let i=0;i<idx.length;i+=3){
     const t=new T.Triangle(pt(idx[i]),pt(idx[i+1]),pt(idx[i+2]))
     if(t.getArea()<=1e-13)flats++
     faces++
   }
 })
 const azimuth=min(...ranges.map((a,i)=>PI/10+ranges[(i+1)%20][0]-a[1]))
 if(check){
    assert.equal(flats,0)
    assert(crest>.007&&least>.00098&&azimuth>.019)
 }
 // All phases of the implemented sine waves, including the extra pull
 // when reading. Cover whole progress intervals, not just their endpoints.
 const upper=max(...metal.map(t=>t.box.max.y)),openings=[]
 for(let k of [0,1,2,3,4]){
    const i=k%4,[x,y,z,H]=vents()[i],side=+!!i
    let tests=0,runs=0,checks=0,hits=0,first=null
    const N=1300
    for(let j=0;j<N;j++){
       const a=j/N,b=(j+1)/N
       const G=sm(.009,.455,b),D=(.0039*b+.052*G*(.34+1.07*b))*(1-side*.424)
       const loop=k===4?.0124*G+.039*b*b:0
       const core=(.0095+.0091*b+.038*b*b+.0091*G)*(.97+.125*1.48)*(side?.821:1)*.25+.00005
       const ex=1.631*D+loop+core,ez=1.204*D+loop+core,ey=.866*D+.734*loop+core
       let dx=0,dz=0
       if(side){
          const X=.039*sm(0,.346,a)-.122*sm(.364,1,b)
          const Z=.039*sm(0,.346,b)-.122*sm(.364,1,a)
          dx=[X*x/hypot(x,z),Z*x/hypot(x,z)]
          dz=[X*z/hypot(x,z),Z*z/hypot(x,z)]
       }else dx=dz=[0,0]
       const left=v(x+min(...dx)-ex-b*b*.374*(1-side*.746),y+a*H-ey,z+min(...dz)-ez-b*b*.085)
       const right=v(x+max(...dx)+ex,y+b*H+ey,z+max(...dz)+ez+b*b*.107)
       if(left.y>upper)continue
       const box=new T.Box3(left,right)
       runs++
       for(let wt of metal){
          checks++
          if(!box.intersectsBox(wt.box))continue
          tests++
          if(!box.intersectsTriangle(wt.t))continue
          hits++
          first??={a,b,box:box.min.toArray(),p:wt.t.a.toArray()}
       }
    }
    openings.push({k,N,runs,checks,tests,hits,first})
 }
 const result={compact,faces,roots,vertices,flats,azimuth,least,crest,openings}
 console.log(JSON.stringify(result))
 if(check)assert(openings.every(v=>v.hits===0&&v.runs>0))
}
for(let low of [false,true])vessel(low)
