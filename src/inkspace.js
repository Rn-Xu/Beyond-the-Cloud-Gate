import {vec,abs,min,max} from './base'
import {album} from './papermount'
import {buildClearance} from './clearspace'

// A painting can be redrawn from the house. Its collision data is swapped
// with the mesh, never mixed into the permanent cliff or vessel meshes.
// Keep coordinates in world metres so the sword and the XR head see
// the same triangles when approaching the landscape from the side.
export function inkSpace(dream,fixed){
 const {x:X,y:Y,z:Z}=album
 const near=(x,z,r=0)=>abs(x-X)<23+r&&abs(z-Z)<17+r
 const inside=(x,y,z,r=0)=>near(x,z,r)&&y>Y-3.64-r&&y<Y+24.42+r
 let bank=null,buildings=null
  dream.construction=objects=>{
     buildings=objects?.length?buildClearance({masonry:objects}):null
     return buildings?.stats
  }
 function index(){
    const objects=dream.masonry
    bank=objects?.length?buildClearance({masonry:objects}):null
    return bank?.stats
 }
 dream.refresh=index
 function terrain(x,z,ceiling,hit){
    const first=fixed.terrain(x,z,ceiling,hit)
    if(!bank||!near(x,z)||ceiling<Y-.626)return first
    const ground=bank.terrain(x,z,ceiling,first)
    return buildings?buildings.terrain(x,z,ceiling,ground):ground
 }
 function body(x,y,z,walk=false,eye=false,search=0,units=1,margin=0){
    const first=fixed.body(x,y,z,walk,eye,search,units,margin)
    if(!bank||(!search&&first)||!inside(x,y,z,search+margin))return first
    const found=bank.body(x,y,z,walk,eye,search,units,margin)
    if(!buildings||!search&&found)return search?min(first,found):found
    const last=buildings.body(x,y,z,walk,eye,search,units,margin)
    return search?min(first,found,last):last
 }
 function cast(x,y,z,ray,limit=1,margin=.048){
    const a=fixed.cast(x,y,z,ray,limit,margin)
    if(!bank||a<=0||!inside(x,y,z,ray.length()*a+margin))return a
    const b=bank.cast(x,y,z,ray,a,margin)
    return buildings&&b>0?buildings.cast(x,y,z,ray,b,margin):b
 }
 function limitBox(eye,part,bound){
    const first=fixed.limitBox(eye,part,bound)
    if(!bank||first<=0||!inside(eye.x,eye.y,eye.z,9))return first
    const t=bank.limitBox(eye,part,first)
    return buildings&&t>0?buildings.limitBox(eye,part,t):t
 }
 function skyline(x,z,r,base=-20){
    const first=fixed.skyline(x,z,r,base)
    // Floating lamps are placed before the first painting. Keep sparks
    // above the highest possible brushstroke, even after a restart.
    return near(x,z,r)?max(first,Y+19.72):first
 }
 return {...fixed,terrain,body,cast,limitBox,skyline}
}
