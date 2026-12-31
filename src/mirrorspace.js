// One local-space index, seven live transforms. The playable disc decides
// where to stand; the underside, scalloped rim and sides block the actual
// camera, body, hand rays and sword hull. There is no wall across a gap.
import {T,sin,cos,abs,min,max,vec,hypot,damp} from './base'
import {buildClearance} from './clearspace'
import {backing} from './lotusmirror'

export function mirrorSpace(w,nodes){
 const fixed=w.collision
 const part={obj:{matrixWorld:new T.Matrix4()},radius:vec(),center:vec()}
 const P=vec(),V=vec(),C=vec(),hit={kind:'flower',x:0,y:0,z:0}
 const axes=new T.Matrix3()
 let bank=null,count=0
 for(const o of nodes){
    o.forward=new T.Matrix4()
    o.inverse=new T.Matrix4()
    o.span=0
 }
 function place(o,r){
    if(o.span===r&&o.mounted===o.when&&o.lastX===o.pos.x&&o.lastZ===o.pos.z&&o.lastY===o.pos.y)return
    count+=(r>0?1:0)-(o.span>0?1:0)
    o.mounted=o.when;o.span=r;o.lastX=o.pos.x;o.lastY=o.pos.y;o.lastZ=o.pos.z
    if(!r||!fixed)return
    if(!bank){
       const geometry=backing(),matrixWorld=new T.Matrix4()
       bank=buildClearance({masonry:[{geometry,matrixWorld,updateWorldMatrix(){},userData:{}}]})
    }
    const a=.713*o.i+.346*r,c=cos(a)*r,s=sin(a)*r,d=o.disc
    o.forward.set(c,0,s,d.x,0,r,0,d.y,-s,0,c,d.z,0,0,0,1)
    o.inverse.copy(o.forward).invert()
 }
 if(!fixed)return {place}
 const near=(o,x,y,z,r)=>{
    const d=o.disc,k=o.span
    if(!k||abs(y-d.y)>r+1.926*k)return false
    return (x-d.x)**2+(z-d.z)**2<(3.527*k+r)**2
 }
 function body(x,y,z,walk=false,eyeOnly=false,search=0,units=1,margin=0){
    let found=fixed.body(x,y,z,walk,eyeOnly,search,units,margin)
    if(!count||!search&&found)return found
    const r=search||.225*units+margin,leg=(eyeOnly?0:walk?1.066:1.122)*units
    for(const o of nodes){
       const h=y-o.disc.y,k=o.span
       if(!k||h>leg+r+.03*k||h< -1.93*k-r||!near(o,x,y-leg*.5,z,r+.5*leg))continue
       const p=P.set(x,y,z).applyMatrix4(o.inverse),u=1/k
       const b=bank.body(p.x,p.y,p.z,walk,eyeOnly,search*u,units*u,margin*u)
       if(search){found=min(found,b*k);continue}
       if(!b)continue
       P.set(b.x,b.y,b.z).applyMatrix4(o.forward)
       hit.x=P.x;hit.y=P.y;hit.z=P.z
       return hit
    }
    return found
 }
 function cast(x,y,z,ray,limit=1,margin=.048){
    let bound=fixed.cast(x,y,z,ray,limit,margin)
    if(!count||!bound)return bound
    const r=ray.length()*bound+margin
    for(const o of nodes){
       if(!near(o,x,y,z,r))continue
       P.set(x,y,z).applyMatrix4(o.inverse)
       V.copy(ray).applyMatrix3(axes.setFromMatrix4(o.inverse))
       bound=bank.cast(P.x,P.y,P.z,V,bound,margin/o.span)
       if(bound<=0)break
    }
    return bound
 }
 function limitBox(eye,tool,bound){
    let safe=fixed.limitBox(eye,tool,bound)
    if(!count||safe<=0)return safe
    const M=tool.obj.matrixWorld,E=M.elements,r=tool.radius
    C.copy(tool.center).applyMatrix4(M)
    const h=abs(E[1])*r.x+abs(E[5])*r.y+abs(E[9])*r.z+.046
    const lo=min(eye.y,C.y-h),hi=max(eye.y,C.y+h)
    const reach=C.distanceTo(eye)+r.length()*M.getMaxScaleOnAxis()+.052
    for(const o of nodes){
       const d=o.disc
       if(!o.span||d.y+.029*o.span<lo||d.y-1.929*o.span>hi||!near(o,eye.x,eye.y,eye.z,reach))continue
       part.obj.matrixWorld.multiplyMatrices(o.inverse,M)
       part.center.copy(tool.center);part.radius.copy(tool.radius)
       safe=bank.limitBox(P.copy(eye).applyMatrix4(o.inverse),part,safe)
       if(safe<=0)break
    }
    return safe
 }
 w.collision={...fixed,body,cast,limitBox}
 return {place,get size(){return bank?.stats},get count(){return count}}
}

// A pilot can resume from underneath a flower. First clear its outer
// radius, then gain altitude in air, then resume the same stroke sample.
export function leaveFlower(nodes,j,sign){
 const p=j.pos
 for(const o of nodes){
    if(o.disc.off||p.y>o.pos.y-.118)continue
    const x=p.x-o.pos.x,z=p.z-o.pos.z,d=hypot(x,z)
    if(d>6.12)continue
    const u=d>.18?x/d:sin(j.yaw),v=d>.18?z/d:-cos(j.yaw)
    const aim=o.pos.clone(),radius=max(5.176,d+.19)
    aim.x+=u*radius;aim.z+=v*radius
    aim.y=d<4.684&&p.y<o.pos.y-1.77?min(p.y-.167,o.pos.y-3.28):p.y
    return {i:o.i,center:o.pos.clone(),aim,stage:0}
 }
 return null
}
export function skirtCourse(p,j,target,dt){
 const {center,aim}=p.lift,v=j.pos
 const d=hypot(v.x-center.x,v.z-center.z)
 if(p.lift.stage===0&&d>4.739){
    p.lift.stage=1
    aim.y=center.y+.91
 }
 if(p.lift.stage===1&&v.y>center.y+.149&&d>4.24){
    p.lift=null
    return false
 }
 const dist=target.subVectors(aim,v).length()
 const cap=j.vr?3.445:6.413
 p.pace=damp(p.pace,min(cap,dist*3.198),j.vr?2.27:4.87,dt)
 if(dist>.0001)target.multiplyScalar(min(p.pace,dist*3.683)/dist)
 return true
}
