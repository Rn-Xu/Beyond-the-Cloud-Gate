// Pose-synchronous capsules, in world metres. Limbs, shoulders and
// antler branches move independently; gaps underneath the head remain open.
import {T,vec,abs,min,max,clamp} from './base'
import {crests} from './antlers'
import {pair} from './craft'
export function stagGuard(s,model){
 const {rig,mask,root,antlers}=model
 const pieces=[],frames=[],solid={kind:'stag',x:0,y:0,z:0},center=vec()
 const point=(joint,x=0,y=0,z=0)=>{
    // Each bone in this particular rig is a child of the scaled root.
    const local=vec(x,y,z),P=vec()
    frames.push({local,joint,P})
    return P
 }
 const span=(a,b,r,name)=>pieces.push({a,b,r,name})
 const hip=point(rig.hip,0,-34,-34),chest=point(rig.chest,0,-36,11)
 span(hip,chest,.298,'trunk')
 span(point(rig.hip,0,-20,-181),point(rig.hip,0,6,117),.227,'hip')
 span(point(rig.hip,0,93,-211),point(rig.hip,0,48,-437),.094,'tail')
 const h=point(rig.skull),n=point(rig.neck),q=point(rig.throat),lips=point(mask.head,0,-24,316)
 span(chest,n,.212,'breast');span(n,q,.163,'neck')
 span(q,h,.102,'throat')
 span(point(mask.head,0,0,-56),point(mask.head,0,-5,83),.119,'face')
 span(point(mask.head,0,-22,95),lips,.071,'nose')
 for(let {A,B,C,D,E} of rig.joints){
    const a=point(A),b=point(B),c=point(C),d=point(D)
    span(a,b,.108,'leg');span(b,c,.071,'leg')
    span(c,d,.044,'shin');span(d,point(E,0,27,0),.044,'hoof')
 }
 for(let d of pair){
    span(point(mask.head,d*76,32,-47),point(mask.head,d*229,152,-71),.055,'ear')
    for(let branch of crests){
       let prev
       branch.points.forEach(([x,y,z],i)=>{
          const node=point(rig.skull,x*d,y,z)
          if(i)span(prev,node,.012+branch.radii[i-1]*.001,'tine')
          prev=node
       })
    }
 }
 const bite=point(mask.head,0,-56,350),crown=point(mask.head,0,101,53),cheek=point(mask.head,0,6,166)
 function update(){
    root.updateWorldMatrix(true,false)
    for(let bone of rig.bones)bone.updateWorldMatrix(false,false)
    mask.head.updateWorldMatrix(false,false)
    for(let {local,joint,P} of frames)P.copy(local).applyMatrix4(joint.matrixWorld)
    center.copy(root.position).add(s.p.position)
 }
 function probe(x,y,z,low,r,search=false){
    if(abs(x-center.x)>2.684||abs(z-center.z)>2.684||low>center.y+3.407||y<center.y-.501)return search?r:null
    let gap=r
    for(let i=0;i<pieces.length;i++){
       const m=pieces[i],a=m.a,b=m.b,R=m.r+gap
       if(x<min(a.x,b.x)-R||x>max(a.x,b.x)+R||z<min(a.z,b.z)-R||z>max(a.z,b.z)+R||low>max(a.y,b.y)+R||y<min(a.y,b.y)-R)continue
       // The squared distance to a vertical segment has three branches.
       // Evaluate the minimizer on each, clamped to the segment ends.
       const A=x-a.x,B=z-a.z,u=b.x-a.x,v=b.y-a.y,w=b.z-a.z
       const n=u*u+w*w,s=A*u+B*w,inv=1/(n+v*v||1)
       for(let k=0;k<3;k++){
          const t=k===0?clamp(s/(n||1)):clamp((s+((k===1?low:y)-a.y)*v)*inv)
          const dx=u*t-A,dz=w*t-B,h=a.y+v*t,dy=h-clamp(h,low,y)
          const d2=dx*dx+dy*dy+dz*dz
          if(d2<R*R){
             if(search){gap=min(gap,max(0,Math.sqrt(d2)-m.r));continue}
             solid.x=x+dx;solid.y=h;solid.z=z+dz
             solid.part=m.name
             return solid
          }
       }
    }
    return search?gap:null
 }
 const test=(x,y,z,walking)=>probe(x,y,z,y-(walking?1.066:1.122),walking?.184:.218)
 const near=(p,r)=>probe(p.x,p.y,p.z,p.y,r,true)
 return {test,probe,near,update,pieces,center,bite,crown,cheek,lips}
}
