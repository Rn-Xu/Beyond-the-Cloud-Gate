// Only real, opaque pieces of the two towers can block the view. The
// lifted plate itself never acts as an occluder, even when it is parked.
// The apertures are slightly larger and timbers slightly smaller here.
// A whole AABB must be behind a plank in EVERY eye before a draw can go.
import {T,vec,abs,min,max} from './base'
import {lampWindows} from './lampwindows'

function timbers(w){
 const boards=[]
 const rail=(horizontal,c,x,u,r,s,slot=null)=>{
    // Local court axes are parallel to world space. U is Z on horizontal
    // planks, Y on screens. Widen the well in both directions.
    const box=new T.Box3(vec(x-r,horizontal?c-.02:u-s,horizontal?u-s:c-.02),
                        vec(x+r,horizontal?c+.02:u+s,horizontal?u+s:c+.02))
    boards.push({horizontal,c,x0:x-r,x1:x+r,u0:u-s,u1:u+s,slot,box})
 }
 const deck=(x,h,z,r,s)=>rail(true,h,x,z,r-.071,s-.071)
 for(const o of w.axisPlanks||[]){
    const {p,x,h,z,rx,rz,well,X,Z,rear,W,H}=o
    p.updateWorldMatrix(true,false)
    const m=p.matrixWorld.elements
    if(m[0]!==1||m[5]!==1||m[10]!==1||m[1]||m[2]||m[4]||m[6]||m[8]||m[9])continue
    const cx=m[12]+x,cz=m[14]+z,level=m[13]+h
    if(!well){
       deck(cx,level,cz,rx,rz)
       continue
    }
    const d=well+.054,a=m[12]+X,b=m[14]+Z
    const slot={x0:a-d,x1:a+d,u0:b-d,u1:b+d}
    // Through the narrowest edge of the stringer under the floorboard.
    rail(true,level-.047,cx,cz,rx-.056,rz-.056,slot)
    rail(true,level-o.depth+.016,cx,cz,rx-.061,rz-.061,slot)
    // seasonScreen's backboard, not the gilt stars or tiny reliefs.
    rail(false,m[14]+rear,cx,level+.47*H,W*.5-.051,H*.46)
 }
 return boards
}
function blocks(b,q,lo,hi){
 const h=b.horizontal
 const a=h?lo.y:lo.z,d=h?hi.y:hi.z
 const A=h?lo.z:lo.y,B=h?hi.z:hi.y
 const c=h?q.y:q.z,Y=h?q.z:q.y
 const gap=b.c-c
 let k,t
 if(gap>0){
    if(a<b.c+.038)return false
    k=gap/(d-c);t=gap/(a-c)
 }else{
    if(d>b.c-.038)return false
    k=gap/(a-c);t=gap/(d-c)
 }
 const x=q.x,u=x+(lo.x-x)*(lo.x<x?t:k),v=x+(hi.x-x)*(hi.x>x?t:k)
 if(u<=b.x0||v>=b.x1)return false
 const j=Y+(A-Y)*(A<Y?t:k),l=Y+(B-Y)*(B>Y?t:k)
 if(j<=b.u0||l>=b.u1)return false
 const f=b.slot
 return !f||u>=f.x1||v<=f.x0||j>=f.u1||l<=f.u0
}
export function starScreens(w,view){
 const all=timbers(w),selected=[],rooms=lampWindows(w,view)
 let n=0,hits=0,tiles=0,skips=0,interior=false
 function begin(){
    interior=false;n=0;selected.length=0
    if(!all.length||w.disablePanels||(__DEBUG__&&w.disableStarScreen)||
       !view.count||view.count>2||w.renderer.shadowMap.needsUpdate)return false
    const p=view.center
    if(abs(p.z+30.314)>14.13||p.y<21.38||p.y>35.47||abs(abs(p.x-89)-10.857)>9.411)return false
    interior=rooms.update()
    if(interior){n=view.count;return true}
    for(const b of all){
       if(abs((b.x0+b.x1)*.5-p.x)>9.77||!view.box(b.box))continue
       let both=true
       for(let i=0;i<view.count;i++){
          const e=view.positions[i]
          if(abs(b.c-(b.horizontal?e.y:e.z))<.178){both=false;break}
       }
       if(both)selected.push(b)
    }
    if(!selected.length)return false
    n=view.count
    return true
 }
 function hidden(box){
    if(!n)return false
    if(interior){
       const blocked=rooms.covered(box)
       if(__DEBUG__&&blocked)hits++
       return blocked
    }
    for(let i=0;i<n;i++){
       let seen=true
       for(let b of selected){
          if(blocks(b,view.positions[i],box.min,box.max)){seen=false;break}
       }
       if(seen)return false
    }
    if(__DEBUG__)hits++
    return true
 }
 // Partition the disk conservatively into squares, rejecting only tiles
 // wholly dry, outside the frustum, or behind a real opaque sheet. The
 // water itself is a flat CircleGeometry; its normals move in the shader.
 const patch=new T.Box3(vec(),vec())
 let pond=null,R=0
 function visit(x,z,r,level){
    if(__DEBUG__)tiles++
    const a=max(0,abs(x-pond.x)-r),b=max(0,abs(z-pond.z)-r)
    if(a*a+b*b>R*R)return false
    patch.min.set(x-r,pond.y-.004,z-r);patch.max.set(x+r,pond.y+.004,z+r)
    if(!view.box(patch)||hidden(patch))return false
    if(level<=0)return true
    r*=.5
    return visit(x-r,z-r,r,level-1)||visit(x-r,z+r,r,level-1)||
           visit(x+r,z+r,r,level-1)||visit(x+r,z-r,r,level-1)
 }
 function pool(level,radius){
    if(view.count!==1||view.center.y<level.y+.29||abs(level.x-89)>.04||
       abs(level.z+30.37)>.04||radius!==11.003||!begin())return true
    pond=level;R=radius+.021
    const ok=visit(level.x,level.z,R,7)
    if(__DEBUG__&&!ok)skips++
    return ok
 }
 w.canSeeStarLake=pool
 const api={hidden,update(){
    hits=0
    return begin()
 }}
 if(__DEBUG__)w.starScreen={all,selected,rooms,get hits(){return hits},get tiles(){return tiles},get skips(){return skips}}
 return api
}
