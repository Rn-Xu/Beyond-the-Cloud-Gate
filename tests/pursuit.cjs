const assert=require('node:assert/strict'),fs=require('node:fs')
require('./browser.cjs')(async p=>{
 const report=await p.evaluate(()=>{
    const {j,w,T,draw,blocked}=dev,{body,pose,head}=w.dragonProps
    const {near,update,clear}=w.dragonGuard
    w.lens.picture=()=>({})
    const V=()=>new T.Vector3(),u=V(),v=V(),axis=V(),q=V(),p=V()
    let minEye=Infinity,minBlade=Infinity,worst=null,bladeWorst=null,frames=0,skipped=0,peak=0,cases=0
    const aims=[[0,0,2,-15],[3,13,1,1],[17,-14,1.72,0],[42,12,3.74,0],[85,-11,3,2],[116,1,1.031,13]]
    const status={}
    for(let t0 of [4.86,7.75,14.88,21.832,29.963,41.28,52.317])for(const [k,x,y,z] of aims){
       if(k>=body.bones.length)continue
       j.start('play');j.t=t0;j.dragon=0;j.loft=0;j.fly=true;j.arm=j.flight=1;j.dock=-1
       j.lastGate=-100;j.vel.set(0,0,0);j.landing=false;j.motion=''
       clear();pose(t0)
       const bone=body.bones[k]
       j.pos.copy(bone.position).add(q.set(x,y,z).applyQuaternion(bone.quaternion))
       // A start inside a mountain is not a flight. Move vertically onto its
       // open-air side, keeping the horizontal course and the same bone.
       if(blocked(w,...j.pos.toArray())){
          j.pos.y=Math.max(j.pos.y,w.collision.skyline(j.pos.x,j.pos.z,.62)+2.206)
          while(j.pos.y<89&&blocked(w,...j.pos.toArray()))j.pos.y+=.91
          if(blocked(w,...j.pos.toArray())){skipped++;continue}
       }
       cases++
       draw()
       let tail=1e6
       for(let i=0;i<175;i++){
          axis.subVectors(bone.position,j.pos).normalize()
          j.goalPitch=j.pitch=Math.asin(axis.y);j.goalYaw=j.yaw=Math.atan2(axis.x,-axis.z)
          const dt=1/60
          const prev=p.copy(j.pos)
          j.advance(dt,{f:1,boost:true})
          w.dragonProps.pose(j.t)
          update(j.t,head.scale.x/1.361,j.pos)
          peak=Math.max(peak,j.pos.distanceTo(prev))
          w.blade.sync(j)
          w.blade.carrier.updateMatrixWorld(true)
          const g=w.blade.o.matrixWorld
          const a=u.set(0,0,-5.633).applyMatrix4(g)
          const b=v.set(0,0,1.88).applyMatrix4(g)
          const line=new T.Line3(a,b)
          for(const o of near){
             const d=j.pos.distanceTo(o.p)-o.now
             tail=Math.min(tail,d)
             if(d<minEye){minEye=d;worst=[t0,k,i,o.object?.name||'spine',+o.now.toFixed(2)]}
             if(d>6.8)continue
             const distance=line.closestPointToPoint(o.p,true,q).distanceTo(o.p)-o.now
             if(distance<minBlade){
                minBlade=distance;bladeWorst=[t0,k,i,o.object?.name||'spine',+o.now.toFixed(2),w.blade.carrier.scale.x]
             }
          }
          frames++
       }
       status[t0+'-'+k]=+tail.toFixed(3)
    }
    // Repeated strikes do not rewind a live dragon or reset the ascent.
    j.start('play');j.saved=new Set([0,2,3,4]);j.t=180;j.dragon=-1000
    j.wake(1,true);const epoch=j.dragon
    j.t+=13;const rise=w.rise(j.t);j.wake(1,true)
    const repeat=epoch===j.dragon&&rise===w.rise(j.t)
    j.t=epoch+111.72;const before=w.rise(j.t);j.wake(1,true)
    const change=w.rise(j.t)-before
    return {minEye,minBlade,worst,bladeWorst,cases,skipped,frames,peak,status,repeat,change}
 })
 fs.writeFileSync('work/pursuit.json',JSON.stringify(report,null,2))
 console.log({...report,status:undefined})
 if(process.argv.includes('--check')){
    assert(report.cases===42&&report.frames===7350&&!report.skipped)
    assert.ok(report.minEye>.052&&report.minBlade>.02)
    assert.ok(report.repeat&&Math.abs(report.change)<1e-5)
    assert.ok(report.peak<.674)
 }
},{width:960,height:540})
