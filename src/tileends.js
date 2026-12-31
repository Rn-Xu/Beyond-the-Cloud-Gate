// Modelled lotus antefixes and ceramic eave drips. Each die is shared by
// all roofs. The socket and the apron have independent tangents, preserving
// a circular face even where adjacent tiles climb the hip steeply.
import {T,Batch,vec,cos,sin,abs,PI,tau,min,max,tint,surface,WHITE,GLAZE} from './base'
import {leafRelief} from './craft'
const navy=0x29374a,oxide=0x384e58,teal=0x477178,mist=0x92a296,dull=0x8d6744,gold=0xc99452,high=0xe2bf72
function disc(b,lod){
 const n=[40,20,12,8][lod]
 const outline=[[.069,-.063,navy],[.074,.029,oxide],[.082,.049,teal],[.083,.059,navy],[.076,.068,teal],
    [.067,.07,mist],[.063,.067,oxide],[.059,.055,navy],[.027,.058,oxide],[0,.056,oxide]]
 const p=lod===0?outline:lod===1?[0,1,3,5,6,8,9].map(i=>outline[i]):
    lod===2?[0,2,5,7,9].map(i=>outline[i]):[0,4,9].map(i=>outline[i])
 b.add(surface(n,p.length-1,(u,v,i,j)=>{
   const a=u*tau,[r,z,k]=p[j]
   return [r*sin(a),r*cos(a),z,u,v,tint(k,.824+.196*cos(a))]
 },true),WHITE)
 if(lod===0){
    b.ring(0xaf8249,0,0,.069,.069,.0021,0,0,0,36,5)
    b.ring(dull,0,0,.071,.018,.0027,0,0,0,20,6)
 }
 if(lod===3)return
 const map=(u,v,h)=>[u,v,.058+h]
 if(lod<=1)for(let i=0;i<8;i++){
    const a=i*PI/4+.065,x=sin(a),y=cos(a)
    leafRelief(b,map,[.014*x,.014*y],[.058*x,.058*y],.012,[0x629391,0x365e66,i%2?0xc1854a:0xeabb73],.004,lod?4:7,.013)
    if(!lod){
       const X=sin(a+PI/8),Y=cos(a+PI/8)
       leafRelief(b,map,[.019*X,.019*Y],[.047*X,.047*Y],.0054,[0x397373,0x294351,0x77a59c],-.002,4,.006)
    }
 }
 b.rod(lod?gold:dull,[0,0,.054],[0,0,.072],.018,.013,0,lod?7:11)
 if(lod===0)b.egg(0x76b9ac,0,0,.073,.012,.012,.007,GLAZE,16)
}
function drip(b,lod){
 // The edge turns back above the break in the point. The porcelain ridge
 // and celadon recessed field occupy separate height bands on the face.
 const N=[16,10,6,4][lod]
 const borders=[[0,-.038,navy],[0,.061,navy],[.04,.077,0x527276],[.128,.079,teal],[.179,.074,0x213d45],
   [.737,.063,0x24494e],[.799,.074,0x253d46],[.846,.079,0x5e847e],[.906,.079,0x79a097],[1,.064,navy],[1,-.039,navy]]
 const p=lod===0?borders:lod===1?[0,1,3,4,6,8,9,10].map(i=>borders[i]):lod===2?[0,1,5,8,10].map(i=>borders[i]):[0,2,9,10].map(i=>borders[i])
 const map=(x,t,h=0)=>{
    const k=abs(x),l=.025-.012*(1-x*x)
    const low=-.172+.104*k**.682-.024*sin(PI*k)**2
    return [x*.146,low*t+l*(1-t),h-.015*k*k]
 }
 b.add(surface(N,p.length-1,(u,v,i,j)=>{
    let [t,h,c]=p[j]
    return [...map(2*u-1,t,h),u,v,c]
 },true),WHITE)
 if(lod>1)return
 for(let d of [-1,1]){
    leafRelief(b,(x,y,h)=>map(d*x,y,.067+h),[.091,.601],[.753,.234],.067,[0x439289,oxide,0xc69856],.043,lod?3:6,.013)
    if(lod===0){
       const path=Array.from({length:10},(_,i)=>map(d*.806*i/9,.857,.079))
       b.tube(dull,path,.0026,9,4,.0016)
    }
 }
 leafRelief(b,(x,y,h)=>map(x,y,.069+h),[0,.152],[0,.728],.113,[teal,dull,high],0,6,.014)
 if(lod===0)b.egg(0x86b6a7,0,-.067,.084,.008,.013,.005,GLAZE,12)
}
function die(w){
 const m=w.pal.arch.clone()
 m.name='瓦当 · 旧釉';m.customProgramCacheKey=()=> 'raised-antefix'
 m.onBeforeCompile=s=>{
    w.pal.arch.onBeforeCompile(s)
    s.vertexShader=s.vertexShader.replace('filmPos=(modelMatrix*vec4(transformed,1.)).xyz;', 'filmPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;')
 }
 return {m,models:[disc,drip].map(shape=>Array.from({length:4},(_,k)=>{
    const b=new Batch();shape(b,k)
    const geo=b.geo()
    geo.computeBoundingBox()
    return geo
 }))}
}
export function frontTiles(b,work,edge){
 const {w,p}=b.clay
 const {m,models}=w.kilnRoof.ends??=die(w)
 const n=work.n,pts=Array.from({length:n+1},(_,i)=>vec(...edge(i/n)))
 const parts=[]
 for(let k=0;k<2;k++){
    const disc=k===0,count=disc?n-1:n,shapes=models[k]
    const o=new T.InstancedMesh(shapes[0],m,count)
    o.name=disc?'莲华瓦当':'如意滴水'
    o.matrixAutoUpdate=false
    if(b.matrix)o.matrix.copy(b.matrix)
    const p0=vec(),u=vec(),v=vec(),normal=vec(),base=vec(),matrix=new T.Matrix4(),brush=new T.Color()
    for(let j=0;j<count;j++){
       if(disc){
          base.copy(pts[j+1]);u.subVectors(pts[j+2],pts[j])
       }else{
          base.lerpVectors(pts[j],pts[j+1],.5);u.subVectors(pts[j+1],pts[j])
       }
       normal.set(-u.z,0,u.x).normalize()
       v.crossVectors(normal,u).normalize()
       if(disc){u.normalize();base.addScaledVector(v,-.009);base.addScaledVector(normal,.067)}
       else u.multiplyScalar(1/.292)
       matrix.makeBasis(u,v,normal).setPosition(base)
       o.setMatrixAt(j,matrix)
       const age=.862+.073*sin(j*97.41)+.057*sin(j*1.348)
       o.setColorAt(j,brush.setRGB(age,age*.973,age*.954))
    }
    o.receiveShadow=true
    o.computeBoundingBox();o.computeBoundingSphere()
    p.add(o);parts.push(o)
    o.updateWorldMatrix(true,false)
    const bounds=o.boundingBox.clone().applyMatrix4(o.matrixWorld).expandByScalar(.008)
    ;(w.performers??=[]).push({o,bounds})
 }
 work.ends=parts
 const apron=parts[1].boundingBox.clone().applyMatrix4(parts[1].matrixWorld)
 work.trim=(pos,vr)=>{
    const q=apron.distanceToPoint(pos)*(w.compact?1.67:1)
    const k=q<1.79?0:q<4.147?1:q<13.71?2:3
    for(let i=0;i<2;i++){
       const o=parts[i]
       o.visible=q<(vr?52:48)
       o.geometry=models[i][k]
    }
 }
}
