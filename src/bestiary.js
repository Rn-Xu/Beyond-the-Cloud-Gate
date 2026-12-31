// Cloud fauna share their bind geometry and swim targets between the
// live encounter, the droplet in the cabin, flight and GLB export.
import {T,vec,group,half,PI,lerp,clamp,smooth,damp,sin,cos,hypot,min,max} from './base'
import {silkFlame} from './veilfish'
import {starRay} from './moonray'
import {peachShell} from './bloomconch'
import {jadeColt} from './jadecolt'
import {swimPose} from './fishbone'

export const fauna=[
 {make:silkFlame,zh:'霞绫鱼',en:'Silkflame',at:'栖鸾埠',where:'Manor pier',mark:'晴',tint:0xff8033,pace:3.903,y:-.012,z:.226,size:1.813,reach:.607},
 {make:starRay,zh:'望舒鳐',en:'Moonray',at:'夜里的云海',where:'Anywhere at night',mark:'月',tint:0x70b8fb,pace:2.732,y:-.011,z:.188,size:1.952,reach:.607},
 {make:peachShell,zh:'桃花螺',en:'Peach conch',at:'照花汀',where:'Peach Lake',mark:'花',tint:0xff9eb2,pace:3.443,y:-.067,z:.224,size:1.873,reach:.988},
 {make:jadeColt,zh:'碧霄驹',en:'Jade colt',at:'摘星楼',where:'Star Tower',mark:'星',tint:0x40e8bd,pace:4.035,y:.074,z:.176,size:2.121,reach:1.05}
]
export function shoal(p,night){
 if(night>.557)return 1
 if(hypot(p.x+86,p.z+54)<55)return 2
 if(hypot(p.x-89,p.z+30)<52)return 3
 return 0
}
export const cloudKey=id=>'skyfish-'+id
export function species(w,i){
 const bank=w.bestiary??=[]
 return bank[i]??=fauna[i].make()
}
// Keep transforms in metres in the parent. The skin's own units are
// millimetres, unchanged for the room model and the exported file.
export function specimen(w,parent){
 const root=group(parent),skins=[],parts=[]
 let active=-1
 root.visible=false
 function use(id,a,light=0){
    if(active!==id){
       if(active>=0)skins[active].visible=false
       active=id
       if(id<0){root.visible=false;return}
       if(!skins[id]){
          const skin=species(w,id).root.clone()
          root.add(skin);skins[id]=skin
          parts[id]=skin.children.filter(o=>!!o.morphTargetInfluences)
       }
       root.visible=skins[id].visible=true
    }
    if(active<0)return
    species(w,id).pose(a,light)
    for(const part of parts[id])swimPose(part,a)
 }
 function hide(){if(active>=0)use(-1)}
 return {root,skins,use,hide,get active(){return active}}
}

export function archiveCatch(r,saved={}){
 r.keeper=[0,1,2,3].includes(saved.keeper)&&r.has(cloudKey(saved.keeper))?saved.keeper:fauna.findIndex((_,i)=>r.has(cloudKey(i)))
 r.familiar=r.keeper>=0&&!!saved.familiar
}

// Companions emerge to starboard only after the player invites one.
// The paper crane keeps its berth to port. No controller pose or cue
// projects a companion through architecture or over the sword's grip.
export function shoalMate(w){
 const pet=specimen(w,w.scene),root=pet.root,r=w.realm,j=w.journey
 const lead=vec(),sweep=vec(),ray=vec(),ahead=vec(),target=vec(),prior=vec()
 const call=new T.Object3D(),spin=new T.Quaternion()
 let last=0,epoch=-1,show=0,visible=0,previous=-1
 function fold(){
    pet.hide()
    show=0;epoch=-1;visible=0
 }
 w.actors.push(({pos,t,flight,yaw,pitch,velocity,turn,vr})=>{
    const i=r.keeper
    if(!r.familiar||!(i>=0)||j.mode!=='play'||!j.fly||flight<.19||w.borrow?.on||j.riding||w.moon.race||j.landing||w.angling.swimmingHome){
       fold();return
    }
    const v=fauna[i],dt=clamp(t-last,0,.117)
    const start=epoch!==j.startTrail||i!==previous||t-last>.246||last>t
    epoch=j.startTrail;previous=i;last=t
    const off=sin(yaw),front=-cos(yaw),fast=smooth(velocity,2.1,14.5)
    const phase=t*v.pace*(i===1?.512:.427)
    const d=2.74+fast*1.28+.221*sin(1.925*t)
    const width=(w.compact?.733:vr?1.797:1.617)+.238*sin(phase)+fast*.136
    const H=.078+.156*sin(1.941*t)+d*.689*sin(pitch)
    target.set(pos.x+off*d-front*width,pos.y+H,pos.z+front*d+off*width)
    if(start){show=0;lead.copy(target)}
    const between=1-Math.exp(-dt*(9.66+fast*6.446))
    prior.copy(lead);lead.lerp(target,between)
    ray.subVectors(lead,pos)
    const D=ray.length()
    if(!D){fold();return}
    if(D>5.1)ray.multiplyScalar(5.1/D)
    const radius=[.691,.57,.393,.389][i],size=[1.023,1.011,1.286,1.298][i]*(w.compact?.846:1)
    const gap=w.sight(pos.x,pos.y,pos.z,ray,1,radius*size)
    const p=root.position.copy(pos).addScaledVector(ray,gap)
    const reach=ray.length()*gap,bound=radius*size+.107
    const free=w.collision.body(p.x,p.y,p.z,false,true,bound)
    // Don't step through a side wall after a fast snap rotation.
    sweep.subVectors(p,prior)
    const across=start?1:w.sight(prior.x,prior.y,prior.z,sweep,1,.079)
    const x=(ray.z*off-ray.x*front)/D
    const space=min(smooth(reach,1.12,2.36),clamp((free-.081)/(radius*size)),smooth(x,.067,.274),smooth(flight,.19,.864),across<.992?0:1)
    show=min(space,damp(show,space,6.108,dt))
    visible=show*size
    if(visible<.018){pet.hide();return}
    // Glance back on the hover. The long trail forms behind the rider
    // on a run, and the snout turns along the tangent of the next bend.
    ahead.copy(pos).addScaledVector(ray,1.877)
    ahead.x+=1.61*off-.808*sin(phase)
    ahead.z+=1.61*front+.737*cos(phase)
    ahead.y=p.y+.543*sin(phase)+fast*2.947*sin(pitch)
    const back=(1-fast)*(.5+.5*cos(t*1.143))*.761
    ahead.lerp(target.copy(pos).addScaledVector(ray,.32),back)
    call.position.copy(p);call.lookAt(ahead)
    call.rotateZ(.083*cos(phase)-.214*turn)
    if(start||!root.visible)root.quaternion.copy(call.quaternion)
    else root.quaternion.slerp(call.quaternion,1-Math.exp(-dt*6.683))
    root.scale.setScalar(visible)
    pet.use(i,t*v.pace+sin(t*3.11)*fast*.318,w.dark.value)
 })
 return {pet,root,get factor(){return visible}}
}
