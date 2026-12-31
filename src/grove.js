import {T,PI,tau,sin,cos,sqrt,abs,min,max,pow,lerp,smooth,clamp,rng,col,tint,surface,vec,WOOD,MOSS,HERB,BARK,LEAF,WHITE} from './base'
import {fine} from './craft'
import {stem} from './bough'
import {bloomSpray,bud,woodLine} from './peachtwig'

// Three veins form a folded leaf, in the local coordinates of a stem.
function leaflet(b,x,y,z,a,r,lift,hue,slender=.3){
 const dx=sin(a),dz=cos(a),d=r*slender
 b.add(surface(2,2,(u,v)=>{
   const side=(u*2-1)*sin(PI*v)*d
   const h=r*(v*lift+(.146-abs(u-.5)*.216)*sin(v*PI))
   return [x+side*dz+r*dx*v,y+h,z-side*dx+r*dz*v,u,v,tint(hue,.59+.51*v+(u===.5?.193:0))]
 }),WHITE)
}
function fern(b,x,y,z,r,rand){
 for(let i=0;i<5;i++){
   const a=tau*.39*i+rand(-.22,.22),s=r*rand(.62,1.18)
   const p=t=>[x+s*t*sin(a),y+s*(t*.35+.237*sin(t*PI)),z+s*t*cos(a)]
   const c=i%2?0x819e51:0x578c65
   for(let j=0;j<4;j++)for(let d of [-1,1]){
      const k=.135+j*.19+(d+1)*.04
      leaflet(b,...p(k),a+d*(1.12-.519*k),s*(.294-.136*k),.53-.603*k,c,.24)
   }
   for(let j=0;j<3;j++)b.rod(0x939f55,p(j/3),p((j+1)/3),.014*s,.01*s,0,3)
   leaflet(b,...p(.856),a,s*.261,-.24,0xb7bd68,.23)
 }
}
export function ledgeGarden(b,t,x,y,z,rx,rz,edge,seed){
 const rand=rng(seed+71)
 const palace=b.site===1,entry=b.site===0
 for(let i=0;i<64;i++){
   const a=(i+rand(-.22,.28))*tau/64
   const [X,Y,Z]=edge(a,4)
   // Keep terraces, stair mouths and the waterfalls clear.
   if(entry&&Z<-6.9||palace&&((y<-2&&Z>7.9)||(y>=-2&&abs(X)<2.9&&Z>10)))continue
   if((b.site===2||b.site===3||b.site===4)&&Z>9.7&&abs(X)<3.4)continue
   if(b.site===-3&&Z< -9.7&&abs(X)<3.16)continue
   let dx=sin(a),dz=cos(a)
   const k=rand(.46,1.46),r=.44*k
   const cx=X-dx*.281,cz=Z-dz*.281
   if(i%4===0)b.egg(0x9ca777,cx,Y-.091,cz,r*1.431,r*.472,r*.823,MOSS,8,.075,a,.037)
   for(let j=0;j<3;j++){
     const off=(j-1)*.281
     const pts=[cx+off*dz-dx*.144,Y+.119*k,cz-off*dx-dz*.144]
     t.plane(0xb7d677,...pts,k*.914,k*.437,HERB,-.04+j*.2,a+1.134*j)
   }
   if(i%3!==0)continue
   fine(b,f=>{
     if(!b.compact&&i%9===0)fern(f,cx-dx*.117,Y+.026,cz-dz*.117,rand(.439,.717),rand)
     const h=rand(.596,2.952),off=.633
     const v=j=>[X+dx*(off+.162*sin(j*4))+.166*dz*sin(j*7+i),Y-h*j,Z+dz*(off+.162*sin(j*4))-.166*dx*sin(j*7+i)]
     f.tube(0x6d7742,[[cx,Y+.023,cz],v(.036),v(.255),v(.482),v(.755),v(1)],.025,8,4,.007)
     for(let j=1;j<(b.compact?7:14);j++){
       const d=j%2?1:-1,u=j/14
       leaflet(f,...v(u),a+d*1.12,rand(.126,.246)*(1-.51*u),-.587+rand(-.34,.42),j%3?0x719141:0xa7c366)
     }
   })
 }
}

