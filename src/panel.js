import {T,PI,tau,half,sin,cos,max,min,abs,atan2,hypot,sqrt,clamp,lerp,tint,surface,Batch,WOOD,GOLD,PAVE,WHITE} from './base'
import {gilt,bronze,teal,malachite,wire,flourish,pair,fine,lotusBoss} from './craft'
const wine=0x8a3e25,deep=0x633026,apricot=0xe19662,paper=0xffe0aa

// A timber wall with a circular cut-out. Each quarter is a loft from the
// actual circle to the wall, with an inset return around the inner edge.
export function moonWindow(b,x,y,z,W,H,angle=0,detail=true){
 b.frame(x,y,z,angle,()=>{
   const a=W*.5,h=H*.493,r=min(a*.727,h*.649),yc=h+.019,n=64
   const edge=(u,v)=>{
     const k=u*tau,s=sin(k),c=cos(k)
     const d=min(a/max(1.e-4,abs(s)),h/max(1.e-4,abs(c)))
     return [s*lerp(r,d,v),yc+c*lerp(r,d,v)]
   }
   for(let d of pair){
     b.add(surface(n,1,(u,v)=>{
       const [X,Y]=edge(u,v)
       return [X,Y,d*.083,(X+a)/W,Y/H,tint(0xf4d3a7,.73+.139*v+.064*cos(u*16))]
     },d<0),WHITE)
     b.ring(wine,0,yc,d*.093,r+.062,.078,0,0,0,n,7)
     b.ring(gilt,0,yc,d*.128,r+.127,.014,0,0,0,n,5)
     b.ring(wire,0,yc,d*.14,r+.009,.016,0,0,0,n,5)
     b.box(0x804323,0,.439,d*.111,W,.839,.091,WOOD)
     b.box(teal,0,.413,d*.166,W-.39,.531,.034)
     b.box(gilt,0,.829,d*.152,W,.064,.082)
     b.plane(0xffdf9c,0,H-.496,d*.109,W,.309,GOLD,0,d>0?0:PI,0,2,1)
     for(let side of pair){
       const X=(a-.21)*side
       b.box(wine,X,yc,d*.098,.085,H-.183,.128,WOOD)
       fine(b,f=>{
         f.box(gilt,(a-.303)*side,yc,d*.14,.014,H-.191,.027)
         for(let q of pair){
           f.box(gilt,X-.138*side,yc+q*(r+.083),d*.124,.147,.147,.031,0,0,0,.785)
           f.egg(teal,X-.138*side,yc+q*(r+.083),d*.148,.052,.052,.027,0,9)
         }
         flourish(f,(u,v,t)=>[side*(.172+u*(a-.519)),.406+v*.389,d*(.195+t)],.016,gilt)
       })
     }
     fine(b,f=>lotusBoss(f,0,.417,d*.183,.154,d>0?0:PI))
   }
   b.add(surface(n,1,(u,v)=>[...edge(u,0),v*.22-.11,u,v,wine]),WHITE)
   // Open fretwork only around the upper and side margins, no opaque glass.
   for(let d of pair){
     for(let i=0;i<3;i++){
       const U=[.54,.707,.872][i]
       const A=r*sqrt(1-U*U)
       b.box(wine,d*r*U,yc,0,.039,A*2,.036,WOOD)
       for(let s of pair)b.box(gilt,d*r*U,yc+s*A*.859,0,.061,.062,.044)
     }
     for(let h of [.0,.163,.31]){
       const ext=r*sqrt(1-h*h)-.54*r
       for(let s of h?[1,-1]:[1])b.box(wine,d*(r*.54+ext*.5),yc+s*r*h,0,ext,.033,.037,WOOD)
     }
     b.box(wine,0,yc+d*.813*r,0,1.166*r,.044,.051,WOOD)
   }
 })
}

export function hinged(b,x,y,z,W,H,angle=0,overRail=false){
 b.frame(x,y,z,angle,()=>{
   b.box(0x773422,0,.563,0,W,1.096,.211,WOOD)
   b.box(0xc17348,0,1.147,0,W,.112,.337,WOOD)
   b.box(gilt,0,1.196,0,W,.031,.352)
   b.box(teal,0,H-.516,0,W,.755,.173)
   const start=H-(overRail?.731:.893),drop=overRail?.212:.524
   const lip=start-drop,tilt=-Math.atan2(.526,drop)
   b.box(gilt,0,H-.894,0,W,.076,.242)
   for(let d of pair){
     const X=d*(W*.5-.284)
     b.box(wine,X,H*.5,0,.099,H-.152,.221,WOOD)
     for(let a of pair){
       b.box(bronze,d*W*.211,.571,a*.123,W*.371,.759,.051)
       b.box(0xb75a39,d*W*.211,.571,a*.153,W*.348,.691,.024,WOOD)
       b.plane(0xffcf82,0,H-.538,a*.102,W,.425,GOLD,0,a>0?0:PI,0,2,1)
       b.box(gilt,0,H-1.316,a*.129,W,.041,.04)
       fine(b,f=>lotusBoss(f,d*W*.211,.578,a*.18,.214,a>0?0:PI))
     }
     // One pane is held up on stays. Its projection is deliberately shallow
     // beside the stair and leaves a clear standing head height.
     b.rod(gilt,[X,lip-.32,.009],[X,lip,.526],.018,.016,0,7)
     b.box(wine,X,(start+lip)*.5,.275,.068,Math.hypot(.526,drop),.066,0,tilt)
   }
   for(let k=0;k<18;k++){
      b.rod(k%4?0xd89b57:0xb4622e,[-W*.456,start-drop*k/18,.014+k*.029],[W*.456,start-drop*k/18,.014+k*.029],.0161,.0161,0,7)
   }
   b.box(darkWood,0,lip,.533,W*.935,.074,.078,WOOD)
   // Recessed bottom jamb, visible and solid, does not fill the opening.
   for(let k=-3;k<=3;k++)b.box(wine,k*(W-.62)*.16,1.347,.017,.045,.279,.047,WOOD)
   b.box(darkWood,0,1.48,.017,W-.426,.05,.061,WOOD)
 })
}
const darkWood=0x683223
