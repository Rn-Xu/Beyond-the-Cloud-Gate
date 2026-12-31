// A player's own, reversible destination. Keep the stored view on a
// grounded walkable surface. The mobile landing plate is never a bookmark.
import {PI,tau,sin,cos,abs,vec,clamp,smooth,lerp,group,glow,WHITE,Batch,flat,T} from './base'
import {platform,blocked} from './flight'
import {turn,wire,malachite,gilt} from './craft'

export const marketArrival=[-84,27.739,112.375,0,.134,0]
export const workshop=[-9.968,1.732,42.164,-1.857,-.176,0]
export const islandPath=[89,55.91,92.413,PI,.091,3]
export function validView(data){
 return Array.isArray(data)&&data.length===6&&data.every(a=>Number.isFinite(a))&&
  data[0]>=-164&&data[0]<=166&&data[1]>=-23&&data[1]<=97&&data[2]>=-228&&data[2]<=153&&
  abs(data[3])<=6.284&&abs(data[4])<=1.55&&Number.isInteger(data[5])&&data[5]>=0&&data[5]<=4
}
function support(w,view){
 const [x,y,z]=view
 const floor=platform(w,x,z,y-1.307)
 if(!floor||floor.lotus||floor.ship||floor.fin||floor.lift||floor.cloud!=null||abs(floor.y+1.65-y)>.352)return null
 if(blocked(w,x,floor.y+1.65,z,true))return null
 return floor
}
function travel(w,data,quiet=false){
 const j=w.journey,r=w.realm
 if(!validView(data)||j.riding||j.mode!=='play'||w.moon?.race){
    if(!quiet)r.message('稍候再入境','After the ride','结束乘坐或逐月，再试一次。','Finish the ride or chase first.')
    return false
 }
 const [x,y,z,yaw,pitch,site]=data
 if(!support(w,data)){
    if(!quiet)r.message('落点被挡住了','Landing blocked','在山行录收回旧印，换一处落脚。','Clear your saved view in the journal and choose a new place.')
    return false
 }
 j.at(site)
 j.fly=false;j.arm=j.flight=0;j.path=''
 j.pos.set(x,y,z)
 w.movingParts.forEach(m=>m.update(j.pos,0,true))
 const floor=support(w,data)
 if(!floor){j.home();return false}
 j.floor=floor;j.pos.y=floor.y+1.65
 j.yaw=j.goalYaw=yaw;j.pitch=j.goalPitch=j.vr?0:pitch
 j.setMode('play')
 w.vr?.realign?.(yaw)
 w.controls?.clear()
 r.draft=-100;r.settle=null
 w.sound.event('arrive')
 return true
}
export function pathMemory(w){
 const j=w.journey,r=w.realm
 const point=group(w.scene)
 const b=new Batch()
 for(let i=0;i<3;i++)b.ring(i===1?0x72ffef:wire,0,.008,0,.31+.036*i,.006,PI/2,0,0,54,5)
 for(let i=0;i<12;i++){
    const a=i*tau/12
    b.box(0x9ce8ed,.315*sin(a),.017,.315*cos(a),.026,.017,.061,0,0,a)
 }
 b.draw(point,flat(WHITE,{vertexColors:true,transparent:true,opacity:.81,depthWrite:false}))
 const tint=glow(point,w.maps.glow,0x74fffa,0,.041,0,.968,.48)
 point.visible=false;point.name='山河瓶 · 归印'
 function near(){
   const s=r.view
   return !!s&&Math.hypot(s[0]-j.pos.x,s[1]-j.pos.y,s[2]-j.pos.z)<1.23
 }
 const clear=()=>{
   r.view=null;r.save();w.sound.event('stone',2)
   r.message('归印已收','Marker removed','在新地方站稳，再画一次 ∨。','Draw ∨ while standing at a new location.')
 }
 const aura=()=>{r.casting={id:0,type:'bottle',origin:j.pos.clone().add(vec(0,-1.581,0)),trail:j.startTrail,t:j.t}}
 function recall(){
    if(!r.view||!r.vessel)return false
    if(travel(w,r.view)){
       r.obtain('return-view');aura()
       r.message('重回画中','Inside your memory','已回到上次收进瓶中的地方。原地画 ∨ 可收回归印。','Draw ∨ here to remove this marker.',4.16)
       return true
    }
    return false
 }
 function cast(){
    if(!r.vessel)return false
    if(!j.fly&&!j.arm&&near()){clear();return true}
    if(r.view)return recall()
    const view=[j.pos.x,j.pos.y,j.pos.z,j.yaw%tau,clamp(j.pitch,-1.4,1.4),j.lastSite]
    if(j.fly||j.riding||j.arm||w.moon?.race||!validView(view)||!support(w,view)){
       r.message('此处难落印','Find a firm foothold','收剑站稳，避开楼船、莲台和浮桥，画 ∨ 留印。','Sheathe your sword. Stand off boats and moving platforms and draw ∨.')
       return false
    }
    r.view=view;r.obtain('placed-view');aura();w.sound.event('arrive')
    r.message('此景入瓶','A place of your own','离开这里后，画 ∨ 回来。原地再画一次可收回。','Draw ∨ elsewhere to return. Draw it here to remove the marker.',5.414)
    return true
 }
 w.actors.push(({t,pos})=>{
   const s=r.view
   point.visible=!!s&&j.mode==='play'&&Math.hypot(s[0]-pos.x,s[1]-pos.y,s[2]-pos.z)<21.5
   if(!point.visible)return
   point.position.set(s[0],s[1]-1.598,s[2])
   point.rotation.y=t*.414
   tint.material.opacity=.36+.077*sin(t*3)
 })
 function visit(){
    if(travel(w,workshop))r.message('西院 · 入云窑','Pottery in the courtyard','面向转盘画瓶，找小满说话，或对准釉盏换色。','Face the wheel to draw a vase. Talk to Xiaoman, or try the glazes.',4.718)
 }
 function isle(){
    if(travel(w,islandPath))r.message('长明洲','Lantern Isle','穿过灯道，到树下写一盏新灯。','Follow the lanterns to the wishing tree.')
 }
 function market(){
    const entered=travel(w,marketArrival)
    if(entered)r.message('鳌背集','Turtle Market','桂月坊在左，千灯铺在右。向前走，能上神鳌的额头。','Visit the shops along the street or walk all the way to the turtle’s crown.',5.163)
    return entered
 }
 function pier(){
    if(!travel(w,[14.432,1.814,39.624,PI/2,-.051,0]))return
    if(w.ship.atPort())r.message('栖鸾埠','Windship pier','直走登舟。左转掌舵，右转入舱，正前方可云钓。','Board straight ahead. Turn left to steer or right to enter the cabin. Fish at the far rail.',5.251)
    else r.message('栖鸾埠','Windship pier','对准码头左边的海螺，召舟归港。','Use the conch on your left to bring the ship home.')
 }
 function studio(key){
    const slot=w.desks[key],lift=w.lifts.find(a=>a.key===key)
    if(!slot||!lift)return false
    const q=lift.p.localToWorld(vec(lift.X,lift.levels[0]+1.65,lift.Z+1.209))
    const ok=travel(w,[q.x,q.y,q.z,-lift.p.rotation.y,-.168,1])
    if(ok)r.message(slot.doc.label+' · 一层',slot.doc.en+' · Ground floor','朝前走到莲花中央，乘台上楼。','Step onto the lotus ahead and ride up.',4.82)
    return ok
 }
 return {cast,clear,near,recall,visit,isle,market,pier,studio}
}
