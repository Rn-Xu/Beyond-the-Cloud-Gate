const run=require('./browser.cjs'),assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile'),long=process.argv.includes('--long')
run(async p=>{
 const results=await p.evaluate(long=>{
    const {w,j,T,blocked,platform}=dev
    j.start('play')
    const {s,path,model}=w.stag,{x:X,y:Y,z:Z}=s.data
    const {root,skin,rig}=model
    const feet=rig.joints.map(({E})=>{
       const points=[]
       E.traverse(o=>{
          if(!o.isMesh)return
          const p=o.geometry.attributes.position
          for(let k=0;k<p.count;k++){
             const v=new T.Vector3().fromBufferAttribute(p,k)
             if(v.y<6.09)points.push(v)
          }
       })
       return points
    })
    let poses=0,marks=0,hover=-1,below=1e4,err=0,checks=0,drift=0,delta=0,anatomy=0,posture=0,hit=0
    const prev=rig.joints.map(()=>null)
    const n=long?2132:240,P=new T.Vector3(),C=new T.Vector3()
    const sample=(a,speed,drink=0)=>{
       const t=a/2
       path.place(t,a,speed,drink)
       poses++
       root.updateWorldMatrix(true,true)
       const {x,y,z}=root.position
       // The trail checks the world around the animal, excluding its own hull.
       if(blocked(w,x+X,y+Y+1.65,z+Z,true,w.stag))hit++
       if(poses%7===1||drink){
          const h=platform(w,X+x,Z+z,Y+y+.372)
          err=Math.max(err*1,Math.abs((h?.y??-60)-Y-s.elevation(x,z)))
          checks++
       }
       rig.joints.forEach(({A,B,C,D,E,front,contact,bank},i)=>{
           for(const [p,q] of [[A,B],[B,C],[C,D]]){
              anatomy=Math.max(anatomy,Math.abs(p.position.distanceTo(q.position)/p.base.distanceTo(q.base)-1))
           }
           let lo=1e5
           for(const pt of feet[i]){
               P.copy(pt).applyMatrix4(E.matrixWorld)
               const v=P.y-Y-s.elevation(P.x-X,P.z-Z)
               lo=Math.min(lo,v)
           }
           below=Math.min(below,lo)
           P.setFromMatrixPosition(E.matrixWorld)
           if(contact){
              hover=Math.max(hover,lo);marks++
              if(prev[i]&&speed>.9)drift=Math.max(drift,P.distanceTo(prev[i]))
              prev[i]=P.clone()
           }else prev[i]=null
       })
    }
    for(let i=0;i<n;i++)sample(i*path.L/n,1.473)
    for(let i=0;i<21;i++)for(let u of [0,.72,1])sample(path.L*i/21,0,u)
    for(let speed of [0,.717,1.61,2.73,3.191,4.56,8.93]){
       for(let i=0;i<96;i++){
          const phase=i/96
          model.pose(.54+phase,{speed,phase})
          for(let {A,B,C,D,E} of rig.joints){
             for(let [p,q] of [[A,B],[B,C],[C,D]])posture=Math.max(posture,Math.abs(p.position.distanceTo(q.position)/p.base.distanceTo(q.base)-1))
             for(let v of feet[0])delta=Math.min(delta,P.copy(v).applyQuaternion(E.quaternion).add(E.position).y)
          }
       }
    }
    return {poses,marks,hover,below,err,checks,drift,delta,anatomy,posture,hit,length:path.L}
 },long)
 console.log(results)
 assert(results.hit===0&&results.err<.00002)
 assert(results.hover<.012&&results.below>-.0045&&results.drift<.0001)
 assert(results.delta>-.005&&results.anatomy<.001&&results.posture<.001)
},{mobile})
