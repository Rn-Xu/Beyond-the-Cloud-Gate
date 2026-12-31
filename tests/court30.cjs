// The path around each court garden crosses the step, changes surface,
// winds through a pair of lanterns and returns across the same bridge.
const assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile'),check=process.argv.includes('--check'),long=process.argv.includes('--long')
require('./browser.cjs')(async p=>{
 const r=await p.evaluate(long=>{
    const {w,j,T,draw,platform,blocked}=dev
    j.start('explore');draw()
    const footprints=[],clearance=[],rings=[],passages=[],fail=[]
    const ray=new T.Raycaster(),up=new T.Vector3(0,1,0),m=new T.Matrix3(),point=new T.Vector3(),delta=new T.Vector3()
    let outside=0
    // Use independent triangle hits, including the rotated/scaled rear stones.
    for(const [i,o] of w.lakeStones.entries()){
       o.updateWorldMatrix(true,false)
       const c=o.getWorldPosition(new T.Vector3()),r={i,hits:0,error:0,slope:0,stand:0,worst:null}
       const mat=m.getNormalMatrix(o.matrixWorld)
       const n=long?16:9
       for(let x=-n;x<=n;x++)for(let z=-n;z<=n;z++){
          const X=c.x+.821*x/n,Z=c.z+.763*z/n
          ray.set(point.set(X,3,Z),delta.set(0,-1,0))
          const hit=ray.intersectObject(o,false)[0]
          if(!hit||hit.point.y<.008)continue
          if(hit.face.normal.applyMatrix3(mat).normalize().y<.559){r.slope++;continue}
          r.hits++
          const pad=platform(w,X,Z,hit.point.y+.026)
          const d=pad?Math.abs(hit.point.y-pad.y):1
          if(d>r.error){r.error=d;r.worst=[X,Z,hit.point.y,pad?.y]}
          if(!blocked(w,X,hit.point.y+1.65,Z,true))r.stand++
       }
       footprints.push(r)
       if(!r.hits||r.error>.001||!r.stand)fail.push('support '+i)
       if(i>1)continue
       let seen=0,walls=0,body=0,extent=0
       const top=i?1.14:1.437
       // Cast a grid through the front face. Probe the actual hole paths
       // in both directions, plus rays into the limestone on either side.
       const dir=delta.set(0,0,1).transformDirection(o.matrixWorld)
       for(let z=.19;z<top;z+=.066)for(let x=-.54;x<.55;x+=.056){
          const p=point.set(x,z,-.593).applyMatrix4(o.matrixWorld)
          ray.set(p,dir);ray.far=1.186
          const hit=ray.intersectObject(o,false)[0]
          const t=w.sight(p.x,p.y,p.z,dir,1.186,0)
          if(hit){
             walls++;extent=Math.max(extent,t-hit.distance)
             if(t-hit.distance>.0012)body++
          }else if(t>1.184){
             const end=p.clone().addScaledVector(dir,1.186)
             if(w.sight(end.x,end.y,end.z,dir.clone().negate(),1.186,0)>1.184)seen++
          }
       }
       ray.far=Infinity
       clearance.push({i,seen,walls,body,extent})
       if(body||seen<5)fail.push('ray '+i)
    }
    const P=j.pos
    const go=(x,z,yaw)=>{
       j.motion='';j.stow=1;j.stowOnCatch=j.fly=j.landing=j.prepare=false;j.dock=-1
       j.vel.set(0,0,0);j.bow=j.zoom=j.flight=j.arm=0;j.boarding=null;j.speed=0
       j.pitch=j.goalPitch=0;j.yaw=j.goalYaw=yaw
       // The bridge rises over the island. A .25 m probe would pick
       // the grass underneath the .508 m arch on the starting frame.
       j.floor=platform(w,x,z,Math.abs(x)<.1?1.119:.251)
       P.set(x,j.floor.y+1.65,z)
    }
    for(let d of [-1,1]){
       const X=4.534*d,Z=31.649
       for(let a=0;a<12;a++){
          const angle=a*Math.PI/6,x=X+.813*Math.sin(angle),z=Z+.813*Math.cos(angle)
          if(blocked(w,x,1.65,z,true))continue
          go(x,z,-angle)
          let near=100,hits=0
          for(let k=0;k<29;k++){
             j.advance(1/60,{f:1})
             near=Math.min(near,Math.hypot(P.x-X,P.z-Z))
             if(blocked(w,...P.toArray(),true))hits++
          }
          for(let k=0;k<22;k++)j.advance(1/60,{f:-1})
          const gap=Math.hypot(P.x-X,P.z-Z)
          if(gap<.656||near<.524||hits||j.fly)fail.push('pot '+[d,a,near,gap,hits])
          rings.push([d,a,+near.toFixed(3),+gap.toFixed(3),hits])
       }
       for(let fps of long?[13,30,60,90]:[30,60])for(let reverse of [0,1]){
          const route=[[.009,26.483],[.009,30.876],[.009,32.561],[2.363,32.561],[4.456,32.558],[7.832,32.443],[8.235,30.267],[7.948,29.094],[7.145,28.749],[5.632,28.368],[4.485,28.551],[4.498,30.902],[3.62,30.902],[1.245,30.892],[.009,30.876],[.009,26.483]]
          if(reverse)route.reverse()
          go(.009*d,26.483,Math.PI)
          if(blocked(w,...P.toArray(),true))throw Error('invalid start '+P.toArray())
          const q={d,fps,reverse,steps:0,clips:0,lift:0,jump:0,peak:0,min:1}
          for(let index=1;index<route.length;index++){
             let [x,z]=route[index];x*=d
             let gap=100
             for(let n=0;n<3.77*fps;n++){
                const dx=x-P.x,dz=z-P.z,v=P.y
                gap=Math.hypot(dx,dz)
                if(gap<.063)break
                j.yaw=j.goalYaw=Math.atan2(dx,-dz)
                j.advance(1/fps,{f:Math.min(.771,gap*1.955)})
                if(blocked(w,P.x,P.y,P.z,!j.fly))q.clips++
                if(j.fly)q.lift++
                q.peak=Math.max(q.peak,P.y-1.65)
                q.jump=Math.max(q.jump,Math.abs(v-P.y))
                q.min=Math.min(q.min,Math.hypot(P.x-X,P.z-Z))
                q.steps++
             }
             if(gap>.129){q.at=index;q.stuck=P.toArray();q.gap=gap;break}
          }
          if(q.clips||q.at||q.lift||q.min<.519)fail.push('path '+[d,fps,reverse])
          passages.push(q)
       }
    }
    return {fail,footprints,clearance,rings,passages,beds:w.courtBeds?.map(s=>[s.o.name,s.count,s.o.geometry.index.count/3])}
 },long)
 console.log('stone',JSON.stringify(r.footprints))
 console.log('sight',JSON.stringify(r.clearance))
 console.log('paths',JSON.stringify(r.passages))
 console.log('pots',JSON.stringify(r.rings))
 console.log('beds',JSON.stringify(r.beds))
 console.log('fail',JSON.stringify(r.fail))
 if(check)assert.deepEqual(r.fail,[])
},{mobile,...mobile?{width:412,height:872}:{}})
