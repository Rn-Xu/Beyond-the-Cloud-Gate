// The ferry swims to the last lotus if the invitation really came
// from the player's sword. The flight home always has priority.
import {sin,cos,smooth,vec,clamp} from './base'
import {arrival,vanish} from './kunpath'
import {foreheadLetter} from './kunletter'
export function kunWelcome(w,o){
 const {journey:j,realm:r}=w
 const letter=foreheadLetter(w,o),look=vec(),guide=vec()
 let route=null,here=null,quit=null,start=-100,when=null,exhaled=false,accepted=false,notified=false,done=false
 const offering=()=>when!==null
 let invited=false
 const onBloom=()=>!j.fly&&!j.riding&&j.floor?.site===-5&&j.floor?.petal===6
 const landed=()=>onBloom()&&!j.motion&&!j.arm
 const receptive=()=>onBloom()&&j.motion!=='draw'&&!j.floor.off
 const elapsed=()=>offering()?j.t-when:-1
 const age=()=>j.t-start
 function reset(){
    if(offering()&&w.verse?.kind==='gift')w.verse.cancel()
    route=here=quit=when=null;exhaled=accepted=notified=done=invited=false
 }
 function update(pos,dt){
    const road=w.inkroad,points=road?.points,end=points?.at(-1)
    const ok=r.has('five-blade')&&r.has('inkroad')&&r.fiveMark&&end&&r.openSky===7
    const d=end?pos.distanceToSquared(end):1e9
    if(route&&route!==points)reset()
    if(here&&!quit&&(!ok||road.reverse||d>10.716**2||j.fly&&!road.piloting&&!j.landing&&(notified||age()>2.527&&pos.distanceToSquared(o.position)<6.257**2))){
       quit={start:j.t,pos:o.position.clone(),yaw:o.rotation.y,pitch:o.rotation.x,bank:o.rotation.z,scale:o.scale.x}
       if(w.verse?.kind==='gift')w.verse.cancel()
    }
    if(quit){
       const k=j.t-quit.start
       if(k<4.08)vanish(o,quit,k)
       else{reset();done=true}
       return
    }
    if(d>13**2||!ok)done=false
    if(!here){
       if(done||!ok||road.reverse||d>3.45**2)return
       route=points;here=end.clone();start=j.t
    }
    let t=elapsed()
    if(offering()&&!accepted&&w.verse?.kind!=='gift'){when=null;t=-1}
    arrival(o,here,age(),t)
    if(!exhaled&&age()>1.412){exhaled=true;w.sound.event('fin',o.position)}
    if(invited&&(!receptive()||!forward())){
       invited=false
       if(onBloom())r.message('收回相邀','Invitation withdrawn','星纹仍在剑上。可沿路返航，或回身再邀。','Your mark is safe. Fly home or turn back to invite the Kun again.',2.316)
    }
    if(invited&&age()>=5.33&&landed())give()
    if(!notified&&age()>=5.33&&landed()){
       notified=true
       if(forward())r.message('星鲲来迎','The Kun greets you','看向游衡，赠它一道你的星纹。转身也可直接返航。','Face the Kun and offer your star. Turn around to fly home instead.',6.03)
    }
    if(offering()&&!accepted&&t>=3.574){
       accepted=true
       // Save a separate copy. Redrawing at the altar does not rewrite
       // the inscription on a distant animal.
       r.kunMark=r.fiveMark.map(p=>p.slice());r.kunDye=r.dye
       r.obtain('starfriend');w.festival?.given();w.sound.event('arrive')
       r.message('云书相赠','A star to remember','游衡记住了这一笔。等星纹落稳，转身沿原路返航。','The Kun remembers your mark. When it settles, turn back to fly home.',6.381)
    }
 }
 function forward(){
    const dir=j.vr?w.vr?.heading:null
    if(dir)look.copy(dir)
    else look.set(sin(j.yaw)*cos(j.pitch),sin(j.pitch),-cos(j.yaw)*cos(j.pitch))
    return look.z<-.523
 }
 // An early interaction invites the approaching Kun. No gift is
 // deducted or recorded. Turn back or leave the pad to withdraw it.
 function invite(){
    if(!here||quit||offering()||!receptive()||!forward()||invited)return
    if(age()>=5.33&&landed()){give();return}
    if(j.arm)j.stowOnCatch=true
    invited=true
    w.sound.event('stone',4)
    r.message('引星相邀','A welcome light','游衡听见了。保持面朝它，等它低头受星。转身可取消。','Face the Kun until it bows. Turn away to cancel.',4.24)
 }
 function give(){
    if(!here||quit||offering()||!landed()||!forward())return
    invited=false;notified=true
    when=j.t
    w.verse.begin('gift')
    w.sound.event('summon')
    r.message('借星为信','One star, two keepers',j.vr?'星纹离剑后，放低右手，看向它的额心。':'看它低头，星纹会落在额心。',j.vr?'Lower your hand as the star leaves your blade. Watch its brow.':'Watch it bow to receive your mark.',3.481)
 }
 function focus(){
    if(!here||quit||!onBloom()||!forward())return
    if(invited||!receptive())return {key:'kun-wait',zh:'星鲲来迎',en:'The Kun approaches',use:()=>{}}
    if(age()<5.33||!landed())return {key:'kun-invite',zh:'邀游衡受星',en:'Invite the Kun',use:invite}
    if(!offering())return {key:'kun-gift',zh:'赠星给游衡',en:'Gift your star',use:give}
    if(!accepted||elapsed()<5.54)return {key:'kun-wait',zh:'云书相赠',en:'Sharing the star',use:()=>{}}
 }
 function goal(){
    if(!here||quit)return
    guide.copy(here);guide.z-=.754
    if(accepted){
       if(forward()&&elapsed()<5.54)return {id:-5,pos:guide,chosen:true,zh:'看星纹落在额心',en:'Watch your mark settle'}
       return
    }
    if(invited)return {id:-5,pos:guide,chosen:true,zh:'望向游衡，等它近前',en:'Keep facing the Kun'}
    if(offering())return {id:-5,pos:guide,chosen:true,zh:'看向星鲲的额心',en:'Watch its brow'}
    const coming=age()<5.33||!landed()
    if(onBloom()&&!forward())return
    return {id:-5,pos:guide,chosen:true,zh:coming?'望向前方 · 星鲲来迎':'向游衡赠星，或转身返航',en:coming?'Look ahead for the Kun':'Offer a star or turn home'}
 }
 function render(t,answer=0){
    const h=elapsed()
    const shine=!quit&&h>0?smooth(h,2.897,3.455)*(1-smooth(h,3.512,4.063)):0
    letter.tick(t,shine+answer)
 }
 return {update,render,focus,goal,reset,letter,get invited(){return invited},get active(){return !!here},get age(){return age()},get exchange(){return elapsed()},
    get response(){return accepted&&here&&!quit?elapsed()-3.574:-1},
    get beads(){return accepted&&here?7.704*clamp((elapsed()-3.45)/2.812):-1}}
}
