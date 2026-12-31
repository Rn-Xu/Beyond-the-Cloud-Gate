// A pair of fine filaments and a softer outer ribbon, evaluated in world
// coordinates for both eyes. There is no screen-space trail after a turn.
import {T,PI,tau,cos,sin,sqrt,abs,pow,min,max,clamp,smooth,lerp,vec,group,surface,mesh,flat,glow,col,WHITE,Batch} from './base'
const hues=[0x89ffdd,0xffc375,0xcceda3,0xff8e69,0xc4bafd,0x94d7fa,0xffd788]
const n=46
function silk(root,color){
 const g=surface(n,3,(u,v)=>[0,0,0,u,v,col(color).lerp(col(0xffefc7),smooth(v,.18,.729))])
 const m=flat(WHITE,{side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,vertexColors:true,depthWrite:false})
 m.forceSinglePass=true
 const a=g.attributes.position
 a.setUsage(T.DynamicDrawUsage)
 const o=mesh(root,g,m)
 o.frustumCulled=false;o.renderOrder=4
 return {o,a,m}
}
export function goldThread(w,parent,index,origin){
 const c=hues[index],root=group(parent),rack=new Batch()
 const fine=silk(root,c),tail=silk(root,0xffd180)
 const haze=glow(root,w.maps.glow,c,0,0,0,1.01,.743)
 const bead=group(root)
 rack.egg(0xfffde8,0,0,0,.918,.918,.918,0,12)
 for(let i=0;i<6;i++){
    const a=i*PI/3,r=.967+(i%3===0?.429:0)
    rack.rod(c,[.334*sin(a),.334*cos(a),0],[r*sin(a),r*cos(a),0],.34,.003,0,7)
 }
 rack.draw(bead,flat(WHITE,{vertexColors:true,side:T.DoubleSide}))
 const p=vec(),dir=vec(),normal=vec(),last=vec(),side=vec(),next=vec(),lift=vec(),eye=vec()
 const phase=index*2*tau/5,anchor=vec(),spot=vec()
 const pulses=new T.InstancedMesh(new T.OctahedronGeometry(1,0),flat(c,{transparent:true,depthWrite:false}),16)
 root.add(pulses)
 pulses.frustumCulled=false;pulses.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const dummy=new T.Object3D()
 let bound=1,distance=0,answer=false,behind=0,arrival=0
 function point(t,out){
    const u=answer?t*t*(2.7-1.7*t):t*(1.65-.65*t),a=phase+4.292*t-2.723*t*t
    const arc=sin(PI*t)*(1-.781*t)*bound
    const spread=min(3.114,distance*.177)*arc*(1.494-.627*t)
    out.lerpVectors(anchor,spot,u).addScaledVector(side,spread*cos(a)).addScaledVector(lift,arc*min(1.412,spread+distance*.046)+spread*.756*sin(a))
    // The returning arc starts on the shell-side stone, rises before
    // turning and approaches the raised guard from above. In particular
    // a visitor behind the dish must not be inside the returning arc.
    if(answer){
       out.y+=sin(PI*t)*(2.73-.416*t-(1-behind)*(.38+arrival*smooth(t,.178,.812)))
       // From the other side of the vessel the visitor is between
       // the socket and the guard. Carry the late span above the eye,
       // retaining the same origin and the moving tip, even when turning.
       out.y+=behind*sin(PI*t*t*t*t)*1.416
    }
    return out
 }
 function update(time,holder,camera,slim,send=false,seven=false){
    // The last strand lands before the seal begins to descend.
    answer=!send&&!seven
    const birth=send?1.321+.092*index:seven?.091*index:.613+.12*index,impact=send?2.737+.11*index:1.423+(seven?.129:.191)*index,life=impact-birth
    const t=(time-birth)/life
    root.visible=t>=0&&t<1.173
    if(!root.visible)return
    origin(anchor,index)
    holder.getWorldPosition(spot)
    distance=anchor.distanceTo(spot);bound=(1-.492*slim)*(send?.581:1)
    dir.subVectors(spot,anchor).normalize()
    side.set(0,1,0).cross(dir).normalize()
    lift.crossVectors(dir,side).normalize()
    eye.copy(camera)
    if(answer){
       const horizontal=next.subVectors(eye,spot)
       horizontal.y=0
       behind=1-smooth(horizontal.normalize().dot(dir),-.76,.381)
       arrival=.915+.993*smooth(eye.y-spot.y,-.141,.299)
    }
    point(send?max(0,1-t):min(1,t),p);bead.position.copy(p);haze.position.copy(p)
    const k=smooth(t,0,.064)*(1-smooth(t,.929,1.019))
    const scale=max(.012,min(.068,p.distanceTo(eye)*.0091))*k
    bead.scale.setScalar(max(.00001,scale));bead.rotation.set(.111*sin(t*8),phase+t*9,t*1.133)
    haze.scale.setScalar(scale*13.1)
    bead.visible=haze.visible=scale>.00001
    haze.material.opacity=.327+k*.417
    let count=0
    for(let i=0;i<=n;i++){
       const s=i/n,u=clamp(t-(1-s)*.182),a=send?1-u:u
       point(a,p)
       point(max(0,a-.008),last)
       point(min(1,a+.008),next)
       next.sub(last).normalize()
       normal.subVectors(eye,p).cross(next).normalize()
       const sweep=sin(PI*s)**.63*smooth(a,.0,.112)*(1-smooth(a,.949,1))
       const dist=max(1.081,min(p.distanceTo(eye),11.02))
       const dx=dist*(.0036+.00139*slim)*sweep
       for(let h=0;h<4;h++){
          const j=i+h*(n+1)
          const q=dx*[-1,-.254,.154,1][h]
          const push=dx*(.183*h-1.339+.96*sin(a*6.131+phase))
          fine.a.setXYZ(j,p.x+normal.x*q,p.y+normal.y*q,p.z+normal.z*q)
          tail.a.setXYZ(j,p.x+normal.x*push,p.y+normal.y*push,p.z+normal.z*push)
       }
       if(i%3===0){
          dummy.position.copy(p).addScaledVector(normal,dx*(3.03*sin(i*4.28+phase+time*2.436)-.984))
          dummy.scale.setScalar(max(.000001,dx*(.224+.138*cos(i*15.673+time*7.831))))
          dummy.updateMatrix();pulses.setMatrixAt(count++,dummy.matrix)
       }
    }
    pulses.count=count;pulses.instanceMatrix.needsUpdate=true
    fine.a.needsUpdate=tail.a.needsUpdate=true
    const fade=smooth(t,0,.094)*(1-smooth(t,.953,1.161))
    fine.m.opacity=.706*fade;tail.m.opacity=.321*fade;pulses.material.opacity=.871*fade
 }
 return {root,update,spot,anchor,bead}
}
