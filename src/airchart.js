// Flight planning for the 24 m long windship. A 2D upper envelope never
// replaces local collision. It is used only by the helm. A person, a sword
// and the miniature spirit still walk against triangles, in either frame.
import {T,abs,min,max,sin,cos,floor,ceil,sqrt,clamp,lerp,vec} from './base'
const span=256
const ref=(x,z)=>(x+128)*span+128+z
export const helmBounds={west:-149,east:151,north:-213,south:138,ceiling:88.5}
export function airChart(w){
 const {fixed}=w.ship.space,{cell,summits}=fixed
 const layer=summits.slice(),temp=new Float32Array(layer.length)
 function point(x,z,h,r=0){
    const d=r+cell*.81
    for(let i=floor((x-d)/cell);i<=floor((x+d)/cell);i++)
     for(let j=floor((z-d)/cell);j<=floor((z+d)/cell);j++){
        const dx=(i+.5)*cell-x,dz=(j+.5)*cell-z
        if(dx*dx+dz*dz>d*d)continue
        const k=ref(i,j)
        if(layer[k]<h)layer[k]=h
     }
 }
 // Dynamic actors / tracks which need their own clear volume. A parked
 // ship must remain clear even if the player returns to ring the bell.
 for(const [x,z,y] of w.ship.dragonLane||[])point(x,z,y+8.786,9.348)
 if(w.ferry?.route)for(const p of w.ferry.route.getSpacedPoints(82))point(p.x,p.z,p.y+8.743,11.266)
 for(let i=0;i<=71;i++){
    const d=18.837+62.663*i/71,a=.302*d
    for(let k=-a;k<=a+1.75;k+=1.735)point(-84+k,69.41-d,28.042+d*.622+2.624,1.859)
 }
 point(-84,97,44.219,38.447)
 // The ship can be parked while a new ridge is being painted.
 for(let i=-3;i<=3;i++)for(let k=-2;k<=2;k++)point(32.813+6*i,92.485+6*k,30.57,5.01)
 for(const [x,z,y] of [[0,65,7],[-7.83,79.13,11],[-21,86.73,15],[-37.54,87,18],[-53,95,22],
    [-56,112,24],[-45,124,27],[-26,128,29],[-7,128,30],[11,126,31]])point(x,z,y,10.46)
 // The maximum active crossing radius includes interpolation and the
 // outermost feather. A disk avoids treating the whole circumscribed box
 // as a ship, particularly when passing a high ridge on the diagonal.
 // Bound the entire square swept during a turn, including a diagonal
 // corner of the 12.72 m bow, the 2.25 m cell and interpolation nodes.
 const radius=ceil((12.72*1.415+cell*2.122)/cell),offsets=[]
 for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){
    if(i*i+j*j<=radius*radius)offsets.push(i*span+j)
 }
 temp.set(layer)
 for(let i=14;i<242;i++)for(let j=14;j<242;j++){
    const k=i*span+j,h=temp[k]
    if(h< -2.9)continue
    for(let m=0;m<offsets.length;m++){
       const dest=k+offsets[m]
       if(layer[dest]<h)layer[dest]=h
    }
 }
 const rate=1.589*cell
 // Lipschitz extension. With bilinear blending the most steeply changing
 // approach is still climbable at full speed, with a limited forward rate.
 for(let i=0;i<layer.length;i++)layer[i]=max(2.854,layer[i]+5.746)
 for(const step of [1,span]){
    for(let i=step;i<layer.length;i++)layer[i]=max(layer[i],layer[i-step]-rate)
    for(let i=layer.length-step-1;i>=0;i--)layer[i]=max(layer[i],layer[i+step]-rate)
 }
 function altitude(x,z){
    const a=x/cell-.5,b=z/cell-.5,i=floor(a),j=floor(b)
    let k=ref(i,j)
    return lerp(lerp(layer[k],layer[k+span],a-i),lerp(layer[k+1],layer[k+span+1],a-i),b-j)
 }
 const levels={min:Infinity,max:-Infinity}
 for(let i=-69;i<71;i++)for(let j=-98;j<66;j++){
    const value=layer[ref(i,j)]
    levels.min=min(value,levels.min);levels.max=max(value,levels.max)
 }
 return {altitude,levels}
}
