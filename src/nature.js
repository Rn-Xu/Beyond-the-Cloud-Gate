import {T,PI,tau,half,sin,cos,hypot,sqrt,pow,min,max,abs,clamp,lerp,smooth,vec,col,rng,floor,group,mesh,surface,tint,flat,Batch,PAVE,STONE,MOSS,WOOD,PINE,LEAF,FLOWER,HERB,WHITE} from './base'

import {weld,fine} from './craft'
import {terraces,hangingFern} from './scree'
import {ledgeGarden,cultivated} from './grove'
// Geometry envelopes in the local coordinates of each building site.
function mark(batch,from,type,x,y,z,seed){
 if(!batch.audit)return
 let a=batch.a,minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity
 for(let i=from;i<a.length;i+=3){
   minX=min(minX,a[i]);maxX=max(maxX,a[i])
   minY=min(minY,a[i+1]);maxY=max(maxY,a[i+1])
   minZ=min(minZ,a[i+2]);maxZ=max(maxZ,a[i+2])
 }
 if(a.length>from)batch.audit.features.push({type,x,y,z,seed,minX,minY,minZ,maxX,maxY,maxZ})
}
// Profiles run from the low root to the sunlit crown. Recesses darken independently of sunlight.
const spiral=[[0,0],[.048,.101],[.152,.235],[.231,.265],[.316,.45],[.424,.488],[.483,.597],[.626,.661],[.708,.863],[.869,.944],[.933,1],[.97,.942],[.979,.68],[.981,0]]
const kars=[[0,0],[.013,1.1],[.34,.98],[.54,.93],[.705,.68],[.812,.669],[.86,.49],[.913,.42],[.954,.38],[.975,.273],[1,.21],[1.001,0]]
const boulder=[[0,0],[.049,.62],[.19,.92],[.58,1],[.87,.87],[1,.54],[1.022,0]]
const tooth=[[0,0],[.069,.281],[.153,.425],[.21,.566],[.49,.63],[.626,.815],[.697,.836],[.904,.921],[.985,.7],[1,.474],[1.009,0]]
export function cliff(b,x,y,z,rx,h,rz,seed,style=0,N=11,colr=0xd1d3dc,fuzz=1){
 const startIndex=b.a.length,begin=b.i.length
 const split=b.site===4&&style===3&&h>8.1&&y>2.8
 const rand=rng(seed*121|0),points=split?terraces:[spiral,kars,boulder,tooth][style]
 const dx=rand(-.25,.25)*rx,dz=rand(-.2,.2)*rz,theta=rand(0,tau),drift=rand(-.18,.18)
 // The same contour is carried up through the strata. Duplicate the seam
 // vertex exactly, including its height, shade and normal. Close both ends.
 const near=b.site!=null&&style!==1
 const cols=near&&N>=8?Math.round((b.compact?1.19:split?2.41:1.54)*N):N
 const rows=Array.from({length:cols},()=>[rand(.862,1.124),rand(-.17,.17),rand(.72,1.062),rand(-.038,.037)])
 const seam=[]
 const g=surface(cols,points.length-1,(u,t,i,j)=>{
  if(i===cols)return seam[j]
  let [s,r]=points[j],q=rows[i]
  const a=theta+tau*u+q[1]*fuzz/cols*3+drift*s
  const fault=split&&i%5===2?.919-.076*sin(a*7-s*.73):1
  const mag=(1+(q[0]-1)*fuzz)*r*rand(.953,1.045)*fault
  const striation=.46+.54*cos(theta+a*4.5+s*.67)
  const amp=min(1,rx/h*3)*fuzz
  const hh=s+(r===0?0:clamp(.042+striation*.82,0,1)*amp*q[3]*min(1,(1-s)*12)+rand(-.009,.006)*min(1,r*4))
  const o=pow(max(0,1-s),1.5)
  const c=.452+.645*smooth(s,.04,.954)
  let k=tint(colr,(r===0?.932:q[2])*(c+.063*striation)*rand(.957,1.064))
  if(split){
    const seam=j===10||j===13||j===17
    const cap=(j===9||j===12||j===16)
    k.multiplyScalar((seam?.724:cap?1.12:1)*(fault<.98?.73:1))
    if(cap)k.g+=.671*smooth(sin(a*6.016+j),-.64,.618)
  }
  if(j>=points.length-3&&q[0]<.994)k.lerp(col(0x5c7547),.307)
  if(j>=points.length-2&&style!==2)k.g=1.44
  const p=[x+rx*mag*sin(a)+dx*o,y+h*(hh-1),z+rz*mag*cos(a)+dz*o,u*max(.8,(rx+rz)*.28)+theta,s*h*.082,k]
  if(!i)seam[j]=p
  return p
 })
 if(b.site===3&&style===0&&h>31){
   // The annular crown of Star Pavilion surrounds a hollow reef. Keep
   // the radial seam but omit the fan across the top of the grotto.
   g.setIndex(Array.from(g.index.array.slice(0,-6*cols)))
   g.gridSize=null
 }
 b.add(weld(g,cols),WHITE,STONE)
 if(split)hangingFern(b,g,cols,seed)
 if(__DEBUG__&&style!==0&&b.audit){
   mark(b,startIndex,'rock',x,y,z,seed)
   const f=b.audit.features.at(-1)
   f.start=begin;f.end=b.i.length
 }
}
export function baseRock(b,x,y,z,rx,rz,h,seed,style=0,n=18,sep=1){
 const rand=rng(seed*763),start=b.a.length
 cliff(b,x,y-.25,z,rx*.99,h,rz*.99,seed,style,24,0xd7d9e2,.72)
 for(let i=0;i<n;i++){
  const a=(i+rand(-.4,.4))*tau/n,r=rand(.77,.91),k=rand(.14,.25)
  const cx=x+sin(a)*rx*r,cz=z+cos(a)*rz*r
  const top=y+rand(-2.21,-.36)*sep,depth=h*rand(.25,.598)
  cliff(b,cx,top,cz,rx*k,depth,rz*k,seed+i*23+2,style===0?3:2,8,rand()>.54?0xeff0ee:0xd4cfc7)
  if(i%2===0)cliff(b,cx+sin(a)*rx*k*.8,top-h*.081,cz+cos(a)*rz*k*.84,rx*k*.45,depth*rand(.4,.93),rz*k*.5,seed+71*i,3,7,0xd5dae5)
 }
 if(b.site===3&&h>31){
   for(let i=start;i<b.a.length;i+=3){
      if(b.a[i+1]<-13.14)continue
      const r=hypot(b.a[i],b.a[i+2]),lip=9.921*smooth(b.a[i+1],-13.14,-9.13)
      if(r<lip&&r>.0001){ b.a[i]*=lip/r;b.a[i+2]*=lip/r }
   }
 }
}
export function cover(b,x,y,z,rx,rz,k=MOSS,color=0xa5af79,n=64,annular=false){
 if(k!==MOSS){
   b.add(surface(n,2,(u,v)=>{
     let dx=sin(u*tau)*v*rx,dz=cos(u*tau)*v*rz
     return [x+dx,y,z+dz,dx/5,dz/5,tint(color,1-v*v*.12)]
   },true),WHITE,k)
   return
 }
 // Keep the full walkable ellipse level. Beyond it the sod rolls over
 // a scalloped lip, then turns under the exposed shelves of basalt.
 const seed=(rx*321+z*11+x*38)|0
 const contour=(a,i)=>{
   const w=.031*sin(7*a+seed)+.021*sin(13*a)+.019*cos(21*a-.84)+.008*sin(35*a)
   const s=.976+.036+max(-.015,w)
   const k=.54+.25*sin(6*a-.536)+.18*cos(13*a+seed)
   const [r,h]=[[0,0],[.54,0],[.94,0],[.99,0],[s+.009,-.041],[s+.025,-.173-k*.27],[s+.02+w*.4,-.568-k*.593],[s+.007+w*.42,-1.089-k*.951],[.903+w,-1.975-k],[.56,-2.871-k],[0,-3.751]][i]
   // Keep the underside of the island below the submerged passage.
   const vault=annular&&b.site===2&&i>=8&&cos(a)<-.774
   const radius=annular&&b.site===3&&i>=9?(i===9?.771:.654):vault&&i===8?max(.932,r):r
   return [x+rx*radius*sin(a),y+(vault?min(h,-3.762):h),z+rz*radius*cos(a)]
 }
 const N=b.compact&&b.site!==2?80:112
 for(const [start,end,atlas] of [[annular?3:0,5,MOSS],[5,10,STONE]]){
   let g=surface(N,end-start,(u,v,i,j)=>{
     const a=(i%N)*tau/N,row=j+start,[X,Y,Z]=contour(a,row)
     let c=atlas===MOSS?tint(color,[1,1,.91,.92,.83,.769][row]):tint(0xbbc2c0,.914+.106*sin(14*a)-v*.322)
     if(row===5&&atlas===STONE)c.g=1.331
     return [X,Y,Z,X/4.286,Z/4.286,c]
   },true)
   b.add(weld(g,N),WHITE,b.handGarden&&atlas===MOSS?83:atlas)
 }
 if(b.detail)ledgeGarden(b,b.plants,x,y,z,rx,rz,contour,seed)
}
export function crag(b,x,y,z,r,h,d,seed){
 cliff(b,x,y+h,z,r,h*1.41,d,seed,2,8,0xd5d3cb)
 if(h>.307)b.obstacle?.(x,y-.27,z,.933*r,h*1.12+.27,.946*d,true)
 if(seed%3!==1)b.egg(0x808d59,x,y+h*.95,z,r*.83,h*.19,d*.92,MOSS,8,.09)
}
export function grass(t,x,y,z,r,seed){
 const a=seed*.92
 for(let j=0;j<3;j++)t.plane(tint(0xd4df99,.99-j*.08),x,y+.31*r,z,1.56*r,.74*r,HERB,.12+j*.07,a+1.047*j,.085*sin(a+j))
}
export function postcard(t,x,y,z,H,seed){
 const startIndex=t.a.length
 for(let j=0;j<2;j++)t.plane(0xb2c481,x,y+H*.46,z,H*1.12,H,PINE,0,seed+1.57*j,0,1,1,j===1)
 if(__DEBUG__)mark(t,startIndex,'grove',x,y,z,seed)
}
export function tree(b,t,x,y,z,H,seed,peach=false,quality=1,heading=0,spread=null){
 const a0=b.a.length,b0=t.a.length,detail=b.detail?.a.length
 const begin=b.i.length,petalStart=t.i.length
 if(spread){
    // Constrain the scaffold limbs along the wall normal. Place the whole
    // tree inside the frame, including the attachment points, fruiting
    // twigs, roots, foliage, and the centres of the trunk colliders.
    b.frame(x,y,z,0,()=>t.frame(x,y,z,0,()=>{
       const axis=vec(spread[0],1,spread[1])
       b.matrix.scale(axis);t.matrix.scale(axis)
       b.frame(0,0,0,heading,()=>t.frame(0,0,0,heading,()=>cultivated(b,t,0,0,0,H,seed,peach,quality)))
    }))
 }else if(heading){
    b.frame(x,y,z,heading,()=>t.frame(x,y,z,heading,()=>cultivated(b,t,0,0,0,H,seed,peach,quality)))
 }else cultivated(b,t,x,y,z,H,seed,peach,quality)
 // In the orchard above the sunken hall the roots spread horizontally
 // through a shallow layer of soil. Compress only buried wood, including
 // branch trim, before the rendering and collision meshes are split.
 if(b.site===2&&z< -7.86&&abs(x)<6.73){
   for(let [batch,from] of [[b,a0],[b.detail,detail]])if(batch){
     for(let i=from;i<batch.a.length;i+=3){
        const depth=-.053-batch.a[i+1]
        if(depth<=0)continue
        const slope=Math.exp(-depth/.238)
        batch.a[i+1]=-.053-.238*(1-slope)
        const h=batch.b[i+1]/max(slope,.01)
        const size=Math.hypot(batch.b[i],h,batch.b[i+2])||1
        batch.b[i]/=size;batch.b[i+1]=h/size;batch.b[i+2]/=size
     }
   }
 }
 if(__DEBUG__&&b.audit)(b.audit.trees??=[]).push({x,y,z,H,seed,start:begin,end:b.i.length,peach,petalStart,petalEnd:t.i.length})
 if(__DEBUG__){
    mark(b,a0,'wood',x,y,z,seed)
    mark(t,b0,'crown',x,y,z,seed)
    if(b.detail)mark(b.detail,detail,'sprig',x,y,z,seed)
 }
}
export function orchard(w,b,t,x,y,z,r,seed,peach=.32,n=12,omit=()=>false,reserves=[]){
 const rand=rng(seed)
 for(let i=0;i<n;i++){
   const a=(i+rand(-.4,.4))*tau/n
   if(omit(a))continue
   const d=r*rand(.79,.96),xx=x+sin(a)*d,zz=z+cos(a)*d,s=rand(.32,1.62)
   // Draw all random parameters before filtering so a new roof never moves a distant grove.
   const rh=s*rand(.6,1.95),hasTree=i%3!==0,H=hasTree?rand(2.62,5.77):0,bloom=hasTree&&rand()<peach
   const free=(X,Z,R)=>reserves.every(([cx,cz,rx,rz])=>abs(X-cx)>rx+R||abs(Z-cz)>rz+R)
   if(free(xx,zz,1.26*s)){
     crag(b,xx,y,zz,s,rh,s*.86,i*12+seed)
     if(hasTree&&free(xx,zz,H*.926)){
       tree(b,t,xx,y+rh*1.063,zz,H,seed+45*i,bloom)
     }
   }
   for(let j=0;j<5;j++){
    const t1=a+rand(-.12,.12),d1=d*rand(.78,1.022),q=rand(.35,.8),X=x+sin(t1)*d1,Z=z+cos(t1)*d1
    if(free(X,Z,q*.86))grass(t,X,y,Z,q,j+seed)
   }
 }
}
export {ranges as horizon} from './ranges'

