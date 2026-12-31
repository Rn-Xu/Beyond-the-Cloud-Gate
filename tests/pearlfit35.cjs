// Robust bounds on the body of the pearl and on the uninterrupted
// centre stair lane. Geometry and collision radius are in game metres.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const {load,scan}=require('./incense34.cjs')
const {T,Batch,vec,tideCrown,roundPearl,pearlGateway,stepY,stepZ,run,archRib,axisDist2}=load({
 base:'T,vec,Batch',seaarch:'pearlGateway,archRib',seawell:'stepY,stepZ,run',tideglass:'roundPearl,tideCrown',capsule:'axisDist2'
})
const check=process.argv.includes('--check')
function build(fn,compact){
 const b=new Batch();b.compact=compact
 fn(b)
 return {g:b.geo(),seams:b.starts}
}
function count(g,seams){
 const ix=g.index.array,offsets=[]
 for(let i=0;i<ix.length;i++){
    if(ix[i]>=seams[offsets.length])offsets.push(i)
 }
 return offsets
}
function each(g,start,end,cb){
 const p=g.attributes.position,ix=g.index.array,t=new T.Triangle()
 for(let i=start;i<end;i+=3){
    t.a.fromBufferAttribute(p,ix[i])
    t.b.fromBufferAttribute(p,ix[i+1])
    t.c.fromBufferAttribute(p,ix[i+2])
    cb(t,i)
 }
}
function topology(compact){
 const {g,seams}=build(b=>tideCrown(b,0,0,0),compact)
 const at=count(g,seams)
 const pearl=scan(g,at[0],at[1]),lip=scan(g,at[1],at[2])
 const side=scan(build(b=>roundPearl(b,true,false),compact).g)
 const O=vec(),P=vec()
 let gap=Infinity,maxDepth=0,stroke=0,minSq=1
 const inner=[],points=[]
 each(g,0,g.index.count,(t,i)=>{
    const r=t.closestPointToPoint(O,P).length()
    minSq=Math.min(minSq,t.getArea())
    if(i>=at[1]&&i<at[2]){
       gap=Math.min(gap,r-.137)
       inner.push(t.clone())
    }else if(i>=at[2]){
       if(r<.137-1e-7)stroke++
       maxDepth=Math.max(maxDepth,.137-r)
    }
 })
 // The twenty setting claws are separate, open embossed sheets. Verify
 // that each one reaches the cast lip and seats at the outside of the pearl.
 const ray=new T.Ray(),dir=vec(),hit=vec(),end=vec()
 function touches(a,b,faces){
    dir.subVectors(b,a)
    const len=dir.length()
    if(len===0)return false
    ray.set(a,dir.normalize())
    for(let t of faces){
       if(ray.intersectTriangle(t.a,t.b,t.c,false,hit)&&hit.distanceToSquared(a)<=len*len+1e-12)return true
    }
    return false
 }
 for(let i=0;i<20;i++){
    const start=3+2*i
    let foot=false,seated=false
    each(g,at[start],at[start+1],t=>{
       seated ||= t.closestPointToPoint(O,P).length()<.137
       foot ||= touches(t.a,t.b,inner)||touches(t.b,t.c,inner)||touches(t.c,t.a,inner)
    })
    points.push({side:i<10?-1:1,key:i%10,foot,seated})
 }
 // Shell seating test. Shoot a ray into the closed torus from each
 // endpoint of the sweep, retaining an odd number of triangle crossings.
 const axis=vec(.04382,.07911,.983123).normalize()
 let join=[]
 const {g:q,seams:s}=build(b=>pearlGateway(b,stepY(4)),compact)
 const p=q.attributes.position
 let n=compact?16:28,m=compact?35:52
 for(let k=0;k<s.length-1;k++){
    if(s[k+1]-s[k]!==(n+1)*(m+1))continue
    const cover=[]
    for(let i=0;i<n;i++){
       P.fromBufferAttribute(p,s[k]+(n+1)*m+i).sub(vec(0,1.829,0))
       ray.set(P,axis)
       let hits=0
       for(let t of inner)if(ray.intersectTriangle(t.a,t.b,t.c,false,hit))hits++
       cover.push(hits%2)
    }
    join.push({n,count:cover.filter(Boolean).length})
 }
 const details={compact,pearl,lip,side,gap,stroke,maxDepth,points,join,minSq}
 if(check){
    for(let [h,euler] of [[pearl,2],[lip,0],[side,2]]){
       assert.deepEqual([h.chi,h.flat,h.badWinding,h.unpaired,h.components],[euler,0,0,0,1])
    }
    assert(gap>0&&minSq>1e-13)
    assert(maxDepth<.002)
    assert(points.every(p=>p.foot&&p.seated),'unseated claw')
    assert(join.length===2&&join.every(k=>k.count===k.n),'exposed end')
 }
 return details
}
// Conservative envelope for all 0.194 m walking capsules along this
// path, including intermediate steps between samples. Ignore stone treads
// underfoot, which are checked by the locomotion tests.
function door(compact){
 const {g}=build(b=>pearlGateway(b,stepY(4)),compact)
 let patches=0,fold=0,minArea=1,main=Infinity,anchor=null
 let clearance=[],total=0
 const TOL=.194
 for(let k=0;k<=10;k++){
    const z=stepZ(k)-stepZ(4),top=stepY(k)+1.65+.336
    const low=stepY(k)+1.65-1.066-.375
    let min=Infinity,where
    // On a turn a player may be roughly one step high or low. Bound each
    // triangle by an axis-aligned box and retain a wide swept lane.
    each(g,0,g.index.count,(t,i)=>{
       const {a,b,c}=t
       if(!k){
          minArea=Math.min(t.getArea(),minArea)
          if(t.getArea()<1e-13)fold++
          total++
       }
       const X=Math.max(0,Math.min(a.x,b.x,c.x)-.334,-Math.max(a.x,b.x,c.x)-.334)
       const Y=Math.max(0,Math.min(a.y,b.y,c.y)-top,low-Math.max(a.y,b.y,c.y))
       const Z=Math.max(0,Math.min(a.z,b.z,c.z)-z-.5*run,z-Math.max(a.z,b.z,c.z)-.5*run)
       const d=X*X+Y*Y+Z*Z
       if(d<min){min=d;where={triangle:i/3,X,Y,Z}}
       patches++
    })
    const net=Math.sqrt(min)-TOL
    if(net<main){main=net;anchor={k,where}}
    clearance.push(net)
 }
 const meta={total,fold,minArea,sweep:{width:.668,radius:TOL,min:main,anchor,clearance,patches}}
 if(check){assert.equal(fold,0);assert(main>0)}
 return meta
}
const report=[false,true].map(compact=>({top:topology(compact),gate:door(compact)}))
fs.mkdirSync('work/reports',{recursive:true})
fs.writeFileSync('work/reports/pearlfit35.json',JSON.stringify(report,null,2))
for(let {top:a,gate:b} of report)console.log(JSON.stringify({compact:a.compact,lip:a.lip.chi,pearl:a.pearl.chi,gap:a.gap,stroke:a.stroke,maxDepth:a.maxDepth,failed:a.points.filter(p=>!p.foot||!p.seated),join:a.join,minSq:a.minSq,...b}))
