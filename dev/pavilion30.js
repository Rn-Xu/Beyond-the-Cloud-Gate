// Additional cabinet exhibits. The poses below call the working live
// skeletons. Only the viewing stage, camera and loop timing are different.
import {T,group,lit,vec,WHITE,tau,PI,sin,cos,Batch,smooth,mesh} from '../src/base'
import {craftExhibit} from './artisans'
import {moonClay} from '../src/moonstem'
import {roofModel} from '../src/rooffire'
import {blows,impactPeriod} from '../src/strike'
import {ringInWind} from '../src/chimecord'
const forms=['Chiwen','Xuanniao','Yulu','FoxTile','KunTile']
export function exhibit(w,key){
 if(key==='Jiuqiu'){
   const a=w.stag.model
   return {root:a.root,scale:.001,seconds:8,pose:u=>{
       const t=4.711+8*u
       const bow=smooth(u,.142,.354)*(1-smooth(u,.428,.574))
       const feed=smooth(u,.65,.791)*(1-smooth(u,.826,.945))
       a.pose(t,{breath:1,phase:0,speed:0,yaw:.483*sin(tau*u),pitch:.116*sin(tau*2*u),
           alert:.366*(.5+.5*cos(tau*u)),bow:bow*.593,feed,chew:.96*feed*(.5-.5*cos(t*9.841))})
   }}
 }
 if(key==='Yantie'){
   const a=w.smith.model
   return {root:a.root,scale:.001,seconds:6,smoothAt:.971,pose:u=>{
       const t=u*impactPeriod,q=blows(t)
       a.pose(t,.398*q.pause*sin(tau*u),.133*q.pause,0,1-q.pause*(1-q.height),q.height,q.where)
   }}
 }
 if(key==='SeaLord'){
   const a=w.reef.king
   return {root:a.root,seconds:6,pose:u=>{
       const t=u*6
       a.pose(t,vec(1.42*sin(u*tau),.129+.337*cos(tau*u),1.857),.537+.445*sin(tau*u),.237,()=>0,.778,tau*u,.817)
   }}
 }
 if(key==='Qinghe'){
    const a=w.chimes.find(b=>b.o.parent.name==='听风台')
    const o=a.o.clone(true),src=[],dst=[]
    a.o.traverse(n=>src.push(n));o.traverse(n=>dst.push(n))
    const copy=n=>dst[src.indexOf(n)]
    const sim={...a,o,s:1,at:vec(),level:0,joint:copy(a.joint),tail:copy(a.tail),nodes:a.nodes.map(copy)}
    sim.nodes.forEach((o,i)=>o.geometry=w.chimeWare[0][i])
    const trial={actors:[],journey:{mode:'tour'},chimeWare:w.chimeWare}
    ringInWind(trial,sim,.186)
    const root=group()
    root.name='听雨 · 铜铎与双鱼'
    // Isolate the movable load below the hinge. The roof plug is part of
    // the building and cannot be taken down with the chime.
    o.position.set(0,0,0);o.scale.setScalar(1);root.add(o)
    return {root,seconds:6,pose:u=>trial.actors[0]({t:u*6,pos:vec(0,-.81,1),velocity:0,flight:0,yaw:0})}
 }
 if(key==='Moonwort'){
   const root=group(),clay=new Batch()
   moonClay(clay,0,0,0,3571)
   clay.draw(root,lit(WHITE,{vertexColors:true,side:T.DoubleSide})).name='青瓷花盆'
   const copy=w.sprigs.find(p=>p.soil.x>0).full,plant=copy.plant.clone(true)
   let head
   plant.traverse(q=>{if(q.morphTargetInfluences?.length)head=q})
   plant.name='月见草 · 含露'
   root.add(plant);plant.visible=true
   return {root,seconds:8,pose:u=>{
       const fold=smooth(u,.132,.369)*(1-smooth(u,.569,.893))
       plant.rotation.set(.007*sin(tau*u),.018*sin(tau*u),.015*sin(tau*2*u))
       plant.position.set(.317*plant.rotation.z,0,-.317*plant.rotation.x)
       head.morphTargetInfluences[0]=1-Math.abs(2*fold-1)
       head.morphTargetInfluences[1]=Math.max(0,2*fold-1)
   }}
 }
 if(key==='Lingbi'){
    const root=group(),stone=w.lakeStones[0]
    const o=mesh(root,stone.geometry,lit(0xf2f4e8,{vertexColors:true,side:T.DoubleSide}))
    o.scale.copy(stone.scale);o.name='叠岫 · 石眼'
    return {root,pose(){}}
 }
 const k=forms.indexOf(key)
 if(k===-1)return craftExhibit(w,key)
 if(k!==-1){
    const root=group(),g=roofModel(k)[0]
    mesh(root,g,lit(WHITE,{vertexColors:true,side:T.DoubleSide})).name=['吞脊 · 龙鱼','归凤 · 垂兽','鹿鸣 · 捧玉','月白 · 迎客','游衡 · 出水'][k]
    return {root,pose(){}}
 }
}
