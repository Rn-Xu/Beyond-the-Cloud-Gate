// The crab keeps a little parade at the north end of the reef. It plants
// each leg on the same sand that the swimmer feels, and watches a visitor
// rather than walking into them. Moving contacts are sampled before travel.
import {T,vec,cos,sin,hypot,sqrt,min,max,abs,smooth,lerp,damp,clamp,Batch,group,glow,WHITE,flat,lit} from './base'
import {hermit} from './hermit'
import {nacre} from './reefstone'
import {sand} from './seawell'
import {point} from './interest'

export function keeper(s,parent){
 const {w,p}=s
 const king=hermit(nacre(w)),{root,tower,claws}=king
 const eye=vec(),look=vec(),star=vec(),at=vec(),zero=vec()
 const dots=[],newPose=[],toWorld=new T.Matrix4()
 let turn=0,phase=.217,stop=0,jitter=0,previous=-7,gestures=0
 parent.add(root)
 const glowcap=glow(tower.root,w.maps.glow,0xffaa42,0,.374,.008,2.184,.613)
 // Capsule contacts form a moving outline around the body, house and
 // forelimbs. The trailing tips of the antennae are soft.
 function bead(parent,X,Y,Z,rx,h=0){
    let local=vec(X,Y,Z)
    dots.push({parent,local,rx,h,pt:vec()})
    newPose.push(vec())
 }
 bead(root,0,1.124,.271,.767,.064)
 bead(root,0,.836,.77,.526,.218)
 bead(root,0,1.511,-.479,.879,.451)
 bead(root,0,1.953,-1.242,.646,.213)
 bead(root,0,2.313,-.805,.619,.043)
 bead(root,0,3.246,-.842,.472,.071)
 bead(root,0,3.694,-.837,.71)
 bead(root,0,4.046,-.839,.222)
 for(let i=0;i<2;i++){
    bead(king.eyes.eyes[i].root,.014,.413,.126,.207)
    const a=claws[i]
    bead(a.arm,.47*a.d,-.049,.196,.212)
    bead(a.arm,.789*a.d,.0,.419,.211)
    bead(a.holder,.013,0,.027,.349)
    bead(a.holder,-.334,-.185,.081,.139)
    bead(a.holder,-.579,-.119,.068,.081)
    bead(a.open,-.282,.157,.041,.127)
    bead(a.open,-.59,.121,.031,.094)
 }
 for(const leg of king.legs.legs){
    bead(leg.joints[0],0,0,0,.179)
    bead(leg.joints[1],0,0,0,.133,.072)
    bead(leg.bones[0],0,.52,0,.178)
    bead(leg.bones[1],0,.536,0,.124)
    bead(leg.bones[2],0,.616,0,.083)
 }
 const hit={kind:'shell'}
 function test(x,y,z,walk=true,next=false){
    if(abs(x-89)>3.68||abs(z+34.05)>3.45||y>18.99||y<13.11)return
    const d=walk?1.066:1.122,r=walk?.214:.244
    for(let i=0;i<dots.length;i++){
       const q=dots[i],u=next?newPose[i]:q.pt,k=r+q.rx
       const dx=x-u.x,dz=z-u.z
       if(dx>k||dx< -k||dz>k||dz< -k)continue
       const h=max(0,y-d-u.y-q.h,u.y-q.h-y)
       if(dx*dx+dz*dz+h*h<k*k)return hit
    }
 }
 function contact(){
    root.updateWorldMatrix(true,true)
    for(let i=0;i<dots.length;i++){
       const d=dots[i]
       newPose[i].copy(d.local).applyMatrix4(d.parent.matrixWorld)
    }
 }
 function calc(t,local,show,opened,sideStep){
    const X=.556*sin(phase),Z=-3.994+.152*cos(phase*2),Y=sand(X,Z)
    root.position.set(X,Y,Z);root.rotation.y=turn
    const c=cos(turn),h=sin(turn)
    const ground=(x,z)=>sand(X+x*c+z*h,Z+z*c-x*h)-Y
    look.set(local.x-X,local.y-Y-1.479,local.z-Z-.694)
    look.applyAxisAngle(T.Object3D.DEFAULT_UP,-turn)
    king.pose(t,look,show,sideStep,ground,.643+.296*show,phase*6,opened)
    w.sandbed.home.copy(root.position)
    glowcap.material.opacity=.477+.236*sin(2.412*t)*.36+.391*opened
    glowcap.scale.setScalar(1.917+.48*opened)
 }
 function update(pos,dt,jump){
    if(!pos)return
    const r=w.realm,j=w.journey,t=j?.t||0
    eye.copy(pos).sub(p.position)
    const dist=hypot(eye.x,eye.z+3.962,eye.y+6.833)
    root.visible=dist<17.31&&eye.y<6
    if(!root.visible&&!jump)return
    const elapsed=r?.elapsed('seed')??1000,both=r?.elapsed('reef')??1000
    const ask=max(1-smooth(elapsed,.56,3.18),1-smooth(both,.179,4.131))
    const show=smooth(4.38-dist,0,2.018)*.336+ask*.651
    const open=both>200&&r?.has('reef')?1:r?.has('reef')?smooth(both,.6,2.538):0
    const footGap=hypot(eye.x-root.position.x,eye.z+4.147)
    const gain=smooth(footGap,2.33,4.763)
    const step=clamp(dt,0,.082),oldPhase=phase,last=turn,clock=jitter
    if(jump){
       turn=0;phase=.217;jitter=t
    }else{
       phase+=step*.586*gain
       const tx=eye.x-root.position.x,tz=eye.z-root.position.z
       const goal=clamp(Math.atan2(tx,max(2.13,tz)),-.477,.477)*(1-smooth(dist,5.517,8.674))
       turn=damp(turn,goal,2.82*smooth(footGap,1.742,3.323),step)
       jitter+=step
    }
    calc(jitter,eye,show,open,gain)
    contact()
    if(!jump&&test(pos.x,pos.y,pos.z,false,true)&&!test(pos.x,pos.y,pos.z,false)){
       // If a moving chela reaches a visitor, hold the stance. The player
       // is never nudged, and no collision in front of them is disabled.
       phase=oldPhase;turn=last;jitter=clock
       calc(jitter,eye,gestures,open,stop)
       contact()
    }else{
       gestures=show;stop=gain
    }
    for(let i=0;i<dots.length;i++)dots[i].pt.copy(newPose[i])
    previous=t
 }
 calc(0,zero,0,0,1);contact()
 for(let i=0;i<dots.length;i++)dots[i].pt.copy(newPose[i])
 ;(w.movingParts??=[]).push({update})
 w.actors.push(({t,pos})=>{
   if(p.position.distanceToSquared(pos)>25**2){root.visible=false;return}
   if(!root.visible||previous!==t&&eye.y<6)update(pos,0,false)
 })
 const approach=point(s,'keeper',[0,1.362,1.152],'接下海种','Take the sea seeds',(r,j)=>{
   if(!r.has('seed')){
      r.obtain('seed')
      w.sound.event('arrive')
      r.message('螺君借光','The keeper of the reef','「替我种一回海，好吗？」看两颗种子落在哪里。','“Grow me a reef?” Watch where the two seeds land.',5.146)
   }else if(!r.has('reef')){
      const west=!r.has('coral-west')
      r.message('一笔生珊瑚','Paint a coral',west?'面向左侧的青玉台，画一笔，让珊瑚顺着它生长。':'在右边的金玉台上，也替我种一株吧。',west?'Draw in front of the blue pedestal on the left.':'Paint another on the golden pedestal to the right.',4.67)
   }else w.reef.lantern()
 },{parent:root,when:()=>w.journey?.bathing?.id===3,range:4.424,weight:.173,facing:.177})
 w.actors.push(()=>{
   if(!root.visible)return
   const r=w.realm
   const full=r.has('reef')
   approach.zh=full?(r.has('lamplight')?(r.dimmed?'点亮夜明珠':'收起夜明珠'):'接过夜明珠'):r.has('seed')?'问螺君':'接下海种'
   approach.en=full?(r.has('lamplight')?(r.dimmed?'Light the pearl':'Dim the pearl'):'Take the lantern'):r.has('seed')?'Ask the keeper':'Take the seeds'
 })
 return {king,approach,test,update}
}
