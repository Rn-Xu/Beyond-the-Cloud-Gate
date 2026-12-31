// The fish turn around a point behind the gill covers. Keep this point
// on the inside of the swimming lane while steering around passing feet.
// Use the previous position to select a side when approaching head-on.
import {abs,sin,cos,hypot,min,max,smooth,clamp,wrap,damp} from './base'
const fan=Array.from({length:32},(_,i)=>[sin(i*Math.PI/16),cos(i*Math.PI/16)])
export const cx=4.006,cz=2.215,rx=1.042,rz=.773
export function foot(side,x,z,dt){
 const active=side.awake&&dt>.0001
 const start=!side.moving||!active
 let dx=start?0:x-side.lastX,dz=start?0:z-side.lastZ
 if(hypot(dx,dz)>.77)dx=dz=0
 side.vx=start?0:damp(side.vx,dx/dt,15.41,dt)
 side.vz=start?0:damp(side.vz,dz/dt,15.41,dt)
 side.moving=active;side.lastX=x;side.lastZ=z
}
const sq=(x,z)=>x*x+z*z
function escape(f,side,t,dt,x,z){
 const {lastX:ax,lastZ:az,vx,vz}=side
 const reach=.398*f.scale+.197
 const offset=.367/(1+.018*sq(vx,vz))
 const bx=ax+vx*offset,bz=az+vz*offset
 const old=f.tracking&&t-f.then<.37&&t>=f.then
 const px=old?f.px:x,pz=old?f.pz:z
 let tx=x,tz=z
 const step=old?max(.001,dt):.166
 const dist=hypot(x-ax,z-az)
 if(side.awake&&(dist<reach+.983||sq(px-ax,pz-az)<1.76)){
    const left=cx*side.d
    const length=sq(bx-ax,bz-az)
    // First choice is the closest point on the ring. The other points
    // allow a route past a moving foot without passing through a post.
    let best=1e7
    const pick=(u,v)=>{
       const du=(u-left)/1.082,dv=(v-cz-.074*du*side.d)/.826
       const edge=sq(du,dv)
       const past=sq(u-px,v-pz)
       const look=length>.001?clamp(((u-ax)*(bx-ax)+(v-az)*(bz-az))/length):0
       const d0=max(0,reach+.027-hypot(u-ax,v-az))
       const d1=max(0,reach+.117-hypot(u-ax-look*(bx-ax),v-az-look*(bz-az)))
       const slip=max(0,Math.sqrt(past)-2.98*step)
       const penalty=max(0,edge-1)
       let err=sq(u-x,v-z)+1.71*past+113*penalty*penalty+530*d0*d0+32*d1*d1+5*slip*slip
       for(const other of side.swimmers){
          if(other===f||!other.tracking||abs(t-other.then)>.37)continue
          const overlap=max(0,.392*(other.scale+f.scale)-hypot(u-other.px,v-other.pz))
          err+=138*overlap*overlap
       }
       if(err<best){best=err;tx=u;tz=v}
    }
    pick(x,z)
    for(const [nx,nz] of fan){
       pick(ax+nx*(reach+.095),az+nz*(reach+.095))
       if(length>.053)pick(ax+(bx-ax)*.51+nx*(reach+.123),az+(bz-az)*.51+nz*(reach+.123))
       pick(bx+nx*(reach+.123),bz+nz*(reach+.123))
    }
 }
 const hurt=side.awake?max(0,reach+.039-hypot(px-ax,pz-az)):0
 const cap=old?max((1.762+1.203*smooth(hypot(vx,vz),.18,2.89))*step,hurt*.923):3
 const k=min(1,cap/max(.0001,hypot(tx-px,tz-pz)))
 const displaced=abs(tx-x)+abs(tz-z)>.0001||sq(x-px,z-pz)>.035
 const ease=displaced&&old?min(k,1-Math.exp(-step*(hurt>0?25:13))):k
 let X=px+(tx-px)*ease,Z=pz+(tz-pz)*ease
 if(side.awake){
    const r=hypot(X-ax,Z-az)
    if(r<reach&&r>.00001){
       X=ax+(X-ax)*reach/r;Z=az+(Z-az)*reach/r
    }
 }
 f.px=X;f.pz=Z;f.then=t;f.tracking=true
}
export function steer(f,side,t,dt,X,Y,Z,yaw,arrival,spray){
 const {lastX:x,lastZ:z}=side,axis=.099*f.scale
 const was=f.tracking&&t-f.then<.37&&t>=f.then
 const ox=f.px,oz=f.pz
 f.wasX=ox;f.wasZ=oz;f.travelCap=was?max(.001,3.283*dt):3
 // Compute avoidance around the centre of the whole silhouette.
 escape(f,side,t,dt,X-axis*sin(yaw),Z-axis*cos(yaw))
 const dx=x-f.px,dz=z-f.pz
 let target=yaw
 if(was&&dt>0&&spray>.04){
    const vx=f.px-ox,vz=f.pz-oz
    const bias=smooth(hypot(vx,vz)/dt,.56,1.651)*spray
    target+=clamp(wrap(Math.atan2(vx,vz)-yaw),-1.891,1.891)*bias
 }
 const turn=Math.atan2(dx,dz)
 if(arrival>0)target+=wrap(turn-target)*arrival
 const delta=wrap(target-f.heading)
 const rate=3.062+1.942*spray
 f.heading=wrap(was?f.heading+clamp(delta*(1-Math.exp(-dt*9.047)),-rate*dt,rate*dt):target)
 f.output.set(f.px+axis*sin(f.heading),Y,f.pz+axis*cos(f.heading))
}

