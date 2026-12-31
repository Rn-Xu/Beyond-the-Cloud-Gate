'use strict'
// Scripted headset input, only for the longer inspection pass. Request the
// same world directions as the stress test. At rest allow time for a person
// to turn. During flight preserve every programmed motion tick and use only
// the existing interval. The engine's eye camera and rig are never changed.
module.exports=async()=>{
 const T=dev.T,deg=180/Math.PI
 window.panDiary=[]
 const head=()=>{const q=device.quaternion;return new T.Quaternion(q.x,q.y,q.z,q.w).normalize()}
 const set=q=>device.quaternion.set(q.x,q.y,q.z,q.w)
 const axis=q=>new T.Euler().setFromQuaternion(q,'YXZ')
 const delta=(x,y)=>Math.atan2(Math.sin(y-x),Math.cos(y-x))
 window.turn35=(change,count=0)=>{
    const last=head()
    change()
    const end=head(),motion=deg*last.angleTo(end)
    if(motion<.001)return null
    const a=axis(last),b=axis(end),q=new T.Quaternion()
    const x=delta(a.x,b.x),y=delta(a.y,b.y),z=delta(a.z,b.z)
    // Interpolate upright around world up. No diagonal roll on a U-turn.
    const duration=Math.max(6,Math.ceil(1.5*60*motion/114/2)*2)
    const n=count?Math.min(count,duration):duration
    const row={tick:records.length,from:last.toArray(),to:end.toArray(),n,within:!!count,angle:motion,peak:0}
    const prev=last.clone()
    const advance=next=>{
       row.peak=Math.max(row.peak,prev.angleTo(next)*deg)
       prev.copy(next);set(next)
    }
    window.panDiary.push(row)
    return k=>{
       if(k>=n){advance(end);return}
       const t=k/n,u=t*t*(3-2*t)
       q.setFromEuler(new T.Euler(a.x+u*x,a.y+u*y,a.z+u*z,'YXZ'))
       advance(q)
    }
 }
 window.rest35=async change=>{
   const sample=turn35(change)
   if(!sample)return
   const {n}=panDiary.at(-1)
   for(let i=1;i<=n;i++){sample(i);await handstep(1)}
 }
}