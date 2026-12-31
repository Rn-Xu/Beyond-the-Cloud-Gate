import {PI,tau,half,sin,cos,hypot,abs,clamp,lerp,smooth,vec,tint,group,surface,min,max,ceil,PAVE,WHITE,WOOD,GOLD,DOOR,TILE} from './base'
import {wire,gilt,bronze,teal,malachite,cinnabar,pair,turn,fine,lotusBoss,flourish,leafRelief} from './craft'
import {ridgeEnd,parade} from './ridgecrown'
import {frontTiles} from './tileends'
import {soffit} from './flyingrafter'
import {hipTiles} from './tilework'
import {sweep,plume} from './carving'
const indigo=0x263746,slate=0x334b55,navy=0x182934,oxblood=0x762724

// Raised fishtail finials, with a forked crest and two opposing scrolls.
function finial(b,x,y,z,a,s,luxe){
 b.frame(x,y,z,a,()=>{
    sweep(b,[[0,-.125,-.23],[0,.011,-.061],[0,.123,.116],[0,.314,.207],[0,.553,.182],[0,.663,.258]],
     [.112,.164,.14,.098,.048,.003],[navy,teal,slate,gilt,wire],.684,8,14,[0,1,0])
    b.tube(gilt,[[0,.034,-.27],[0,.132,-.079],[0,.271,.098],[0,.436,.141],[0,.62,.212]],.035,12,5,.009)
    if(!luxe)return
    fine(b,f=>{
      for(let d of pair){
       f.tube(wire,[[d*.008,.102,-.308],[d*.098,.091,-.112],[d*.103,.138,.068],[d*.066,.307,.191],[d*.016,.51,.191]],.016,11,5,.007)
       plume(f,[[d*.016,.049,-.1],[d*.067,.131,-.13],[d*.092,.26,-.114],[d*.078,.35,-.053]],.047,[0x226561,gilt,wire],[0,1,0],.16,9,.54,6)
       f.egg(gilt,d*.103,.059,.027,.04,.046,.041,0,7)
       f.tube(bronze,[[d*.042,.046,.169],[d*.112,.108,.217],[d*.106,.226,.255],[d*.038,.302,.219]],.023,8,5,.007)
      }
      f.egg(0x67daca,0,.176,.272,.061,.065,.063,0,9)
    })
 },s)
}

