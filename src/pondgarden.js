import {T,PI,tau,sin,cos,hypot,abs,max,min,clamp,damp,smooth,vec,col,Batch,mesh,WHITE} from './base'
import {bed} from './basin'
import {foliage,bowls} from './lotusplan'
import {lotusLeaf} from './padvein'
import {seedPod,lotusBowl} from './lotusbowl'
import {lotusLustre} from './silkpond'
const surface=.109
export function padData(){
 const all=[]
 const raw=foliage.concat(bowls)
 for(let [i,[x,z,r,seed,k=0,lip=0]] of raw.entries()){
    const angle=2.813*i+.719*seed
    const rootY=bed(2,x,z)
    const y=surface+(k===0?.0083:lip)
    const stroke=k===1?r*1.033:k>1?r*.591:r*1.079
    const salt=.7+.221*sin(i*1.52)
    const startX=x+.076*sin(i*3.95),startZ=z+.077*cos(i*2.72)
    const low=bed(2,startX,startZ)-.106
    const endY=k?y+.031*r:y+.012*r
    const trace=[]
    for(let j=0;j<=9;j++){
       const t=j/9,amount=Math.min(.166,(y-rootY)*.138)
       trace.push([startX+(x-startX)*t+amount*sin(PI*t)*cos(angle+2.972*t),
          low+(endY-low)*t,
          startZ+(z-startZ)*t+amount*sin(PI*t)*sin(angle+3.573*t)])
    }
    const growth={i,x,z,r,seed,k,lip,angle,rootY,y,tag:(k===3?1:k)*10+(k===2?0:seed),stroke,salt,trace,low,endY,
       tip:k?.021:.014,foot:k?.042:.019,dx:0,dz:0}
    all.push(growth)
 }
 for(const a of all){
    let gap=.451
    for(const b of all)if(a!==b){
       const pad=Math.hypot(a.x-b.x,a.z-b.z)-a.stroke-b.stroke
       gap=Math.min(gap,pad)
    }
    a.limit=clamp(.407*gap,0,.128)
 }
 return all
}
function stems(s,all,material){
 const b=new Batch()
 for(let a of all){
    const R=Math.pow(a.r,.636)
    const x=b.n
    b.tube(a.k?0x557037:0x44613e,a.trace,a.foot*R,s.w.compact?14:24,s.w.compact?6:10,a.tip*R,8)
    for(let i=x;i<b.n;i++){
       const h=(b.a[3*i+1]-a.low)/(a.endY-a.low)
       const shade=.579+.391*h+.079*cos(i*5.412)+.093*sin(h*18.71+a.angle)
       b.c[i*3]*=shade+.046
       b.c[i*3+1]*=shade+.096
       b.c[i*3+2]*=shade-.126
    }
    a.from=x;a.to=b.n
 }
 const g=b.geo(),attr=g.attributes.position,still=attr.array.slice(),o=mesh(s.p,g,material)
 attr.setUsage(T.DynamicDrawUsage)
 o.name='入泥 · 藕梗'
 g.boundingSphere.radius+=.21
 let changed=false
 function step(a){
    const {dx,dz,from,to}=a
    if(abs((a.ux||0)-dx)+abs((a.uz||0)-dz)<.000046)return
    changed=true;a.ux=dx;a.uz=dz
    for(let j=from*3;j<to*3;j+=3){
       const t=smooth(still[j+1],a.low,a.endY-.003)
       attr.array[j]=still[j]+dx*t;attr.array[j+2]=still[j+2]+dz*t
    }
 }
 function commit(){
    if(changed){attr.needsUpdate=true;changed=false}
 }
 return {step,commit,o}
}
export function padPose(a,t,night,wake=0){
 const {k,angle,salt,i}=a
 const pulse=sin(t*(.511+salt*.504)+angle)
 const drift=.783*cos(.83*t+2.314*angle)+.217*sin(t*1.73+angle*.334)
 const fold=k===3?.917+.038*pulse:k===1?.014+.706*smooth(night,.088,.964)+.009*drift:0
 const wind=k?.046:.0063
 const yaw=angle+.061*pulse
 let rx=wind*(drift+.281*sin(.734*t+angle)+wake)
 let rz=wind*(pulse-.383*cos(.81*t+3.6*angle))
 if(k>1){rx+=.093*sin(angle);rz+=.192*cos(angle)}
 return {fold,rx,rz,yaw}
}
export function garden(w,s){
 const material=lotusLustre(w)
 const all=padData(),holders=new Map()
 const stalk=stems(s,all,material)
 const timing=new T.Euler(0,0,0,'YXZ'),dummy=new T.Object3D(),key={morphTargetInfluences:[0]}
 const kinds=['荷叶','莲盏','莲房','含苞']
 for(const a of all){
    let slot=holders.get(a.tag)
    if(!slot){
       const pieces=[0,1,2].map(level=>a.k===0?lotusLeaf(a.seed,level):a.k===2?seedPod(a.seed,level):lotusBowl(a.seed,level))
       slot={list:[],pieces}
       holders.set(a.tag,slot)
    }
    slot.list.push(a)
    a.sphere=new T.Sphere(vec(s.data.x+a.x,s.data.y+a.y,s.data.z+a.z),a.r*1.192+a.limit)
    a.level=2
 }
 for(let [tag,slot] of holders){
    const {list,pieces}=slot
    const sample=list[0],morph=sample.k===1||sample.k===3
    const groups=pieces.map((g,n)=>{
       const o=new T.InstancedMesh(g,material,list.length)
       if(morph)o.setMorphAt(0,key)
       o.name='莲江 · '+kinds[sample.k]+' '+sample.seed+' · '+n
       o.instanceMatrix.setUsage(T.DynamicDrawUsage)
       o.frustumCulled=o.visible=false
       s.p.add(o)
       return o
    })
    ;(w.closeSprays??=[]).push(view=>{
       for(let o of groups)o.count=0
       const lens=(w.compact?.797:1)*(1+(w.journey?.zoom||0)*.346)
       for(let a of list){
          const d=a.sphere.center.distanceToSquared(view.center)
          if(d>41**2||!view.sphere(a.sphere))continue
          const ds=d/(lens*lens)
          const screen=(a.k?1.171:1.003)*(.643+1.257*a.r)
          const band=ds/(screen*screen)
          const tier=band<(a.level===0?7.184:5.445)?0:band<(a.level===2?58:73)?1:2
          a.level=tier
          const o=groups[tier],i=o.count++
          dummy.position.set(a.x+a.dx,a.y,a.z+a.dz)
          dummy.quaternion.setFromEuler(timing.set(a.rx,a.yaw,a.rz))
          dummy.scale.setScalar(a.r)
          dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix)
          if(morph){key.morphTargetInfluences[0]=a.fold;o.setMorphAt(i,key)}
       }
       for(let o of groups){
          o.visible=o.count>0
          if(o.visible){
             o.instanceMatrix.needsUpdate=true
             if(morph)o.morphTexture.needsUpdate=true
          }
       }
    })
    slot.groups=groups
 }
 let last=-1
 function move({pos,t,velocity}){
    const d=pos.distanceToSquared(s.p.position)
    stalk.o.visible=d<45**2
    if(d>55**2)return
    const dt=clamp(t-last,0,.21)
    last=t
    const low=w.journey.bathing?.id===2&&!w.journey.fly
    const px=pos.x-s.data.x,pz=pos.z-s.data.z
    for(let a of all){
       const x=a.x-px,z=a.z-pz,dist=hypot(x,z)
       const awake=low?1-smooth(dist,.174,.679+a.r):0
       const push=a.limit*awake/max(.061,dist)
       a.dx=damp(a.dx,x*push,6.1,dt);a.dz=damp(a.dz,z*push,6.1,dt)
       const c=padPose(a,t,w.dark.value,awake*clamp(velocity||0))
       Object.assign(a,c)
       stalk.step(a)
    }
    stalk.commit()
 }
 w.actors.push(move)
 if(__DEBUG__)w.botanical={all,holders,stalk,move}
}
