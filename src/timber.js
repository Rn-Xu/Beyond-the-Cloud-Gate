import {T,PI,tau,half,sin,cos,hypot,abs,clamp,lerp,smooth,vec,col,rng,floor,ceil,max,min,group,mesh,surface,tint,flat,glow,Batch,PAVE,STONE,MOSS,WOOD,GOLD,DOOR,TILE,DISK,WHITE} from './base'

import {gilt,wire,bronze,teal,malachite,pair,turn,plinth,leafRelief,flourish,jewel,lotusBoss,fine,corbel} from './craft'
import {lantern,bell} from './lantern'
import {silkLeaf} from './folios'
import {panelCapture} from './occlusion'
import {scenery} from './drawcells'
import {reserveCourt} from './timberbudget'
import {roof,ceiling,screens} from './eaves'
import {door} from './joinery'
import {upperRooms} from './lofts'
import {penumbra} from './penumbra'
export {lantern,bell,roof}
const ink=0x282437,jade=0x234b4c,metal=0xb47a3e,edge=0xffca71,red=0xd36a4e,verm=0xf79065,basalt=0x86807a
const cream=0xe0bd84
const leftRight=[-1,1]
export function floorSite(w,data){
 let {x,y,z}=data
 const p=group(w.scene,x,y,z)
 p.name=data.zh
 const b=new Batch(),t=new Batch(),l=new Batch()
 panelCapture(w,b,p)
 b.site=data.id
 b.clay={w,p}
 b.compact=t.compact=w.compact
 const details=new Batch(),shade=penumbra(p)
 reserveCourt(w,p.name,b,details)
 shade.attach(b);shade.attach(details)
 // Record the local grid of repetitive turned work once, before cells
 // split by position. The collision mesh remains unchanged.
 b.lod=[];details.lod=[];t.lod=null; l.lod=[]
 b.detail=details
 b.plants=t
 w.shelters??=[]
 b.shelter=(x,y,z,rx,rz)=>{
   p.updateWorldMatrix(true,false)
   const grid=p.matrixWorld.clone()
   if(b.matrix)grid.multiply(b.matrix)
   grid.multiply(new T.Matrix4().makeTranslation(x,y,z))
   w.shelters.push({local:grid.invert(),rx,rz})
 }
 details.compact=w.compact
 details.site=data.id
 silkLeaf(w,p,details)

 w.masonry??=[]
 if(__DEBUG__){
   w.layout??=[]
   const audit={site:data.id,structures:[],features:[]}
   w.layout.push(audit);b.audit=t.audit=details.audit=audit
 }
 const solid=(X,low,Z,rx,h,rz=rx,circle=false,berth=0)=>{
   w.blocks.push({kind:circle?'cyl':'box',x:x+X,low:y+low,y:y+low+h,z:z+Z,rx,rz,berth})
 }
 b.obstacle=solid
 b.roofSupport=(X,Y,Z,rx,rz,r,h,extent=1)=>{
   if(b.matrix)return
   w.floors.push({x:x+X,y:y+Y,z:z+Z,rx,rz,site:data.id,top:{r,h,extent}})
 }
 const localPads=[]
 const support=(X,Z,ceiling)=>{
   let best=null
   for(const o of localPads){
     const dx=abs(X-o.x)/o.rx,dz=abs(Z-o.z)/o.rz
     if(o.y>ceiling||dx>1||dz>1||o.circle&&dx*dx+dz*dz>1)continue
     if(best===null||o.y>best)best=o.y
   }
   return best
 }
 const pad=(X,Y,Z,rx,rz=rx,circle=false,slope=null)=>{
   localPads.push({x:X,y:Y,z:Z,rx,rz,circle})
   w.floors.push({x:x+X,y:y+Y,z:z+Z,rx,rz,circle,site:data.id,slope})
 }
 const floor=(X,Y,Z,rx,rz=rx,circle=false,depth=.48)=>{
  pad(X,Y,Z,rx,rz,circle);solid(X,Y-depth,Z,rx,depth-.09,rz,circle)
 }
 const finish=()=>{
  const ao=shade.finish()
  if(ao)w.actors.push(({pos})=>{ao.visible=p.position.distanceToSquared(pos)<71*71})
  for(const [batch,mat,tag] of [[b,b.lakeFinish||w.pal.arch,'stone'],[l,w.pal.light,'gold'],
    [t,w.pal.leaf,'plant'],[details,w.pal.sculpt,'detail']]){
    if(batch.a.length)scenery(w,p,batch,mat,tag)
  }
 }
 return {w,p,b,t,l,solid,pad,floor,finish,support,data}
}
export function ledge(site,x,y,z,W,D,h=.4){
 const {b,floor}=site
 b.box(0xbfbab5,x,y-h*.55,z,W,h*.9,D,STONE,0,0,0,W/6,.56)
 b.box(0xf4f3f0,x,y-.06,z,W,.118,D,PAVE,0,0,0,W/5.8,D/5.8)
 if(h>.49)for(const side of pair){
   const depth=z+side*(D*.5+.017)
   b.box(0xb9a78a,x,y-.208,depth,W,.095,.067)
   b.box(0x837464,x,y-.255,depth,W,.026,.079)
   if(W>5.8)for(let i=0;i<Math.floor(W/2.7);i++){
     const X=x+W*((i+.5)/Math.floor(W/2.7)-.5)
     b.box(0xcabca4,X,y-.329,depth,.286,.342,.166,PAVE)
     b.box(0xe2c9a2,X,y-.387,depth+.089*side,.152,.152,.029,0,0,0,PI/4)
   }
 }
 b.box(0xe7dac1,x,y-h*.32,z,W+.046,.09,D+.04)
 floor(x,y,z,W/2,D/2,false,h)
}
export function steps(site,x,y,z,w,n,step=.16,run=.39,side=1){
 const {b,floor}=site
 for(let j=0;j<n;j++){
   const h=y-step*j,zz=z+(j+.5)*side*run
   b.box(0xd6d3d1,x,h-.19,zz,w,.37,run+.008,STONE,0,0,0,w/5,.21)
   b.box(0xe8e2da,x,h-.043,zz,w+.05,.08,run+.041,PAVE,0,0,0,w/5,.1)
   floor(x,h,zz,w/2,run/2+.008,false,.33)
 }
 for(let d of leftRight){
   b.rod(0xe0d5c8,[x+d*w/2,y+.13,z],[x+d*w/2,y+.09-step*n,z+side*n*run],.143,.143,PAVE,7)
 }
}
export function fence(site,x,y,z,dx,dz,metallic=false,n=0){
 const {b,solid}=site,L=hypot(dx,dz),yaw=-Math.atan2(dz,dx),N=n||ceil(L/1.85),step=L/N
 const color=metallic?0xc75131:0xdfd1bc,k=metallic?WOOD:PAVE
 const bevel=metallic?0xa95328:0xb19d80,clasp=metallic?0xf4bd64:0xcca369
 if(abs(dx)<.001||abs(dz)<.001)solid(x+.5*dx,y,z+.5*dz,abs(dx)*.5+.114,1.142,abs(dz)*.5+.114)
 b.frame(x,y,z,yaw,()=>{
  for(let j=0;j<=N;j++){
   const X=j*step
   b.box(color,X,.448,0,.164,.886,.182,k)
   b.box(bevel,X,.082,0,.25,.182,.251,k)
   for(const h of [.196,.835])b.box(color,X,h,0,.216,.082,.219,k)
   b.box(clasp,X,.881,0,.224,.034,.226)
   turn(b,X,.909,0,[[-.021,.099,bevel],[.026,.128,clasp],[.082,.08,bevel],[.126,.101,metallic?teal:color],
      [.182,.069,clasp],[.216,.013,wire]],8)
   if(j===N)continue
   const off=X+step*.5
   b.box(color,off,.714,0,step-.064,.132,.143,k)
   b.box(color,off,.227,0,step-.084,.144,.118,k)
   b.box(bevel,off,.782,0,step-.074,.033,.159)
   b.box(clasp,off,.656,0,step-.081,.031,.148)
   for(const d of pair){
      const mid=off+.27*step*d
      b.box(color,mid,.466,0,.071,.396,.091,k)
      b.box(clasp,mid,.46,0,.104,.089,.107)
      for(const y of pair)b.rod(bevel,[off+d*.248,.469,0],[off,.469+y*.168,0],.037,.031,0,5)
   }
   b.box(malachite,off,.468,0,.211,.211,.094,0,0,0,PI/4)
   fine(b,f=>{
     for(let dir of pair){
       jewel(f,off,.471,.046*dir,.088,metallic?0x1ca19d:teal,dir>0?0:PI)
       if(!b.compact)for(let d of pair){
         const length=.293*step-.132
         f.tube(clasp,[[off+d*step*.426,.621,dir*.029],[off+d*step*.371,.46,dir*.045],[off+d*step*.319,.387,dir*.051],[off+d*step*.306,.472,dir*.049]],.017,7,4,.011)
       }
     }
   })
  }
 })
}
export function medallion(b,x,y,z,r,yaw=0,horizontal=false){
 let g=new T.CircleGeometry(r,48),uv=g.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setXY(j,.499+(uv.getX(j)-.5)*.945,.514+(uv.getY(j)-.5)*.838)
 g.rotateX(horizontal?-half:0);g.rotateY(yaw);g.translate(x,y,z)
 b.add(g,WHITE,DISK)
 if(horizontal&&r>.69){
   const ceiling=y>2.75
   const offset=ceiling?-.007:.006
   const t=clamp(r*.011,.007,.018)
   b.ring(0xb97834,x,y,z,r-.017,t,half,0,0,72,6)
   b.ring(0xffce78,x,y+offset,z,r*.921,t*.61,half,0,0,72,5)
   const n=r>2.1?64:32
   fine(b,f=>{
     // An inlaid border follows the local court rather than reusing the
     // same flat roundel everywhere. Leave the calibrated star dial clear.
     const step=ceiling?-1:1
     const lay=(a,R,h=0)=>[x+r*R*sin(a),y+step*(.005+h),z+r*R*cos(a)]
     const accent=[0x3fa9ad,0xba7743,0xd47472,0x588aaf,0x108996][b.site]
     const N=ceiling?12:[8,12,16,0,16][b.site]
     if(N){
       for(let R of [.679,.894]){
         f.ring(R>.7?gilt:teal,x,y+offset,z,r*R,t*.7,half,0,0,72,5)
       }
       for(let j=0;j<N;j++){
         const a=tau*j/N,delta=tau/N
         const map=(u,v,h)=>lay(a+u*delta,v,h)
         if(!ceiling&&b.site===4){
            // Straight silver points and swept guards face outwards.
            leafRelief(f,map,[0,.696],[0,.882],.053,[0xb6e1df,malachite,wire],0,7,.013)
            f.tube(gilt,[map(-.119,.737,.005),map(-.056,.726,.005),map(0,.734,.005),
              map(.056,.726,.005),map(.119,.737,.005)],.009,9,5,.008)
         }else{
            // Clouds, lotus seeds and ruyi motifs point to the next seal.
            for(const d of pair){
              const curl=ceiling?.039:b.site===2?.069:.115
              const R=b.site===2?.877:.848
              leafRelief(f,map,[.047*d,.724],[.252*d,R],.041,
                 [j%2===0?gilt:accent,malachite,wire],curl*d,8,.011)
            }
            leafRelief(f,map,[0,.696],[0,.876],.079,[accent,teal,wire],0,8,.018)
         }
         const M=lay(a+delta*.5,.786,.006),size=min(.056,r*.023)
         f.box(gilt,...M,size*1.67,.012,size*1.67,0,0,a+delta*.5+PI/4)
         f.egg(j%2?0x70dfd8:0xffdd92,M[0],M[1]+.006*step,M[2],size*.613,.013,size*.613,0,7)
       }
     }
     for(let j=0;j<n;j++){
       const a=tau*j/n,R=.962*r
       f.box(j%8===0?wire:0xbb8c53,x+R*sin(a),y+offset,z+R*cos(a),t*1.62,t*.72,j%4===0?.062*r:.029*r,0,0,a)
     }
   })
 }
}
export function column(b,x,y,z,height,r=.163,rich=true){
 const sides=rich?20:12
 b.add(surface(sides,6,(u,v,i,j)=>{
    const a=u*tau,rad=r*(1-.109*v+.041*sin(PI*v)),h=.288+(height-.391)*v
    return [x+rad*sin(a),y+h,z+rad*cos(a),v*1.71,u*.91,tint(verm,.782+.179*sin(PI*v)+.082*cos(a*4))]
 }),WHITE,WOOD)
 plinth(b,x,y,z,r,rich)
 for(const [v,fac,thick,shade] of [[.507,1.057,.12,malachite],[.585,1.043,.024,wire],
   [.452,1.073,.031,gilt],[.329,1.108,.147,teal],[.262,1.132,.032,gilt]]){
   b.cyl(shade,x,y+height-v,z,r*fac,thick,r*fac,0,sides)
 }
 b.box(red,x,y+height-.121,z,r*2.43,.258,r*2.43,WOOD)
 if(rich)fine(b,f=>{
   for(const rot of [0,half])corbel(f,x,y+height-.394,z,min(1.26,r*6.2),rot)
   for(let i=0;i<8;i++){
     let a=i*PI*.25
     f.box(wire,x+r*1.061*sin(a),y+height-.513,z+r*1.061*cos(a),.063,.063,.012,0,0,a,PI/4)
     for(let d of leftRight)f.rod(gilt,[x+r*.991*sin(a+.363*d),y+height-.591,z+r*.991*cos(a+.363*d)],
       [x+r*.984*sin(a),y+height-.742,z+r*.984*cos(a)],.012,.004,0,4)
   }
 })
}
export function pavilion(site,x,y,z,W,D,H,quality=0,open=0,levels=1){
 const {b,solid}=site,r=clamp(.045*H,.118,.281),eave=H*.36
 if(__DEBUG__&&b.audit)b.audit.structures.push({kind:'hall',x,y:y+.039,z,w:W/2+.224,d:D/2+.224,h:H+.064})
 const n=open&&W<5?1:(max(2,ceil(W/(H*1.14)))|1),m=open&&D<5.7?1:max(1,ceil(D/(H*1.19)))
 for(let j=0;j<=n;j++){
  let xx=x-W/2+j*W/n
  for(let d of leftRight){
   let zz=z+d*D/2
   column(b,xx,y,zz,H,r,quality>0);solid(xx,y,zz,r,H,r,true)
   if(d===-1&&!open&&j<n){
    if(site.data.id===0&&j===(n-1)/2)door(site,xx+.5*W/n,y,zz,W/n,H,3.27)
    else{
      screens(b,xx+.5*W/n,y,zz,W/n,H)
      solid(xx+.5*W/n,y,zz,.5*W/n,H,.08)
    }
   }
  }
 }
 for(let a of leftRight){
   let xx=x+a*W/2,zz=z+a*D/2
   b.box(0x9c4929,x,y+H-.132,zz,W+.4,.422,.285,WOOD)
   b.box(0x914026,xx,y+H-.132,z,.288,.422,D+.51,WOOD)
   b.plane(0xffdfa3,x,y+H-.143,zz+a*.149,W,.341,GOLD,0,a>0?0:PI,0,n*2,.94)
   b.plane(0xffdfa3,xx+a*.146,y+H-.143,z,D,.341,GOLD,0,a*half,0,m*2,.94)
   b.box(metal,x,y+H-.36,zz,W+.41,.052,.32)
   if(quality>0&&H>2.4){
    b.box(metal,xx,y+H-.36,z,.319,.052,D+.517)
    for(let d of leftRight){
     const endZ=z+d*(D/2-.012)
     // Stepped brackets in the open corners carry the overhanging eaves.
     for(let k=0;k<3;k++){
       const level=y+H-.682+k*.128,L=.346+.146*k
       b.box(k===1?jade:verm,xx-a*L*.34,level,endZ,L,.126,.208,WOOD)
       b.box(k===1?verm:jade,xx,level+.039,endZ-d*L*.326,.217,.123,L,WOOD)
       b.box(metal,xx-a*L*.34,level+.062,endZ,L+.01,.022,.216)
       b.box(metal,xx,level+.099,endZ-d*L*.326,.22,.019,L+.01)
     }
     b.cyl(jade,xx,y+H-.772,endZ,r*1.115,.171,r*1.108,0,12)
     for(let dy of [.701,.856])b.cyl(edge,xx,y+H-dy,endZ,r*1.126,.034,r*1.126,0,12)

    }
    lantern(site,x+a*W*(n===3?.327:.36),y+H-.99,z+D*.5,.792,true,y+H-.312)
    if(quality===2||open){
      const by=y+H+.264*min(D*.269,H*.704)-.127
      bell(site,xx+a*eave*.94,by,z+D*.5+eave*.94,open?.569:.73,a)
    }
   }
   for(let j=0;j<m;j++){
    let zo=z+(j/m-.5)*D
    if(j>0){column(b,xx,y,zo,H,r,quality>0);solid(xx,y,zo,r,H,r,true)}
    if(!open){
      screens(b,xx,y,zo+.5*D/m,D/m,H,half)
      solid(xx,y,zo+.5*D/m,.087,H,.5*D/m)
    }
   }
 }
 if(levels>1){upperRooms(site,x,y,z,W,D,H,quality,levels);return}
 b.box(0x973d21,x,y+H+.02,z,W+.5,.22,D+.41,WOOD,0,0,0,W/3,D/3)
 if(quality){
   medallion(b,x,ceiling(b,x,y+H,z,W,D,eave),z,min(W,D)*.296,0,true)
 }
 roof(b,x,y+H+.06,z,W+eave*2,D+eave*2,min(D*.269,H*.704),quality>0)
}