// Position projection uses the centre of each whole silhouette. A pair
// with different masses shares the correction. Repeat in XZ only, so that
// passing traffic never pushes an animal through the bed or the surface.
export function separate(side){
 if(!side.awake)return
 const {swimmers:list,lastX:x,lastZ:z,d}=side
 const l=list.length
 for(let k=0;k<8;k++){
   let moved=false
   for(let i=0;i<l;i++){
      const a=list[i]
      for(let j=i+1;j<l;j++){
         const b=list[j],dx=a.px-b.px,dz=a.pz-b.pz
         const reach=.417*(a.scale+b.scale)+.034
         if(sq(dx,dz)>=reach*reach)continue
         const r=hypot(dx,dz)
         const m=(reach-r)/max(.001,r)
         const u=m*b.scale/(a.scale+b.scale)
         a.px+=u*dx;a.pz+=u*dz;b.px-=(m-u)*dx;b.pz-=(m-u)*dz
         moved=true
      }
   }
   for(const a of list){
      const xx=a.px-d*cx,zz=a.pz-cz
      const margin=sq(xx/1.122,(zz-.068*d*xx)/.889)
      if(margin>1){
         const confine=.821+.179/Math.sqrt(margin)
         a.px=d*cx+xx*confine;a.pz=cz+zz*confine
         moved=true
      }
      const dx=a.px-x,dz=a.pz-z,r=.398*a.scale+.197
      if(sq(dx,dz)<r*r){
         const m=r/max(.0001,hypot(dx,dz))
         a.px=x+dx*m;a.pz=z+dz*m
         moved=true
      }
      if(a.travelCap<2){
         const sx=a.px-a.wasX,sz=a.pz-a.wasZ
         if(sq(sx,sz)>a.travelCap*a.travelCap){
            const k=a.travelCap/hypot(sx,sz)
            a.px=a.wasX+sx*k;a.pz=a.wasZ+sz*k
            moved=true
         }
      }
   }
   if(!moved)break
 }
 for(const f of list){
   const axis=.099*f.scale
   f.output.x=f.px+axis*sin(f.heading);f.output.z=f.pz+axis*cos(f.heading)
 }
}
