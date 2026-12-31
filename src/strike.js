import {T,PI,tau,sin,cos,abs,smooth,clamp,lerp,min,max,group,mesh,vec,WHITE,col,flat,glow,lit,tint,Batch,surface,rng} from './base'
import {clothKit} from './anvilcraft'
import {bladesmith} from './bladesmith'
import {anvil} from './emberanvil'

export function strike(){
 const kit=clothKit(),hand=bladesmith(kit),{root}=hand
 const die=anvil(root,kit)
 return {...hand,die}
}

export const impactPeriod=5.716
// One full wind-up and two lighter blows. The last phase is purposely
// asymmetric. Release decelerates and the return stroke gains speed.
// Zero height always means exact contact at the face, never overshoot.
export function blows(time,working=false){
 const period=working?3.89:impactPeriod
 const t=time-period*Math.floor(time/period)
 const points=working?[.913,1.816,2.841]:[1.292,2.285,3.242]
 const phase=t<points[0]?-1:t<points[1]?0:t<points[2]?1:2
 const index=phase<0?2:phase
 const age=t-points[index]+(phase<0?period:0)
 const span=index===2?period+points[0]-points[2]:points[index+1]-points[index]
 const wait=index===2?(working?.39:1.592):0
 const busy=smooth(age,wait+.018,wait+.127)
 const v=clamp((age-wait-.056)/(span-wait-.056))
 const lift=v<.621?smooth(v,0,.621):1-((v-.621)/.379)**1.766
 const strength=[.661,.691,1][index]
 const recoil=.043*sin(PI*clamp(age/.169))*(1-smooth(age,0,.194))
 const rise=clamp(strength*lift+recoil)
 const pause=index===2?smooth(age,.12,.47)*(1-smooth(age,wait,wait+.367)):0
 const offset=[-19,11,0]
 const where=lerp(offset[index],offset[(index+1)%3],smooth(v,.092,.786))
 return {height:rise,pause,index,age,where,period,t,phase}
}
function fireflies(parent){
 const rand=rng(923708),N=73,tmp=new T.Object3D()
 const sprite=new T.InstancedMesh(new T.OctahedronGeometry(1),flat(0xffffff,{transparent:true,blending:T.AdditiveBlending,depthWrite:false}),N)
 sprite.name='锤下火星';sprite.frustumCulled=false
 parent.add(sprite)
 const items=Array.from({length:N},(_,i)=>{
    const a=rand(-1.827,1.827),speed=rand(.339,1.978)
    sprite.setColorAt(i,col([0xff4d09,0xffdd62,0xffb837,0xfffb9a][i%4]))
    return {x:speed*sin(a),y:rand(.69,2.741),z:speed*cos(a),r:rand(.0026,.0086),span:rand(.125,.471),lag:rand(.002,.042)}
 })
 const velocity=vec(),Y=vec(0,1,0)
 return (age,offset)=>{
   sprite.visible=age<.525
   if(!sprite.visible)return
   for(let i=0;i<N;i++){
      const {x,y,z,r,span,lag}=items[i]
      const t=clamp(age-lag,0,span)
      const R=age>lag?r*(1-smooth(t,span*.267,span)):0
      tmp.position.set((offset-48)*.001+x*t,.919+y*t-5.146*t*t,.711+z*t)
      velocity.set(x,y-10.292*t,z).normalize()
      tmp.quaternion.setFromUnitVectors(Y,velocity)
      tmp.scale.set(R,R*4.13,R)
      tmp.updateMatrix();sprite.setMatrixAt(i,tmp.matrix)
   }
   sprite.instanceMatrix.needsUpdate=true
 }
}
// Local hot metal contributes only to this rig's surfaces. No global
// point light, extra passes or varying light counts in other islands.
function thermal(rig,center,heat){
 const seen=new Set()
 rig.root.traverse(o=>{
   const m=o.material
   if(!m?.isMeshPhongMaterial||seen.has(m)||m===rig.die.m)return
   seen.add(m)
   const prior=m.onBeforeCompile,key=m.customProgramCacheKey()
   m.customProgramCacheKey=()=>key+'-on-anvil'
   m.onBeforeCompile=function(s,r){
      prior.call(this,s,r)
      s.uniforms.ironPosition={value:center}
      s.uniforms.ironHeat=heat
      s.vertexShader='varying vec3 smithGlobal;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nsmithGlobal=(modelMatrix*vec4(transformed,1.)).xyz;')
      s.fragmentShader='varying vec3 smithGlobal;uniform vec3 ironPosition;uniform float ironHeat;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 toGlow=ironPosition-smithGlobal;
        float intensity=1.0/(1.0+8.7*dot(toGlow,toGlow));
        vec3 Nlocal=normalize((vec4(normal,0.0)*viewMatrix).xyz);
        float radius=.126+.874*max(0.0,dot(Nlocal,normalize(toGlow)));
        outgoingLight=outgoingLight*(.789+.161*smoothstep(.2,1.81,length(toGlow)));
        outgoingLight+=(diffuseColor.rgb+.146)*vec3(2.74,.74,.083)*ironHeat*intensity*radius;
        #include <opaque_fragment>
      `)
   }
 })
}
export function bladeside(s,x=0,y=.128,z=1.441){
 const {w,p}=s,rig=strike(),{root,die}=rig
 const hang=group(p,x,y,z)
 hang.name='九炼 · 晏铁'
 hang.add(root);root.scale.setScalar(.001)
 const point=vec()
 const origin=hang.getWorldPosition(vec())
 const at=origin.clone().add(vec(-.042,.91,.711))
 const pulse=glow(hang,w.maps.glow,0xff5409,-.043,.911,.719,.761,.472)
 const under=glow(hang,w.maps.glow,0xff7419,0,.354,.951,.574,.415)
 const sprout=fireflies(hang)
 const heat={value:1}
 thermal(rig,at,heat)
 w.masonry.push(die.iron)
 const bounds=new T.Box3(origin.clone().add(vec(-.789,-.128,-.429)),origin.clone().add(vec(.732,2.256,1.093)))
 ;(w.performers??=[]).push({o:hang,bounds})
 const result={model:rig,origin,at,s,hang,heat,speaking:-25,start:-100}
 const contacts=[],probe={kind:'smith',x:origin.x,y:origin.y,z:origin.z}
 const add=(x,y,z,r)=>contacts.push([x*.001+origin.x,y*.001+origin.y,z*.001+origin.z,r*.001])
 const A=vec()
 function envelope(){
    contacts.length=0
    for(let i of [-1,1]){
       add(i*172,669,i*64,197)
       add(i*224,382,i*92,136)
    }
    for(let P of [rig.left,rig.right]){
       const {shoulder,elbow,wrist,tool}=P
       add(shoulder.x,shoulder.y,shoulder.z,117)
       A.lerpVectors(shoulder,elbow,.52)
       add(A.x,A.y,A.z,113)
       add(elbow.x,elbow.y,elbow.z,85)
       A.lerpVectors(elbow,wrist,.5)
       add(A.x,A.y,A.z,77)
       add(wrist.x,wrist.y,wrist.z,54)
       const {position,quaternion}=tool.p
       add(position.x,position.y,position.z,65)
       if(P===rig.left)for(let k of [169,307,404]){
          A.set(0,-8,k).applyQuaternion(quaternion).add(position)
          add(A.x,A.y,A.z,k>300?123:32)
       }
    }
    const {body,face}=rig
    for(let v of [50,219,392,513,658]){
       A.set(0,v,v>590?82:42).applyQuaternion(body.quaternion).add(body.position)
       add(A.x,A.y,A.z,v>590?113:222)
    }
    for(let v of [-61,80,159]){
       A.set(0,v,0).applyQuaternion(face.root.quaternion).add(face.root.position).applyQuaternion(body.quaternion).add(body.position)
       add(A.x,A.y,A.z,v>150?84:134)
    }
 }
 function touch(x,y,z,walk){
    if(abs(x-origin.x)>.992||abs(z-origin.z) >1.608||y-origin.y>3.57||y-origin.y<.05)return
    for(let [X,Y,Z,R] of contacts){
       const h=max(0,Y-y,y-(walk?1.072:1.119)-Y)
       if((x-X)**2+(z-Z)**2+h*h<(R+(walk?.194:.223))**2)return probe
    }
 }
 let previous=-99,recent=-21,seen=-100
 const state={phase:null}
 function animate(t,pos,changed=false){
    const dist=pos.distanceToSquared(origin)
    hang.visible=dist<32**2&&(pos.y<origin.y+14.8||dist<24**2)
    if(!hang.visible||!changed&&Math.abs(t-seen)<1e-7)return
    seen=t
    const working=t>=result.start&&t-result.start<3.891
    const q=blows(working?t-result.start:t,working)
    const greet=(1-smooth(dist,2.1,14))*smooth(pos.z-origin.z,-.12,.61)
    const talk=smooth(t-result.speaking,0,.351)*(1-smooth(t-result.speaking,2.77,3.46))
    point.copy(pos).sub(origin)
    const focus=max(talk,q.pause*greet)
    const a=clamp(Math.atan2(point.x,point.z)/.824,-1,1)*focus
    const u=clamp((point.y-1.596)*1.813,-1,1)*focus
    // Fade into and out of a commissioned cycle while the hammer is
    // between contacts. The three authored impact times stay exact.
    if(working){
       const k=smooth(q.t,0,.243)*(1-smooth(q.t,3.497,3.887))
       if(k<1){
          const idle=blows(t,false)
          q.height=lerp(idle.height,q.height,k);q.where=lerp(idle.where,q.where,k)
       }
    }
    rig.pose(t,a,u,talk,1-focus*(1-q.height),q.height,q.where)
    sprout(q.age,q.where)
    heat.value=(working?1.234:.801)+1.091*(1-smooth(q.age,.018,.47))
    die.m.emissiveIntensity=heat.value
    pulse.material.opacity=.392*heat.value
    under.material.opacity=.533+.079*cos(t*6.1)
    state.phase=q
    if(!changed&&dist<9.71**2&&previous>q.age&&q.age<.087&&t-recent>.34&&w.journey?.mode==='play'){
       w.sound?.event('strike',at)
       recent=t
    }
    previous=q.age
    envelope()
 }
 w.actors.push(({t,pos})=>animate(t,pos))
 ;(w.movingParts??=[]).push({update:(pos,dt,jump)=>{
   if(w.journey&&pos.distanceToSquared(origin)<6.1)animate(w.journey.t,pos,jump)
 }})
 envelope()
 return Object.assign(result,{test:touch,state,animate})
}
