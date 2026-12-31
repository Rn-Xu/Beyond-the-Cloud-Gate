// The floor, lantern, mirror and stroke all use the same seven world
// coordinates. Nothing turns to face the camera except the tiny light spill.
import {T,PI,sin,cos,clamp,smooth,min,max,lerp,group,mesh,glow} from './base'
import {lampModel,cupFinish} from './sevencups'
import {petalMirror,padRadius} from './lotusmirror'
import {windSilk} from './skybrush'
export {padRadius}
// The rider's distance lowers the bud BEFORE activation. At the same
// threshold as the flight sensor the descent has a horizontal tangent.
// After activation the remaining height is consumed by the clock only.
// This is a visual motion: it never expands the solid or implies a keypress.
export const wickReach=3.262
export function nestCup(out,d,dy,opened,age,focus,reveal,wave){
   const bow=focus*(opened?1:1-smooth(d,wickReach,7.84))
   const settle=opened?smooth(age,0,.463):0
   const loft=(1-.527*bow)*(1-settle)
   const y=-1.607*(1-loft)+.046*wave*loft
   // Only the moving lantern needs a near-eye guard. Measuring to the old
   // wick would erase the cup just as it arrives at the brass socket.
   const range=Math.sqrt(max(0,d*d-2*y*dy+y*y))
   const strength=loft*reveal*smooth(range,.37,1.837)
   out.height=y
   out.strength=strength
   out.size=strength*(.658+.476*focus)
   out.bend=clamp((.091+.859*focus+.031*wave)*loft)
   return out
}
export function inkStars(w){
 const world=group(w.scene),silk=windSilk(w)
 const forms=[0,1,2].map(i=>i===0&&w.compact?null:{...lampModel(i),pad:petalMirror(i)})
 const low=forms[2]
 const nodes=Array.from({length:7},(_,i)=>{
    const root=group(world),{material,control}=cupFinish(w,silk.strip.material.uniforms.paint)
    const bloom=mesh(root,low.pad,material,0,-1.65)
    const star=group(root),lamp=mesh(star,low.lamp,material),foot=mesh(star,low.foot,material)
    const glitter=glow(root,w.maps.glow,0xffbf69,0,.07,0,2.412,.445)
    const disc={off:true,x:0,y:0,z:0,rx:padRadius-.022,rz:padRadius-.022,circle:true,site:-5,petal:i}
    w.floors.push(disc)
    return {i,root,bloom,control,star,foot,lamp,glitter,disc,wick:{},pos:root.position,when:-100}
 })
 world.add(silk.strip)
 function set(path){
    for(const node of nodes){
       const q=path?.[node.i*32],d=node.disc
       if(q){
          node.pos.copy(q)
          d.x=q.x;d.y=q.y-1.65;d.z=q.z
          node.when=-100
       }
       d.off=!q
    }
    if(path)silk.set(path)
    else world.visible=false
 }
 function show({t,pos,eye},stamp,active,open,growing,tone){
    const r=w.realm,j=w.journey
    world.visible=!!r.routeInk&&r.has('awaken')&&j.mode==='play'&&pos.z<113&&pos.x<-12&&pos.x>-160&&pos.z>-74
    if(!world.visible)return
    const amount=clamp(growing)
    silk.show(amount,tone,active||open<7,w.inkroad.reverse)
    for(const o of nodes){
       const d=pos.distanceTo(o.pos),k=o.i,age=t-o.when,opened=k<open
       const flash=k?nodes[k-1].when:stamp+.224
       const joy=smooth(t-flash,.014,.932)
       // A fast rider can reach the next cup while its flame is still
       // waking. Continue that same pose across the crossing.
       const focus=opened?max(joy,smooth(age,0,.297)):k===open?joy:0
       const recent=opened&&age<.502
       const f=d*(1-.482*(j.zoom||0))*(w.compact?1.164:1)
       const level=forms[f<(opened?15.79:9.34)&&!w.compact?0:f<(opened?36:22)?1:2]
       o.control.value.set(opened?focus*(1-smooth(age,.284,1.162)):focus,k+1,k,opened?age:-1)
       o.bloom.visible=opened&&age>.004
       if(o.bloom.visible){
          o.bloom.geometry=level.pad
          const step=smooth(age,0,.596)
          o.bloom.scale.setScalar(step)
          o.bloom.rotation.y=.713*k+.346*step
       }
       const a=smooth(amount*6.183-k,-.01,.165)
       const wave=sin(t*2.569+1.361*k)
       const wick=nestCup(o.wick,d,pos.y-o.pos.y,opened,age,focus,a,wave)
       const {strength:light,height:y,size:z}=wick
       o.star.visible=(!opened||recent)&&light>.003
       o.glitter.visible=o.star.visible
       if(o.star.visible){
          o.star.position.y=y
          o.star.scale.setScalar(z)
          o.star.rotation.set(.058*wave+.071,-.381*k+.193*t+.087*focus,.092*cos(.735*t+1.62*k))
          o.lamp.geometry=level.lamp
          o.lamp.morphTargetInfluences[0]=wick.bend
          o.foot.geometry=level.foot
          o.glitter.position.y=y+(.17+.414*focus)*z
          o.glitter.scale.setScalar((1.986+1.15*focus)*z)
          o.glitter.material.opacity=(.14+focus*(.447+.067*wave))*light
       }
    }
 }
 return {world,nodes,set,show,lanes:[silk.strip]}
}