// Curved hip roofs. Courses are lofted over the very same surface as the
// tile bed, with matching tangents at all four corners and a solid fascia.
export function roof(b,x,y,z,W,D,H,detail=0,stacked=false){
 const w=W*.5,d=D*.5,r=max(.012,(w-d)*.87+.115*w)
 b.shelter?.(x,y+H+.41,z,w+.208,d+.208)
 const extent=typeof stacked==='number'?stacked:1
 b.roofSupport?.(x,y,z,w,d,r,H,extent)
 const crown=b.site===3?0x466877:b.site===2?0x375665:indigo
 const ceramics=b.clay&&!!detail
 const N=ceramics?48:detail?24:16,M=ceramics?14:detail?10:6
 const rise=(u,v)=>H*(v*(.46+.54*v)+(.413-.31*v-.103*v*v)*u**6)+.07
 const foot=(side,u,v)=>{
    const sign=side>=2?-1:1
    const X=side%2?lerp(w,r,v):u*lerp(w,r,v)
    const Z=(side%2?-u:1)*d*(1-v)
    return [x+sign*X,y+rise(u,v),z+sign*Z]
 }
 if(__DEBUG__&&b.audit)b.audit.structures.push({kind:'tiles',x,y:y-.246,z,w:w+.32,d:d+.32,h:1.16*H+1.12})
 for(let side=0;side<4;side++){
   const F=(u,v)=>foot(side,u,v*extent),span=side%2?D:W,ox=sin(side*half),oz=cos(side*half)
   b.lod?.push([b.n,N,M,'sheet','hip'])
   b.add(surface(N,M,(u,v)=>{
      const loss=side%2?1-v*extent:lerp(1,r/w,v*extent)
      const tx=.5+(u-.5)*loss
      const pt=F(2*u-1,v)
      if(ceramics)pt[1]-=.012
      return [...pt,tx*span/2.68,v*(side%2?w-r:d)*.445,tint(b.site===3?0xaccbdb:0xa5c0cd,.847+.183*v)]
   }),WHITE,TILE)
   const line=(h,out=0)=>Array.from({length:N+1},(_,k)=>{
     const [X,Y,Z]=F(k*2/N-1,0)
     return [X+ox*out,Y+h,Z+oz*out]
   })
   b.add(surface(N,4,(u,v,i,k)=>{
     const [X,Y,Z]=F(u*2-1,0),c=[0x843429,0xa64a30,0x123d43,0x206567,0xd1974b][k]
     return [X,Y-.276+.274*v,Z,u,v,c]
   }),WHITE)
   if(b.handGarden&&W>18)soffit(b,(u,v)=>F(2*u-1,v),span,true,true)
   else b.add(surface(N,2,(u,v)=>{
     const [X,Y,Z]=F(2*u-1,v*.24)
     return [X,Y-.271-.101*v,Z,u*span*.35,v*.61,tint(0x9c4c35,1-.36*v)]
   },true),WHITE,WOOD)
   b.tube(0x6b3328,line(-.216,-.018),.084,N+8,6,.084,WOOD)
   b.tube(ceramics?0x925c36:gilt,line(-.115,.013),.029,N+6,5)
   if(ceramics)b.tube(0x1f3543,line(-.052,-.028),.042,N+6,6)
   else b.tube(0xb77942,line(-.012,.019),.047,N+6,6)
   if(ceramics){
     const work=hipTiles(b,F,side,span,w,r,extent)
     frontTiles(b,work,u=>F(2*u-1,0))
   }else if(detail||!stacked&&W>5){
     // Half-round glazed ceramic caps narrow towards the hip. Taper the
     // barrels before they converge instead of running them through the ridge.
     fine(b,f=>{
       const n=ceil(span/(b.compact?.303:.245)),rows=detail&&!b.compact?8:5
       for(let i=1;i<n;i++){
         const u=-1+2*i/n,thick=.066/Math.max(.01,span*.5)
         f.add(surface(4,rows,(du,s)=>{
            const v=s*(side%2?.857:.966),t=PI*du
            const [X,Y,Z]=F(u+thick*cos(t),v)
            const fade=side%2?1-v*extent:lerp(1,r/w,v*extent),lip=.009+.054*sin(t)*(.36+.64*fade)
            return [X,Y+lip,Z,du,v,tint(du===.5?0x47627b:crown,.77+.36*du)]
         },true),WHITE)
         const [X,Y,Z]=F(u,0)
         f.rod(crown,[X,Y+.008,Z],[X+.062*ox,Y+.008,Z+.062*oz],.082,.071,0,7)
         f.rod(i%5===0?wire:0xb4854d,[X+.06*ox,Y+.008,Z+.06*oz],[X+.077*ox,Y+.008,Z+.077*oz],.052,.035,0,7)
         if(i%2===1&&!b.compact)f.rod(0xaf7c46,[X,Y-.155,Z],[X+ox*.037,Y-.155,Z+oz*.037],.036,.027,0,5)
       }
     })
   }
   if(side%2)continue
   for(const sign of pair){
     const dir=side===2?-1:1,p=F(sign,0)
     const crest=Array.from({length:13},(_,k)=>F(sign,k/12))
     const before=b.faces
     b.tube(slate,crest,.163,16,7,.092)
     b.tube(ceramics?0xab753e:gilt,crest.map(([X,Y,Z])=>[X,Y+.136,Z]),.049,16,6,.024)
     const yaw=Math.atan2(sign*dir*(w-r),dir*d)
     if(ceramics){
        if(__DEBUG__)b.crestSupport=[before,b.faces]
        parade(b,v=>F(sign,v),yaw,H,extent)
        continue
     }
     finial(b,p[0],p[1]+.15,p[2],yaw,clamp(H*.59,.64,1.17),detail)
     if(detail){
       fine(b,f=>{
         for(let i=1;i<=3;i++){
            const [X,Y,Z]=F(sign,.121*i+.028)
            f.frame(X,Y+.183,Z,yaw,f=>{
              f.egg(malachite,0,0,0,.072,.093,.119,0,8,-.268)
              f.egg(gilt,0,.086,.079,.058,.066,.061,0,8)
              f.rod(wire,[0,.086,.113],[0,.07,.196],.028,.002,0,5)
              for(const d of pair)f.tube(gilt,[[0,-.004,.06],[d*.078,.041,-.01],[d*.105,.109,-.103],[d*.09,.197,-.199]],.042,7,5,.003)
            })
         }
       })
     }
   }
 }
 if(stacked)return
 if(r>.351){
   const before=b.faces
   b.box(indigo,x,y+H+.133,z,2*r+.284,.292,.295)
   b.box(gilt,x,y+H+.286,z,2*r+.271,.037,.31)
   b.rod(0x305566,[x-r,y+H+.316,z],[x+r,y+H+.316,z],.066,.066,0,10)
   if(__DEBUG__)b.crestSupport=[before,b.faces]
   for(let sg of pair){
      if(ceramics){
        ridgeEnd(b,x+sg*r,y+H+.295,z,sg,min(1.245,.72+H*.249),r)
        continue
      }
      finial(b,x+sg*r,y+H+.295,z,sg*half,min(1.245,.72+H*.249),detail)
      fine(b,f=>{
        for(const d of pair){
          const P=(u,v,h)=>[x+sg*(r-.178-u*min(.975,r*.561)),y+H+.326+v*.576,z+d*(.051+h)]
          if(r>1.25)flourish(f,P,.024,bronze)
        }
      })
   }
 }else{
   const h=y+H
   turn(b,x,h,z,[[.048,.377,navy],[.161,.381,gilt],[.234,.29,teal],[.329,.206,malachite],
      [.383,.236,gilt],[.432,.137,bronze],[.658,.062,wire],[.991,.012,wire]],12)
   b.egg(gilt,x,h+.68,z,.101,.126,.101,0,12)
   for(let j=0;j<8;j++){
      const a=j*tau/8
      b.egg(gilt,x+.181*sin(a),h+.443,z+.181*cos(a),.064,.157,.042,0,7,.447,a)
   }
 }
}

