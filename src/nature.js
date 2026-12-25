import {T,PI,tau,half,sin,cos,sqrt,pow,min,max,abs,clamp,lerp,smooth,vec,col,rng,floor,group,mesh,surface,tint,flat,Batch,PAVE,STONE,MOSS,WOOD,PINE,LEAF,FLOWER,HERB,WHITE} from './base'

const bark=0x694837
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
const spiral=[[0,.084],[.092,.222],[.195,.27],[.306,.435],[.41,.463],[.49,.599],[.62,.637],[.72,.88],[.82,.92],[.91,1],[.974,.95],[.983,.68],[.989,.01]]
const kars=[[0,1.1],[.34,.98],[.54,.93],[.705,.68],[.812,.669],[.86,.49],[.913,.42],[.954,.38],[.975,.273],[1,.21],[1.001,.01]]
const boulder=[[0,.62],[.19,.92],[.58,1],[.87,.87],[1,.54],[1.02,.01]]
const tooth=[[0,.2],[.13,.39],[.21,.56],[.49,.63],[.6,.84],[.92,.91],[1,.7],[1.009,.01]]
export function cliff(b,x,y,z,rx,h,rz,seed,style=0,N=11,colr=0xd1d3dc,fuzz=1){
 const startIndex=b.a.length
 const rand=rng(seed*121|0),points=[spiral,kars,boulder,tooth][style]
 const dx=rand(-.25,.25)*rx,dz=rand(-.2,.2)*rz,theta=rand(0,tau),drift=rand(-.18,.18)
 const rows=Array.from({length:N},()=>[rand(.84,1.15),rand(-.19,.19),rand(.78,1.04),rand(-.067,.052)])
 b.add(surface(N,points.length-1,(u,t,i,j)=>{
  let [s,r]=points[j],q=rows[i%N]
  const a=theta+tau*u+q[1]*fuzz/N*3+drift*s
  const mag=(1+(q[0]-1)*fuzz)*r*rand(.957,1.043)
  const hh=s+(j>points.length-4&&style===0?rand(-.025,-.012):j===0||j===points.length-1?0:q[3]*fuzz*min(1,rx/h*3)+rand(-.016,.016))
  const o=pow(max(0,1-s),1.5)
  let k=tint(colr,q[2]*(.41+.68*smooth(s,.0,.97))*rand(.91,1.08))
  if(j>=points.length-3&&q[0]<.98)k.lerp(col(0x667843),.45)
  if(j>points.length-3&&style!==2&&s>0.8)k.g=1.61
  return [x+rx*mag*sin(a)+dx*o,y+h*(hh-1),z+rz*mag*cos(a)+dz*o,
    u*max(.8,(rx+rz)*.28)+theta,s*h*.082,k]
 }),WHITE,STONE)
 if(__DEBUG__&&style!==0)mark(b,startIndex,'rock',x,y,z,seed)
}
export function baseRock(b,x,y,z,rx,rz,h,seed,style=0,n=18,sep=1){
 const rand=rng(seed*763)
 cliff(b,x,y-.25,z,rx*.99,h,rz*.99,seed,style,24,0xd7d9e2,.72)
 for(let i=0;i<n;i++){
  const a=(i+rand(-.4,.4))*tau/n,r=rand(.77,.91),k=rand(.14,.25)
  const cx=x+sin(a)*rx*r,cz=z+cos(a)*rz*r
  const top=y+rand(-2.21,-.36)*sep,depth=h*rand(.25,.598)
  cliff(b,cx,top,cz,rx*k,depth,rz*k,seed+i*23+2,style===0?3:2,8,rand()>.54?0xeff0ee:0xd4cfc7)
  if(i%2===0)cliff(b,cx+sin(a)*rx*k*.8,top-h*.081,cz+cos(a)*rz*k*.84,rx*k*.45,depth*rand(.4,.93),rz*k*.5,seed+71*i,3,7,0xd5dae5)
 }
}
export function cover(b,x,y,z,rx,rz,k=MOSS,color=0xa5af79,n=50){
 b.add(surface(n,2,(u,v)=>{
  let dx=sin(u*tau)*v*rx,dz=cos(u*tau)*v*rz
  return [x+dx,y,z+dz,dx/5,dz/5,tint(color,1-v*v*.12)]
 },true),WHITE,k)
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
export function tree(b,t,x,y,z,H,seed,peach=false,quality=1){
 const a0=b.a.length,b0=t.a.length
 const rand=rng(seed*6317+70)
 const a=rand(0,tau),bias=rand(.06,.27),stems=quality===2?9:6
 const fine=peach&&quality>1,hue=peach?0x985e51:0x965e48
 const pos=(s)=>[x+H*(cos(a)*bias*s+sin(a)*sin(s*8)*.08),y+s*H,z+H*(sin(a)*bias*s+cos(a)*sin(s*7)*.076)]
 const start=pos(-.04),top=pos(.93)
 if(b.obstacle)for(let [s,dh,r] of [[.086,.247,.063],[.291,.209,.052],[.478,.199,.045]]){
   const [X,Y,Z]=pos(s)
   b.obstacle(X,Y-H*dh*.5,Z,r*H,H*dh,r*H,true)
 }
 b.tube(hue,[start,pos(.22),pos(.41),pos(.64),top],H*.05,quality*4+3,fine?12:7,H*.009,WOOD)
 if(fine){
   // Twisted grain rises from the roots without adding separate cards to the canopy.
   for(let j=0;j<7;j++){
     const pts=[]
     for(let i=0;i<=7;i++){
       const v=i*.053,angle=a+j*tau/7+v*1.8+.093*sin(v*20+j),r=H*(.045-.043*v)
       const [px,py,pz]=pos(v)
       pts.push([px+r*cos(angle),py,pz+r*sin(angle)])
     }
     b.tube(j%2?0xb47359:0x71322a,pts,.0072*H,8,5,.0011*H,WOOD)
   }
 }
 for(let j=0;j<(quality>1?6:3);j++){
  const v=j*2.4+a,r=H*rand(.1,.21)
  if(fine){
    b.tube(hue,[pos(.134),pos(.088),[x+r*.55*sin(v-.12),y+H*.019,z+r*.55*cos(v-.12)],
       [x+r*.826*sin(v+.064),y+.013,z+r*.826*cos(v+.064)],[x+r*sin(v),y-.043,z+r*cos(v)]],
      H*.036,9,6,H*.004,WOOD)
  }else b.rod(hue,pos(.099),[x+r*sin(v),y-.02,z+r*cos(v)],H*.037,H*.009,WOOD)
 }
 for(let i=0;i<stems;i++){
  const s=i/(stems-1),a1=i*2.399+a
  const mag=(1-s*.41)*H*rand(.26,.56)*(peach?1.08:.94)
  let head=pos(lerp(.29,.76,s)),h2=y+lerp(.53,.952,s)*H+rand(-.065,.06)*H
  let m=[head[0]+sin(a1)*mag,h2,head[2]+cos(a1)*mag]
  let mid=[lerp(head[0],m[0],.61),h2-H*rand(.064,.145),lerp(head[2],m[2],.61)]
  if(fine){
    const knot=[lerp(mid[0],m[0],.54)+.032*H*cos(a1),lerp(mid[1],m[1],.71),lerp(mid[2],m[2],.54)-.032*H*sin(a1)]
    b.tube(hue,[head,mid,knot,m],.024*H,11,7,.004*H,WOOD)
    const twig=[knot[0]+.087*H*cos(a1),m[1]-.068*H,knot[2]-.085*H*sin(a1)]
    b.tube(hue,[mid,knot,twig],.008*H,6,5,.001*H,WOOD)
    for(let l=0;l<3;l++){
      const az=a1+l*2.39,k=.033*H,px=lerp(twig[0],knot[0],l*.231),py=lerp(twig[1],knot[1],l*.231),pz=lerp(twig[2],knot[2],l*.231)
      b.frame(px,py,pz,az,b=>{
        b.rod(hue,[0,0,0],[k*.32,k*.393,k*.39],.008,.005,0,4)
        b.egg(0xffcb81,.32*k,.387*k,.42*k,.066*k,.062*k,.092*k,0,5)
        for(let j=0;j<5;j++){
          let ang=j*tau/5
          b.egg(l===0?0xffb1b0:0xffd9c7,k*(.32+.131*sin(ang)),k*(.387+.131*cos(ang)),k*.451,.102*k,.136*k,.034*k,0,5,.261,0,-ang)
        }
      })
    }
  }else{
    b.rod(hue,head,mid,.024*H,.016*H,WOOD,5)
    b.rod(hue,mid,m,.017*H,.004*H,WOOD,5)
  }
  const R=H*(1-.41*s)*(peach?.264:.318)
  for(let j=0;j<(quality===2?4:2);j++){
   let beta=a1+j*2.4,off=(j?rand(.22,.81):0)*R
   let xx=m[0]+cos(beta)*off,yy=h2+rand(-.24,.15)*R,zz=m[2]+sin(beta)*off
   if(j===1)b.rod(hue,mid,[xx,yy,zz],H*.009,H*.002,WOOD,4)
   let w=R*rand(1.02,1.74),h=w*(peach?.61:.402)
   let shade=peach?tint(0xffdfdd,rand(.93,1.47)):tint(rand()>.38?0xb9ca86:0x9cbe88,rand(.58,.96)+s*.31)
   for(let k=0;k<3;k++)t.plane(shade,xx,yy+k*h*.038,zz,w,h,peach?FLOWER:LEAF,k===2?-1.28:rand(-.56,.41),beta+1.17*k,rand(-.2,.18),1,1,k===0)
  }
 }
 for(let j=0;j<6;j++){
   let [x1,y1,z1]=top,R=H*(peach?.211:.259),a=j*1.238
   t.plane(peach?0xffeeee:0xcadb86,x1+cos(a)*.51*R,y1-.019*H,z1+sin(a)*.51*R,R*1.37,R*(peach?.857:.561),peach?FLOWER:LEAF,j%3===0?-1.27:rand(-.58,.44),a,rand(-.15,.17))
 }
 if(__DEBUG__){
    mark(b,a0,'wood',x,y,z,seed)
    mark(t,b0,'crown',x,y,z,seed)
 }
 if(quality===2){
   for(let i=0;i<19;i++){
    const a=rand(0,tau),r=rand(.1,.53)*H
    grass(t,x+cos(a)*r,y,z+sin(a)*r,rand(.12,.35),seed+i)
   }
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
       tree(b,t,xx,y+s*.65,zz,H,seed+45*i,bloom)
     }
   }
   for(let j=0;j<5;j++){
    const t1=a+rand(-.12,.12),d1=d*rand(.78,1.022),q=rand(.35,.8),X=x+sin(t1)*d1,Z=z+cos(t1)*d1
    if(free(X,Z,q*.86))grass(t,X,y,Z,q,j+seed)
   }
 }
}
export function horizon(w){
 const {scene,pal}=w,rand=rng(1830),b=new Batch(),t=new Batch()
 const make=(x,y,z,r,H,seed,detail=0)=>{
  cliff(b,x,y,z,r,H,r*.81,seed,1,detail?14:8,detail?0xbec7ce:0xb1b9ce)
  for(let j=0;j<(detail?8:4);j++){
   let a=j*2.4,off=r*rand(.28,.79),h=y-rand(.051,.38)*H
   let xx=x+sin(a)*off,zz=z+cos(a)*off
   cliff(b,xx,h,zz,r*rand(.37,.58),H*.81,r*rand(.36,.55),seed+82*j,1,7,0xbcc5d4)
   if(detail||j===0)postcard(t,xx,h-.53,zz,rand(.18,.44)*r,a)
  }
  for(let i=0;i<(detail?8:2);i++){
    let a=i*2.4,k=i===0?0:rand(.1,.32)
    postcard(t,x+sin(a)*r*k,y-(k*.21+.019)*r,z+cos(a)*r*k,rand(.19,.39)*r,i)
  }
 }
 for(let i=0;i<64;i++){
  let a=tau*i/64,r=rand(219,407),h=rand(47,116),x=r*sin(a),z=-54+r*cos(a)
  if(abs(a-2.68)<.32||abs(a-3.52)<.26)h*=.53
  make(x,h-73,z,rand(21,65),h,i+31,0)
 }
 for(let [x,y,z,r] of [[-22,-5,-81,11],[-70,-7,-16,12],[-30,-9,-135,14],[-154,24,-76,25],[-114,3,-141,14],[127,23,-158,22],[99,-7,-148,15],[64,-8,23,13],[-39,4,69,14],[18,20,130,21],[-102,26,46,15],[118,12,35,16],[-116,9,-25,19],[127,-8,-93,15]]){
  make(x,y,z,r,y+65,rand(5,260),1)
  w.blocks.push({kind:'peak',x,y,z,rx:r,rz:r*.79,h:y+65})
 }
 b.draw(scene,pal.arch);t.draw(scene,pal.leaf)
}

