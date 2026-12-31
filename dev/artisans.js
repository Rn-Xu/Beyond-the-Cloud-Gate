// Take live objects apart at their existing hinges. Each display still
// uses the scene's own construction and movement functions.
import {T,WHITE,vec,group,mesh,lit,sin,cos,tau,smooth} from '../src/base'
import {lunamoth} from '../src/lunamoth'
import {swing} from '../src/wickstand'
import {framework,shade,pivot} from '../src/lampbones'
import {litSilk} from '../src/wicksilk'
import {pouring,teaReady,pourStart,pourEnd} from '../src/springpour'
import {cupCycle} from '../src/teaspirit'
import {letterPage,silkCentre} from '../src/scrollpainting'
import {sealPath,sealPrint} from '../src/signature'
const axis=()=>new T.Matrix4(),baseMat=()=>lit(WHITE,{vertexColors:true,side:T.DoubleSide})
function silkLantern(){
 const root=group(),body=group(root)
 const bamboo=mesh(body,framework(0,true),baseMat())
 bamboo.name='八角篾骨 · 透花冠'
 const paper=shade(),a=paper.attributes.uv
 for(let i=0;i<a.count;i++)a.setY(i,1-(.992-.984*a.getY(i))*.25)
 const skin=mesh(body,paper,lit(WHITE,{vertexColors:true,map:litSilk(),side:T.DoubleSide}))
 skin.name='归鹤 · 绢画'
 const f={hanging:true,phase:2.468,inside:false,m:axis()}
 return {root,seconds:7,pose:u=>swing(f,u*7).decompose(body.position,body.quaternion,body.scale)}
}
function stationery(w){
 const root=group(),a=w.letterSeal
 mesh(root,w.scribeTools.near,baseMat()).name='墨床 · 端砚 · 书册'
 const stone=mesh(root,a.seal.stone.geometry,baseMat())
 stone.name='兔钮玉印'
 const sheets=[a.bare,a.writing].map((m,i)=>{
    const page=mesh(root,letterPage(),m,silkCentre.x,0,silkCentre.z)
    page.name=i?'回信':'家书'
    return page
 })
 const q={}
 return {root,seconds:4,smoothAt:.992,pose:u=>{
    const t=u*4-.25
    sealPath(t,q)
    stone.position.set(q.x,q.y,q.z);stone.rotation.set(0,q.a,q.r)
    const marked=t>=sealPrint&&t<=3.529
    for(let i=0;i<2;i++){
       // Hide the unused sheet just behind the silk, never grow it
       // against the viewer or let it extend below the base cloth.
       sheets[i].position.y=(i===Number(marked))?0:-.00141
    }
 }}
}
function service(w){
 const root=group(),a=w.teas[0],f=a.flow
 mesh(root,w.springTea.board,baseMat()).name='茶匣 · 双盏'
 const kettle=mesh(root,w.springTea.pot,baseMat());kettle.name='晴岚 · 莲瓣壶'
 const jet=f.jet.o.clone(),pool=f.liquid0.o.clone()
 const other=f.other.o.clone(),mint=f.mint.clone()
 root.add(other,mint,jet,pool)
 other.visible=mint.visible=jet.visible=pool.visible=true
 jet.material=lit(WHITE,{side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.84,shininess:121})
 pool.material=other.material=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:112})
 let state={},cycle={}
 const seconds=5
 function pose(u){
    const t=Math.max(0,u*seconds-.32)
    pouring(t,state)
    kettle.rotation.z=state.a
    kettle.position.set(state.x,state.y,state.z)
    const {fill}=cupCycle(t,25,state.h,cycle)
    f.liquid0.move(t,fill,null)
    f.jet.spin(t,state)
    if(!f.jet.o.visible){
       // Collapse the thread in place at the nozzle and at the pool.
       // The two hidden states are never interpolated as a rigid rod.
       const g=jet.geometry.attributes,opening=t<pourStart+.0001
       const x=opening?state.px:-.035,y=opening?state.py:fill,z=opening?state.pz:.119
       for(let i=0;i<g.position.count;i++){
          g.position.setXYZ(i,x,y,z)
          g.normal.setXYZ(i,0,1,0)
       }
    }
 }
 const event=[pourStart-.001,pourStart+.001,pourStart+.021,pourStart+.052,pourEnd,teaReady-.038,teaReady-.001,teaReady+.001]
 const jetSteps=Array.from({length:40},(_,i)=>pourStart+(teaReady-pourStart)*i/39)
 const liquidSteps=Array.from({length:25},(_,i)=>i*2.934/24)
 const markers=a=>[0,...a.map(t=>(t+.32)/seconds).sort((x,y)=>x-y),1]
 return {root,pose,seconds,smoothAt:.992,fabric:[{owners:[jet],times:markers(event.concat(jetSteps))},
         {owners:[pool],times:markers(liquidSteps)}]}
}
function ship(w){
 const a=w.ship
 const parts=a.root.children.filter(o=>o.name==='旒')
 const q=Array.from({length:25},(_,i)=>i/24)
 const fabric=[{owners:a.sail.sails,times:q},...parts.map(o=>({owners:[o],times:q}))]
 return {root:a.root,seconds:6,fabric,pose:u=>a.pose(6*u,.521+.266*sin(tau*u),.834,.174,true)}
}
export function craftExhibit(w,key){
 if(key==='SilkLantern')return silkLantern()
 if(key==='Writing')return stationery(w)
 if(key==='TeaService')return service(w)
 if(key==='LuanShip')return ship(w)
 if(key==='Luna'){
    const a=lunamoth(null,false)
    return {root:a.root,seconds:5,pose:u=>a.pose(u*2.388,.47+.314*cos(u*tau),.193)}
 }
}
// Bake sparse surface samples shared by all copies of a sail. Preserve
// separate control of the flag ribbons and of solids like the steering gear.
export function fabricKeys(model,mapping,track,seconds){
 if(!model?.fabric)return
 for(let {owners,times} of model.fabric){
    if(!owners.length)continue
    const nodes=owners.map(o=>mapping.get(o))
    const shape=nodes[0].geometry
    if(nodes.some(o=>o.geometry!==shape))throw Error('cloth is not shared')
    const n=times.length
    const raw=owners[0].geometry
    shape.morphTargetsRelative=true
    shape.morphAttributes={position:[],normal:[]}
    for(let i=1;i<n-1;i++){
       const u=times[i]
       model.pose(u)
       const blend=smooth(u,model.smoothAt??.906,1)
       for(const k of ['position','normal']){
          const base=shape.attributes[k],p=raw.attributes[k]
          const diff=Float32Array.from(base.array,(x,j)=>(p.array[j]-x)*(1-blend))
          if(!diff.every(Number.isFinite))throw Error('non-finite '+owners[0].name+' '+i+' '+k)
          shape.morphAttributes[k].push(new T.BufferAttribute(diff,3))
       }
    }
    for(const o of nodes){
       o.updateMorphTargets()
       const keys=times.map((u,i)=>Array.from({length:n-2},(_,k)=>Number(i===k+1)))
       track(o,'morphTargetInfluences',keys,seconds,times)
    }
 }
 model.pose(0)
}