export function ceiling(b,x,y,z,W,D,eave){
 // The panel is recessed between the beams. Joists terminate at a circular
 // coffer, leaving the whole gilded disk legible from below.
 const r=min(W,D)*.296,k=ceil(W/.36)
 for(let i=0;i<=k;i++){
   const dx=-W*.5+i*W/k
   const cut=abs(dx)<r+.1?Math.sqrt((r+.1)**2-dx*dx):0
   const halfSpan=.5*D+.722*eave
   for(const dir of pair){
     const len=halfSpan-cut
     b.box(0xbc512a,x+dx,y-.05,z+dir*(cut+.5*len),.104,.141,len,WOOD)
     if(i%2===1)fine(b,f=>f.box(malachite,x+dx,y-.126,z+dir*(cut+.5*len),.107,.029,len))
   }
 }
 b.cyl(malachite,x,y-.098,z,r+.064,.071,r+.065,0,48)
 b.ring(0xc99a4e,x,y-.132,z,r+.041,.051,half,0,0,60)
 b.ring(teal,x,y-.117,z,r+.145,.065,half,0,0,60)
 fine(b,f=>{
   for(let i=0;i<24;i++){
     const a=i*PI/12,t=sin(a),c=cos(a)
     f.egg(wire,x+t*(r+.104),y-.17,z+c*(r+.104),.023,.025,.036,0,6,0,a)
   }
 })
 return y-.14
}

export {windowLeaf as screens} from './woodscreen'
