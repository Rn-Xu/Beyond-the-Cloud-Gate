// Rebuild the real angular assemblies in metres and conservatively bound
// their entire rotations. Then test the exact translating body and interlock
// at walking/sprint speeds. Browser tests separately exercise real terrain.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const {load}=require('./incense34.cjs')
const {armillary,T,group,flat,Batch,vec,liftDistance}=load({armillary:'armillary',base:'T,group,flat,Batch,vec',pathclock:'liftDistance'})
function build(compact=false){
 const w={blocks:[],relics:[],actors:[],dark:{value:0},time:{value:0},maps:{glow:new T.Texture()},pal:{light:flat(),arch:flat()},compact,realm:{has:()=>false,guide:''},
    journey:{mode:'play',fly:false,dive:{on:false},saved:new Set(),pos:vec()}}
 const p=group(null,89,22,-30),s={p,w,b:new Batch(),l:new Batch(),solid(x,y,z,rx,h,rz,circle,berth){w.blocks.push({x:x+89,low:y+22,z:z-30,y:y+h+22,rx,rz,berth,kind:'cyl'})}}
 s.b.compact=s.l.compact=compact
 armillary(w,s,(world,i,parent,x,y,z,c,fn)=>{
    const a=group(p,x,y,z),dial={a,pos:p.localToWorld(vec(x,y,z)),circle:group(a),turns:0,accents:[]}
    w.turn=(t)=>fn(dial,t,0,0)
    return dial
 })
 return w
}
function margins(w){
 const tri=new T.Triangle(),nearest=vec(),origin=vec(),rows=[]
 for(const g of w.starProps.gears){
    assert(!g.scale.distanceTo(vec(1,1,1)))
    let count=0,lo=Infinity,hi=0
    g.updateWorldMatrix(true,true)
    for(const child of g.children){
       if(!child.geometry)continue
       const mesh=child.geometry,attr=mesh.attributes.position,idx=mesh.index.array
       const pt=(p,i)=>p.fromBufferAttribute(attr,idx[i]).applyMatrix4(child.matrix)
       for(let i=0;i<idx.length;i+=3){
          pt(tri.a,i);pt(tri.b,i+1);pt(tri.c,i+2)
          hi=Math.max(hi,tri.a.length(),tri.b.length(),tri.c.length())
          lo=Math.min(lo,tri.closestPointToPoint(origin,nearest).length())
          count++
       }
    }
    assert(count>64)
    rows.push({count,lo,hi})
 }
 const sun=w.starProps.sun.geometry
 sun.computeBoundingSphere()
 rows.push({count:sun.index.count/3,lo:0,hi:1.092*(sun.boundingSphere.radius+sun.boundingSphere.center.length())})
 const r=rows[0].hi,body=w.starPassage.wall,at=w.starProps.dial.pos.y
 const gaps=rows.slice(1).map(({hi},i)=>rows[i].lo-hi)
 const bottom=at-r-body.low,top=body.y-at-r,side=body.rx-r,head=at+liftDistance-r-(22+.26+1.65+.172)
 return {rows,gaps,bottom,top,side,head}
}
function paths(w){
 const rig=w.starPassage,j=w.journey,b=rig.wall
 const {update}=rig
 const stats={runs:0,samples:0,minVertical:5,lowest:5,delta:0,wall:0,interlock:0}
 const position=(d,a,y=1.910)=>j.pos.set(b.x+Math.sin(a)*d,22+y,b.z+Math.cos(a)*d)
 const reset=()=>{j.fly=false;j.riding=null;update(position(14,0),0,true);assert.equal(rig.height,0)}
 const probe=()=>{
    const y=26.278+rig.height
    for(let item of rig.parts)stats.delta=Math.max(stats.delta,Math.abs(item.position.y+22-y))
    stats.delta=Math.max(stats.delta,Math.abs(w.starProps.dial.pos.y-y),Math.abs(b.low-22.36-rig.height),Math.abs(b.y-30.162-rig.height))
    stats.samples++
 }
 for(let dt of [1/120,1/90,1/72,1/60,1/45,1/30,1/24,1/20,1/15,.0833]){
   for(let speed of [1.83,3.341,5.63,5.63*1.2])for(let k=0;k<18;k++){
     reset()
     const a=.14+k*Math.PI/13
     let d=10.16+speed*dt*k/18
     for(;d> -16;){
        update(position(d,a),dt,false)
        d-=speed*dt;probe()
        if(Math.abs(d)<b.rx+.205+b.walkBerth+.001){
           const distance=b.low-(22+1.91+.172)
           stats.minVertical=Math.min(stats.minVertical,distance)
           if(distance<=0)stats.wall++
           if(Math.abs(d)<2.7)stats.lowest=Math.min(stats.lowest,distance)
        }
     }
     // Approach again before the plate has finished closing. Hold under it
     // in flight, then leave and wait for it to return fully to its seat.
     for(let d=13;d>0;d-=speed*dt)update(position(d,a),dt,false)
     j.fly=true
     for(let i=0;i<Math.ceil(3/dt);i++){
        update(position(0,a,2.81),dt,false);probe()
        if(rig.height<liftDistance-1e-4)stats.interlock++
     }
     for(let i=0;i<Math.ceil(3.41/dt);i++){update(position(15,a,3.2),dt,false);probe()}
     assert.equal(rig.height,0)
     stats.runs++
   }
 }
 // An elevated traveller re-entering from above is never swept upwards
 // by the rising assembly. No input at all should start it while airborne.
 reset()
 for(let i=0;i<180;i++){j.fly=true;update(position(3.1,1,10.93),1/60,false)}
 assert.equal(rig.height,0)
 j.fly=false
 for(let i=0;i<35;i++)update(position(8.3,1),1/60,false)
 const enter=rig.height;j.fly=true
 for(let i=0;i<180;i++)update(position(4,1,11.98),1/60,false)
 assert.equal(enter,rig.height)
 reset()
 return stats
}
if(require.main===module){
 const w=build(),report={full:margins(w),lite:margins(build(true)),paths:paths(w)}
 console.log(JSON.stringify(report,null,1))
 const r=report.paths
 assert(!r.wall&&!r.interlock&&r.delta<1e-6)
 for(let m of [report.full,report.lite]){
   assert(m.gaps.every(v=>v>0))
   assert(Math.min(m.side,m.bottom,m.top)>0&&m.head>1.27)
 }
}
module.exports={build,margins,paths}
