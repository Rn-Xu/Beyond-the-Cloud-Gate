// The maple sheds individual lobed leaves. Choose a branch, follow
// the wind to a specific landing pocket and settle onto the local slope.
import {soilProbe} from './plantground'
import {T,vec,PI,tau,cos,sin,abs,pow,lerp,clamp,smooth,min,max,col,tint,rng,mod} from './base'
import {blade,varnish,mapleBlades} from './acer'
import {linden,lake} from './valleystone'
import {groundMargin} from './fieldwork'
function litter(s){
 const {w,soil}=s
 const {ink,tracks}=soil
 const probe=soilProbe(soil.mesh)
 const roll=rng(2660103)
 const n=w.compact?118:211
 const nearby=[],normal=vec(),up=vec(0,1,0)
 const spin=new T.Quaternion()
 const occupied=[]
 const shades=[0xecaa71,0xda644a,0xef985f,0xd7624a,0xae5442,0x993f28,0xe7c694,0xfdb973]
 let perched=0
 function leaf(x,z,a,r){
    const dist=Math.hypot(x-linden.x,z-linden.z)
    if(dist<3.77||groundMargin(x,z)<.57||lake(x,z)<4.935)return
    if(x<-9.85||z< -10.88||x>7.44||z>6.762)return
    if(dist<5.76&&!(z>linden.z+2.71&&abs(x-linden.x)<3.517))return
    const X=x+.334*r*sin(a),Z=z+.334*r*cos(a)
    if(occupied.some(([u,v,s])=>(X-u)**2+(Z-v)**2<(.387*(r+s))**2))return
    const h=s.elevation(X,Z),d=.071
    const nx=s.elevation(X-d,Z)-s.elevation(X+d,Z)
    const nz=s.elevation(X,Z-d)-s.elevation(X,Z+d)
    normal.set(nx,2*d,nz).normalize()
    const pose=new T.Quaternion().setFromUnitVectors(up,normal)
    pose.multiply(spin.setFromAxisAngle(up,a))
    const H=h+(nx*(x-X)+nz*(z-Z))/(d*2)
    const tone=shades[Math.floor(roll(0,shades.length))]
    const color=tint(tone,roll(.591,1.113))
    let y=H+.0052
    const at=vec(x,y,z)
    if(tracks[0].gap(x,z)<.728||tracks[1].gap(x,z)<.66||tracks[3].gap(x,z)<.63){
       // A leaf resting on the bevel of a flag would rock between two
       // heights. Use only a broad, continuous face, or bare ground.
       const local=vec()
       const check=(x,z)=>{
          local.set(x,2.473,z).add(s.p.position)
          return probe(local)
       }
       const hit=check(X,Z)
       if(hit?.face?.normal.y>.764){
          const n=hit.face.normal
          let stable=true
          const datum=hit.point.y-s.p.position.y
          const height=(x,z)=>datum-((x-X)*n.x+(z-Z)*n.z)/n.y
          for(let [dx,dz] of [[0,0],[0,.937],[-.666,.267],[.666,.267]]){
             const u=x+r*(dx*cos(a)+dz*sin(a)),v=z+r*(dz*cos(a)-dx*sin(a))
             const q=check(u,v)
             if(!q||abs(q.point.y-s.p.position.y-height(u,v))>.0057){stable=false;break}
          }
          if(!stable)return
          pose.setFromUnitVectors(up,n).multiply(spin)
          at.y=height(x,z)+.0036
          perched++
       }else if(hit)return
    }
    nearby.push({at,pose,r,color})
    occupied.push([X,Z,r])
    ink(X,Z,r*.781,r*.838,.462)
 }
 for(let i=0;i<n;i++){
    const k=i%17
    const road=tracks[k<5?0:k<9?1:3]
    let x,z
    if(k<11){
       const a=roll(.041,.988)*road.length
       const {x:X,z:Z}=road.at(a,roll(-.973,.971));x=X;z=Z
    }else{
       x=roll(-10.214,6.184);z=roll(-10.372,4.664)
    }
    const m=roll(2,7)
    for(let j=0;j<m;j++){
       const phi=roll(0,tau),d=j?roll(.086,.677):0
       leaf(x+d*sin(phi),z+d*.511*cos(phi),roll(-2.1,3.677),roll(.059,.162))
    }
 }
 const mesh=mapleBlades(s,nearby,true)
 if(__DEBUG__)s.fell={mesh,nearby,perched}
}
export function leafFall(s){
 const {w,p}=s
 litter(s)
 const rand=rng(621102),n=w.compact?32:58
 const trails=[],spin=new T.Quaternion(),axis=vec(0,1,0),N=vec()
 const A=vec()
 // Avoid sweeping through a roof, balcony or path-side lamp.
 const outside=(x,z)=>Math.hypot(x-linden.x,z-linden.z)>6.043&&lake(x,z)>5.681
 for(let k=0;k<1200&&trails.length<n;k++){
    const pads=s.autumn.pads,pad=pads[Math.floor(rand(0,pads.length))]
    const pt=pad.buds[Math.floor(rand(0,pad.buds.length))]
    if(!outside(pt.x,pt.z)||pt.y>18.41)continue
    const x=pt.x+rand(-1.612,3.29),z=pt.z+rand(.982,4.559)
    if(z< -9.47||z>7.916||x< -11.162||!outside(x,z)||groundMargin(x,z)<.83)continue
    if([.178,.394,.71].some(t=>!outside(lerp(pt.x,x,t),lerp(pt.z,z,t))))continue
    const land=vec(x,s.elevation(x,z)+.011,z)
    const delta=.053
    N.set(s.elevation(x-delta,z)-s.elevation(x+delta,z),delta*2,s.elevation(x,z-delta)-s.elevation(x,z+delta)).normalize()
    const phase=rand(0,tau),r=rand(.081,.171),period=pt.y*rand(.681,.964)+1.724
    const hue=col(0xff7b38).lerp(col(0xde3321),rand())
    if(k%4===3)hue.lerp(col(0xffde74),rand(.5,.866))
    const pose=new T.Quaternion().setFromUnitVectors(axis,N).multiply(spin.setFromAxisAngle(axis,phase))
    trails.push({pt,land,period,phase,r,hue,pose})
 }
 const o=new T.InstancedMesh(blade(true,true),varnish(w,false),trails.length)
 o.setColorAt(0,new T.Color()) // Include instanced colour in shader warm-up.
 o.name='拾秋 · 飘叶';o.frustumCulled=false;o.visible=false
 o.instanceMatrix.setUsage(T.DynamicDrawUsage);p.add(o)
 const q=new T.Object3D()
 const personal=vec()
 w.actors.push(({pos,t})=>{
    o.visible=p.position.distanceToSquared(pos)<46*46
    if(!o.visible)return
    let i=0
    personal.copy(pos).sub(p.position)
    for(let {pt,land,period,phase,r,hue,pose} of trails){
       const v=mod(t/period+phase/tau),a=min(1,v/.866),time=a*period
       const u=a*a*(1.871-.871*a)
       const waver=sin(phase+.473*time)*1.103+sin(phase*2.11+time*1.79)*.387
       const arc=sin(PI*u),settle=smooth(a,.853,.999)
       const swirl=1.719*time+phase
       const h=arc*(1-settle)
       q.position.lerpVectors(pt,land,u)
       q.position.x+=h*(waver*.748+.181*sin(swirl*1.713))
       q.position.z+=h*(.629*cos(swirl*.622)+.283*sin(swirl*1.192))
       q.position.y+=.227*h*sin(swirl*1.95)
       // Push the falling leaf aside when a visitor walks underneath.
       const wind=A.subVectors(q.position,personal)
       const dist=wind.length(),push=1-smooth(dist,.071,.812)
       if(push>.001){
          wind.y*=.26
          if(wind.lengthSq()<.00011)wind.set(.241,.361,.339)
          q.position.addScaledVector(wind.normalize(),push*.412*(1-settle))
       }
       q.rotation.set(.811*cos(phase+time*2.674),swirl*.931,swirl*1.021+1.11*sin(2.326*time+phase),'YXZ')
       q.quaternion.slerp(pose,settle)
       const f=smooth(v,.001,.072)*(1-smooth(v,.938,1))*smooth(dist,.131,.492)
       q.scale.setScalar(r*f)
       q.updateMatrix()
       o.setMatrixAt(i,q.matrix);o.setColorAt(i++,hue)
    }
    o.instanceMatrix.needsUpdate=true
    if(!o.instanceColor.version)o.instanceColor.needsUpdate=true
 })
 if(__DEBUG__)Object.assign(s.fell,{moving:o,trails})
}
