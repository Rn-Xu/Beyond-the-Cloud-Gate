'use strict'
// A sight-line test, separate from the triangle-intersection and camera
// physics tests. Observe both irises, even the one hidden by the skull.
// Distances are measured in tangent space, not screen pixels. Standing,
// looking straight out over the pier, no tilt or horizontal FOV modification.
const create=require('./kunrig.cjs'),samples=require('./stargifts35.cjs')
const assert=require('node:assert/strict')
const long=process.argv.includes('--long'),check=process.argv.includes('--check')
for(let compact of [false,true]){
 const {T,w,boat,j,root,part,quays,currentAt,trackEye,pose}=create(compact)
 w.eye={aspect:compact?393/852:1920/1080};w.ferry=boat
 const iris=part('琥珀瞳'),src=iris.geometry,points=src.attributes.position
 const eye=new T.Vector3(),q=eye.clone(),p=eye.clone(),r=eye.clone(),a=eye.clone()
 const k=[0,points.count/2]
 const halfY=Math.tan(Math.PI/360*(compact?78:61)),halfX=halfY*w.eye.aspect
 const centerEyes=[p.clone(),p.clone()]
 const poses=long?83:27
 const result={}
 function project(v){
    const depth=(v.z-eye.z)*dir
    v.sub(eye).multiplyScalar(1/depth)
    return v
 }
 let dir=1
 for(let id of [0,1])for(let [num,{mark,label}] of samples.entries())for(let shift of [-1.552,0,1.552])for(let back of [-.398,.112,1.161,2.717]){
    const group=!shift&&back===1.161?'center':back===1.161?'side':back>1.161?'rear':'near'
    const h=result[group]??={min:1e8,left:1e8,top:1e8,clipped:0,covered:0,checked:0}
    const quay=quays[id];dir=quay.dir
    w.realm.kunMark=mark;w.realm.kunDye=num
    boat.update(j.pos,0,true);j.t=0
    j.pos.set(89+shift,quay.y+j.eyeH,quay.z-dir*back)
    assert(boat.answer());eye.copy(j.pos)
    const offset=3.978+id*.311+num*1.761+shift*.162
    let t=0
    for(let frame=0;frame<poses;frame++){
       const dt=1.717+2.535*frame/(poses-1)-t;t+=dt
       j.t=t+offset
       boat.update(j.pos,dt,false)
       pose(j.t);root.visible=true
       boat.visit.render(j.t)
       boat.reply.render(j.t,boat.trip())
       root.updateMatrixWorld(true)
       const wire=boat.reply.hand.geometry.attributes.position
       for(let i=0;i<2;i++){
          p.fromBufferAttribute(points,k[i]);trackEye(src,k[i],p)
          currentAt(p,j.t,0,r);r.applyMatrix4(root.matrixWorld)
          centerEyes[i].copy(project(r))
       }
       let edge=100,top=100,d=10,near
       for(let i=0;i<wire.count;i++){
          project(q.fromBufferAttribute(wire,i))
          edge=Math.min(edge,halfX-Math.abs(q.x))
          top=Math.min(top,halfY-Math.abs(q.y))
          for(let e of centerEyes){
             const dd=(q.x-e.x)**2+(q.y-e.y)**2
             if(dd<d){
                d=dd
                near=[q.x,q.y,e.x,e.y].map(v=>+v.toFixed(4))
             }
          }
       }
       d=Math.sqrt(d)
       h.checked++
       const tag=[id,num,shift,back,+(t.toFixed(3))]
       if(d<h.min){h.min=d;h.worst=[...tag,...near]}
       if(edge<h.left){h.left=edge;h.horizontal=tag}
       if(top<h.top){h.top=top;h.vertical=tag}
       if(top<0||edge<0)h.clipped++
       if(d<.052)h.covered++
    }
 }
 for(let [group,h] of Object.entries(result)){
    console.log(JSON.stringify({compact,group,...h}))
    if(check)assert(!h.clipped&&!h.covered&&h.left>.005&&h.top>.02)
 }
}
