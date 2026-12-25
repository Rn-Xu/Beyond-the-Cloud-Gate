import {T,PI,tau,half,sin,cos,hypot,abs,clamp,lerp,smooth,vec,col,rng,floor,ceil,max,min,group,mesh,surface,tint,flat,glow,Batch,PAVE,STONE,MOSS,WOOD,GOLD,DOOR,TILE,DISK,WHITE} from './base'

const ink=0x282437,jade=0x234b4c,metal=0xb47a3e,edge=0xffca71,red=0xd36a4e,verm=0xf79065,basalt=0x86807a
const cream=0xe0bd84
const leftRight=[-1,1]
export function floorSite(w,data){
 let {x,y,z}=data
 const p=group(w.scene,x,y,z)
 p.name=data.zh
 const b=new Batch(),t=new Batch(),l=new Batch()
 if(__DEBUG__){
   w.layout??=[]
   const audit={site:data.id,structures:[],features:[]}
   w.layout.push(audit);b.audit=t.audit=audit
 }
 const solid=(X,low,Z,rx,h,rz=rx,circle=false,berth=0)=>{
   w.blocks.push({kind:circle?'cyl':'box',x:x+X,low:y+low,y:y+low+h,z:z+Z,rx,rz,berth})
 }
 b.obstacle=solid
 const pad=(X,Y,Z,rx,rz=rx,circle=false)=>{
   w.floors.push({x:x+X,y:y+Y,z:z+Z,rx,rz,circle,site:data.id})
 }
 const floor=(X,Y,Z,rx,rz=rx,circle=false,depth=.48)=>{
  pad(X,Y,Z,rx,rz,circle);solid(X,Y-depth,Z,rx,depth-.09,rz,circle)
 }
 const finish=()=>{
  for(let [batch,m,s] of [[b,w.pal.arch,true],[l,w.pal.light,false],[t,w.pal.leaf,false]]){
   if(batch.a.length)batch.draw(p,m,s)
  }
 }
 return {w,p,b,t,l,solid,pad,floor,finish,data}
}
export function ledge(site,x,y,z,W,D,h=.4){
 const {b,floor}=site
 b.box(0xbfbab5,x,y-h*.55,z,W,h*.9,D,STONE,0,0,0,W/6,.56)
 b.box(0xf4f3f0,x,y-.06,z,W+.13,.118,D+.13,PAVE,0,0,0,W/5.8,D/5.8)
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
 const {b}=site,L=hypot(dx,dz),yaw=-Math.atan2(dz,dx),N=n||ceil(L/1.85)
 const color=metallic?0xb6654c:0xe4d8ca,k=metallic?WOOD:PAVE
 b.frame(x,y,z,yaw,()=>{
  for(let j=0;j<=N;j++){
   let xx=j*L/N
   b.box(color,xx,y*0+.455,0,.195,.91,.205,k)
   b.box(color,xx,.13,0,.265,.26,.267,k)
   b.box(color,xx,.894,0,.247,.079,.24,k)
   b.cyl(metallic?edge:0xdac6af,xx,1.012,0,.112,.172,.042,0,8)
   if(j<N){
    let off=xx+L/N*.5
    b.box(color,off,.716,0,L/N,.144,.142,k)
    b.box(color,off,.227,0,L/N,.158,.133,k)
    b.box(metallic?0xd19851:0xbeb0a0,off,.48,0,.358,.358,.074,0,0,0,PI/4)
    b.box(metallic?0x6d2819:0x83756b,off,.48,0,.187,.187,.086,0,0,0,PI/4)
    for(let d of leftRight)b.box(color,off+.25*L/N*d,.46,0,.071,.41,.093,k)
   }
  }
 })
}
export function lantern(site,x,y,z,s=1,hanging=true){
 const {b,l,p,w}=site
 if(hanging)b.cyl(0x47221b,x,y+.52*s,z,.02*s,.69*s)
 else {
   b.box(0xc7b69f,x,y-s*.86,z,.36*s,1.15*s,.36*s,PAVE)
   b.box(0xb4a48d,x,y-.41*s,z,.61*s,.12*s,.61*s,STONE)
 }
 for(let a of leftRight){
  b.cyl(0x4a2621,x,y+a*.357*s,z,.254*s,.082*s,.254*s,WOOD,8)
  b.cyl(edge,x,y+a*.302*s,z,.248*s,.047*s,.235*s,0,8)
 }
 if(hanging){
  b.cyl(0xa5291d,x,y-.618*s,z,.034*s,.413*s,.014*s)
  b.egg(metal,x,y-.426*s,z,.061*s)
 }
 l.cyl(0xffbd5a,x,y,z,.226*s,.592*s,.226*s,0,8)
 for(let j=0;j<8;j++){
  let a=j*PI/4
  b.cyl(0x853d1a,x+.23*sin(a)*s,y,z+.23*cos(a)*s,.014*s,.62*s,.014*s,0,4)
 }
 if(!hanging)b.cyl(0x352e2b,x,y+.48*s,z,.47*s,.29*s,.077*s,0,4).egg(edge,x,y+.704*s,z,.062*s)
 if(s>.75)glow(p,w.maps.glow,0xff9e37,x,y,z,2.4*s,.36)
}
export function bell(site,x,y,z,s=1,seed=0){
 const {p,w}=site,o=group(p,x,y,z),b=new Batch()
 b.cyl(0x6c2b19,0,-.29,0,.022,.59)
 b.ring(0xaf2a14,0,-.24,0,.089,.015,0,0,0,18)
 b.ring(0xb43718,0,-.28,0,.077,.014,0,half,0,18)
 b.egg(edge,0,-.49,0,.052)
 b.cyl(0xe7aa4e,0,-.736,0,.144,.277,.091,0,14)
 b.cyl(0xb97935,0,-.84,0,.189,.14,.126,0,16)
 b.egg(0xcc833d,0,-.631,0,.113,.094,.113)
 for(let j of [-.91,-.8,-.659])b.ring(edge,0,j,0,j<-.86?.19:.128,.016,half,0,0,18)
 b.cyl(0x5d3723,0,-1.015,0,.009,.23)
 b.egg(0xf2c276,0,-.976,0,.039)
 b.box(0xf4bf6c,0,-1.184,0,.128,.223,.024,0,.17,0,.64)
 b.draw(o,w.pal.arch);o.scale.setScalar(s)
 w.actors.push(({t})=>{o.rotation.z=.055+.16*sin(t*1.82+seed)+.055*sin(t*3.91+seed);o.rotation.x=.059*sin(t*2.1+seed);o.rotation.y=.28*cos(t*1.56+seed)})
}
export function medallion(b,x,y,z,r,yaw=0,horizontal=false){
 let g=new T.CircleGeometry(r,48),uv=g.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setXY(j,.499+(uv.getX(j)-.5)*.945,.514+(uv.getY(j)-.5)*.838)
 g.rotateX(horizontal?-half:0);g.rotateY(yaw);g.translate(x,y,z)
 b.add(g,WHITE,DISK)
}
export function roof(b,x,y,z,W,D,H,detail=0){
 if(__DEBUG__&&b.audit)b.audit.structures.push({kind:'tiles',x,y:y-.195,z,w:W/2+.155,d:D/2+.155,h:1.21*H+.799})
 const w=W*.5,d=D*.5,r=max(.014,(w-d)*.94+.066*w)
 const ascent=(u,v)=>H*(v*(.52+.48*v)+(.38-.19*v-.19*v*v)*pow6(abs(u)))+.07
 const point=(side,u,v)=>{
  let x1,z1
  if(side%2===0){x1=lerp(u*w,u*r,v);z1=d*(1-v)}
  else {x1=lerp(w,r,v);z1=-d*u*(1-v)}
  let sign=side>1?-1:1
  return [x+sign*x1,y+ascent(u,v),z+sign*z1]
 }
 for(let side=0;side<4;side++){
  const span=side%2?D:W,N=detail?16:10
  let g=surface(N,detail?7:4,(u,v)=>[...point(side,u*2-1,v),u*max(1,span/(detail?2.8:4)),v*max(1,D*.21),tint(0xadbace,.84+.19*v)])
  b.add(g,WHITE,TILE)
  let edgePts=[],pts2=[]
  for(let i=0;i<=N;i++){
    const u=i*2/N-1,p=point(side,u,0);edgePts.push(p);pts2.push([p[0],p[1]-.138,p[2]])
  }
  b.tube(0x693624,pts2,.134,N,5,.134,WOOD)
  b.tube(0xd8a359,edgePts,.063,N,5)
  if(detail){
   const count=ceil(span/.213)
   for(let i=0;i<=count;i++){
    const u=2*i/count-1,a=point(side,u,0)
    const p=point(side,u,.21)
    b.rod(0x25313b,a,p,.069,.062,0,6)
    b.rod(0xd79047,[a[0]*1+.007*(a[0]-x),a[1],a[2]+.007*(a[2]-z)],a,.048,.056,0,6)
   }
  }
  if(side%2===0){
   for(let j of leftRight){
    let pts=[]
    for(let i=0;i<=8;i++)pts.push(point(side,j,i/8))
    let p=pts[0],tail=[p[0]+j*.187,p[1]+H*.206,p[2]+(side===2?-.15:.15)]
    pts.unshift(tail)
    b.tube(0x3d4447,pts,.118,10,6)
    b.tube(metal,pts.map(([x,y,z])=>[x,y+.096,z]),.049,10,5)
    b.egg(edge,...tail,.087)
    if(detail){
      const out=side===2?-1:1
      // Swooping ridge tip, crest, and a procession of tiny gilt swallows.
      const yaw=Math.atan2(j,out)
      b.frame(...tail,yaw,b=>{
        b.tube(0x36373b,[[0,-.094,-.13],[0,.042,.014],[0,.16,.061],[0,.299,.091]],.128,7,7,.019)
        b.tube(edge,[[0,-.013,-.129],[0,.098,-.078],[0,.176,-.026],[0,.312,.086]],.036,6,6,.01)
        b.egg(metal,0,.023,.117,.082,.066,.102,0,8)
      })
      for(let m=1;m<=3;m++){
        const pos=point(side,j,.087*m+.026)
        b.frame(pos[0],pos[1]+.186,pos[2],yaw,b=>{
          b.egg(metal,0,0,0,.068,.087,.119,0,7,-.26)
          b.egg(edge,0,.082,.078,.059,.064,.06,0,6)
          b.rod(edge,[0,.084,.092],[0,.082,.181],.038,.006,0,5)
          for(let d of leftRight)b.rod(metal,[d*.021,.03,0],[d*.091,.125,-.178],.063,.004,0,5)
        })
      }
    }
   }
  }
 }
 b.box(0x47382f,x,y+H+.12,z,r*2+.23,.292,.268)
 b.box(edge,x,y+H+.278,z,r*2+.22,.055,.274)
 if(r>.3)for(let j of leftRight){
  b.tube(metal,[[x+j*(r-.383),y+H+.27,z],[x+j*(r+.09),y+H+.46,z],[x+j*(r+.264),y+H+.714,z]],.136,5,6,.046)
 }else{
   b.cyl(ink,x,y+H+.345,z,.348,.241,.198,0,12)
   b.cyl(metal,x,y+H+.594,z,.18,.782,.021)
   b.egg(edge,x,y+H+.742,z,.108,.16,.108)
   for(let [v,r] of [[.304,.342],[.392,.296],[.476,.217],[.531,.183],[.627,.151]]){
      b.cyl(v===.392?jade:metal,x,y+H+v,z,r,.056,r,0,12)
   }
   if(detail)for(let j=0;j<9;j++){
     const a=tau*j/9
     b.egg(edge,x+sin(a)*.169,y+H+.539,z+cos(a)*.169,.051,.124,.054,0,7,.457,a)
   }
 }
}
function pow6(x){return (x*x*x)**2}
export function column(b,x,y,z,height,r=.163,rich=true){
 b.cyl(verm,x,y+height*.51,z,r,height*.97,r*.89,WOOD,rich?12:8,1.43,.62)
 b.box(0xd7c4a8,x,y+.166,z,r*2.55,.332,r*2.55,STONE)
 b.cyl(0xd7c8ae,x,y+.354,z,r*1.27,.119,r*1.067,PAVE,10)
 for(let h of [.443,height-.419,height-.193])b.cyl(metal,x,y+h,z,r*1.038,.063,r*1.038,0,10)
 b.box(red,x,y+height-.14,z,r*2.387,.243,r*2.387,WOOD)
 if(rich)for(let j=0;j<3;j++){
  let h=y+height-.28+j*.118,a=r*(2.88+j*1.53)
  b.box(j===1?jade:verm,x,h,z,a,.129,.177,WOOD)
  b.box(j===1?verm:jade,x,h+.057,z,.183,.12,a,WOOD)
 }
}
export function pavilion(site,x,y,z,W,D,H,quality=0,open=0,levels=1){
 const {b,solid}=site,r=clamp(.045*H,.118,.281),eave=H*.36
 if(__DEBUG__&&b.audit)b.audit.structures.push({kind:'hall',x,y:y+.039,z,w:W/2+.224,d:D/2+.224,h:H+.064})
 const n=(max(2,ceil(W/(H*1.14)))|1),m=open&&D<5.7?1:max(1,ceil(D/(H*1.19)))
 for(let j=0;j<=n;j++){
  let xx=x-W/2+j*W/n
  for(let d of leftRight){
   let zz=z+d*D/2
   column(b,xx,y,zz,H,r,quality>0);solid(xx,y,zz,r,H,r,true)
   if(d===-1&&!open&&j<n){
    b.box(WHITE,xx+.5*W/n,y+H*.46,zz,W/n,H*.93,.124,DOOR)
    solid(xx+.5*W/n,y,zz,.5*W/n,H,.08)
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
     if(open)b.frame(xx,y+.41,endZ,0,b=>{
        b.cyl(jade,0,.123,0,r*1.076,.188,r*1.033,0,12)
        b.cyl(metal,0,.223,0,r*1.102,.043,r*1.102,0,12)
        for(let j=0;j<8;j++){
          let f=tau*j/8
          b.box(edge,sin(f)*r*1.077,.129,cos(f)*r*1.077,.056,.056,.012,0,0,f,PI/4)
        }
     })
    }
    lantern(site,x+a*W*.36,y+H-.97,z+D*.5,.836)
    if(quality===2||open)bell(site,xx+a*eave*.921,y+H+.38*min(D*.269,H*.704)-.047,z+D*.5+eave*.963,open?.583:.78,a)
   }
   for(let j=0;j<m;j++){
    let zo=z+(j/m-.5)*D
    if(j>0){column(b,xx,y,zo,H,r,quality>0);solid(xx,y,zo,r,H,r,true)}
    if(!open){
      b.box(WHITE,xx,y+H*.46,zo+.5*D/m,.131,H*.928,D/m,DOOR)
      solid(xx,y,zo+.5*D/m,.087,H,.5*D/m)
    }
   }
 }
 b.box(0x973d21,x,y+H+.02,z,W+.5,.22,D+.41,WOOD,0,0,0,W/3,D/3)
 if(quality){
   medallion(b,x,y+H-.099,z,min(W,D)*.32,0,true)
   let k=ceil(W/.37)
   for(let i=0;i<=k;i++)b.box(0xaf512a,x-W*.5+i*W/k,y+H-.039,z,.112,.143,D+eave*1.67,WOOD)
 }
 let h=y+H+.06,ht=min(D*.269,H*.704)
 for(let j=0;j<levels;j++){
   let u=1-j*.127
   if(j){
    b.box(WHITE,x,h-.611,z,W*u,1.223,D*u,DOOR,0,0,0,n,1)
    for(let d of leftRight)b.box(red,x+W*u*d*.51,h-.061,z,.282,.172,D*u+.43,WOOD)
   }
   roof(b,x,h,z,(W+eave*2)*u,(D+eave*2)*u,ht*u,quality>0&&j===0)
   solid(x,h-.311,z,(W*.5+eave+.054)*u,ht*u*.634+.602,(D*.5+eave+.054)*u)
   solid(x,h+ht*u*.523,z,(W*.5+eave)*u*.713,ht*u*.477+.33,(D*.5+eave)*u*.633)
   solid(x,h+ht*u+.33,z,max(.391,(W-D)*.483+.514)*u,.692,.343)
   h+=ht*u+.954
 }
}

