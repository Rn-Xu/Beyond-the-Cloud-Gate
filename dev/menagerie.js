// Compiles the same parts used by the interactive room in isolation. This
// avoids exporting the entire floor batch with stairs, tables and walls.
import {T,Batch,vec,group,lit,flat,WHITE,tau,sin,cos,smooth,clamp} from '../src/base'
import {courtLion} from './leogallery'
import {celestialPieces} from './celestial30'
import {tinyCourt} from '../src/tiny'
import {exhibit} from './pavilion30'

function playhouse(){
 const root=group(),p=group(root,-5.304,0,.538)
 const b=new Batch(),l=new Batch(),w={actors:[]}
 b.detail=new Batch();b.contact=()=>{}
 tinyCourt({p,b,l,w},0)
 // In play the house floor runs beneath the whole theatre. Supply
 // the supporting stretch of boards when showing this room separately.
 const planks=new Batch()
 planks.box(0x591e1e,0,-.057,-.183,2.18,.084,2.177)
 planks.box(0xd39a4d,0,-.058,-.183,2.193,.011,2.187)
 planks.box(0x1a4951,0,-.098,-.183,2.213,.021,2.207)
 for(let i=-7;i<=7;i++){
    planks.box([0x8e4028,0x80311e,0x793022][(i+9)%3],0,-.014,-.183+i*.144,2.173,.027,.142)
 }
 planks.draw(root,lit(WHITE,{vertexColors:true})).name='一段廊下地板'
 const material=lit(WHITE,{vertexColors:true,side:T.DoubleSide})
 b.draw(p,material).name='榫卯 · 台口 · 四阿顶'
 b.detail.draw(p,material).name='挑檐 · 勾栏 · 细作'
 l.draw(p,flat(WHITE,{vertexColors:true})).name='灯罩和透花纱窗'
 return {root,show:w.tiny.show,drum:w.tiny.drum}
}

export const collection=['Banxia','LittleTheatre','Tongqian','ShadowDragon','Fuchun','Tuanxue','Jindeng','SilkKoi','MoonLion','DawnLion']

export function portrait(w,key){
 const at=(t,u)=>vec(1.224*sin(tau*u),1.456+.153*cos(tau*u),2.17)
 if(key==='Tuanxue'){
    const rabbit=w.kitchen.guard
    return {root:rabbit.root,seconds:6,pose:u=>{
       const t=14+u*6
       const p=(u*6+.084)%2
       rabbit.animate(t,rabbit.root.localToWorld(at(t,u)),p,0)
    }}
 }
 if(key==='Jindeng'){
    const panda=w.lanternshop.guard
    return {root:panda.root,seconds:6,pose:u=>{
       const t=6*u
       const spot=at(t,u)
       spot.z+=6*smooth(u,.367,.722)
       panda.animate(17+t,panda.root.localToWorld(spot),{elapsed:k=>k==='lamp-chat'?t+.211:26})
    }}
 }
 if(key==='SilkKoi'){
    const lamp=w.lanternshop.fish
    lamp.appearance(1,7)
    return {root:lamp.root,seconds:5,pose:u=>lamp.swim(u*5.471,.89)}
 }
 if(key==='MoonLion'||key==='DawnLion'){
    return courtLion(w.gateLions[key==='DawnLion'?1:0].hi)
 }
 if(key==='Fuchun'){
    return {root:w.ao.parent,showAll:true,seconds:8,pose:u=>{
       for(const {side,pose,front} of w.fins){
          const f=tau*u+side*.286+(front?0:2.893)
          pose(.178*sin(f)+.054*cos(f*2)-.052,f)
       }
       w.ao.pose(u*8)
    }}
 }
 if(key==='Banxia'){
    const cat=w.cat
    return {root:cat.root,seconds:6,bake:true,pose:u=>{
       const paw=smooth(u,.121,.327)*(1-smooth(u,.437,.602))
       const pet=smooth(u,.656,.733)*(1-smooth(u,.801,.915))
       cat.animate({t:u*6+.531,sit:1,paw,pet,yaw:-.487*sin(tau*u),pitch:.13+.158*sin(tau*u),roll:.107*sin(tau*u*2)})
    }}
 }
 if(key==='Tongqian'){
    const drum=w.tiny.drum
    return {root:drum.root,scale:.001,seconds:5,pose:u=>drum.play(u*10/2.146+.164)}
 }
 if(key==='ShadowDragon'||key==='LittleTheatre'){
    const theatre=key==='LittleTheatre'?playhouse():w.tiny
    const {show,drum}=theatre,dragon=key==='ShadowDragon'
    // One complete lap. Only the independent ornamental flutters need
    // crossfading at the cut, not the trajectory of the marionette.
    const period=show.length/183
    return {root:dragon?show.doll.root:theatre.root,scale:dragon?.001:1,seconds:Math.round(period),smoothAt:.963,pose:u=>{
       show.perform(5.97+period*u,null)
       if(!dragon)drum.play(u*Math.round(period*1.073)*2/2.146+.211)
    }}
 }
 return celestialPieces(w,key)||exhibit(w,key)
}

// The guide cat has a continuous deformed coat. Bake the six changing
// grids alongside the separate rigid whiskers, ears, paws and collar.
// Keep a small fixed morph palette and interpolate betweens in the GLB.
export function bakeCoat(scene,model,mapping,track,duration){
 const items=[...mapping].filter(([from,to])=>from.geometry?.attributes.position.usage===T.DynamicDrawUsage&&to.isMesh)
 const n=12
 for(const [,o] of items){
    o.geometry.morphTargetsRelative=true
    o.geometry.morphAttributes={position:[],normal:[]}
 }
 for(let k=1;k<n;k++){
    model.pose(k/n)
    for(const [from,to] of items)for(const channel of ['position','normal']){
        const a=from.geometry.attributes[channel],b=to.geometry.attributes[channel]
        const delta=Float32Array.from(a.array,(x,i)=>x-b.array[i])
        to.geometry.morphAttributes[channel].push(new T.BufferAttribute(delta,3))
    }
 }
 for(const [,o] of items){
    o.updateMorphTargets()
    track(o,'morphTargetInfluences',Array.from({length:n+1},(_,k)=>Array.from({length:n-1},(_,i)=>Number(k===i+1))),duration)
 }
}
