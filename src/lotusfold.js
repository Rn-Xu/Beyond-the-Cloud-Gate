// A shallow lotus cradle. The three bearing patches are planar so the
// rice soles can sit on them. Ribs sink under a cake, then emerge from
// the turned lip. A second skin and selvedge keep the edge solid in XR.
import {T,PI,tau,sin,cos,smooth,exp,max,min,hypot,col,surface,WHITE,Batch,lit} from './base'
import {guiFlower} from './harepin'
import {places} from './mooncakes'

export function foldedLeaf(p,small){
 const b=new Batch(),n=small?64:108,m=small?14:24
 const low=col(0x205143),high=col(0x80ac5c),pale=col(0xd7da64),gold=col(0xf6ce74)
 const under=col(0x488557)
 const dark=col(0x294936)
 const point=(u,v,h=0)=>{
    const a=tau*(u-.5)
    const lobe=.029*cos(9*a-.103)+.018*cos(18*a+.32)+.041*cos(3*a-1.79)
    const wave=.026*sin(a*2+.143)-.021*sin(7*a)*v
    const cleft=1-smooth(min(u,1-u),0,.077)
    const turn=smooth(v,.759,.998)
    const edge=turn**2
    const ang=a+wave-.113*cleft*(2*u-1)*smooth(v,0,.902)
    const rho=v*(.387+.161*lobe*turn-.061*cleft*turn+.008*cos(a*2))
    const curl=.043+.019*cos(a*3-.78)+.011*sin(a*7+2.4)+.011*cos(a*9)
    return [rho*sin(ang),curl*edge-.00016+h,rho*cos(ang)]
 }
 for(const side of [1,-1]){
   b.add(surface(n,m,(u,v)=>{
     const [x,y,z]=point(u,v,side===1?0:-.0074)
     const a=u*tau
     let d=3
     for(const [i,j] of places)d=min(d,hypot(x-i,z-j))
     const t=sin(11*a+.94*v)
     const grain=.079*sin(80*a+.77*cos(v*29.71))+.062*sin(v*61.903+2*a)
     const c=side===1?low.clone().lerp(high,smooth(v,.17,.911)):dark.clone().lerp(under,.35+.28*t)
     c.lerp(pale,(.39+.23*t)*smooth(v,.86,1)).multiplyScalar(1+.134*t+grain)
     if(side===1)c.multiplyScalar(.298+.702*smooth(d,.03,.126))
     return [x,y,z,u,v,c]
   },side===1),WHITE)
 }
 b.add(surface(n,5,(u,v)=>{
    const [x,y,z]=point(u,1,-.0074*v)
    const k=1+.008*sin(v*PI)
    return [x*k,y,z*k,u,v,gold.clone().lerp(high,.292+.375*v)]
 }),WHITE)
 // The slit at the back edge shares a finishing strip with the rim.
 for(const u of [0,1]){
    b.add(surface(3,m,(a,v)=>{
       return [...point(u,v,-.0074*a),a,v,0xacb857]
    },!u),WHITE)
 }
 for(let k=0;k<=12;k++){
    const o=k/12
    const mid=v=>o+.0044*sin(v*PI)*sin(3.17*k)*sin(o*PI)
    const rib=t=>{
       const v=.029+t*.949
       return point(mid(v),v,-.00229+.00376*smooth(v,.739,.914))
    }
    const path=Array.from({length:20},(_,i)=>rib(i/19))
    b.tube(k%3?0x95b856:0xced169,path,.00161,small?16:25,small?4:6,.00184)
    if(k%3===0){
       const p=path.at(-1)
       b.egg(0xffdd86,p[0],p[1]+.0017,p[2],.006,.0046,.006,0,7)
    }
    if(!small)for(let d of [-1,1])for(let j=0;j<3;j++){
        if(!k&&d<0||k===12&&d>0)continue
        const path=Array.from({length:9},(_,i)=>{
            const t=i/8,v=.735+.053*j+.132*t
            return point(mid(v)+d*(.038*t+.005*sin(PI*t)),v,.00034)
        })
        b.tube(j?0x89ab52:0xa4b35b,path,.00097,9,4,.0004)
    }
 }
 b.egg(0xb9ba55,0,-.004,0,.029,.012,.028,0,11)
 for(let [u,r] of [[.564,.021],[.392,.012],[.753,.016],[.259,.011],[.28,.007]]){
    const [x,y,z]=point(u,.914,r*.321)
    b.egg(0xbbe8bc,x,y,z,r,r*.727,r*.931,0,small?7:12)
    b.egg(0xffefb1,x-r*.29,y+r*.647,z+r*.14,r*.246,r*.109,r*.219,0,7)
 }
 for(let [u,h] of [[.959,.022],[.937,.016],[.341,.018]]){
    const [x,y,z]=point(u,.92,.006)
    guiFlower(b,x,y,z,h,-PI*.42,-u*PI,.32,small)
 }
 const material=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:37,specular:0x3d534a})
 material.customProgramCacheKey=()=> 'lotus-fold'
 material.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     float rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
     outgoingLight+=diffuseColor.rgb*vec3(.487,.319,.167)*(.711+.527*rim);
     #include <opaque_fragment>
   `)
 }
 const leaf=b.draw(p,material)
 leaf.name='掌中荷 · 承露'
 leaf.visible=false
 return leaf
}
