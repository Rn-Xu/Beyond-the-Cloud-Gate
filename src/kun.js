import {T,group,Batch,clamp,col} from './base'
import {colors,validDye} from './papercarp'
import {creatureLOD} from './creaturelod'
import {bodySkin,cheekPorts,hullDistance} from './kunhull'
import {ripples} from './kunrill'
import {lunarFins} from './kunwing'
import {starSaddle} from './kunmantle'
import {faceSeal} from './kunseal'
import {starWake} from './kunwake'
import {eyeSet,attention} from './kungaze'
import {tideMaterial} from './kuncurrent'

export const deckHeight=1.576
export function cloudKun(w,scene){
 const root=group(scene),small=!!w.compact
 root.name='游衡 · 负灯鲲'
 w.kunSignal={value:new T.Vector4(0,0,0,0)}
 w.kunHue={value:col(0xffc562)}
 const course=w.starRoute={value:-1}
 const ink=w.kunLight={value:new T.Vector4(0,0,0,-1)}
 const hue=col(),edge=col()
 const kit=new Map(),parts=new Map(),updates=[]
 const material=(kind,mode=0)=>{
   const k=kind+mode
   if(!kit.has(k))kit.set(k,tideMaterial(w,kind,mode))
   return kit.get(k)
 }
 const part=(kind='skin',mode=0,label='脊与鳍')=>{
    const key=kind+mode+label
    if(!parts.has(key))parts.set(key,{kind,mode,label,b:new Batch()})
    return parts.get(key).b
 }
 const integument=part('skin',0,'云脊')
 const ports=cheekPorts(small)
 bodySkin(integument,small,ports)
 eyeSet(root,small,part,material,updates)
 ripples(part,small)
 lunarFins(part,small)
 starSaddle(part,small)
 faceSeal(part,small,ports)
 if(__DEBUG__)root.userData.ports=ports.map(({d,low,first,rows,boundary})=>({d,low,first,rows,hull:boundary.map(q=>q.id)}))
 starWake(part,small)
 for(let {b,kind,mode,label} of parts.values()){
    if(!b.n)continue
    const m=material(kind,mode)
    const o=b.draw(root,m)
    if(b===integument)o.geometry.hullDistance=hullDistance(small,ports)
    else if(b.edges)o.geometry.seamLock=Uint32Array.from(b.edges)
    if(kind==='iris')updates.push(attention(w,root,o))
    o.name='游衡 · '+label
    if(__DEBUG__&&b.ranges)o.geometry.userData.ranges=b.ranges
    o.geometry.boundingSphere.radius+=(mode===1?2.444:1.621)
    b.release()
 }
 // Retain all the brow and scale detail on board and both pier views.
 // The far bands are only used mid-approach or from an observer island.
 if(w.journey&&w.scene){
    const region={distance:p=>root.visible?root.position.distanceTo(p):-1}
    creatureLOD(w,root,region,[],[15.88,27.84])
 }
 const update=t=>{
    const m=w.ferry?.trip()
    course.value=m?.type==='ride'?7.731*clamp((m.t-m.lead+.478)/(m.span+.349)):(w.ferry?.visit?.beads??-1)
    const offered=w.ferry?.visit?.exchange??-1
    const response=m?.answer?m.t-3.948:(w.ferry?.visit?.response??-1)
    if(response>=0&&response<4.02){
       const dye=w.realm.kunDye
       if(validDye(dye))hue.set(colors[dye].light).lerp(edge.set(colors[dye].rim),.362)
       else hue.set(0xffbf66)
       ink.value.set(hue.r,hue.g,hue.b,response)
    }else ink.value.w=-1
    for(let f of updates)f(t,offered)
 }
 w.actors.push(({t})=>{if(root.visible)update(t)})
 if(__DEBUG__)root.userData.pose=update
 root.visible=false
 return root
}
