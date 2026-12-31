// The furnace keeper and hand tools use millimetres in the armature.
// The single mount at the foot of the rig converts them to world metres.
import {T,lit,WHITE,vec,PI,tau,cos,sin,smooth,lerp,min,max,abs,col,surface} from './base'
import {sweep,pa,ramp,X,Y} from './carving'
import {weld} from './craft'
export const coal=0x1a1a2c,shadow=0x212237,hemp=0xffddab,jade=0x2f9e9e,sea=0x0f606d,night=0x143c50,
 gilt=0xcd8436,amber=0xfabc60,fleck=0xffebae,copper=0x80411f,red=0x952930,wine=0x4a1f2a,tangerine=0xd64d2b,
 ash=0xc8cacc,raven=0x323142,slate=0x59546a,chestnut=0x522723,grain=0x85402b,tan=0xc5744a,
 skin=0xd5895d,warm=0xb75538,blush=0xb95645,pale=0xe6a775,deep=0x7a3022
export const steel=[shadow,0x535377,0x8b949e,0xe3d2b2],metal=[copper,gilt,amber,fleck,amber,gilt],Z=[0,0,1]
export const silver=[0x443843,0x79717d,0xc3bbc1,0xe1d8c8],smoke=[0x292333,0x504557,0x99949a,0xccc3ba]
export const dyed=(specular,shininess)=>lit(WHITE,{vertexColors:true,side:T.DoubleSide,specular,shininess})
export function clothKit(){
 const fiber=dyed(0x2e2a2e,27)
 // The sweep UVs follow each actual lock, from its root to the tip.
 fiber.customProgramCacheKey=()=> 'forged-silk'
 fiber.onBeforeCompile=q=>{
   q.vertexShader='varying vec2 fiberUv;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfiberUv = uv;')
   q.fragmentShader='varying vec2 fiberUv;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
     float v=fiberUv.y,a=6.2831853*fiberUv.x;
     float wave=sin(3.0*a+v*4.0);
     float root=11.0*a+.39*wave+v*.6;
     float strand=37.0*a+.52*wave-v*.71;
     float g=1.0-.65*smoothstep(2.1,4.3,fwidth(root));
     float p=1.0-smoothstep(1.7,4.17,fwidth(strand));
     float fiberLight=cos(root)*.082*g+(cos(strand)*.139+sin(61.0*a+v*1.56)*.043)*p;
     outgoingLight*=1.0+fiberLight;
     float rim=pow(1.0-abs(dot(normal,normalize(vViewPosition))),3.1);
     outgoingLight+=diffuseColor.rgb*rim*(.161+.273*fiberLight);
     #include <opaque_fragment>
   `)
 }
 return {cloth:dyed(0x211b21,18),skin:dyed(0x271814,26),metal:dyed(0x57442e,42),fiber}
}
export function stamp(parent,b,m,title){
 if(!b.n)return
 const o=b.draw(parent,m)
 o.name=title
 b.release()
 return o
}
export const halo=(x,y,u,v,s,t)=>Math.exp(-(((x-u)/s)**2+((y-v)/t)**2))
export const contour=(a,n)=>Math.sign(a)*abs(a)**n
// Monotone height samples with a Hermite blend in the local interval.
// Four columns give the half width, depth, and the horizontal centre.
export function profile(rows){
 const lo=rows[0][0],hi=rows.at(-1)[0]
 const cuts=rows[0].slice(1).map((_,i)=>rows.map(v=>v[i+1]))
 function at(height){
    const y=min(hi,max(lo,height))
    let k=0
    while(k<rows.length-2&&rows[k+1][0]<y)k++
    const v=(k+(y-rows[k][0])/(rows[k+1][0]-rows[k][0]))/(rows.length-1)
    return cuts.map(slice=>pa(slice,v))
 }
 return {lo,hi,at}
}
export function shaped(b,rows,tone,n=40,m=25,alter=null){
 const {lo,hi,at}=profile(rows),shade=ramp(tone)
 const g=surface(n,m,(u,v)=>{
    const a=tau*u,y=lerp(lo,hi,v)
    const [rx,rz,dx=0,dz=0,curve=1]=at(y)
    const x=dx+rx*contour(sin(a),curve),z=dz+rz*contour(cos(a),curve)
    const c=shade(v)
    if(alter)return alter(x,y,z,a,u,v,c,rx,rz)
    return [x,y,z,u,v,c]
 })
 b.add(weld(g,n),WHITE)
}
// An inset diamond, a coaxial boss and a cut stone on a metal ring.
export function cabochon(b,x,y,z,s=1,gem=jade){
 b.frame(x,y,z,0,b=>{
    b.egg(copper,0,0,0,22,22,7,0,12)
    b.ring(gilt,0,0,4.4,19.78,2.51,0,0,0,23,6)
    b.ring(amber,0,0,7,14.71,2.67,0,0,.26,16,5)
    b.egg(gem,0,0,7.41,13.31,13.31,6.87,0,12)
    b.egg(fleck,-4.31,5.51,13.09,1.97,2.43,1.27,0,6,-.14,-.22,-.31)
    for(let i=0;i<4;i++){
       const a=i*PI*.5
       b.egg(amber,16.61*sin(a),16.61*cos(a),8.18,3.21,4.11,2.19,0,7,0,0,-a)
    }
 },s)
}
export function rib(b,path,thickness,col,axis=X,ratio=.78,sides=6,res=0){
 const n=path.length
 sweep(b,path,Array.isArray(thickness)?thickness:[.81*thickness,thickness,thickness,.85*thickness],col,ratio,sides,res||min(33,3*n-3),axis)
}
