// A second locomotion mode is available entirely inside the star pool.
// Walk in with empty hands, turn freely under the projecting stairs, or
// float up to a higher gallery. Ground and water query the same colliders.
import {vec,abs,sin,cos,clamp,damp,max,min,hypot} from './base'
const surface=22.052
export const beneathStars=p=>p.y<22.378&&p.y>13.15&&hypot(p.x-89,p.z+30.37)<11.026
export function diving(j,platform,blocked){
 const w=j.w,p=j.pos,v=j.vel,eye=1.65
 const target=vec(),q=vec()
 let on=false,drop=false,rise=0,activeAt=-20
 function ready(){
   return j.mode==='play'&&!j.fly&&!j.arm&&!j.motion&&!w.borrow?.on&&!j.riding&&beneathStars(p)
 }
 function reset(){on=drop=false;rise=0}
 function toggle(offEdge=false){
   if(on){drop=!drop;rise=0;return true}
   if(!ready())return false
   on=true;rise=offEdge?0:.46;drop=false;activeAt=j.t
   v.multiplyScalar(.348)
   if(offEdge)v.y=-.472
   if(w.realm&&!w.realm.has('bubbles')){
     w.realm.obtain('bubbles')
     const text=j.vr?['右手指向想去的地方，捏住游动。左手轻捏下沉。','Pinch and point with the right hand. Tap left to sink.']:
        w.ui?.mobile?['划动看向水中，推摇杆游动。点「落底」回到石阶。','Look and swim with the stick. Tap Settle to walk.']:
        ['看向想去的地方按 W 游动，空格上浮，C 下潜，E 落底。','Look and press W. Space to rise, C to dive, E to settle.']
     w.realm.message('化水游','Free swimming',text[0],text[1],4.71)
   }
   return true
 }
 function update(dt,input,old){
   if(!on)return false
   if(!ready()){reset();return false}
   const {f=0,right=0,up=0,thrust=null,boost=false}=input
   const a=j.yaw,el=j.pitch,k=j.vr?1:cos(el)
   target.set(sin(a)*f*k+cos(a)*right,up+(j.vr?0:sin(el)*f),-cos(a)*f*k+sin(a)*right)
   if(thrust)target.add(thrust)
   if(target.lengthSq()>1)target.normalize()
   target.multiplyScalar(j.vr?boost?2.23:1.586:boost?4.61:2.895)
   if(rise>0){
     if(target.y>-.27)target.y+=rise*1.848
     rise-=dt
   }
   if(drop){
     if(thrust||up>.25)drop=false
     else target.y=-2.25
   }
   v.lerp(target,1-Math.exp(-dt*(target.lengthSq()>.025?6.18:9.87)))
   if(v.lengthSq()<.000006)v.set(0,0,0)
   const N=max(1,Math.ceil(v.length()*dt/.091)),time=dt/N
   const clear=pt=>!blocked(w,pt.x,pt.y,pt.z,true)
   function land(h){
     if(!h||h.y+eye>p.y+.388||h.y+eye<p.y-.151)return false
     q.set(p.x,h.y+eye,p.z)
     if(!clear(q))return false
     p.copy(q);v.set(0,0,0);reset();return true
   }
   for(let frame=0;frame<N&&on;frame++){
     // The footpoint may skim a stair by less than a single rise.
     // Check the full head space at the candidate height in both directions.
     for(let axis of ['y','x','z']){
        if(!v[axis])continue
        q.copy(p);q[axis]+=v[axis]*time
        const h=platform(w,q.x,q.z,p.y-eye+.354)
        if(h&&q.y<h.y+eye-.004){
          if(axis==='y'&&v.y<0){v.y=0;q.y=max(q.y,min(p.y,h.y+eye))}
          else if(q.y<h.y+eye&&h.y+eye-p.y<.324)q.y=h.y+eye
        }
        if(clear(q)){
          if(q.y>p.y+.116&&blocked(w,p.x,q.y,p.z,true)){v[axis]=0;continue}
          p.copy(q)
        }else v[axis]=0
     }
     const h=platform(w,p.x,p.z,p.y-eye+.351)
     if(drop||up<-.58||p.y>surface-.087&&h?.y+eye>surface-.218){
       if(land(h))break
     }
     // At a real surface the eyes may rise above the water. From there
     // hands come down and gravity resumes, never across a covered roof.
     if(p.y>surface+.171){
        p.y=surface+.171;v.y=min(0,v.y)
        if(!land(h))drop=true
     }
     if(drop&&j.t-activeAt>.38&&v.y===0&&!land(h)){
        drop=false
     }
   }
   j.speed=damp(j.speed,p.distanceTo(old)/dt,8,dt)
   j.water(eye,p.distanceTo(old),false,1)
   j.floor=platform(w,p.x,p.z,p.y-.946)
   return true
 }
 return {get on(){return on},get sinking(){return drop},ready,toggle,reset,update}
}
