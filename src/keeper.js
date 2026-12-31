// 山梨 → 九秋 → 桂花. The visible fruit, muzzle and brow are focus
// points, never a full-island trigger. State survives a local-world save.
import {T,PI,vec,sin,cos,abs,sqrt,hypot,min,max,clamp,smooth,damp,wrap} from './base'
import {point} from './interest'
import {platform} from './flight'
import {landing,treeLocal} from './heartwood'
import {guilan} from './guilan'
import {orchardHand} from './begift'

export function keeper(w){
 const {journey:j,stag}=w
 const {s,driver,model,counter,life}=stag,{guard:g}=driver
 const {p}=s,home=counter.home
 const hand=orchardHand(stag),springs=guilan(stag)
 const q=vec()
 let epoch=-1,recent=-10,tracked=0,touching=false
 const base={phase:'free',held:false,bond:false,elapsed:0,restock:true,throwTime:.96,flower:false}
 function tell(r,zh,en,detail,line,seconds=4.25){
    if(j.vr&&j.mode==='play'){
       const tr=w.ui.txt
       return w.vr.treeLabel(tr(zh,en),tr(detail,line),seconds)
    }
    return r.message(zh,en,detail,line,seconds)
 }
 function reset(r){
    assist=null;life.trailMessage=false
    Object.assign(life,base)
    life.held=r.has('stag-pear')
    life.bond=r.has('stag-fed')
    life.flower=r.has('stag-touch')
    life.restock=!life.held
    tracked=0;epoch=j.startTrail;recent=j.t-6
    driver.reset();hand.breakAway();springs.reset();life.bloomAt=-50;touching=false
 }
 const root=p.position
 const onGround=()=>!j.fly&&!j.riding&&!j.dive.on&&!j.arm&&!w.borrow.on&&!w.leap.active
 // On a narrow screen the muzzle may still be outside the frame at
 // arm's reach. A deliberate offer or stroke briefly leads the gaze.
 // Direct look input cancels it immediately. Never steer a headset.
 let assist=null
 function follow(dt){
    if(!assist)return
    const {yaw,pitch}=assist
    if(j.vr||j.fly||j.mode!=='play'||!['offer','chew','nuzzle'].includes(life.phase)||
        abs(j.goalYaw-yaw)+abs(j.goalPitch-pitch)>.0016||j.speed>1.941){assist=null;return}
    const pet=life.phase==='nuzzle'
    const mark=q.copy(g.cheek).lerp(g.crown,pet?.627:.39).sub(j.pos)
    const h=hypot(mark.x,mark.z)
    const a=wrap(Math.atan2(mark.x,-mark.z)-yaw)
    const b=clamp(Math.atan2(mark.y,h)+(pet?.117:.018),-.798,.626)
    const gain=1-Math.exp(-dt*7.451)
    const d=clamp((j.t-assist.at)/.162,.126,1)
    assist.yaw=j.goalYaw=yaw+clamp(a*gain,-dt*3.141,dt*3.141)*d
    assist.pitch=j.goalPitch=pitch+clamp((b-pitch)*gain,-dt*2.081,dt*2.081)*d
 }
 function motion(name){
    life.phase=name;life.elapsed=0;epoch=j.startTrail
    if(!j.vr&&(name==='offer'||name==='nuzzle')){
       w.ui?.silence?.()
       const yaw=j.goalYaw,pitch=j.goalPitch
       const dir=q.subVectors(g.cheek,j.pos)
       const deviation=abs(wrap(Math.atan2(dir.x,-dir.z)-yaw))
       if((w.eye.aspect<.856||deviation>.237)&&deviation<1.617)
          assist={yaw,pitch,at:j.t}
    }else if(name!=='chew')assist=null
    hand.breakAway()
 }
 const bowl=point(s,'stag-pick',home.clone().sub(root).toArray(),'取一枚山梨','Take a pear',r=>{
    if(!onGround())return tell(r,'先收剑','Stow your sword','站到果篮前再取梨。','Land in front of the fruit basket.')
    motion('pick')
    life.restock=false;life.held=true
    r.obtain('stag-pear')
    w.sound.event('arrive')
    tell(r,'山梨 · 清甜','A mountain pear','从挂灯的前门回到草坡。九秋闻到梨香，会走到你身边。','Walk out the lantern-lit entrance. Nine Autumns will come to the scent.',5.24)
 },{when:()=>life.phase==='free'&&life.restock&&!life.held,range:2.716,facing:.359,tolerance:.182})
 const notebook=point(s,'stag-book',treeLocal([-.081,landing+.897,-2.389]),'读守林记','Read the field notes',r=>{
    r.obtain('stag-book')
    tell(r,'守林记 · 九秋','A keeper’s notes','九秋怕剑声。取楼下篮中的梨，在前门等它靠近。喂饱后，轻抚鹿额。','Nine Autumns fears flying swords. Take a pear downstairs. Wait by the front door. Feed him, then stroke his brow.',6.927)
 },{range:1.977,facing:.481,tolerance:.129})
 const zone={parent:w.scene,through:false}
 function waiting(distance){
    const d=driver.perceive(j.pos),a=driver.profile
    return a.spin||a.v>.927||abs(d.bearing)>1.928||a.eat>.428||d.range>3.123||distance>2.377
 }
 const target=point(s,'stag-offer',g.cheek.toArray(),'递梨给九秋','Offer the pear',r=>{
    if(!onGround())return tell(r,'九秋 · 惊觉','Startled','收剑后，慢慢靠近。','Land, put the sword away and approach slowly.')
    if(!life.held&&!life.bond)return tell(r,'九秋 · 闻香','A curious stag','去树舍一楼，取一枚果篮里的梨。','Fetch a pear from the ground floor of the tree house.')
    const distance=g.cheek.distanceTo(j.pos)
    if(waiting(distance)){
       return tell(r,'九秋 · 闻香','Let him come','停下来，等九秋面向你，再靠近鹿首。','Let him turn towards you, then approach his muzzle.',3.158)
    }
    if(!life.held){
       if(g.crown.distanceTo(j.pos)>.866)return tell(r,'九秋 · 引颈','A gentle bow','慢慢走近，轻抚额头。','Walk a little closer and stroke his brow.',2.56)
       nuzzle(r)
       return
    }
    life.throwTime=.702+.108*clamp(distance,.29,2.31)
    motion('offer')
    if(j.vr)tell(r,'九秋 · 衔梨','A pear for him','等它咽下梨，再走近鹿首。','Let him finish before you go closer.',3.51)
 },{...zone,range:2.918,facing:.108,tolerance:.311,weight:.182,when:()=>life.phase==='free'&&!driver.profile.spin})
 // The rump can be considerably closer than the face. It gives a hint,
 // but never allows a feed through the torso.
 point(s,'stag-listen',[0,1.167,0],'观察九秋','Observe Nine Autumns',r=>{
    if(!life.held&&!life.bond)tell(r,'九秋 · 踏秋','Nine Autumns','树舍一楼的竹篮里有它爱吃的山梨。','He likes the pears in the bamboo basket inside the maple.')
    else tell(r,'九秋 · 回望','Look at his eyes','往前走到鹿首一侧。','Walk towards his head.')
 },{parent:model.root,at:vec(0,1167,-73),range:2.681,facing:.468,weight:-.521,when:()=>life.phase==='free'})
 function nuzzle(r){
    life.greeting=.471+.246*smooth(driver.decision.range,1.396,1.96)
    motion('nuzzle');tracked=0
    if(!life.flower&&j.vr)tell(r,'九秋 · 低眉','A gentle bow','看它的鹿角。','Watch the antlers.',2.814)
 }
 function planted(r){
    if(!life.flower)life.bloomAt=j.t
    life.flower=true; springs.burst(j.t)
    const first=r.obtain('stag-touch')
    if(first){
       life.trailMessage=true
       life.moment=j.t
    }
    w.sound.event('arrive')
 }
 function tick(dt){
    const r=w.realm
    life.elapsed+=dt
    if(j.startTrail!==epoch||j.pos.distanceToSquared(p.position)>29**2){
       if(life.phase!=='free')motion('free')
       epoch=j.startTrail
    }
    if(life.phase==='pick'&&life.elapsed>.867)motion('free')
    if(life.phase==='offer'){
       if(j.fly||j.arm||j.pos.distanceToSquared(g.cheek)>3.482**2){motion('free')}
       else if(life.elapsed>=life.throwTime){
          life.held=false;life.bond=true
          r.marks.delete('stag-pear')
          motion('chew');r.obtain('stag-fed')
          w.sound.event('arrive')
          recent=j.t
       }
    }
    if(life.phase==='chew'&&life.elapsed>2.268){
       motion('free')
       if(!life.flower)tell(r,'九秋 · 初识','A new friend',
         j.vr?'靠近鹿首，用手指轻触它的额头，或轻捏左手。':'再往前一点，面向鹿首轻抚它的额头。',
         j.vr?'Touch his brow with a fingertip or tap the left trigger.':'Step closer and face his head to stroke his brow.',4.67)
    }
    if(life.phase==='nuzzle'){
       // House, teleport and sword transitions are free to interrupt the
       // greeting until the hand has approached the brow.
       if(life.elapsed<.974&&(j.fly||g.crown.distanceTo(j.pos)>1.587))motion('free')
       else if(life.elapsed>=.974&&!touching){touching=true;planted(r)}
       if(life.elapsed>2.831){motion('free');recent=j.t}
    }else touching=false
    if(!life.held&&life.phase==='free'&&j.t-recent>6.917&&j.pos.distanceToSquared(home)>8.17**2)life.restock=true
    if(life.trailMessage&&j.t-life.moment>=1.584){
       life.trailMessage=false
       if(j.pos.distanceToSquared(p.position)<16**2)
          tell(r,'鹿踏花生','A flowering trail','九秋认得你了。跟着它走，看脚下生花。','He remembers you. Follow the blossoms at his feet.',4.629)
    }
    follow(dt)
    springs.update(j.t)
    target.at.copy(g.cheek)
    // The verb on the button must match what the hand can do on this
    // exact frame, even when the muzzle is just entering the reach zone.
    if(!life.bond&&!life.held){
       target.zh='与九秋相识';target.en='Meet Nine Autumns'
    }else if(!onGround()){
       target.zh='收剑后再靠近';target.en='Land first'
    }else if(waiting(g.cheek.distanceTo(j.pos))){
       target.zh='等九秋靠近';target.en='Let him come'
    }else if(life.held){
       target.zh='递梨给九秋';target.en='Offer the pear'
    }else if(g.crown.distanceTo(j.pos)<=.866){
       target.zh='轻抚鹿额';target.en='Stroke his brow'
    }else{
       target.zh='走近鹿额';target.en='Step closer'
    }
    if(j.vr&&life.phase==='free'&&life.bond&&!life.held&&g.crown.distanceTo(j.pos)<1.023&&j.t-recent>1.029){
       const brush=which=>w.vr.gripPoint(q,which,true)&&g.crown.distanceTo(q)<.155
       tracked=brush('left')||brush('right')?tracked+dt:0
       if(tracked>.097)nuzzle(r)
    }else tracked=0
 }
 function visit(){
    if(j.mode!=='play')j.takeOver()
    j.warp(0)
    j.pos.copy(p.position).add(vec(-3.82,2.163,3.126))
    j.floor=platform(w,j.pos.x,j.pos.z,p.position.y+1.039)
    j.yaw=j.goalYaw=-.0461;j.pitch=j.goalPitch=.097
    if(j.floor)j.pos.y=j.floor.y+1.65
    w.movingParts?.forEach(m=>m.update(j.pos,0,true))
    if(j.vr)w.vr?.realign(j.yaw)
    const r=w.realm
    if(r.guide!=='free'&&!r.guide?.startsWith('stag-'))r.guide=''
    tell(r,'鹿鸣涧 · 栖霞树舍','Stagwood · Maple house',
       life.held?'带梨到前门，等九秋靠近。':life.bond?'九秋认得你。去见见它，或沿外梯上楼。':'进树舍，从右手边的果篮里拿一只梨。楼外旋梯通往守林人的房间。',
       life.held?'Wait at the entrance for Nine Autumns.':life.bond?'Greet Nine Autumns, or climb the stairs.':'Take a pear on your right inside the tree. The outer stairs lead to the keeper’s room.',5.261)
    r.save()
 }
 return {tick,visit,reset,hand,springs,bowl,target,notebook}
}
