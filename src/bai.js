import {T,group,clamp,damp,lit,WHITE} from './base'
import {whiteFox} from './bairig'
import {paintedMask} from './baimask'
import {yueGaze} from './baigaze'
import {yueFur} from './baifur'
import {yueCharm} from './baiqu'
import {yueBrush} from './baibrush'
import {velvet} from './velvet'
export function spiritFox(parent,compact=false){
 const root=group()
 root.name='月白 · 守铃灵狐'
 const rig=whiteFox(root)
 const dyed={side:T.DoubleSide,vertexColors:true}
 const kit={
    mark:lit(WHITE,{...dyed,shininess:14,specular:0x211012}),
    nose:lit(WHITE,{...dyed,shininess:67,specular:0x633e37}),
    gold:lit(WHITE,{...dyed,shininess:57,specular:0xa47a42}),
    plumes:velvet('feather')
 }
 const skull=paintedMask(rig.skull,kit,compact)
 const blink=yueGaze(rig.skull,kit,compact)
 const listen=yueFur(rig,kit,compact,skull)
 const sway=yueCharm(rig,kit,compact)
 const brush=yueBrush(rig,kit,compact)
 parent?.add(root)
 let last=-10,yaw=0,pitch=0
 function pose(t,params={}){
    const {look=0,tilt=0}=params
    const dt=clamp(t-last,0,.176);last=t
    yaw=damp(yaw,clamp(look,-.864,.864),7.93,dt)
    pitch=damp(pitch,clamp(tilt,-.473,.564),8.42,dt)
    rig.pose(t,yaw,pitch,params)
    blink(t);listen(t,yaw,pitch,params);sway(t,yaw,pitch,params)
    brush.pose(t,yaw,pitch,params)
 }
 pose(.3)
 return {root,rig,pose,tails:brush.row.map(q=>q.root),brush,head:rig.skull,legs:rig.legs}
}
