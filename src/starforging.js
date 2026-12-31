// An iron blank is always held by the tongs. The three hammer blows bind
// the drawn line to a second blade, which is tempered in the open bath.
import {T,PI,tau,half,sin,cos,abs,sqrt,hypot,smooth,min,max,clamp,lerp,rng,vec,col,tint,group,mesh,surface,shader,flat,Batch,WHITE,glow} from './base'
import {gilt,teal,bronze,wire,malachite,pair,turn,leafRelief,lotusBoss} from './craft'
import {metals} from './starore'
import {standZ} from './millwork'
import {sword} from './blade'
import {fitBrand} from './blademark'
import {validMark} from './wish'
import {platform} from './flight'
import {point} from './interest'
const levels=[1,0,2]
const alloy=k=>Number.isInteger(k)&&k>=0&&k<3
const complete=6.522
export const steelQuests=['ironhall','starore','swordmark','bladeborn','stepblade','rim','threesteel']
export function restoreSteel(r,state){
 const G=state?.steel
 r.stamps=[0,1,2].map(i=>validMark(G?.stamps?.[i])?G.stamps[i]:null)
 r.ore=alloy(G?.ore)?G.ore:-1
 r.damask=r.ore>=0&&validMark(G.damask)?G.damask:null
 r.alloy=alloy(G?.alloy)&&r.stamps[G.alloy]?G.alloy:-1
 r.sigil=r.stamps[r.alloy]||null
 if(r.sigil)r.marks.set('bladeborn',-1e4)
 else for(let name of ['bladeborn','stepblade','threesteel'])r.marks.delete(name)
 if(r.damask||r.sigil)r.marks.set('swordmark',-1e4)
 else r.marks.delete('swordmark')
 if(r.ore>=0||r.sigil)r.marks.set('starore',-1e4)
 else r.marks.delete('starore')
 if(!r.stamps.every(Boolean))r.marks.delete('threesteel')
}
export function steelArchive(r){return {alloy:r.alloy,ore:r.ore,damask:r.damask,stamps:r.stamps}}
export function takeSword(w,index){
 const r=w.realm
 if(!r?.stamps?.[index])return false
 r.alloy=index
 r.temper=levels[index]
 r.sigil=r.stamps[index]
 r.obtain('bladeborn')
 return true
}
function carving(parent,w){
 const root=group(parent)
 root.name='篆印 · 三锤入刃'
 const metal=new Batch(),silk=new Batch()
 for(let a of [0,.098,.143]){
    metal.ring(a===0?bronze:wire,0,0,0,.413+a,.008,0,0,0,64,6)
 }
 for(let i=0;i<24;i++){
    const a=i*tau/24
    const line=(u,z,q=0)=>[u*cos(a)+z*sin(a),z*cos(a)-u*sin(a),q]
    if(i%3===0){
       for(let j=0;j<3;j++){
          const breaks=((i/3)>>(2-j))%2
          if(breaks)for(let d of pair)metal.box(gilt,...line(d*.028,.497-.023*j),.041,.012,.009,0,0,0,-a)
          else metal.box(wire,...line(0,.497-.023*j),.096,.012,.009,0,0,0,-a)
       }
    }else metal.box(gilt,...line(0,.481),.008,.061,.008,0,0,0,-a)
 }
 const disc=metal.draw(root,w.pal.light)
 metal.release()
 const face=mesh(root,new T.CircleGeometry(.534,56),flat(0x111627,{transparent:true,opacity:.639,side:T.DoubleSide,depthWrite:false}),0,0,-.011)
 face.renderOrder=1
 const payload=group(root)
 const hub=glow(root,w.maps.glow,0xff9623,0,0,.01,1.481,.317)
 let cache=null,relief=null
 root.visible=false
 function stamp(mark,m){
    if(cache===mark)return
    if(relief){relief.geometry.dispose();relief.removeFromParent()}
    const b=new Batch()
    const list=mark.map(([x,y])=>[(x/255-.5)*.557,-(y/255-.5)*.557,.019])
    for(let i=1;i<list.length;i++){
       const r=j=>.009+.007*sin(PI*j/48)
       if(hypot(list[i][0]-list[i-1][0],list[i][1]-list[i-1][1])<.0002)continue
       b.rod(0xffedac,list[i-1],list[i],r(i-1),r(i),0,7)
       b.egg(m.sky,...list[i],r(i)*1.014,r(i)*1.014,r(i)*1.014,0,7)
    }
    relief=b.draw(payload,w.pal.light);b.release()
    hub.material.color.set(m.light)
    cache=mark
 }
 return {root,disc,face,hub,stamp}
}
function cradle(w,s){
 const b=new Batch(),root=group(s.p,-1.036,.133,2.056)
 const a=-1.036,d=2.056
 root.name='承矿盘'
 turn(b,0,0,0,[[0,.252,malachite],[.047,.26,bronze],[.079,.243,gilt],[.144,.183,teal],[.203,.114,bronze],
 [.237,.132,gilt],[.498,.119,malachite],[.538,.151,gilt],[.581,.141,bronze],[.623,.171,teal],
 [.688,.293,gilt],[.739,.322,bronze],[.761,.296,teal],[.733,.226,malachite],[.708,.01,teal]],12)
 for(let i=0;i<8;i++){
   const a=tau*i/8
   b.frame(0,0,0,a,p=>{
      p.box(0xe85d2e,0,.362,.117,.082,.081,.013,0,0,0,.785)
      p.box(gilt,0,.362,.124,.043,.043,.014,0,0,0,.785)
      leafRelief(p,(x,y,h)=>[x,y,.169+.179*((y-.561)/.212)+h],[0,.563],[0,.844],.089,[bronze,gilt,wire],0,8,.031)
   })
 }
 const o=b.draw(root,w.pal.arch,true)
 w.masonry.push(o)
 b.release()
 return root
}
export function forgeCradle(site){
 const {w}=site
 const base=cradle(w,site)
 w.smith.tray=base
}
function animates(w,state){
 const h=w.smith,{wheel,veins,origin,at,s,model}=h
 const rig={},parent=group(w.scene),during=sword(w,parent,true,false,rig),seal=carving(w.scene,w)
 const tray=h.tray.localToWorld(vec(0,.962,0))
 const surface=vec(),launch=vec(),v=vec(),P=vec(),aim=vec(),arc=vec(),axis=vec(),rest=vec()
 const roll=new T.Quaternion(),film=new T.Quaternion(),turning=new T.Quaternion(),enter=new T.Quaternion(),goal=new T.Quaternion()
 const start=at.clone().add(vec(-.119,.094,.226))
 const line=at.clone().add(vec(-.096,.361,.273))
 const fromEuler=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
 const stove=fromEuler(0,half,0),water=fromEuler(0,-half,0),front=fromEuler(0,-half,-half)
 const bath=wheel.parent.getWorldQuaternion(new T.Quaternion())
 water.premultiply(bath);front.premultiply(bath)
 const dip=wheel.parent.localToWorld(vec(-.307,.213,1.72))
 const rack=wheel.parent.localToWorld(vec(-.307,1.071,standZ))
 const bend1=at.clone().add(vec(.284,1.49,.637))
 const bend2=wheel.parent.localToWorld(vec(-.469,3.671,.847))
 const sweep=new T.CubicBezierCurve3(start,bend1,bend2,dip)
 const halo=glow(parent,w.maps.glow,0xff9138,0,0,0,1.321,.206)
 const hot=glow(parent,w.maps.glow,0xff884b,0,0,0,1.86,.391)
 parent.name='三炼 · 印入剑身'
 const look=vec()
 const pos=at.clone()
 const normal=vec(0,0,1)
 const zero=vec(0,1,0)
 parent.visible=false
 function setPlate(r,j,t,eye){
    const dt=t-h.start,hit=h.state.phase
    const a=r.ore
    const selects=metals[a]
    const ready=!!r.damask
    const nearby=at.distanceToSquared(eye)<37*37&&j.mode==='play'
    parent.visible=nearby&&ready&&dt>2.837
    seal.root.visible=nearby&&ready&&dt>=-.328&&dt<3.331
    h.tray.visible=nearby
    if(!nearby)return
    // On extraction the true core leaves the pocket and lands in the cup.
    // A fresh mineral can only grow once the last one is used.
    for(const row of veins){
       const {root,core,light,origin,gleam,pivot}=row
       if(!root.visible)continue
       const chosen=a===row.i
       let size=1,depart=0,collect=0
       const take=t-state.hit
       const returning=state.previous===row.i
       if(chosen||returning){
          depart=chosen?smooth(take,.073,1.641):1-smooth(take,.041,1.353)
          collect=chosen&&ready?smooth(dt,-.067,.855):0
          surface.copy(pivot);root.localToWorld(surface)
          surface.lerp(tray,depart)
          surface.y+=sin(PI*depart)*1.374
          surface.z+=sin(PI*depart)*.492
          surface.lerp(start,collect)
          surface.y+=.281*sin(PI*collect)
          core.position.copy(root.worldToLocal(surface))
          core.rotation.y+=5.192*depart+4.184*collect
          size=(1-depart*.457)*(1-collect)
          if(chosen&&ready&&dt>1.713){
             size=smooth(dt,1.713,5.373)
             core.position.copy(pivot)
          }
          light.position.copy(core.position)
          light.material.opacity*=size
       }
       core.scale.setScalar(max(.0001,size))
       core.visible=size>.006
    }
    if(seal.root.visible){
       const k=smooth(dt,-.328,.442),fade=smooth(dt,2.819,3.331)
       const pulse=1-smooth(hit?.age??1,0,.281)
       seal.stamp(r.damask,selects)
       seal.root.position.lerpVectors(line,start,fade)
       const settle=smooth(dt,.167,.784)
       seal.root.position.y-=.05*(1-k)+.163*settle+.054*pulse
       seal.root.position.z-=.174*settle
       look.copy(eye).sub(line)
       look.y=clamp(look.y,-.484,.484)
       seal.root.quaternion.setFromUnitVectors(normal,look.normalize())
       seal.root.quaternion.slerp(film.setFromAxisAngle(vec(1,0,0),-half),(.731+.134*pulse)*settle)
       seal.disc.rotation.z=dt*.589+2.66*fade
       seal.hub.material.opacity=.227+.23*pulse
       seal.face.material.opacity=.556*k*(1-.774*settle)
       const scale=k*(1-fade)*(.563+.113*pulse-.114*settle)
       seal.root.scale.setScalar(max(.0001,scale))
    }
    if(!parent.visible)return
    fitBrand(rig,a,r.damask)
    w.tintBlade(rig.aura,levels[a])
    const lift=smooth(dt,2.841,4.498),spread=smooth(dt,2.852,3.346)
    const cool=smooth(dt,4.183,4.819),rise=smooth(dt,4.913,5.586),toRest=smooth(dt,5.583,6.097)
    const press=smooth(dt,6.091,complete)
    const stamp=rig.steel.material.uniforms
    stamp.hotBlank.value=1-cool
    const z=during.position
    sweep.getPoint(lift,z)
    if(dt>4.9){
       z.lerpVectors(dip,rack,toRest)
       z.y=dip.y+(rack.y+.478-dip.y)*rise-.478*press
    }
    if(dt>=complete)z.copy(rack)
    during.quaternion.slerpQuaternions(stove,water,lift)
    during.rotateZ(PI*sin(PI*lift))
    during.quaternion.slerp(front,smooth(dt,5.083,5.594))
    during.scale.setScalar(max(.00001,.213*spread))
    rig.cord.rotation.x=-.218*sin(lift*PI)
    rig.fringe.rotation.x=sin(t*3.12)*.141*(1-press)
    halo.position.copy(z).add(v.set(0,0,-.658).applyQuaternion(during.quaternion))
    halo.material.color.set(selects.sky)
    halo.material.opacity=spread*(.218+.272*(1-cool)+.053*sin(3*t))
    hot.position.copy(z);hot.material.opacity=.687*spread*(1-cool)
    hot.position.y+=.074;hot.material.color.set(selects.light)
 }
 w.actors.push(({pos,t})=>setPlate(w.realm,w.journey,t,pos))
 // Once the player takes the blade the *riding sword itself* leaves the
 // forks, aligns with the moving scabbard and slides into its mouth.
 const trans=new T.Matrix4(),wp=vec(),ws=vec(),wq=new T.Quaternion()
 const local=new T.Matrix4()
 function receive({t}){
    if(!state.gift)return
    const j=w.journey,{carrier,o}=w.blade
    const T0=t-state.taken
    if(T0>.731||j.startTrail!==state.epoch||!j.arm||!carrier.visible||j.motion!=='sheathe'){
       state.gift=false;return
    }
    const reach=smooth(T0,.173,.702),lift=smooth(T0,0,.166)
    const ease=1-smooth(T0,.238,.567)
    o.updateWorldMatrix(true,false)
    o.matrixWorld.decompose(wp,wq,ws)
    launch.copy(rack);launch.y+=.431*lift*ease
    wp.lerpVectors(launch,wp,reach)
    wp.y+=.273*sin(PI*reach)
    roll.copy(wq);wq.slerpQuaternions(front,roll,reach)
    ws.setScalar(lerp(.213,ws.x,reach)*(1-.489*sin(PI*reach)))
    trans.compose(wp,wq,ws)
    local.copy(carrier.matrixWorld).invert().multiply(trans)
    local.decompose(o.position,o.quaternion,o.scale)
 }
 return {parent,seal,rig,during,dip,rack,tray,receive,front,...(__DEBUG__?{setPlate}:{})}
}
export function swordworks(w){
 const j=w.journey,h=w.smith,{s,wheel,veins}=h
 const state={hit:-98,previous:-1,gift:false,taken:-50,epoch:0}
 const work=animates(w,state)
 const close=()=>j.pos.distanceToSquared(h.at)<148&&j.mode==='play'&&!j.riding
 function clear(){
   h.start=h.speaking=-100
   state.gift=false;state.previous=-1;state.hit=state.taken=-105
   work.parent.visible=work.seal.root.visible=false
 }
 const progress=r=>!r.damask?-1:clamp((j.t-h.start)/complete)
 function prompt(r,arrive=false){
    h.speaking=j.t
    if(!r.has('ironhall'))r.obtain('ironhall')
    if(r.damask){
       if(progress(r)<1)r.message('晏铁 · 三炼','Yan Tie · Three blows','看火候。最后一锤过后，往右看水轮。','Watch the third blow, then turn to the waterwheel on the right.',3.15)
       else r.message('晏铁 · 剑成','Yan Tie · Forged','你的剑在水轮前的铜架上。','Your sword is on the bronze rest by the waterwheel.')
    }else if(r.ore<0){
       if(!r.guide&&!r.sigil){r.guide='starore';r.save()}
       r.message('晏铁 · 铸剑师','Yan Tie · Swordsmith',r.sigil?'想再试一把？先去左边取矿，铸过的剑都留在剑谱中。':'我守炉，你选一味矿。面向左侧的双凤、双鲤或七星，朝矿心划一剑。',r.sigil?'Make another? Choose a mineral on the left. Your previous blades stay in the Journal.':'Three veins lie to your left. Pick the phoenix, the carp or the stars. Slash the heart of one.',6.316)
    }else if(j.t-state.hit<1.317)r.message('白虹贯炉','Binding the ore','等矿心落进铜盘。','Wait for the gem to settle in the cup.',1.447)
    else r.trace('brand')
 }
 const target=point(s,'mastersmith',[-.088,1.363,2.076],'与晏铁交谈','Talk to Yan Tie',r=>prompt(r),{range:3.298,tolerance:.461,
   when(r){
      const can=r.ore>=0&&!r.damask
      target.zh=can?'画本命剑纹':'与晏铁交谈'
      target.en=can?'Draw a sword sigil':'Talk to Yan Tie'
      return true
   }})
 function strike(row,r){
    if(r.damask||j.t-state.hit<1.804||r.ore===row.i)return
    const m=row.m
    state.previous=r.ore;state.hit=j.t
    r.ore=row.i
    if(!r.has('ironhall'))r.obtain('ironhall')
    r.obtain('starore')
    if(!r.guide&&!r.sigil){r.guide='swordmark';r.save()}
    r.message(m.zh+' · '+m.blade,m.en+' · '+m.name,'矿心归炉。过去面对晏铁，用一笔留下自己的剑纹。','The stone flies to the anvil. Face Yan Tie and draw your own sigil.',4.355)
    w.sound?.event('strike',row.at)
 }
 for(let row of veins){
    const {m,at,i}=row
    const closed=r=>!r.damask&&r.ore!==i&&j.t-state.hit>=1.804
    const spot=at.clone().add(vec(0,.112,0))
    const v=s.p.worldToLocal(spot.clone())
    point(s,'starore-'+i,v.toArray(),'斩取'+m.zh,'Cut '+m.en,r=>{
       if(!closed(r)){
          if(r.damask)return prompt(r)
          r.message(r.ore===i?'矿心已取':'稍候','The ore is moving','回炉前找晏铁。','Return to Yan Tie at the anvil.',2.76)
          return
       }
       r.trace('seam')
    },{range:3.421,tolerance:.368,facing:.659,weight:.18})
    ;(w.wards??=[]).push({closed,pos:spot,range:4.23,tolerance:.393,strike:r=>strike(row,r),mine:i})
 }
 const quench=point(s,'swordrest',[0,1.055,standZ],'察看剑托','Examine the rest',r=>{
    if(!r.damask){
       r.message('寒泉 · 淬刃','Cold Spring',r.sigil?'要铸下一把，先选一处矿脉。':'先去另一侧取矿，再回铁砧前画剑纹。','Slash a vein across the forge and draw your own sigil at the anvil.')
       return
    }
    if(progress(r)<1)return prompt(r)
    if(j.fly||j.arm||j.motion){
       if(j.fly)j.land(true)
       else j.stowOnCatch=true
       r.message('腾出手来','A free hand','落地收剑后，再取新剑。','Let your blade return to its sheath, then take the new one.',3.126)
       return
    }
    const ore=r.ore,metal=metals[ore]
    r.stamps[ore]=r.damask
    r.ore=-1;r.damask=null
    takeSword(w,ore)
    if(r.stamps.every(Boolean))r.obtain('threesteel')
    if(!r.guide&&!r.has('stepblade')){r.guide='stepblade';r.save()}
    state.gift=true;state.taken=j.t;state.epoch=j.startTrail
    j.arm=1;j.dock=1;j.flight=0;j.motion='sheathe';j.stow=0;j.actionTime=-10
    j.bladeHand=1;j.stowOnCatch=false;j.catchTime=j.t;work.parent.visible=false
    w.sound?.event('stone')
    r.message('本命剑 · '+metal.blade,'Soul blade · '+metal.name,
      j.vr?'剑纹已入刃。用左手菜单开启剑遁。':w.ui?.mobile?'剑纹已入刃。点「剑遁」瞄准，确认落点。':'御剑时低头看剑纹。按 X 瞄准地面，再按 X 移形。',
      j.vr?'Your mark is on the blade. Choose Swordstep from the left menu.':w.ui?.mobile?'Tap Swordstep to aim at the ground, then confirm.':'Look down in flight to see your mark. X to aim at ground, X again to travel.',6.183)
 },{parent:wheel.parent,range:2.731,tolerance:.488,
    when(r){
       const m=metals[r.ore]
       const ready=r.damask&&progress(r)===1
       quench.zh=ready?'取剑 · '+m.blade:r.damask?'淬剑中':'察看剑托'
       quench.en=ready?'Take '+m.name:r.damask?'Tempering':'Examine the rest'
       return true
    }})
 function mark(stroke){
   const r=w.realm
   if(!close()||r.ore<0||r.damask||r.focus()?.key!=='mastersmith'||!validMark(stroke))return false
   if(j.t-state.hit<1.214)return false
   h.start=j.t+.326;h.speaking=j.t-2.981
   state.previous=-1
   r.damask=stroke
   r.obtain('swordmark')
   if(!r.guide){r.guide='bladeborn';r.save()}
   const m=metals[r.ore]
   r.message('三炼 · '+m.blade,'Three blows · '+m.name,'最后一锤，往右看水轮。','On the third blow, look right towards the waterwheel.',3.236)
   w.sound?.event('stone')
   return true
 }
 function suggest(){
    if(!close())return null
    const r=w.realm
    if(r.damask)return null
    const f=r.focus()
    if(!f)return null
    if(f.key==='mastersmith'&&r.ore>=0)return 'brand'
    if(f.key.startsWith('starore-'))return 'seam'
    return null
 }
 function tick(dt){
    const r=w.realm
    if(!r.has('rim')&&!j.fly&&j.floor?.site===4&&abs(j.pos.y-20.495)<.34){
       const radial=hypot(j.pos.x-27,(j.pos.z+200)/1.081)
       if(radial>3.89&&radial<6.657){
          r.obtain('rim')
          r.message('登天径 · 炉顶','Above the forge','天井直通剑庐。站到边上召剑，可以从这里飞下去。','The skylight opens into the forge. Summon your sword and dive through.',3.694)
       }
    }
    if((j.t-h.start)>8||!r.damask||!close())return
    const time=j.t-h.start
    for(let p of [4.326,complete]){
       if(time>=p&&time-dt<p){
          w.sound?.event(p===complete?'stone':'quench',wheel.at)
          if(p===complete)r.message('一剑出水','Out of the water','到水轮前的铜架取剑。','Collect it from the bronze rest at the waterwheel.',3.861)
       }
    }
 }
 function visit(){
    const r=w.realm
    if(j.mode!=='play'||w.dream?.travelling)return
    j.warp(4)
    j.pos.set(26.792,9.723,-194.868)
    j.floor=platform(w,j.pos.x,j.pos.z,8.38)
    j.yaw=j.goalYaw=.048;j.pitch=j.goalPitch=-.023
    if(j.floor)j.pos.y=j.floor.y+1.65
    w.movingParts?.forEach(item=>item.update(j.pos,0,true))
    if(r.guide!=='free'&&!steelQuests.includes(r.guide)){
       r.guide=''
       r.save()
    }
    r.message('熔星剑庐','Starfire Forge',r.damask?'看右手边的水轮。':r.ore>=0?'把矿心交给晏铁，试着画一笔。':'前面是晏铁，左手边有三种矿。两旁都能绕到后山。',
       r.damask?'Look at the waterwheel to the right.':r.ore>=0?'Return to Yan Tie and sign your blade.':'Yan Tie is ahead. Choose a mineral on the left or walk past him to the far side.',4.091)
 }
 function equip(i){
    const r=w.realm
    if(!takeSword(w,i))return false
    w.sound?.event('stone')
    r.message('佩剑 · '+metals[i].blade,'Equipped · '+metals[i].name,'剑印和剑芒已换。','Your blade and its trail have changed.')
    return true
 }
 return Object.assign(state,{work,clear,suggest,mark,prompt,tick,progress,receive:work.receive,close,visit,equip})
}
