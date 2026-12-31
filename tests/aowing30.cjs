'use strict'
// Compare independent ray/triangle intersections on the deformed render
// geometry with both solver sides. Include claws, undercuts and near-edge
// misses; test at phases between the hand-placed atlas views.
const check=process.argv.includes('--check'),long=process.argv.includes('--long')
for(let compact of process.argv.includes('--one')?[false]:[false,true]){
 const {w,T}=require('./aorig.cjs')(compact)
 const p=new T.Vector3(),q=new T.Vector3(),r=new T.Vector3(),S=new T.Vector3(),down=new T.Vector3(0,-1,0),ray=new T.Raycaster()
 let R=19760611
 const roll=()=>((R=Math.imul(1664525,R)+1013904223>>>0)/4294967296)
 const peak={top:0,bottom:0}
 let phases=long?31:5,n=0,inside=0,miss=0,extra=0,first=null,maxY=-Infinity,minY=Infinity,steady=0,updates=0
 let before=performance.now(),solver=0
 for(const f of w.fins){
    for(let j=0;j<phases;j++){
       const a=3.337+j*.62813+f.side*.257
       f.pose(.178*Math.sin(a)+.054*Math.cos(a*2.016)-.052,a)
       f.group.updateWorldMatrix(true,true)
       const meshes=f.walk
       for(let i=0;i<(long?26:13);i++){
          const part=meshes[[0,0,1,0,2,0,1,2,0,1,0,2,0][i%13]],g=part.geometry
          const at=Math.floor(roll()*g.index.count/3)*3
          const pos=(v,j)=>part.getVertexPosition(g.index.array[at+j],v).applyMatrix4(part.matrixWorld)
          pos(p,0);pos(q,1);pos(r,2)
          let b=roll()*.8+.1,c=(1-b)*(.08+.84*roll())
          S.copy(p).multiplyScalar(1-b-c).addScaledVector(q,b).addScaledVector(r,c)
          if(i%3===0){S.x+=(roll()-.5)*6.632;S.z+=(roll()-.5)*5.69}
          S.y=55
          ray.set(S,down)
          const hits=ray.intersectObjects(meshes,false),x=S.x,z=S.z
          const time=performance.now(),y=f.shellY(x,z,true),low=f.shellY(x,z,false)
          solver+=performance.now()-time;n++
          if(!hits.length){
             if(y!==null||low!==null){extra++;first??={extra:true,part:part.name,x,z,y,low,a}}
             continue
          }
          inside++
          if(y===null||low===null){miss++;first??={miss:true,part:part.name,x,z,y,low,a};continue}
          const hi=hits[0].point.y,lo=hits[hits.length-1].point.y
          const dt=Math.abs(y-hi),db=Math.abs(low-lo)
          if(Math.max(dt,db)>.00015)first??={part:part.name,x,z,y,low,hi,lo,a}
          peak.top=Math.max(peak.top,dt);peak.bottom=Math.max(peak.bottom,db)
          maxY=Math.max(maxY,y);minY=Math.min(minY,low)
       }
    }
 }
 for(let i=0;i<20;i++){
    for(const m of w.movingParts)m.update(p.set(40,30,20),.135)
    for(const f of w.fins){
       const o=f.walk[0],[u,v]=o.userData.divisions
       o.updateWorldMatrix(true,false)
       o.getVertexPosition(Math.round(v*.814)*(u+1)+Math.round(u*.267),p).applyMatrix4(o.matrixWorld)
       const y=f.shellY(p.x,p.z,true)
       if(y===null||Math.abs(y-p.y)>.663)throw Error('ride location')
       p.y=y+1.65
       for(let k=0;k<24;k++)for(let m of w.movingParts)m.update(p,1/60)
       steady=Math.max(steady,Math.abs(y-f.shellY(p.x,p.z,true)))
       updates++
    }
 }
 console.log(JSON.stringify({compact,phases,n,inside,miss,extra,peak,minY,maxY,first,steady,updates,solverMs:solver,ms:performance.now()-before}))
 if(check&&(first||!inside||steady>1e-7))process.exitCode=1
}
