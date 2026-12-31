// Subframe cutover tests in the same live state. The fixed position is
// a measured walkable altar stance. The cold UI route is festival30.cjs.
const assert=require('node:assert/strict'),fs=require('node:fs')
const long=process.argv.includes('--long'),mobile=process.argv.includes('--mobile')
const tag=process.argv.find(s=>s.startsWith('--label='))?.slice(8)||'transfer'
require('./browser.cjs')(async p=>{
 await p.locator('#festival').click()
 const results=await p.evaluate(long=>{
    const {w,j,T,draw,blocked,platform}=dev,r=w.realm
    const o=w.blade.o,s=w.blade.sheath,b=w.blade
    const first=w.verse.seal.root,tip=new T.Vector3(0,0,-5.59)
    const out={n:0,clips:0,visible:0,absent:0,peak:0,at:null,dock:0,jump:0,landing:0,miss:0}
    r.obtain('buns');r.obtain('offering');r.obtain('awaken');r.obtain('five-blade')
    j.t+=3
    const pose=()=>{
       w.eye.position.copy(j.pos);w.eye.rotation.set(j.pitch,-j.yaw,0,'YXZ');w.eye.updateMatrixWorld()
       const state={t:j.t,flight:j.flight,arm:j.arm,yaw:j.yaw,pitch:j.pitch,velocity:0,turn:j.turn,pos:j.pos,vr:false,eye:w.eye}
       b.sync(state);w.verse.adorn(state,b.offering)
       b.carrier.updateWorldMatrix(true,true)
       return [o.localToWorld(tip.clone()),o.getWorldPosition(new T.Vector3()),first.getWorldPosition(new T.Vector3())]
    }
    const trials=long?Array.from({length:73},(_,i)=>.041+i*.0668):[.047,.231,.597,.72,.94,1.183,1.33,1.678,2.131,2.684,3.461,3.879,4.116,4.611,4.821]
    for(let pitch of (long?[-.512,-.261,.052,.281]:[-.261,.052])){
       for(let t of trials){
          j.at(0);j.t+=3
          j.pos.set(-84.018,28.053,90.983);j.floor=platform(w,j.pos.x,j.pos.z,j.pos.y-1.34)
          j.arm=j.flight=0;j.dock=-1;j.motion='';j.fly=j.landing=false;j.yaw=j.goalYaw=0;j.pitch=j.goalPitch=pitch
          w.verse.begin('five')
          j.t+=4.173+t
          let prev=pose()
          if(!w.verse.open||!b.carrier.visible)throw Error('no sword at '+t)
          j.rideAction()
          const point=pose()
          if(!j.fly||w.verse.open||!b.carrier.visible)out.miss++
          for(let k=0;k<3;k++)out.jump=Math.max(out.jump,point[k].distanceTo(prev[k]))
          prev=point
          const fps=60
          for(let k=1;k<=147;k++){
             j.advance(1/fps,{})
             const now=pose()
             const d=prev[0].distanceTo(now[0])
             if(d>out.peak){out.peak=d;out.at=[pitch,t,k,j.dock,j.stow]}
             if(!b.carrier.visible)out.absent++
             if(blocked(w,...j.pos.toArray(),!j.fly))out.clips++
             prev=now;out.n++
          }
          if(j.fly&&j.arm===1&&j.stow===0&&!j.motion&&!s.visible)out.dock++
          if(!j.fly)continue
          j.rideAction()
          for(let i=0;i<327;i++)j.advance(1/fps,{})
          pose()
          if(!j.fly&&!j.arm&&!j.motion&&!s.visible&&!b.carrier.visible)out.landing++
       }
    }
    draw()
    out.trials=trials.length*(long?4:2)
    return out
 },long)
 console.log(JSON.stringify(results))
 fs.writeFileSync('work/reports/'+tag+(mobile?'-mobile':'')+'.json',JSON.stringify(results,null,1))
 if(process.argv.includes('--check'))assert(!results.clips&&!results.absent&&!results.miss&&results.dock===results.trials&&results.landing===results.trials&&results.jump<.001&&results.peak<.512)
},{width:mobile?393:1440,height:mobile?852:810,mobile})
