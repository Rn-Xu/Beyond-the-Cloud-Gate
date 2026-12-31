// 日游 / 夜游, two guardian lions in mirror poses. In place of a menu
// switch they hold the sun and moon under the paw at the market entrance.
import {PI,cos,sin,max,hypot,clamp,damp,smooth,atan2,vec,group,mesh,glow,Batch,STONE} from './base'
import {gilt,teal,malachite,pair,flourish,jewel} from './craft'
import {dais,brass} from './marketstone'
import {watchGate} from './leodistance'
import {guardianGlaze} from './leoglaze'
import {coiledMane} from './leomane'
import {lionSeat,shishiBell,hingeY,hingeZ,pearlY,pearlZ,pearlX} from './leoseat'
import {kilnMask} from './leoface'
import {point} from './interest'
import {plaque} from './insignia'
export const jade={core:0x163947,mid:0x23686d,light:0x529581,edge:0x98cfaa,hair:0x1c5259,bead:0x4df2f1}
export const sun={core:0x5d3828,mid:0xbb6932,light:0xdb9e4a,edge:0xffd480,hair:0x97542c,bead:0xff9645}
function lower(s,x,z,yaw,label){
 const {b,solid}=s
 b.frame(x,.147,z,yaw,()=>{
    dais(b)
    b.contact(0,.48315,0,1.117,1.139,.731)
    b.contact(.241,.48315,.407,.488,.489,.901)
    b.contact(-.241,.48315,.407,.488,.489,.901)
    for(let d of pair){
       b.box(0x8a5b31,0,.159,d*.623,.976,.012,.008,brass)
       b.box(0xbc985d,0,.301,d*.623,.976,.012,.008,brass)
       for(let e of pair){
          jewel(b,d*.422,.229,.622*e,.051,teal,e>0?0:PI)
          flourish(b,(u,v,h)=>[d*(.561+h),.204+.183*v,u*.519*e],.011,gilt)
       }
    }
 })
 const dx=.6433
 plaque(s,x+sin(yaw)*dx,.377,z+cos(yaw)*dx,label,.542,.114,yaw)
 solid(x,.147,z,.627,.482,.684)
 solid(x,.628,z,.442,1.579,.41,true)
}
export function assemble(w,root,c,d,rich,m=guardianGlaze(w,d)){
 const frame=group(root)
 const b=new Batch(),a=new Batch()
 lionSeat(b,c,d,rich)
 coiledMane(a,c,d,rich)
 kilnMask(a,c,d,rich)
 b.draw(frame,m).name='狮身绶带'
 const head=a.draw(frame,m)
 head.name='螺髻狮首'
 head.position.set(0,1.083,.166)
 const bell=mesh(frame,shishiBell(rich),m,0,hingeY,hingeZ)
 bell.name='垂铎'
 return {frame,head,bell}
}
export function gateLions(s){
 const {w,p}=s
 const all=[]
 for(let d of pair){
    const x=2.676*d,z=10.976,yaw=-.263*d,c=d>0?sun:jade,key=d>0?'dawn':'moonrise'
    lower(s,x,z,yaw,d>0?'司晨':'引月')
    const root=group(p,x,.632,z);root.rotation.y=yaw
    root.name=(d>0?'司晨':'引月')+' · 护市狮'
    const material=guardianGlaze(w,d)
    const hi=assemble(w,root,c,d,true,material),lo=assemble(w,root,c,d,false,material)
    const world=vec(x,1.543,z).add(p.position)
    const light=glow(root,w.maps.glow,c.bead,-d*pearlX,pearlY,pearlZ+.089,.779,.527)
    const aura=glow(root,w.maps.glow,c.bead,0,1.418,.391,.72,.72)
    const action=point(s,key,[0,.957,.438],d>0?'司晨狮 · 迎日':'引月狮 · 赏灯',d>0?'Call the sun':'Call the moon',r=>{
       r.obtain(key)
       w.sky.set(d<0,3.447)
       w.sound.event('arrive')
       if(d<0)r.message('引月','Moonrise','灯市开了。来街上听风铃，看看千灯铺的鱼灯。','The market glows. Visit the lantern maker across the street.')
       else r.message('司晨','Daybreak','晨光落进街心，团雪的桂花团就要出笼了。','Morning light falls on the street. The hare is making mooncakes.')
    },{parent:root,range:2.717,tolerance:.57})
    watchGate(w,hi,world)
    all.push({d,c,root,hi,lo,material,action,light,aura,key,world,look:vec()})
 }
 w.gateLions=all
 let prev=-1000
 w.actors.push(({pos,t})=>{
    const dt=clamp(t-prev,0,.237)
    prev=t
    for(const o of all){
       const {root,hi,lo,action,world,look,d,light,aura}=o
       const ds=pos.distanceToSquared(world)
       root.visible=ds<65**2
       if(!root.visible)continue
       hi.frame.visible=ds<(w.compact?11:17)**2
       lo.frame.visible=!hi.frame.visible
       const a=w.realm.elapsed(o.key),phase=1-smooth(a,.123,2.864)
       const n=d>0?1-w.dark.value:w.dark.value
       root.worldToLocal(look.copy(pos))
       const horizontal=clamp(atan2(look.x,look.z),-.751,.751)
       const watch=look.z>-.326?1-smooth(ds,4,35):0
       const yaw=damp(hi.head.rotation.y,horizontal*watch,5.731,dt)
       const nod=damp(hi.head.rotation.x,-.092*watch-.267*phase*sin(4.78*a),6.37,dt)
       const rock=.132*phase*phase*sin(a*11.3),sway=d*.091*phase*sin(a*9.27)
       for(let {head,bell} of [hi,lo]){
          head.rotation.set(nod,yaw,.064*phase)
          bell.rotation.set(rock,0,sway)
       }
       const iris=o.material.userData.response
       const lift=atan2(look.y-1.145,max(.31,hypot(look.x,look.z-.165)))
       iris.x=damp(iris.x,clamp(horizontal-yaw,-.567,.567)*.163*watch,9.218,dt)
       iris.y=damp(iris.y,clamp(lift+nod,-.566,.591)*.174*watch,8.953,dt)
       iris.z=phase
       light.material.opacity=.221+.323*n+.337*phase
       aura.material.opacity=.075+.491*phase
       aura.position.set(0,.317,.247).applyQuaternion(hi.head.quaternion).add(hi.head.position)
    }
 })
}