// Lance leaves with a raised vein and a shallow fold on both sides.
function peachLeaf(f,p,a,len,lift){
 const small=f.compact,n=small?2:4,k=small?3:5,c=cos(a),s=sin(a)
 f.add(surface(n,k,(u,v)=>{
   const d=u*2-1,fold=sin(v*PI),width=len*.185*d*fold**.746
   const dist=len*v,turn=width+len*.114*fold
   const y=len*(lift*v+.152*fold+.078*fold*(1-abs(d))-.128*v*v)
   const col0=col(0x315239).lerp(col(0x8a9b4b),v*.769)
   if(u===.5)col0.lerp(col(0xb4b654),.463*fold)
   return [p[0]+turn*c+dist*s,p[1]+y,p[2]-turn*s+dist*c,u,v,col0]
 }),WHITE)
}
const budShape=[[0,0],[.08,.317],[.207,.478],[.368,.569],[.645,.502],[.814,.351],[.951,.138],[1,0]]
function sleepingBud(f,start,s,dir){
 const up=vec(.576*cos(dir),1,.576*sin(dir)).normalize(),u0=vec(sin(dir),0,-cos(dir))
 const r=vec().crossVectors(up,u0),tip=start.clone().addScaledVector(up,s*.522)
 f.rod(0x714a28,start,tip,.071*s,.052*s,0,4)
 const g=surface(9,7,(u,v,i,k)=>{
    const a=i===9?0:u*tau,flute=cos(3*a+v*2.85)
    const [h,w]=budShape[k],size=s*.646
    const radius=size*w*(1+.107*flute)
    const cup=k===3?.172*flute:0
    const p=tip.clone().addScaledVector(up,(h+cup)*size).addScaledVector(u0,radius*cos(a)).addScaledVector(r,radius*sin(a))
    const pink=col(0xb1294d).lerp(col(0xffacb7),h**1.5)
    const leaf=col(0x44542e).lerp(col(0x93a24c),.552+.331*flute)
    const pigment=leaf.lerp(pink,smooth(h-.116*flute,.167,.493)).multiplyScalar(.94+.194*flute)
    return [...p.toArray(),u,v,pigment]
 })
 f.add(g,WHITE)
}

