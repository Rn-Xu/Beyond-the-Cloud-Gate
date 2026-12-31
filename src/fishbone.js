// Shared tools for the four living cloud species. Coordinates in millimetres,
// head +Z. Continuous rays support both faces of every pleated fin.
import {T,PI,tau,half,sin,cos,abs,min,max,sqrt,floor,pow,clamp,smooth,lerp,rng,tint,vec,col,surface,WHITE,lit,flat,group,Batch,mesh} from './base'
import {wire,bronze,gilt,pair,turn,jewel} from './craft'
import {ramp,sweep,plume,X,Y,side} from './carving'

export const ink=0x0b0e26,milk=0xfff7db,gold=0xe99522,amber=0xffc252,kelp=0x154448,
    sunset=0xf05221,poppy=0xb62712,pink=0xffb795,lacquer=0x661326,pearl=0xb4fff2,sky=0x2ebdb7,
    rose=0xd94369,cloud=0x94bfe9,blue=0x1b4d84,sea=0x125a83,indigo=0x162852
export function scaleEye(c,d,a,r,iris=amber,lid=ink){
 const {body:b,sheen:g,glints:l}=c
 const [x,y,z]=a,x0=d*x
 b.egg(lid,x0,y,z,r*.78,r*1.18,r*1.11,0,17)
 g.egg(iris,d*(x+.182*r),y+.03*r,z,r*.723,r*1.04,r*.962,0,17)
 g.egg(ink,d*(x+.406*r),y+.03*r,z+r*.082,r*.612,r*.927,r*.86,0,19)
 g.egg(0x070510,d*(x+.624*r),y+.007*r,z+r*.158,r*.502,r*.76,r*.636,0,18)
 l.egg(milk,d*(x+1.044*r),y+.378*r,z+.324*r,r*.144,r*.199,r*.231,0,9)
 l.egg(iris,d*(x+.967*r),y-.419*r,z-.086*r,r*.111,r*.126,r*.101,0,8)
}
export function fan(c,b,F,colors,flutes=7,rib=amber,size=1,thickness=.76){
 const skin=ramp(colors)
 const n=14,m=flutes*4
 function finPoint(u,v){
    const a=PI*v*flutes
    const k=(.34+.66*v)*size
    const u1=u*(1-.047*(1-cos(2*a))*u**3)
    const y=3.713*sin(a*2+half)*k*u1**.74
    return F(u1,v,y)
 }
 b.add(surface(n,m,(u,v)=>{
    const grain=.923+.176*cos(tau*v*flutes)+.026*sin(127*v)
    return [...finPoint(u,v),u,v,skin(u*.898+.094*cos(6*v),grain)]
 }),WHITE)
 for(let i=0;i<=flutes;i++){
    const v=i/flutes
    const path=Array.from({length:9},(_,j)=>finPoint(j/8,v))
    b.tube(i===flutes||i===0?rib:i%2?colors[colors.length-1]:colors[1],path,(i===0||i===flutes?2.571:1.427)*size,11,5,.721*size)
 }
 const edge=Array.from({length:m+1},(_,j)=>finPoint(1,j/m))
 c.sheen.tube(rib,edge,1.099*size,m+6,5,.723*size)
}
export function star(b,x,y,z,r,d,k=wire){
 b.egg(k,x*d,y,z,r*.36,r,r,0,7)
 b.egg(k,x*d,y,z,r*.19,r*1.73,r*.237,0,6)
 b.egg(k,x*d,y,z,r*.189,r*.202,r*1.73,0,6)
}
export function spot(b,x,y,z,r,d,k=wire){
 b.egg(k,x*d,y,z,r*.751,r,r*.961,0,7)
}
export function mark(b,F,a,z,w,colors,t=0,D=1){
 const [x0,y0]=a,[x1,y1]=z,dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)
 const paint=ramp(colors)
 b.add(surface(4,11,(u,v)=>{
    const p=u*2-1,s=sin(PI*v)
    const x=lerp(x0,x1,v)+dy/L*s*(t+w*p)
    const y=lerp(y0,y1,v)-dx/L*s*(t+w*p)
    return [...F(x,y,D*(.181+s*(1-abs(p)))),u,v,paint(.572+.413*p,.913+.119*v)]
 }),WHITE)
}
export function setOfParts(){
 return {body:new Batch(),sheen:new Batch(),glints:new Batch(),fins:new Batch(),flex:()=>{}}
}
// Six poses on a smooth periodic curve, sampled from the exact same
// function for the GLB and the game. The outstretched fins and the dorsal
// ridge have enough vertices to keep highlights continuous while bending.
function channels(g,deform,n=6){
 if(!deform)return
 const source=g.attributes.position,nrm=g.attributes.normal
 const ref=g.clone(),v=ref.attributes.position,p=vec()
 g.morphTargetsRelative=true
 g.morphAttributes.position=[];g.morphAttributes.normal=[]
 for(let k=0;k<n;k++){
    const a=k*tau/n
    for(let i=0;i<v.count;i++){
       p.fromBufferAttribute(source,i)
       deform(p,a)
       v.setXYZ(i,p.x,p.y,p.z)
    }
    ref.computeVertexNormals()
    const N=ref.attributes.normal
    const q=new Float32Array(v.array.length),m=new Float32Array(q.length)
    for(let i=0;i<q.length;i++){q[i]=v.array[i]-source.array[i];m[i]=N.array[i]-nrm.array[i]}
    g.morphAttributes.position.push(new T.BufferAttribute(q,3))
    g.morphAttributes.normal.push(new T.BufferAttribute(m,3))
 }
 g.boundingSphere.radius*=1.617
 ref.dispose()
}
export function swimPose(o,a){
 const M=o.morphTargetInfluences
 if(!M?.length)return
 const u=(a/tau%1+1)%1*M.length,i=floor(u),t=u-i,n=M.length
 M.fill(0)
 M[(i+n-1)%n]=-.5*t*(1-t)**2
 M[i]=1-2.5*t*t+1.5*t*t*t
 M[(i+1)%n]=.5*t+2*t*t-1.5*t*t*t
 M[(i+2)%n]=-.5*t*t*(1-t)
}
export function swimmingSkin(name,c,index){
 const root=group(),parts=[],materials=[]
 root.name=name
 const body=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:39,specular:0x4a352f})
 const lacquer=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:72,specular:0x7b6546})
 const fin=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:19,specular:0x462c28})
 const lum=flat(WHITE,{side:T.DoubleSide,vertexColors:true})
 for(let [b,mat,label] of [[c.body,body,'躯体'],[c.sheen,lacquer,'珠光鳞与眼'],[c.fins,fin,'鳍与须'],[c.glints,lum,'星点']]){
    if(!b.i.length)continue
    const g=b.geo()
    channels(g,c.flex)
    const o=mesh(root,g,mat);o.name=name+' · '+label;parts.push(o)
 }
 root.scale.setScalar(.001)
 function pose(a,level=0){
    for(const part of parts)swimPose(part,a)
    for(const m of [body,lacquer,fin])m.emissive.setHex([0x8c320a,0x135087,0x872753,0x1e6a55][index]).multiplyScalar(.103+.721*level)
 }
 pose(0)
 return {root,parts,pose}
}
