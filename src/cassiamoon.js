// 月中桂. Shallow boxwood carving in the green screen at the back of
// the rice shop. The field is planar inside the innermost carved step.
// Dimensions in metres from the surface of the back board.
import {T,PI,tau,sin,cos,pow,abs,min,max,smooth,lerp,col,tint,surface,WHITE} from './base'
import {weld} from './craft'
const clay=0xc28044,glint=0xffdd94,wood=0x8d4b2a,leaf=0x7c7944
export function moonPlate(small){
 const n=small?56:88
 const path=[
    [0,.024,0xffdfa8],[.206,.024,0xffdea6],[.451,.024,0xf8d494],
    [.613,.024,0xefc181],[.631,.024,0xe3af6d],[.638,.021,0xb6743a],
    [.644,.025,0xe7ab5d],[.652,.028,0xffdf97],[.658,.026,clay],
    [.664,.024,0x914423],[.678,.024,0xe9aa5f],[.692,.031,glint],
    [.702,.034,0xffe4a4],[.709,.031,0xda9143],[.719,.018,0x935129],
    [.719,0,wood],[0,0,wood]
 ]
 const g=surface(n,path.length-1,(u,v,i,j)=>{
    const [r,z,c]=path[j],a=tau*(i%n)/n
    const x=r*sin(a),y=r*cos(a),k=1+.071*y+.027*sin(41*y+1.23*x+2*cos(9*x))+.033*cos(39*x-6.1*y)
    return [x,y,z,u,v,tint(c,k)]
 })
 const src=g.index.array,out=new src.constructor(src.length-6*n)
 let j=0
 for(let i=0;i<src.length;i+=3){
    if(i<6*n&&i%6===0||i>=src.length-6*n&&i%6===3)continue
    out[j++]=src[i];out[j++]=src[i+1];out[j++]=src[i+2]
 }
 g.setIndex(new T.BufferAttribute(out,1))
 weld(g,n)
 const N=g.attributes.normal
 for(let i=0;i<=n;i++){N.setXYZ(i,0,0,1);N.setXYZ(N.count-1-i,0,0,-1)}
 delete g.gridSize
 return g
}
function grant(b,w,h,fn,reverse=false){
 const g=surface(w,h,fn,reverse)
 delete g.gridSize
 b.add(g,WHITE)
}
// All three ridges share one continuous timber face. Adjacent slopes
// meet at the same vertex, including at the return to the flat ground.
export function mountainRelief(small){
 const n=small?73:119,R=.612,steps=[0,.11,.436,.784,.923,.981,1]
 const cols=Array.from({length:n+1},(_,i)=>{
   const u=i/n,a=(2*u-1)*1.21,x=R*sin(a),foot=-R*cos(a)
   const edge=.004+.996*smooth(min(u,1-u),0,.111)
   const h=[foot],shade=[],peaks=[-.184,.316,.083]
   for(let k=0;k<3;k++){
      const p=x-peaks[k],w=[7.84,8.63,6.98][k]
      const t=w*p*(p>0?.848:1.168)
      const peak=Math.exp(-.921*t*t)
      const fold=.589*pow(abs(cos(28*x+5*k)),.509)+.288*sin(53*x+1.97*k)+.163*sin(123*x+3*k)
      const at=-.475+.146*k+.313*peak+(.025+.061*peak)*fold+.071*sin(12*x+1.947*k)
      h.push(max(h[k]+.031,at))
      shade.push(fold)
   }
   return {x,h,edge,shade}
 })
 const base=[0x5e7050,0x956c47,0xd3924b],top=[0xb29554,0xddac63,0xeebc80]
 const depth=[0,.012,.006,0]
 const g=surface(n,18,(u,v,i,j)=>{
    const {x,h,edge,shade}=cols[i],k=min(2,Math.floor(j/6)),q=j-6*k,t=steps[q]
    const y=lerp(h[0],lerp(h[k],h[k+1],t),edge)
    const inc=.901+.161*shade[k]+.083*sin(64*x-9*t)
    const c=col(base[k]).lerp(col(top[k]),t*t).multiplyScalar(inc)
    if(q===5)c.lerp(col(glint),.426)
    if(q===0)c.multiplyScalar(.674)
    if(q===6)c.multiplyScalar(.517)
    const dz=lerp(depth[k],depth[k+1],t)+[.013,.008,.005][k]*(q===0||q===6?0:.906+.119*shade[k])
    return [x,y,.024+dz*smooth(edge,.004,.64),u,v,c]
 })
 delete g.gridSize
 return g
}
// Knife-cut ribbons on the face: stroke edges return to the substrate.
// Three Bézier anchors and a progressively finer tip.
function stroke(b,x0,y0,x1,y1,x2,y2,w,s,c,taper=false){
 grant(b,b.compact?6:11,4,(u,v)=>{
   const t=1-u,x=t*t*x0+2*t*u*x1+u*u*x2,y=t*t*y0+2*t*u*y1+u*u*y2
   const dx=t*(x1-x0)+u*(x2-x1),dy=t*(y1-y0)+u*(y2-y1)
   const ft=taper?(.041+.959*pow(sin(u*PI),.782)):(1-.897*u)
   const pad=w*ft*(v-.5)/Math.hypot(dx,dy)
   const tone=.747+.31*sin(v*PI)+.183*v+.143*u
   return [x-dy*pad,y+dx*pad,.024+(.002+.011*ft)*sin(v*PI)+s*sin(v*PI),u,v,tint(c,tone)]
 })
}
function blossom(b,x,y,r,p){
 const n=b.compact?12:20
 // A single folded corolla around a raised ochre centre.
 grant(b,n,4,(u,v,i,j)=>{
   const a=tau*(i%n)/n+p,h=.812+.188*cos(4*(a-p))
   const size=r*[.071,.308,.427,.902,1][j]*(j<2?1:h)
   const c=[wood,glint,clay,0xffedab,0xae5f25][j]
   return [x+size*sin(a),y+size*cos(a),[.032,.038,.033,.034,.024][j],u,v,tint(c,.98+.147*sin(a))]
 })
 b.egg(0xf2a42e,x,y,.034,r*.237,r*.237,.007,0,6)
}
export function moonGrove(b,y,z){
 b.frame(0,y,z,0,()=>{
    b.add(moonPlate(!!b.compact),WHITE)
    b.add(mountainRelief(!!b.compact),WHITE)
    stroke(b,-.545,.249,-.347,.441,-.051,.328,.038,0,wood)
    stroke(b,-.361,.365,-.223,.326,-.171,.134,.023,.002,wood)
    stroke(b,-.294,.367,-.125,.489,.123,.488,.018,0,clay)
    stroke(b,-.317,.37,-.27,.441,-.211,.511,.015,.001,wood)
    for(let [x,y,u,v,w] of [
        [-.224,.499,-.275,.53,.039],[-.217,.502,-.153,.58,.033],
        [-.359,.36,-.521,.312,.049],[-.314,.371,-.359,.474,.061],
        [-.273,.368,-.392,.238,.057],[-.224,.396,-.161,.549,.063],
        [-.194,.264,-.275,.136,.068],[-.184,.235,-.094,.187,.043],
        [-.136,.358,-.057,.255,.058],[-.123,.446,-.033,.578,.053],
        [.033,.49,.195,.427,.064],[.061,.488,.182,.545,.052]
    ]){
       stroke(b,x,y,(x+u)*.5+.024,(y+v)*.5-.022,u,v,w,.002,leaf,true)
    }
    for(let row of [
        [-.205,.511,.021,.7],[-.29,.349,.034,.25],[-.235,.317,.047,.78],[-.268,.269,.033,.06],
        [-.118,.478,.033,.213],[-.086,.426,.032,.678],[-.037,.47,.041,.35],
        [-.082,.342,.041,.391],[-.019,.333,.026,.072],[-.141,.146,.024,.394],
        [.226,.297,.02,.511],[.267,.217,.016,.733],[.181,.382,.015,.322]
    ])blossom(b,...row)
 })
}
