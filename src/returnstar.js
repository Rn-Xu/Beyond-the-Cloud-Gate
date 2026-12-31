import {T,PI,tau,abs,hypot,sin,cos,clamp,smooth,lerp,min,max,vec,col,group} from './base'
import {heartSeal} from './heartseal'
import {goldThread} from './goldthread'
import {colors,validDye} from './papercarp'
export function returnedStar(w){
 const {journey:j,realm:r,blade:{o,carrier,rig}}=w
 const seal=heartSeal(w,o),cloud=group(w.scene)
 cloud.name='五曜回星 · 织光'
 let current=null,phase=-1,opened=false,last=-1,spot=null,transfer=null
 const toeAt=a=>1-smooth(a,.013,1.238)+smooth(a,3.644,4.915)
 const snapshot=a=>({p:a.position.clone(),q:a.quaternion.clone(),s:a.scale.clone()})
 function handover(){
    // E may be pressed at any point between the first stroke and the
    // closing of the clasp. Use the same sword, even mid-salute.
    if(!current||!opened||phase<0||!carrier.visible){cancel();return 1}
    const toe=toeAt(phase)
    transfer={epoch:j.startTrail,from:j.t,span:.536-.111*toe,age:phase,send:current.kind==='gift',
       o:snapshot(o),tube:snapshot(w.blade.sheath),base:carrier.quaternion.clone(),cord:snapshot(rig.cord),fringe:snapshot(rig.fringe)}
    cancel()
    return toe
 }
 function blend(t){
    if(!transfer)return
    const u=1-smooth(t-transfer.from,0,transfer.span)
    if(u<=0||j.startTrail!==transfer.epoch||j.mode!=='play'||t<transfer.from){transfer=null;return}
    const match=(a,b)=>{
       a.position.lerp(b.p,u);a.quaternion.slerp(b.q,u);a.scale.lerp(b.s,u)
    }
    carrier.quaternion.slerp(transfer.base,u)
    match(o,transfer.o)
    if(w.blade.sheath.visible)match(w.blade.sheath,transfer.tube)
    match(rig.cord,transfer.cord);match(rig.fringe,transfer.fringe)
 }
 const point=vec(),up=vec(0,1,0),grip=vec(),palm=vec(),base=vec(),inverse=new T.Quaternion()
 const rolling=new T.Quaternion(),euler=new T.Euler()
 const threads=seal.chart.map((s,i)=>goldThread(w,cloud,i,(out,k)=>{
    if(current?.kind==='gift')return w.ferry.visit.letter.point(out,k)
    if(current?.kind==='pole')return w.instrument.point(out,k)
    out.copy(w.ao.collar[k]);w.ao.parent.localToWorld(out)
 }))
 function begin(kind){
    transfer=null
    current={kind,origin:j.pos.clone(),start:j.t,epoch:j.startTrail,
       pause:kind==='five'?4.173:.397,leave:false,spent:false,at:0}
    last=-1;opened=false;phase=-current.pause;spot=null
 }
 function cancel(){current=null;phase=-1;cloud.visible=false;spot=null;opened=false}
 function prepare({t,arm,vr}){
    cloud.visible=false
    if(transfer&&(j.startTrail!==transfer.epoch||j.mode!=='play'||t<transfer.from||t-transfer.from>=transfer.span))transfer=null
    if(!current)return false
    if(j.startTrail!==current.epoch||j.mode!=='play'||t<current.start||w.portrait){cancel();return false}
    phase=t-current.start-current.pause
    if(phase<-.066)return false
    const d=j.pos.distanceToSquared(current.origin)
    if(j.fly||j.riding||arm>.023||w.leap?.busy||j.motion||w.smithy?.gift){cancel();return false}
    // The destination of a gift is a moving forehead, independent of
    // where one stands on the last lotus. Keep its clock in synchrony.
    const gift=current.kind==='gift'
    if(gift&&(j.floor?.site!==-5||j.floor.petal!==6||w.ink?.armed||w.ink?.active)){cancel();return false}
    if(!gift&&(d>1.13||w.ink?.armed||w.ink?.active)){
       if(phase<.155){cancel();return false}
       if(!current.leave&&phase<3.72){
          current.leave=true;current.at=phase
       }
    }
    if(current.leave){
       const hold=phase-current.at
       phase=current.at+hold+(3.72-current.at)*smooth(hold,0,.421)
    }
    if(phase<.013)return false
    if(phase>=4.915){cancel();return false}
    opened=true
    return true
 }
 function pose(vr,t,loop,sheath){
    loop.hide()
    const slim=vr?0:clamp((1.38-w.eye.aspect)/.918)
    const toe=toeAt(phase)
    const breathe=sin(2.138*phase)
    const tilted=current.kind==='gift'?lerp(.027,.247,slim):lerp(.341,1.106,slim)
    const height=(vr?-.292:lerp(-.293,-.486,slim))-(current.kind==='gift'&&!vr?.144:0)
    const lift=.031*breathe+.047*smooth(phase,2.43,3.13)
    const scale=vr?.151:lerp(.202,current.kind==='gift'?.127:.187,slim)
    const roll=1.386+.096*sin(phase*3.433)
    o.rotation.set(tilted+.052*breathe,1.389+.071*cos(phase*3.127),roll,'YXZ')
    o.scale.setScalar(scale)
    o.position.set(vr?.278:lerp(.408,.168,slim),height+lift,vr?-.711:-1.178-.241*slim)
    if(vr){
       const dt=last<0?1:clamp(t-last,0,.131)
       grip.set(0,0,.851*scale).applyQuaternion(o.quaternion)
       base.copy(o.position).add(grip)
       const tracked=w.vr?.gripPoint?.(palm,'right')
       if(tracked){
          inverse.copy(carrier.quaternion).invert()
          palm.sub(carrier.position).applyQuaternion(inverse)
          if(!Number.isFinite(palm.length())||palm.z>-.213||palm.length()>1.17||palm.y>.212)palm.copy(base)
       }else palm.copy(base)
       if(!spot)spot=palm.clone()
       else spot.lerp(palm,1-Math.exp(-dt*25))
       o.position.copy(spot).sub(grip)
    }
    last=t
    sheath.move(toe,vr)
    if(current.kind==='gift'){
       // Move the throat and blade as one. The handle otherwise crosses
       // the seal on the Kun's brow while passing through the right eye.
       const drop=vr?.282*smooth(toe,.137,.412)*(1-smooth(toe,.782,.986)):
          (.367+.18*slim)*smooth(toe,.063,.239)*(1-smooth(toe,.696,.984))
       o.position.y-=drop
       sheath.root.position.y-=drop
    }
    if(toe<.0001)sheath.root.visible=false
    // When the sword is raised, gravity still acts on the knot.
    const hang=1-smooth(toe,.017,.361)
    if(hang>0){
       const s=sin(PI*phase*2.187)
       inverse.copy(o.quaternion).invert()
       point.set(.186*s,-1,.176*breathe).normalize().applyQuaternion(inverse)
       rig.cord.quaternion.slerp(rolling.setFromUnitVectors(up.set(0,0,1),point),hang*.753)
       rig.fringe.position.set(0,0,.513).applyQuaternion(rig.cord.quaternion).add(rig.cord.position)
       point.set(.114*sin(phase*6.721-.583),-1,.067).normalize().applyQuaternion(inverse)
       rig.fringe.quaternion.slerp(rolling.setFromUnitVectors(up,point),hang)
    }
 }
 function adorn(state,shown){
    const {t,vr,eye}=state
    const five=r.has('five-blade'),pole=r.has('star')
    const live=j.mode==='play'&&(five||pole)
    const send=transfer?transfer.send:current?.kind==='gift'
    const ph=transfer?transfer.age:phase
    const fade=transfer?1-smooth(t-transfer.from,0,.343):1
    const open=shown||transfer?smooth(ph,.746,1.451)*(1-smooth(ph,2.512,3.519))*fade:0
    const unroll=send?smooth(ph,.662,1.346):shown||transfer?smooth(ph,.982,2.226):0
    const shine=shown||transfer?smooth(ph,1.937,2.291)*(1-smooth(ph,2.692,3.44))*fade:0
    const slim=vr?0:clamp((1.38-w.eye.aspect)/.918)
    // Old saves, ordinary summoning, the sheath motion and the drawn
    // ceremony all share this one piece attached to the player's guard.
    seal.show(live&&carrier.visible&&(!shown||send||phase>.745||current?.spent),open,unroll,shine,ph,vr,slim,send)
    const uniforms=rig.steel.material.uniforms
    const fire=shown&&!send?smooth(phase,2.803,3.437):1
    if(uniforms.starPatina){
       uniforms.starPatina.value.set(live?fire:0,shown?phase:-8,live?r.openSky:0,live?1-smooth(t-(w.inkroad?.lastStep??-30),.086,1.156):0)
       uniforms.routeTint.value.set(validDye(r.dye)?colors[r.dye].light:0xffc76b)
    }
    if(!shown)return
    cloud.visible=send?phase>1.172&&phase<3.474:phase<2.741&&phase>=0
    if(cloud.visible){
       carrier.updateWorldMatrix(true,true)
       if(send)w.ferry.visit.letter.launch(t,phase,seal.hands[0],vr,slim)
       const camera=vr?state.pos:eye.position
       const seven=current.kind==='pole'
       for(let [i,a] of threads.entries()){
          if(!seven&&i>=5)a.root.visible=false
          else a.update(phase,seven?seal.chart[i]:seal.stones[i].h,camera,slim,send,seven)
       }
    }
    if(phase>3.543&&!current.spent){
       current.spent=true
       const five=current.kind==='five'
       if(!current.leave&&!send){
          if(five)r.message('星火入剑','Starlight on your blade','从供盘两侧绕到鳌角之间，朝云海画出你的航路。','Walk past the dish to the horns. Draw your path into the clouds.',5.573)
          else r.message('星火入剑','Starlight on your blade',j.saved.size>=4?'回天阙宫，叩响天钟。':'召剑回望摘星楼。山行录里还记着未醒的印。',j.saved.size>=4?'Go to the bell in Sky Court.':'Look back at Star Pavilion. The journal shows the remaining seals.',4.7)
       }
    }
 }
 return {begin,cancel,prepare,pose,adorn,handover,blend,get transfer(){return transfer}, cloud,seal,threads,get kind(){return current?.kind},get phase(){return phase},get active(){return !!current},get open(){return opened}}
}