// A spray has an inner branch, a drooping tip, buds of different ages,
// and narrow leaves. All the pedicels start on the same sampled curve.
function blossomTwig(b,f,from,to,H,key){
 const first=f.a.length/3
 const random=rng(key*713+1473)
 const size=clamp(.0136*H,.032,.073)
 const a=random(0,tau)
 const bend=[lerp(from[0],to[0],.493)+cos(a)*size*.661,lerp(from[1],to[1],.514)-.013*H,
    lerp(from[2],to[2],.53)+sin(a)*size*.794]
 const lift=[lerp(bend[0],to[0],.616)+size*.316*cos(a+.71),lerp(bend[1],to[1],.663)-.011*H,
    lerp(bend[2],to[2],.636)-.21*size*sin(a)]
 const path=new T.CatmullRomCurve3([vec(...from),vec(...bend),vec(...lift),vec(...to)])
 const points=path.getSpacedPoints(9)
 f.tube(0x945342,[from,bend,lift,to],H*.00251,9,5,H*.000633,BARK)
 woodLine(b,points,H*.00251,H*.000633)
 const count=f.compact?2:4
 for(let i=0;i<count;i++){
    const dir=a+i*2.387,v=.181+.819*i/(count-1)
    const off=path.getPointAt(v).toArray()
    const len=size*random(.726,1.741)
    const axis=random(-1.21,.819)
    const end=[off[0]+len*sin(dir),off[1]-len*sin(axis)*.683,off[2]+len*cos(dir)]
    if(i%2===0||!f.compact)peachLeaf(f,off,dir+.611,size*random(.916,1.821),random(-.41,.41))
    const shade=col(0xffdbd4).lerp(col(0xfffbee),random(.086,.952))
    bud(b,off,end,size*random(.604,1.134),dir,axis,random(0,tau),shade)
    if(!f.compact&&i===1)sleepingBud(f,path.getPointAt(v+.082),size,dir-.849)
 }
 ;(f.micro??=[]).push([first,f.a.length/3])
}
function pineSpray(f,tip,az,r,rand){
 for(let j=0;j<4;j++){
    const a=az+(j-1.5)*1.14,span=r*(j%2?.63:.947)
    const sn=sin(a),cs=cos(a),dx=tip[0],dz=tip[2],dy=tip[1]
    const needle=(u,v)=>{
      let t=(u-.5)*2
      return [dx+span*(sn*v+cs*t*.457),dy+span*(.236*v+.178*sin(v*PI)-.163*t*t),dz+span*(cs*v-sn*t*.457)]
    }
    for(let i=0;i<6;i++){
      const p=needle(i/6,.066+rand(0,.152))
      const end=needle((i+.53)/6,rand(.716,1.05))
      const colr=i%2?0x8ca259:0x457152
      f.add(surface(2,2,(u,v)=>{
        const w=sin(v*PI)*(u-.5)*span*.286
        return [lerp(p[0],end[0],v)+cs*w,lerp(p[1],end[1],v)+.116*span*sin(v*PI),lerp(p[2],end[2],v)-sn*w,u,v,tint(colr,.44+.891*v)]
      }),WHITE)
    }
 }
}
export function cultivated(b,t,x,y,z,H,seed,peach,quality){
 const rand=rng(seed*6317+70),extra=rng(seed*37+357)
 const a=rand(0,tau),bias=rand(.065,.216)
 const fineTree=quality===2,stems=fineTree?9:7
 const hue=peach?0xbc8664:0xb79372
 const side=peach?.077:.091
 const pos=s=>{
   const sw=sin(s*8)*side+.021*sin(s*16)
   return [x+H*(cos(a)*bias*s+sin(a)*sw),y+s*H,z+H*(sin(a)*bias*s-cos(a)*sw)]
 }
 const top=pos(.93)
 const main=[-.064,.047,.135,.224,.316,.432,.521,.677,.8,.93].map(pos)
 const trunk=stem(b,main,.058*H,.006*H,hue,b.handGarden?52:fineTree?32:18,b.handGarden?32:fineTree?16:9,seed,1)
 if(b.obstacle){
    const zones=H>8?[[.021,.109,.078],[.116,.102,.064],[.211,.103,.056],[.301,.102,.052],[.402,.112,.046],[.51,.116,.039],[.623,.119,.033]]:
       [[.078,.212,.067],[.258,.185,.043],[.432,.159,.036]]
    for(const [s,dh,r] of zones){
       const hit=vec(...(H>8?trunk.near(pos(s)):pos(s)))
       if(b.matrix)hit.applyMatrix4(b.matrix)
       b.obstacle(hit.x,hit.y-H*dh*.5,hit.z,r*H,H*dh,r*H,true)
    }
 }
 for(let j=0;j<(fineTree?7:4);j++){
   const v=j*2.4+a,r=H*rand(.121,.191)
   const P=(s,h,w=0)=>[x+r*s*sin(v+w),y+H*h,z+r*s*cos(v+w)]
   stem(b,[trunk.near(pos(.133)),pos(.075),P(.462,.026,.19),P(.756,.011,-.055),P(.959,-.01,-.141),P(1,-.072,-.119)],.031*H,.0041*H,hue,b.handGarden?21:fineTree?8:4,b.handGarden?14:5,seed+j,.616)
 }
 if(fineTree)fine(b,f=>{
    if(!f.compact&&!b.handGarden)for(let j=0;j<3;j++){
      let v=j*2.36+a
      fern(f,x+.113*H*sin(v),y,z+.113*H*cos(v),min(.566,H*.11),extra)
    }
 })
 for(let i=0;i<stems;i++){
    const s=i/(stems-1),a1=i*2.399+a
    // Prune the two oldest trees over the western eaves. Reduce only the
    // reach of the low west-facing limbs. Their roots remain on the rocks.
    const western=peach&&b.site===2&&H>8?(1-.154*smooth(-sin(a1),.087,.726)):1
    const mag=(1-s*.402)*H*rand(.287,.537)*(peach?1.03:1.026)*western
    let head=trunk.near(pos(lerp(.26,.751,s))),h2=y+lerp(.526,.953,s)*H+rand(-.057,.051)*H
    const sprig=(d,h,bend)=>[head[0]+sin(a1)*mag*d+cos(a1)*bend*H,h,head[2]+cos(a1)*mag*d-sin(a1)*bend*H]
    let tip=sprig(1,h2,0)
    let mid=sprig(.57,h2-H*rand(.071,.135)*(peach?1:.619),-.029)
    let knuckle=sprig(.811,h2-(peach?.038:.024)*H,.022)
    const base=sprig(.227,lerp(head[1],mid[1],.586)-.032*H,.018)
    const join=sprig(.086,lerp(head[1],mid[1],.184)-.011*H,.006)
    const primary=stem(b,[head,join,base,mid,knuckle,tip],.0261*H*(1-.379*s),.00262*H,hue,
       fineTree&&!b.compact?20:11,fineTree&&!b.compact?10:6,i+seed*7,.42)
    mid=primary.near(mid)
    knuckle=primary.near(knuckle)
    const R=H*(1-.403*s)*(peach?.269:.324)*western
    for(let j=0;j<(fineTree?5:3);j++){
       const beta=a1+j*2.4,off=(j?rand(.24,.783):0)*R
       const xx=tip[0]+cos(beta)*off,yy=h2+rand(-.179,.132)*R,zz=tip[2]+sin(beta)*off
       if(j===1||j===2){
          const branch=[xx,yy,zz]
          const root=primary.along(j===1?.571:.743),skew=j===1?.034:-.037
          const elbow=[lerp(root[0],xx,.519)+H*skew*cos(a1),
              lerp(root[1],yy,.693)-H*.027,
              lerp(root[2],zz,.518)-H*skew*sin(a1)]
          const tine=stem(b,[root,elbow,branch],H*.0091,H*.00149,hue,
             fineTree&&!b.compact?9:6,5,j+seed*3,.217)
          const joint=tine.near(elbow)
          if(fineTree||peach)fine(b,f=>{
            const tw=r=>[lerp(joint[0],xx,r),lerp(joint[1],yy,r)-sin(r*PI)*.026*H,lerp(joint[2],zz,r)]
            if(peach){
               const target=tw(.836)
               target[1]-=.022*H
               target[0]+=H*.028*cos(beta+1.15)
               target[2]+=H*.028*sin(beta+1.15)
               blossomTwig(b,f,joint,target,H,seed*716+i*33+j)
            }else{
               f.tube(hue,[joint,tw(.437),tw(.746),branch],H*.0048,5,4,H*.001,WOOD)
               if(!f.compact)pineSpray(f,joint,a1,H*.094,extra)
            }
          })
       }
       if(peach&&fineTree&&j>2){
          const hook=[xx,yy-H*.021,zz]
          stem(b,[tip,[(xx+tip[0])*.5,(yy+tip[1])*.5-.022*H,(zz+tip[2])*.5],hook],H*.0048,H*.001,hue,5,4,j,.213)
       }
       if(peach&&j===0){
          fine(b,f=>{
             const end=[tip[0]+R*.479*sin(a1+.72),tip[1]-.321*R,tip[2]+R*.479*cos(a1+.72)]
             blossomTwig(b,f,knuckle,end,H,907*seed+19*i)
          })
       }
       let w=R*rand(1.021,1.612),h=w*(peach?.578:.371)
       let shade=peach?tint(j===2?0xffd1d6:0xffe7e5,rand(.913,1.376)+.086*s):tint(rand()>.39?0xb8cb91:0x9cbe8a,rand(.563,.882)+s*.33)
       for(let k=0;k<3;k++){
          const pitch=k===2?-1.27:rand(-.482,.381),yaw=beta+1.17*k,roll=rand(-.195,.167)
          if(peach)bloomSpray(t,shade,xx,yy+k*h*.049,zz,w,h,pitch,yaw,roll,k===0,seed+i*9.41+j*1.613+k)
          else t.plane(shade,xx,yy+k*h*.049,zz,w,h,LEAF,pitch,yaw,roll,1,1,k===0)
       }
    }
 }
 for(let j=0;j<7;j++){
    const [x1,y1,z1]=top,R=H*(peach?.212:.257),a=j*1.238
    const X=x1+cos(a)*.508*R,Y=y1-.015*H,Z=z1+sin(a)*.508*R
    const pitch=j%3===0?-1.27:rand(-.49,.436),roll=rand(-.147,.169)
    if(peach)bloomSpray(t,0xffefee,X,Y,Z,R*1.36,R*.853,pitch,a,roll,false,seed*.423+j)
    else t.plane(0xcadb86,X,Y,Z,R*1.36,R*.562,LEAF,pitch,a,roll)
 }
}
