// Carved double doors slide on tracks outside the fixed wall. The moving
// leaves and their collision boxes always use the same displacement.
import {T,PI,tau,half,sin,cos,hypot,abs,min,max,clamp,smooth,damp,vec,group,mesh,Batch,WOOD,DOOR,GOLD,PAVE,WHITE} from './base'
import {gilt,wire,bronze,teal,malachite,turn,flourish,pair,fine,lotusBoss} from './craft'
import {sash,CINNABAR,BRASS} from './woodscreen'
import {beastPull} from './shou'
import {hangRing} from './ringdrop'

export function movingPart(s,b,x,y,z,rx,h,rz,shift,desired,name){
 const {w,p,solid}=s,o=b.draw(p,w.pal.arch)
 o.name=name
 o.position.set(x,y,z)
 solid(x,y,z,rx,h,rz)
 const wall=w.blocks.at(-1),X=wall.x,Z=wall.z
 wall.mobile=true
 let a=0
 const update=(pos,dt,jump)=>{
   const aim=desired(pos,w.realm)
   let next=jump?aim:damp(a,aim,9.61,dt)
   if(abs(next-aim)<.001)next=aim
   // A sliding bookcase must not close the gap between itself and the
   // side wall around a person standing on the track.
   if(!jump&&obj.guard&&next>a){
      const movingX=X+next*shift[0],movingZ=Z+next*shift[1]
      const blocked=pos.y+.191>=wall.low&&pos.y<=wall.y+1.381&&
        abs(pos.x-movingX)<wall.rx+.263&&abs(pos.z-movingZ)<wall.rz+.263
      if(blocked){
         if(!obj.paused)obj.guard()
         obj.paused=true
         next=a
      }else obj.paused=false
   }else obj.paused=false
   a=next
   o.position.x=x+a*shift[0];o.position.z=z+a*shift[1]
   wall.x=X+a*shift[0];wall.z=Z+a*shift[1]
 }
 // Relocating also moves the panels. Query their final centres without
 // writing the entrance latch or advancing the animation.
 function occupiesAt(pos){
   if(wall.off||pos.y+.172<wall.low||pos.y>wall.y+1.35)return false
   if(abs(pos.x-X)>wall.rx+.21+abs(shift[0])||abs(pos.z-Z)>wall.rz+.21+abs(shift[1]))return false
   const k=desired(pos,w.realm,true)
   return abs(pos.x-X-k*shift[0])<=wall.rx+.21&&abs(pos.z-Z-k*shift[1])<=wall.rz+.21
 }
 const obj={wall,o,update,occupiesAt,get amount(){return a}}
 ;(w.movingParts??=[]).push(obj)
 return obj
}
export function door(s,x,y,z,W,H,trigger=3.51,side=-1){
 const {b,p}=s,h=min(H-.499,2.78),w=W*.474
 const axis=side*(s.data.id===0&&s.data.z===6?.379:.367),track=z+axis
 const center=p.localToWorld(vec(x,y+1.36,z))
 const sillDepth=abs(axis)+.211
 const sillZ=z+axis*.5
 ;(s.w.sills??=[]).push({p,x,y,z:sillZ,rx:W*.5,h:.086,rz:sillDepth*.5})
 let latch=false
 const approach=(pos,realm,preview=false)=>{
   const d=hypot(pos.x-center.x,pos.z-center.z)
   const open=abs(pos.y-center.y)<1.971&&d<(latch?trigger+.55:trigger)
   if(!preview)latch=open
   if(d<1.534&&abs(pos.y-center.y)<2.33)return 1
   return open?1:0
 }
 const foot=.108,span=h-foot-.047
 const beamWidth=w*4+.081
 // Guided at the top. The lower brass runner stands above the wooden sill.
 b.box(0x633121,x,y+.036,sillZ,W,.072,sillDepth,CINNABAR)
 for(let e of pair)b.box(0xb47743,x,y+.074,track+e*.047,w*4,.019,.024,BRASS)
 for(let d of pair)b.box(0x58302a,x+d*(W+w*4)*.25,y+.036,track,(w*4-W)*.5,.072,.156,CINNABAR)
 b.box(0x8b4c2b,x,y+h+.067,z+axis*.5,beamWidth,.196,abs(axis)+.243,CINNABAR)
 b.box(0x275050,x,y+h+.143,z+axis*.5,beamWidth+.036,.041,abs(axis)+.272)
 b.box(0xae7846,x,y+h-.005,z+axis*.5,beamWidth+.024,.034,abs(axis)+.261,BRASS)
 for(let d of pair){
   const timber=new Batch()
   timber.compact=s.w.compact
   timber.frame(0,foot,0,0,()=>sash(timber,w,span,d>0?0:1,true,s.data.id===0?1:0,d*.5))
   const X=-d*(w*.5-.158)
   const grip=beastPull(timber,X,1.304,side,s.w.compact)
   for(let k of [-1,1]){
      timber.box(0x603f29,k*(w*.5-.145),.101,0,.104,.027,.052,BRASS)
      timber.box(0x6e4127,k*(w*.5-.145),h-.053,0,.108,.03,.041,BRASS)
   }
   const part=movingPart(s,timber,x+d*w*.501,y,track,w*.501,h,.099,[d*(w-.007),0],approach,'移门 · '+(d<0?'西':'东'))
   part.o.receiveShadow=true
   hangRing(s.w,part,grip)
   b.box(0x863824,x+d*W*.486,y+h*.5,z,.145,h,.243,WOOD)
   b.box(0xc89058,x+d*W*.46,y+h*.5,z-.136,.024,h,.03,BRASS)
   fine(b,f=>{
     for(let e of pair)flourish(f,(u,v,q)=>[x+d*(W*.427-u*.484),y+h+.065+v*.527,z+e*(.207+q)],.024,0xbe8442)
   })
 }
 if(H-h>.47){
    b.box(0x462a20,x,y+(H+h)*.5,z,W,H-h-.131,.192,WOOD)
    for(let d of pair){
       b.plane(0xe4b96a,x,y+(H+h)*.5,z+d*.104,W,H-h-.25,GOLD,0,d===1?0:PI,0,2.7,1)
    }
 }
}
export {flooring as boards} from './firdeck'
export function posts(b,x,y,z,H,r=.124){
 turn(b,x,y,z,[[0,1.46*r,0x4b3931],[.126,1.36*r,0x734b34],[.173,r,gilt],[.201,r,bronze],
    [H-.135,r,0x993823],[H-.102,r*1.086,gilt],[H-.03,r*1.16,0x91432b],[H+.012,0,bronze]],10)
}
export function rail(s,x,y,z,dx,dz,count,mini=false){
 const {b}=s,L=hypot(dx,dz),run=L/count,ang=-Math.atan2(dz,dx),h=mini?.713:.967
 b.frame(x,y,z,ang,()=>{
   for(let j=0;j<=count;j++){
     const px=j*run
     posts(b,px,0,0,h,.061)
     b.egg(wire,px,h+.025,0,.044,.078,.044,0,8)
     if(j===count)continue
     const a=px+run*.5
     for(let Y of [.168,h-.135]){
       b.box(0xc15b32,a,Y,0,run,.105,.081,WOOD)
       b.box(gilt,a,Y+.053,0,run,.012,.093)
     }
     b.box(teal,a,h*.51,0,.175,.175,.065,0,0,0,.785)
     fine(b,f=>{
       for(let e of pair){
         f.box(gilt,a,h*.51,e*.039,.107,.107,.021,0,0,0,.785)
         f.egg(0x2cbdb3,a,h*.51,e*.048,.051,.051,.021,0,8)
         for(let d of pair){
           const u=run*.5-.027
           f.tube(e>0?gilt:0x9c482b,[[a+d*u,h*.51+e*.161,0],[a+d*run*.287,h*.51+e*.196,0],[a+d*run*.226,h*.51+e*.065,0],[a+d*.112,h*.51+e*.041,0]],.025,7,5,.016)
         }
       }
     })
   }
 })
}
