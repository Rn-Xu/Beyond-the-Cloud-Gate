const assert=require('node:assert/strict')
module.exports=api=>{
 const {p,interact,snap,tick,cast,mobile}=api
 const begin=async()=>p.evaluate(()=>dev.j.start('explore'))
 const target=async k=>{
    const result=await p.evaluate(key=>{
       const {j,T,w,advance}=dev
       const r=w.sightsByName.get(key)
       if(!r)return null
       const d=r.parent.localToWorld(r.at.clone()).sub(j.pos)
       j.goalYaw=j.yaw=Math.atan2(d.x,-d.z)
       j.goalPitch=j.pitch=Math.atan2(d.y,Math.hypot(d.x,d.z))
       advance(.219)
       return {focus:w.realm.focus()?.key,d:d.length(),pitch:j.pitch,where:j.floor?.site}
    },k)
    assert.equal(result?.focus,k,JSON.stringify(result)+' target '+k)
    return result
 }
 const arrive=async(key)=>{
    const on=await p.evaluate(id=>{
       const {w,j,T,advance,blocked}=dev
       const l=w.lifts.find(k=>k.key===id)
       j.warp(1)
       j.pos.copy(l.p.localToWorld(new T.Vector3(l.X,l.levels[0]+j.eyeH,l.Z+.96)))
       j.goalPitch=j.pitch=-.482
       j.yaw=j.goalYaw=-l.p.rotation.y
       advance(.633,{f:.455});advance(.361)
       return {focus:w.realm.focus()?.key,hit:!!blocked(w,...j.pos.toArray(),true)}
    },key)
    assert.equal(on.focus,'lift-'+key+'-0',JSON.stringify(on))
    assert(!on.hit)
    await interact()
    const a=await p.evaluate(id=>{
       const {w,j,T,advance,blocked}=dev
       j.goalPitch=-.185
       advance(5.37)
       return {floor:j.floor.site,hit:!!blocked(w,...j.pos.toArray(),true),level:w.lifts.find(k=>k.key===id).station}
    },key)
    assert(a.level===1&&!a.hit,JSON.stringify(a))
    await snap(key)
 }
 const walk=async(id,x,z)=>{
    const result=await p.evaluate(([id,x,z])=>{
       const {w,j,T,blocked,advance}=dev,b=w.desks[id]
       const q=b.p.localToWorld(new T.Vector3(x,0,z))
       let n=0,clips=0,fly=0
       for(;n<420;n++){
           const dx=q.x-j.pos.x,dz=q.z-j.pos.z,l=Math.hypot(dx,dz)
           if(l<.066)break
           j.yaw=j.goalYaw=Math.atan2(dx,-dz)
           j.advance(1/60,{f:Math.min(l*2.434,1)})
           if(blocked(w,...j.pos.toArray(),true))clips++
           if(j.fly)fly++
       }
       advance(.364)
       const pos=b.p.worldToLocal(j.pos.clone())
       return {clips,fly,steps:n,local:pos.toArray(),miss:Math.hypot(pos.x-x,pos.z-z)}
    },[id,x,z])
    assert(!result.clips&&!result.fly&&result.miss<.173,JSON.stringify(result))
    return result
 }
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cloudgate.v3.journal')||'{}'))
 return {begin,target,arrive,walk,saved}
}
