// A projection from Fuchun's brow sends each successive sample farther
// north. Hence even the intersections in a drawing have different depths.
// The player can fly the line by hand, follow it or get off at a blossom.
import {T,PI,tau,half,sin,cos,abs,atan2,hypot,max,min,clamp,smooth,lerp,damp,vec} from './base'
import {pa} from './carving'
import {inkStars,padRadius,wickReach} from './inkstars'
import {mirrorSpace,leaveFlower,skirtCourse} from './mirrorspace'
import {colors,validDye} from './papercarp'
import {validMark} from './wish'
const base=vec(-84,28.042,69.41)
export function makeRoad(mark){
 if(!validMark(mark))return null
 // Low-pass the hand tremor but preserve extrema and the direction of travel.
 const X=[],Y=[]
 for(let i=0;i<49;i++){
    const a=mark[i],b=mark[max(i-1,0)],c=mark[min(i+1,48)]
    for(let k=0;k<2;k++){
       const sample=i===0||i===48?a[k]:a[k]*.615+.1925*(b[k]+c[k])
       ;(k?Y:X).push((sample-127.5)/252)
    }
 }
 const path=[]
 for(let i=0;i<=192;i++){
    const f=i/192,d=18.837+f*62.663
    const x=clamp(pa(X,f),-.5,.5),y=clamp(pa(Y,f),-.5,.5)
    path.push(vec(base.x+x*.603*d,base.y+(.346-.552*y)*d,base.z-d))
 }
 return path
}
export function brushRoute(w){
 const {journey:j,realm:r}=w
 let lastStep=-30
 const art=inkStars(w),{nodes}=art,space=mirrorSpace(w,nodes)
 let lowHint=-100
 const q=vec(),near=vec(),dir=vec()
 let last,course=null,pilot=null,casting=-100,quiet=false
 const travelLine=vec(),travelNext=vec()
 const lane=[]
 const distances=[],tone=()=>colors[validDye(r.dye)?r.dye:0].rim
 const atStart=()=>j.pos.distanceToSquared(base)<5.309**2&&abs(j.pos.x-base.x)<3.716&&j.pos.z<=72.74
 const onBrow=()=>j.mode==='play'&&!j.fly&&!j.riding&&j.floor?.site===-4&&r.has('awaken')&&atStart()
 const canDraw=()=>onBrow()&&cos(j.yaw)>.413
 const open=n=>n.i<r.openSky
 function support(n){
    const d=n.disc,opened=course&&open(n)
    let age=j.t-n.when
    // Avoid growing through a rider who dived during the opening. Pause
    // only the unfolding mesh, never constrain user movement to make room.
    if(opened&&age>=0&&age<.891&&j.fly&&!pilot){
       const h=j.pos.y-d.y
       if(h<1.644&&h>-2.18){
          const radius=3.556*smooth(age,0,.596)+.235
          if((j.pos.x-d.x)**2+(j.pos.z-d.z)**2<radius*radius){
             age=max(0,min(age,n.age||0))
             n.when=j.t-age
          }
       }
    }
    n.age=age
    const k=opened?smooth(age,0,.596):0
    d.off=k<.26
    d.rx=d.rz=(padRadius-.022)*k
    space.place(n,k>.097?k:0)
 }
 function sync(){
    if(last!==r.routeInk){
       pilot=null;last=r.routeInk;course=makeRoad(last)
       art.set(course);distances.length=0
       lane.length=0
       if(course)for(let i=0;i<course.length;i++){
          distances.push(i?distances[i-1]+course[i].distanceTo(course[i-1]):0)
          // Anticipate the entire footprint before a bud becomes solid.
          // The player's drawing and the real disc centres stay unchanged.
          const step=course[i].clone()
          for(const node of nodes){
             const d=hypot(step.x-node.pos.x,step.z-node.pos.z)
             if(d>6.086)continue
             const lift=node.i===6?.342:node.i===0?1.038:.588
             const rise=max(0,node.pos.y+lift-step.y)
             step.y+=rise*(1-smooth(d,3.905,6.086))
          }
          lane.push(step)
       }
    }
    for(let n of nodes)support(n)
 }
 function goal(){
    sync()
    if(!course)return null
    if(pilot?.lift){
       const around=pilot.lift.stage===0
       return {pos:pilot.lift.aim,id:-5,chosen:true,zh:around?'绕过莲瓣':'振剑高飞',en:around?'Clearing the petals':'Rising to the path'}
    }
    const index=pilot?.sign===-1?max(0,Math.ceil(pilot.idx/32)-1):min(6,r.openSky)
    if(pilot&&pilot.sign===-1&&pilot.idx<=0)return {pos:base,id:-4,zh:'沿路返航',en:'Back to the brow'}
    const point=nodes[index],back=pilot?.sign===-1
    const title=back?'沿路返航':pilot||!j.fly?'循墨御剑':'飞向亮起的莲灯'
    const progress='  '+(index+1)+' / 7'
    return {pos:point.pos,id:-5,zh:title+progress,en:(back?'Returning':pilot||!j.fly?'Fly your line':'Follow the light')+progress,chosen:true}
 }
 const active=()=>!!course&&(!!pilot||r.openSky<7&&!quiet&&j.mode==='play'&&
    (atStart()||j.floor?.site===-5||j.fly&&j.pos.y>24&&j.pos.x< -48&&j.pos.x> -121&&j.pos.z>-24&&j.pos.z<78))
 function draw(mark){
    if(!canDraw()||!validMark(mark))return false
    const pin=r.view
    const anchored=pin&&nodes.some(n=>!n.disc.off&&abs(n.pos.y-pin[1])<.4&&hypot(n.pos.x-pin[0],n.pos.z-pin[2])<padRadius+.1)
    if(anchored)r.view=null
    r.routeInk=mark;r.openSky=0;casting=j.t;quiet=false
    r.obtain('skyline');sync()
    w.sound.event('summon')
    r.message('七星落墨','Your route is drawn',anchored?'旧莲台的归印已收回。按互动循迹御剑，移动可接手。':'按互动循迹御剑，也能自己飞近亮起的莲灯。移动可接手。','Interact to follow the lit lotuses. Move to take control.',4.883)
    return true
 }
 function release(){
    pilot=null
    quiet=false
 }
 function stop(){
    if(!pilot)return
    pilot=null
    r.message('已接手','In your hands','靠近光带按互动，可继续循迹。','Interact near the line to resume.',2.432)
 }
 function nearest(){
    if(!course||j.pos.z>76||j.pos.z< -25||j.pos.x> -41||j.pos.x< -124||j.pos.y<23.41)return null
    let best=9.463**2,index=-1
    for(let k=0;k<193;k++){
       const d=j.pos.distanceToSquared(course[k])
       if(d<best){index=k;best=d}
    }
    if(index>=0)return index
    if(j.fly){
       const f=q.subVectors(course[0],base)
       const t=clamp(near.subVectors(j.pos,base).dot(f)/f.lengthSq())
       if(dir.copy(base).addScaledVector(f,t).distanceToSquared(j.pos)<7.743**2)return 0
    }
    return null
 }
 function go(idx=0,sign=1){
    if(!course||j.riding||j.landing||j.mode!=='play')return
    if(!j.fly)j.takeoff()
    if(!j.fly)return
    quiet=false;r.draft=-100
    pilot={idx,sign,began:j.t,prev:j.pos.clone(),stall:0,end:false,pace:0,lift:leaveFlower(nodes,j,sign)}
    if(pilot.lift){
       r.message('绕莲归路','Around the lotus','飞剑会从莲瓣外侧接回原路。移动可接手。','The sword will circle the flower and rejoin your path. Move to take control.',3.921)
       return
    }
    r.message(sign>0?'循墨御剑':'沿路返航',sign>0?'Riding your ink':'Returning','移动或按互动接手，转头可以自由看风景。','Move or interact to take over. Look around freely.',3.412)
 }
 function focus(){
   if(!r.has('awaken')||j.mode!=='play'||w.moon?.race||j.riding)return null
   sync()
   if(pilot)return {key:'road-halt',zh:'接手御剑',en:'Take control',use:stop}
   const task=(key,zh,en,use)=>({key,zh,en,use})
   if(onBrow()){
      if(!canDraw())return task('road-face','望向鳌首外','Face the clouds',()=>r.message('落笔成路','Drawing a sky path','背向集市，朝两角外的云海画一笔。','Turn away from the market and face out to sea.'))
      return !course?task('road-draw','落笔成路','Draw a route',r=>r.trace('skylane')):task('road-go','循墨御剑','Fly your line',()=>go())
   }
   if(!course||!j.fly&&j.floor?.site!==-5)return null
   const k=nearest()
   if(k==null)return null
   // In XR the left tap has to cover both flying the route and landing.
   // Over an open flower offer a landing until the sword has docked.
   if(j.vr&&j.fly&&!j.landing&&j.floor?.site===-5&&!j.floor.off&&
        j.pos.y-j.floor.y<8.314&&j.pos.y-j.floor.y>j.eyeH-.319){
      return task('road-land','落在花上','Land on the blossom',()=>j.rideAction())
   }
   if(j.landing)return null
   if(r.openSky===7&&(k>=187||!j.fly&&j.floor?.petal===6))return w.ferry?.visit?.focus()||task('road-back','沿路返航','Fly back',()=>go(192,-1))
   const next=min(k,r.openSky*32)
   return task('road-join','循墨御剑','Follow your line',()=>go(next))
 }
 function flightPoint(k,out){
    if(k>=0)return out.copy(lane[k])
    out.copy(base);out.y+=.544
    return out
 }
 function overPetals(target,dt){
    // Journey's pursuit has inertia. If we stop asking for any speed
    // now, we coast roughly v/4.68. Use the projected resting point to
    // brake descent BEFORE the edge, including the two-way approach.
    const now=j.pos,v=j.vel,s=1/4.68-dt*.39
    const x=now.x+v.x*s,z=now.z+v.z*s,y=now.y+v.y*s
    const cap=j.vr?3.72:8.916
    let floor=-cap
    for(const n of nodes){
       const c=n.pos
       if(abs(c.z-z)>3.855||abs(c.x-x)>3.855)continue
       const d=hypot(c.z-z,c.x-x)
       if(d>3.855)continue
       const weight=1-smooth(d,padRadius+.314,3.855)
       const rise=clamp((c.y+.187-y)*4.592,-cap,cap*.928)
       floor=max(floor,lerp(-cap,rise,weight))
       if(y<c.y+.121&&d>0){
          const approach=((c.x-x)*target.x+(c.z-z)*target.z)/(d*d)
          if(approach>0){
             const brake=approach*weight*(1-smooth(y-c.y,-.197,.121))
             target.x-=(c.x-x)*brake
             target.z-=(c.z-z)*brake
          }
       }
    }
    if(floor>target.y){
       target.y=min(cap*.928,floor)
       const planar=hypot(target.x,target.z)
       const scale=Math.sqrt(max(0,cap*cap-target.y*target.y))
       if(planar>scale&&planar>.0001){target.x*=scale/planar;target.z*=scale/planar}
    }
 }
 function steer(target,manual,mounting,dt){
    const p=pilot
    if(!p)return false
    if(!j.fly||j.landing||!course||w.moon?.race||j.mode!=='play'||j.riding){release();return false}
    if(manual||w.ink?.active){stop();return false}
    if(mounting)return false
    if(p.lift&&skirtCourse(p,j,target,dt)){
       if(p.prev.distanceToSquared(j.pos)<dt*dt*.015)p.stall+=dt
       else p.stall=0
       p.prev.copy(j.pos)
       if(p.stall>1.674){stop();return false}
       return true
    }
    const end=p.sign===1?192:-1
    const v=j.pos
    // Pursue a short arclength look-ahead. Do not teleport to samples or
    // override the camera. Every displacement goes through Journey's solver.
    while(p.idx!==end&&flightPoint(p.idx,travelLine).distanceToSquared(v)<(j.vr?1.384:1.942)**2){
       if(p.sign>0&&p.idx%32===0&&p.idx/32===r.openSky)break
       p.idx+=p.sign
    }
    const final=p.idx===end
    const aim=flightPoint(p.idx,travelLine)
    const dist=target.subVectors(aim,v).length()
    if(final&&dist<.421&&j.vel.length()<2.481){
       const home=p.sign<0
       pilot=null;target.set(0,0,0)
       if(home||r.openSky===7)j.land(true)
       return false
    }
    const next=flightPoint(clamp(p.idx+p.sign*4,-1,192),travelNext)
    const turn=clamp(near.subVectors(next,aim).normalize().dot(dir.copy(target).normalize()),-1,1)
    const limit=(j.vr?3.72:8.916)*(.548+.452*smooth(turn,-.341,.917))
    const speed=final?min(limit,dist*2.236):min(limit,dist*4.934)
    p.pace=damp(p.pace,speed,j.vr?2.19:5.211,dt)
    if(dist>.0001)target.multiplyScalar(min(p.pace,dist*4.631)/dist)
    overPetals(target,dt)
    if(p.prev.distanceToSquared(v)<dt*dt*.015)p.stall+=dt
    else p.stall=0
    p.prev.copy(v)
    if(p.stall>1.674){stop();return false}
    return true
 }
 function tick(old){
    if(!r.routeInk||j.mode!=='play')return
    sync()
    if(!j.fly||w.moon?.race||j.riding||r.openSky>=7)return
    const node=nodes[r.openSky],p=node.pos
    const d=q.subVectors(j.pos,old),a=clamp(near.subVectors(p,old).dot(d)/max(.00001,d.lengthSq()))
    if(dir.copy(old).addScaledVector(d,a).distanceToSquared(p)>wickReach**2)return
    if(!pilot&&j.pos.y<p.y-.006){
       if(j.t-lowHint>6.45){
          lowHint=j.t
          r.message('抬剑迎灯','Above the wick','从灯芯上方掠过，或按互动让剑领路。','Skim above the wick or interact to follow the path.',3.62)
       }
       return
    }
    node.age=0;node.when=lastStep=j.t;r.openSky++
    w.sound.event('stone',node.i)
    if(r.openSky===7){
       r.obtain('inkroad')
       if(r.has('five-blade')&&r.fiveMark)r.message('七莲齐开','Seven flowers','有一道影子从云下游来。落在花上，望向前方。','Something is rising through the clouds. Land and look ahead.',5.193)
       else r.message('墨里开花','Seven flowers',pilot?'即将落在最后一朵莲花上。按互动可以沿原路飞回鳌首。':'七朵莲花都能落脚。站在最后一朵，按互动沿路返航。','Land on the last flower and interact to follow your line home.',6.691)
    }else{
       r.save()
       if(node.i===0&&!pilot)r.message('莲台已开','A flower opens','飞近下一盏亮起的莲灯，或降落在花心歇脚。','Fly to the next light or rest on a flower.',3.46)
    }
 }
 w.actors.push(state=>{
    sync()
    art.show(state,casting,active(),r.openSky,smooth(state.t-casting,.078,2.363),tone())
 })
 return w.inkroad={onBrow,canDraw,art,space,sync,focus,goal,draw,steer,tick,release,
    get lastStep(){return lastStep},get reverse(){return pilot?.sign===-1},get active(){return active()},get piloting(){return !!pilot},
    get points(){return course},get cursor(){return pilot?.idx},get length(){return distances.at(-1)}}
}
