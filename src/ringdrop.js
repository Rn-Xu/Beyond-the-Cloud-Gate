// A short, constrained pendulum mounted at the actual upper contact of the
// ring. Only the vertices between its collars are dirty. No extra draw call.
import {T,abs,min,max,clamp,sin,cos,exp,vec} from './base'
import {turnedIndex,grid,registerRange} from './distance'

export function hangRing(w,m,range){
 const o=m.o,g=o.geometry,{position:P,normal:N}=g.attributes
 const {x,y,root,begin,end,snout,link}=range
 const u=begin*3,length=(end-begin)*3
 const rest=P.array.slice(u,u+length),normal=N.array.slice(u,u+length)
 let angle=0,speed=0,oldAngle=0
 // A single shared vertex store all the way to the horizon.
 P.setUsage(T.DynamicDrawUsage);N.setUsage(T.DynamicDrawUsage)
 const project=()=>{
   if(oldAngle===angle)return
   const c=cos(angle),s=sin(angle),a=P.array,b=N.array
   for(let j=0;j<length;j+=3){
      const X=rest[j]-x,Y=rest[j+1]-y,v=j+u
      a[v]=x+X*c-Y*s;a[v+1]=y+X*s+Y*c
      b[v]=normal[j]*c-normal[j+1]*s;b[v+1]=normal[j]*s+normal[j+1]*c
   }
   for(const src of [P,N]){
      src.clearUpdateRanges();src.addUpdateRange(u,length);src.needsUpdate=true
   }
   oldAngle=angle
 }
 const forward=m.update
 let lastVelocity=0
 m.update=(pos,dt,reset)=>{
    const before=o.position.x
    forward(pos,dt,reset)
    if(reset){angle=speed=lastVelocity=0;project();return}
    if(dt<.00001)return
    const velocity=(o.position.x-before)/dt
    if(!speed&&!angle&&!lastVelocity&&!velocity)return
    // The brass lock plate catches the swing. Tangential impulse includes
    // the mass of the heavy pendant, with strong damping at the contact.
    const impulse=clamp(velocity-lastVelocity,-3.8,3.8)
    lastVelocity=velocity
    speed=clamp(speed-impulse*.396,-2.181,2.181)
    const steps=Math.max(1,Math.ceil(dt*120)),step=dt/steps
    for(let i=0;i<steps;i++){
        speed=(speed-86.2*sin(angle)*step)*exp(-6.43*step)
        angle+=speed*step
        if(abs(angle)>.118){
           angle=clamp(angle,-.118,.118)
           speed*=-.117
        }
    }
    if(abs(speed)<.00042&&abs(angle)<.00024)angle=speed=0
    project()
 }
 if(__DEBUG__)m.pendant={get angle(){return angle},range,set(a){angle=a;project()}}
 // Let the expensive chiselling fall away only after its ridges are
 // individually subpixel. The lobed plate, knob and hanging hoop remain.
 const bound=vec(),sphere={distance(c){
    bound.set(x,1.257,0).applyMatrix4(o.matrixWorld)
    return c.distanceTo(bound)
 }}
 const total=P.count
 for(let k=0;k<3;k++){
   const map=turnedIndex(g,Uint32Array.from({length:total},(_,i)=>i),k===0)
   for(const [a,n,t,type] of g.parametric){
     if(type!=='sheet'||a<root)continue
     const hoop=a===begin,round=a===root
     const scale=[.686,.444,.241][k]
     const seg=max(hoop?12:round?16:7,Math.round(n*scale))
     const rows=round?t:max(hoop?5:4,Math.round(t*scale))
     if(n>=10&&t>=5)grid(map,a,n,t,min(n,seg),min(t,rows))
   }
   if(k===2){
      map.fill(snout,snout,link)
      map.fill(end,end,total)
   }
   registerRange(w,o,map,sphere,[3.77,8.649,18.56][k],.989)
 }
}
