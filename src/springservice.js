import {T,Batch,vec,mesh,group,PI,tau,sin,cos,sqrt,smooth,clamp,lerp,min,max} from './base'
import {teaBoard,contactTray} from './springtray'
import {farKettle,farBoard} from './teadistant'
import {springPot} from './springpot'
import {pouring,bottom,full,teaReady,rest} from './springpour'
import {teaFlow} from './springflow'
import {cupCycle,mountainMist} from './teaspirit'
import {point} from './interest'
function ware(compact,make){
 const b=new Batch();b.compact=compact;make(b)
 const geo=b.geo();delete geo.parametric
 return geo
}
function supply(w){
 const board=ware(w.compact,teaBoard),pot=ware(w.compact,springPot)
 const small=w.compact?null:{board:ware(true,teaBoard),pot:ware(true,springPot)}
 const distant={board:ware(true,farBoard),pot:ware(true,farKettle)}
 return {board,pot,small,distant}
}
export function springService(s,x,y,z,angle,key,steam){
 const {p,w,b}=s,root=group(p,x,y,z)
 root.rotation.y=angle;root.name='盏中山河 · '+key
 const geom=w.springTea??=supply(w)
 const scene=mesh(root,geom.board,w.pal.arch)
 scene.name='竹匣与双盏'
 const kettle=mesh(root,geom.pot,w.pal.arch)
 kettle.name='晴岚莲瓣壶'
 b.frame(x,y,z,angle,()=>{for(let a of contactTray)b.contact?.(...a)})
 const flow=teaFlow(w,root),origin=vec(),pose={},again={last:-1e4},cycle={}
 let current=geom
 function serve(r){
    const held=r.elapsed(key)
    if(held<rest+.12)return r.message('春茶初沸','The first pour','待壶归案，细看杯中。','Wait for the pot to settle and watch the cup.',1.62)
    again.last=r.has(key)?held:-1
    r.tea(key)
 }
 const l=point(s,key,[x,y+.187,z],'煮一壶春茶','Pour spring tea',serve,{range:2.56})
 const info={root,kettle,scene,flow,pose,again,key,l}
 ;(w.teas??=[]).push(info)
 w.actors.push(({pos,t})=>{
    root.getWorldPosition(origin)
    const d=pos.distanceToSquared(origin)
    root.visible=d<28*28
    steam.visible=d<26*26
    if(!root.visible)return
    const lite=d>4.391**2
    // Hysteresis keeps footsteps beside a threshold from switching the
    // whole service back and forth in adjacent frames.
    const far=d>(current===geom.distant?6.53:6.92)**2
    const set=far?geom.distant:lite&&geom.small||geom
    if(set!==current){
       current=set
       scene.geometry=set.board
       kettle.geometry=set.pot
       flow.mint.visible=!far
    }
    const seen=w.realm?.has(key),age=seen?w.realm.elapsed(key):1e6
    if(age<rest||!(info.age>=rest))pouring(age,pose)
    kettle.rotation.z=pose.a
    kettle.position.set(pose.x,pose.y,pose.z)
    const {fill,stamp,amount}=cupCycle(age,again.last,pose.h,cycle)
    l.zh=!seen?'煮一壶春茶':age<rest+.12?'候茶':'再续一盏'
    l.en=!seen?'Pour spring tea':age<rest+.12?'Watch the cup':'Refill the cup'
    const settling=seen&&age<teaReady+1.93
    if(info.fill!==fill||pose.flow||flow.jet.o.visible||settling||info.settling)flow.tick(age,pose,fill)
    info.settling=settling
    if(!info.dream&&amount>.001&&d<11.3**2)info.dream=mountainMist(w,root,key)
    if(info.dream)info.dream.step(stamp,d<11.3**2?amount*(1-smooth(sqrt(d),9.36,11.3)):0,fill)
    info.age=age;info.fill=fill
 })
}
