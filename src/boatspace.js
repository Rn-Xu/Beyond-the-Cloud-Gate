// One local-space triangle index for the deck, tilted bow, keel, roof,
// windows and sail battens. Its rigid transform follows the ship. Ray,
// head, body and sword queries all go through this same frame.
import {T,vec,sin,cos,abs,max,min,clamp} from './base'
import {deck,breadth,prow,stern} from './boatyard'

export function shipSpace({root,coll},fixed){
 const center=root.position,m=new T.Matrix4(),q=vec(),p=vec(),v=vec(),face={kind:'ship'}
 const prop={obj:{matrixWorld:new T.Matrix4()},center:vec(),radius:vec()}
 let c=1,s=0
 const local=(x,y,z,A=q)=>{
    const X=x-center.x,Z=z-center.z
    return A.set(c*X+s*Z,y-center.y,-s*X+c*Z)
 }
 const world=(point,A=q)=>A.set(center.x+c*point.x-s*point.z,center.y+point.y,center.z+s*point.x+c*point.z)
 const inside=(x,y,z,r=0)=>abs(x-center.x)<15.2+r&&abs(z-center.z)<15.2+r&&y>center.y-4.2-r&&y<center.y+16.8+r
 function sync(){
    c=cos(root.rotation.y);s=-sin(root.rotation.y)
    root.updateMatrix()
    m.copy(root.matrix).invert()
 }
 function terrain(x,z,ceiling,orig){
    const f=fixed.terrain(x,z,ceiling,orig)
    if(ceiling<center.y-.14||abs(x-center.x)>12||abs(z-center.z)>12)return f
    const t=local(x,ceiling,z)
    if(abs(t.x)>4.291||t.z<prow-.125||t.z>stern+.312)return f
    const floor=coll.terrain(t.x,t.z,t.y,null)
    let h=floor?.y??-Infinity
    // The actual 8 mm drainage seams must not be traversable holes.
    if(t.z>=prow&&t.z<=stern&&abs(t.x)<=breadth(t.z)){
       let y=deck(t.z)
       if(y<=t.y&&y>h)h=y
    }
    h+=center.y
    if(!isFinite(h)||f&&f.y>h)return f
    return {x,y:h,z,site:-6,ship:true}
 }
 function body(x,y,z,walk=false,eyeOnly=false,search=0,units=1,margin=0){
    const hit=fixed.body(x,y,z,walk,eyeOnly,search,units,margin)
    if(!search&&hit||!inside(x,y,z,search+margin))return hit
    const a=local(x,y,z)
    const b=coll.body(a.x,a.y,a.z,walk,eyeOnly,search,units,margin)
    if(search)return min(hit,b)
    if(!b)return null
    world(b,p)
    face.x=p.x;face.y=p.y;face.z=p.z;return face
 }
 function cast(x,y,z,ray,limit=1,margin=.048){
    const bound=fixed.cast(x,y,z,ray,limit,margin)
    if(bound<=0||!inside(x,y,z,ray.length()*bound+margin))return bound
    const a=local(x,y,z)
    v.set(c*ray.x+s*ray.z,ray.y,-s*ray.x+c*ray.z)
    return coll.cast(a.x,a.y,a.z,v,bound,margin)
 }
 function limitBox(eye,part,bound){
    const safe=fixed.limitBox(eye,part,bound)
    if(!inside(eye.x,eye.y,eye.z,9)||safe<=0)return safe
    prop.obj.matrixWorld.multiplyMatrices(m,part.obj.matrixWorld)
    prop.radius.copy(part.radius);prop.center.copy(part.center)
    return coll.limitBox(local(eye.x,eye.y,eye.z),prop,safe)
 }
 function attach(point){
    return local(point.x,point.y,point.z,vec())
 }
 function support(x,y,z,tolerance=.189){
    const h=terrain(x,z,y+tolerance)
    return !!(h?.ship&&abs(h.y-y)<tolerance)
 }
 sync()
 return {local,world,sync,attach,support,fixed,collider:{...fixed,terrain,body,cast,limitBox}}
}
