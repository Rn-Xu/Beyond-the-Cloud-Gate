import {T,PI,half,tau,sin,cos,sqrt,abs,hypot,smooth,min,max,lerp,clamp,vec,mesh,group} from './base'
import {damascene} from './handcast'
import {centerH,celestialFoot} from './meridianbase'
import {longitude,latitude,compassRose} from './orbitwheel'
import {heavenStone} from './jadepole'

// Dynamic hoops use a series of overlapping narrow rounded probes. The
// instrument stops at a visitor, and resumes from that angle after they
// pass. Nobody is moved to make room for a swinging decorative mesh.
function bearings(a,b,c,center){
 const list=[]
 for(let [node,r,thickness,n] of [[a,.854,.084,58],[b,.706,.076,52],[c,.261,.103,25]]){
    for(let i=0;i<n;i++){
       const t=tau*i/n
       list.push({node,p:vec(r*sin(t),r*cos(t),0),q:vec(),r:thickness})
    }
 }
 for(let j=0;j<8;j++){
    const t=j*tau/8,end=j%2?.451:j%4?.561:.613
    for(let k=0;k<5;k++){
       const d=lerp(.342,end,k/4)
       list.push({node:c,p:vec(d*sin(t),d*cos(t),0),q:vec(),r:.081-.011*k})
    }
 }
 const hit={kind:'wheel',x:0,y:0,z:0}
 function fill(){
    c.updateWorldMatrix(true,false)
    for(let {p,q,node} of list)q.copy(p).applyMatrix4(node.matrixWorld)
 }
 function test(x,y,z,walk=false,pad=0){
    if(abs(x-center.x)>1.35||abs(z-center.z)>1.35||abs(y-center.y-.681)>2.071)return null
    const rad=(walk?.184:.228)+pad
    for(let {q,r} of list){
       const dx=x-q.x,dz=z-q.z,dy=clamp(q.y,y-1.452,y)-q.y
       if(dx*dx+dz*dz+dy*dy<(r+rad)**2){
          hit.x=q.x;hit.y=q.y;hit.z=q.z;return hit
       }
    }
    return null
 }
 function limit(eye,rays,n,current){
    if(eye.distanceToSquared(center)>4.2*4.2)return current
    for(let {q,r} of list){
       const dx=q.x-eye.x,dy=q.y-eye.y,dz=q.z-eye.z
       const k=dx*dx+dy*dy+dz*dz-(r+.045)**2
       if(k<.000001)continue
       for(let j=0;j<n;j++){
          const v=rays[j],dot=dx*v.x+dy*v.y+dz*v.z
          if(dot<=0)continue
          const det=dot*dot-v.lengthSq()*k
          if(det<0)continue
          const t=k/(dot+sqrt(det))
          if(t<current)current=t
       }
    }
    return current
 }
 return {test,fill,limit}
}
export function dialMotion(w,s,x,y,z){
 const {p,solid}=s
 const root=group(p,x,y,z);root.name='天枢衡 · 子午双环';root.rotation.y=-half
 const tone={value:.12},material=damascene(w,tone,.826),sets=[]
 function part(parent,fn,name){
    const detail=fn(false),lod=fn(true)
    const node=mesh(parent,lod,material)
    node.name=name;sets.push({node,detail,lod})
    return node
 }
 const foot=part(root,celestialFoot,'月牙承 · 錾花须弥座')
 // The collision snapshot is built from the fluted structural mesh.
 w.masonry.push(foot)
 solid(x,y+centerH-.223,z,.17,.446,.22,true)
 s.b.contact(x,y+.038,z,1.942,1.861,.869)
 const east=part(root,longitude,'百二十刻 · 赤道环')
 east.position.y=centerH
 const pole=part(east,latitude,'二十四候 · 子午环')
 const star=w.polarStar=part(pole,compassRose,'太一 · 八芒斗杓')
 const eye=heavenStone(w,star,material,tone)
 const center=root.localToWorld(vec(0,centerH,0))
 const safe=bearings(east,pole,star,center)
 let close=false,last=-100,longitudeX=.158,latitudeY=-.548,core=.078
 const pose=(x,y,k)=>{
    east.rotation.x=x;pole.rotation.y=y
    star.rotation.y=k-y
    safe.fill()
 }
 pose(.158,-.548,.078)
 function update(pos,dt,jump){
    const j=w.journey
    if(!j)return
    const t=j.t,r=w.realm,awake=!!r&&j.saved.has(3)
    const age=awake?r.elapsed('star'):-1
    if(center.distanceToSquared(pos)>69**2||!jump&&last===t)return
    const u=jump||last<0||last>t||t-last>.291?1:1-Math.exp(-min(.058,t-last)*10.317)
    const v=smooth(age,.163,3.81)
    const a=smooth(age,.271,1.768)*(1-smooth(age,1.818,4.426))
    const x=lerp(longitudeX,.081+.184*sin(t*.493)+.763*a+.142*v,u)
    const y=lerp(latitudeY,-.466+.31*sin(t*.533)+1.289*v+.538*a,u)
    const k=lerp(core,.183*sin(t*.771)+.097*v-.318*a,u)
    last=t;pose(x,y,k)
    if(!jump&&safe.test(pos.x,pos.y,pos.z,!j.fly,.018)){pose(longitudeX,latitudeY,core);return}
    longitudeX=x;latitudeY=y;core=k
 }
 ;(w.movingParts??=[]).push({update})
 function tick(t,pos,age,awake){
    const d=pos.distanceToSquared(center)
    root.visible=d<69**2
    if(!root.visible)return
    update(pos,.016,false)
    const near=d<(close?117:81)*(w.compact?.521:1)
    if(close!==near){
       close=near
       for(let {node,detail,lod} of sets)node.geometry=close?detail:lod
    }
    const light=awake?smooth(age,.039,1.436)*(1-smooth(age,2.002,3.571)):0
    tone.value=.067+.613*light+.136*w.dark.value
    eye.pulse(t,!close,light,age,awake,d)
 }
 function point(out,k){return star.localToWorld(out.copy(eye.atoms[k]))}
 return w.instrument={root,east,pole,star,eye,center,foot,point,tick,update,test:safe.test,limit:safe.limit,sets}
}
