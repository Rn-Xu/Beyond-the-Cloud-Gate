import {T,PI,tau,half,sin,cos,hypot,sqrt,abs,clamp,lerp,smooth,vec,col,rng,floor,max,min,group,mesh,surface,tint,flat,glow,Batch,PAVE,STONE,MOSS,WOOD,GOLD,DOOR,TILE,DISK,WHITE} from './base'
import {cliff,baseRock,crag,cover,postcard,grass,tree,orchard,horizon} from './nature'
import {floorSite,ledge,steps,fence,lantern,bell,medallion,roof,column,pavilion} from './timber'
import {gilt,teal,pair,fine,flourish} from './craft'
import {moonFace,innerVault} from './portal'
import {plaque} from './insignia'
import {sideChapel,palaceArts,wingRooms} from './offerings'
import {windSchool} from './training'
import {ceiling} from './eaves'
import {spring,fall} from './sky'
import {sites,GATE,localToWorld} from './locations'
export {sites,GATE,localToWorld}
const sides=[-1,1],brass=0xdb9d51,edge=0xffdf95,white=0xffedce,bronze=0x896438,jade=0x256168
import {basinCourt,lakes} from './basin'
export function court(s,h=29,amount=18){
 const {data,b,w,floor}=s,{r,rz=r,x,y,z,id}=data
 if(lakes[id]){
   const d=id===2?3.44:1.831
   baseRock(b,0,-.07-d,0,r,rz,h-d,id*78+67,0,amount)
   cover(b,0,-.027,0,r,rz,MOSS,0xdfdaaf,64,true)
   basinCourt(s)
   return
 }
 baseRock(b,0,-.07,0,r,rz,h,id*78+67,0,amount)
 cover(b,0,-.027,0,r,rz,MOSS,0xdfdaaf)
 floor(0,0,0,r*.984,rz*.984,true,2)
 w.blocks.push({kind:'island',x,y:y-.21,z,rx:r,rz,h})
}
// Raised tie beams frame the sky. The high central bay continues the
// clearance under the coffered ceiling. Full-depth shoulders carry the
// bells at their original attachment height. No separate blocking box.
function flyingBeam(b,z){
 const halfX=3.335,thick=.196,high=3.751
 const base=x=>3.123+.415*(1-smooth(abs(x),1.064,1.697))
 const form=(u,v,h,t0,t1)=>{
    const x=(2*u-1)*halfX
    return [x,lerp(base(x)+t0,t1??high,v),z+h,u*3.61,v]
 }
 const contour=(u,v,y)=>[halfX*(2*u-1),y,z+thick*(2*v-1),u*4,v]
 const n=80
 for(let d of pair){
    b.add(surface(n,2,(u,v)=>form(u,v,d*thick,.056,high),d<0),0x9e3629,WOOD)
    b.add(surface(n,1,(u,v)=>{let x=(u*2-1)*halfX;return form(u,v,d*(thick+.012),0,base(x)+.065)},d<0),brass)
    b.add(surface(n,1,(u,v)=>{let x=(u*2-1)*halfX;return form(u,v,d*(thick+.014),.041,base(x)+.054)},d<0),edge)
    b.add(surface(n,1,(u,v)=>{
       const x=(u*2-1)*2.417
       return [x,lerp(base(x)+.068,high-.037,v),z+d*(thick+.0024),u*3,v]
    },d<0),0xfff6c8,GOLD)
    b.box(brass,0,high-.021,z+d*(thick+.002),6.666,.042,.021)
    b.box(0x90432a,d*halfX,3.435,z,.043,.626,.416,WOOD)
    fine(b,f=>{
       const m=(u,v,h)=>[d*(1.989+u*.518),3.422+v*.552,z+.208+h]
       flourish(f,m,.015,gilt)
       f.box(0xd77731,d*1.928,3.438,z+.208,.143,.143,.026,0,0,0,PI/4)
       f.box(teal,d*1.928,3.438,z+.225,.109,.109,.017,0,0,0,PI/4)
       f.egg(edge,d*1.928,3.438,z+.239,.027,.027,.018,0,8)
    })
 }
 b.add(surface(n,2,(u,v)=>contour(u,v,base(halfX*(2*u-1)))),brass)
 b.add(surface(1,1,(u,v)=>contour(u,v,high),true),0xa04b2f,WOOD)
}
function terrace(w){
 const s=floorSite(w,sites[0]),{b,t,l,p,solid,pad,floor}=s
 baseRock(b,0,-1.092,0,12.11,11.93,31,67,0,21)
 cover(b,0,-.94,0,12.1,11.88,MOSS,0xdadeaf)
 floor(0,-.92,0,11.645,11.8,true,2)
 w.blocks.push({kind:'island',x:0,y:-1.168,z:6,rx:12,rz:11.9,h:31})
 ledge(s,0,0,-.9625,6.4,.575,.561)
 ledge(s,0,0,-6.9925,5.919,3.565,.919)
 steps(s,0,-.042,-8.775,5.122,6,.138,.415,-1)
 ledge(s,0,-.876,-10.531,7.01,2.738,.52)
 // A projecting corner from a lower lookout, with carved soffits and hanging chimes
 ledge(s,-4.164,.058,-10.763,2.962,3.862,.897)
 column(b,-3.342,.062,-11.358,3.508,.163,true)
 solid(-3.342,.062,-11.358,.191,3.508,.191,true)
 // Continuous lintel under the west eave. The former second roof was
 // embedded about two metres into the main hip. A scarf joint carries
 // both chimes without two superimposed tile beds.
 b.box(0x954225,-3.667,3.595,-10.996,3.054,.34,.536,WOOD)
 b.box(gilt,-3.667,3.414,-10.996,3.123,.049,.554)
 b.plane(0xffdc93,-3.667,3.594,-10.722,2.984,.268,GOLD,0,0,0,2,1)
 b.box(0x9a5129,-3.349,3.538,-10.393,.304,.262,2.494,WOOD)
 b.box(teal,-3.349,3.385,-10.393,.328,.043,2.522)
 for(let j=0;j<6;j++){
   const x=-3.962+.344*j
   b.box(0xa4442e,x,3.749,-10.396,.127,.149,1.682,WOOD,-.048)
   b.box(gilt,x,3.787,-11.239,.126,.131,.042)
 }
 for(const d of pair){
    fine(b,f=>flourish(f,(u,v,h)=>[-3.347+d*u*.914,3.124+v*.656,-10.98+h],.033,gilt))
 }
 solid(-3.667,3.354,-10.996,1.54,.53,.28)
 solid(-2.469,2.061,-11.177,.248,1.337,.231,true)
 solid(-2.874,2.363,-10.913,.191,1.07,.185,true)
 bell(s,-2.437,3.397,-11.187,.816,1.24)
 bell(s,-2.846,3.453,-10.903,.646,3.42)
 tree(b,t,-4.94,-.392,-13.013,2.682,49,true,2)
 crag(b,-4.871,-1.751,-12.91,1.321,1.349,1.052,38)
 grass(t,-3.07,-.05,-12.893,.447,428)
 for(let i=0;i<4;i++){
  let x=-2.537+i*.351,h=-.007-i*.163
  b.box(0xf4e7d6,x,h-.196,-11.237,.371,.396,2.741,PAVE,0,0,0,.149,.55)
  b.box(0xcbbd9c,x+.171,h-.21,-11.237,.058,.268,2.733,STONE,0,0,0,1,.111)
  floor(x,h,-11.237,.188,1.37)
 }
 // forecourt and an open timber gate
 for(let a of sides){
   const x=a*2.599
   fence(s,a*2.99,0,-3.29,0,3.12)
   for(let z of [-8.72,-5.43]){
    column(b,x,0,z,3.58,.211,true)
    solid(x,0,z,.225,3.58,.225,true)
   }
   b.box(0xaf4c31,x,3.353,-7.17,.41,.56,3.76,WOOD)
   b.box(0xfab371,x-a*.212,3.324,-7.17,.021,.38,3.49,GOLD,0,0,0,1,.88)
   b.box(brass,x,3.025,-7.17,.421,.061,3.77)
   lantern(s,x-a*.666,2.43,-5.463,.715,true,3.14)
   bell(s,x-a*.844,3.139,-8.73,.647,a)
   bell(s,x-a*.466,3.139,-8.73,.477,a*2.7)
 }
 for(let z of [-8.72,-5.43])flyingBeam(b,z)
 b.box(0x974326,0,3.652,-7.05,5.31,.14,3.92,WOOD)

 roof(b,0,3.637,-7.07,8.28,6.61,1.91,1)
 medallion(b,0,ceiling(b,0,3.64,-7.07,5.31,4.11,1.382),-7.07,1.216,0,true)
 ledge(s,0,0,2.93,13.52,7.21)
 pavilion(s,0,0,3.76,9.41,4.68,3.97,2,0)
 windSchool(s)
 plaque(s,0,3.391,1.157,'听风台',2.212,.801,PI)
 ledge(s,0,0,-3.23,10.68,3.96)
 for(let a of sides){
   fence(s,5.208*a,0,-5.21,0,5.41,true)
   lantern(s,4.4*a,1.31,-4.842,.96,false)
 }
 // A split stone railing, deliberately open down the middle
 for(let a of sides){
  // The western root, supporting crag and clearance cell move as a unit.
  let xx=a*(a<0?5.719:7.492)
  crag(b,xx,-.963,-9.32,1.73,a===-1?.748:1.352,1.55,a+89)
  tree(b,t,xx,a===-1?-.123:.494,-9.03,a===-1?3.041:3.445,a===-1?28:32,a===-1,2)
  solid(xx,-.05,-9.04,.627,2.23,.751,true)
  for(let j=0;j<6;j++)grass(t,xx-.65*a,-.873,-8.14+j*.411,.62+j*.036,j+12)
  lantern(s,a*3.159,1.437,-9.307,.804,false)
 }
 medallion(b,0,.009,-4.336,.761,0,true)
 orchard(w,b,t,0,-.914,0,11.61,42,.51,18,a=>cos(a)<-.45||cos(a)>.76,[[0,3.76,6.36,3.841],[0,10.09,3.81,4.832]])
 fall(w,s,-8.71,-1.01,-8.47,1.366,37,-2.23,2.113,.927,.164,1.51)
 s.finish()
}
function archway(w,s){
 const {b,t,p,l}=s,cy=-20
 const rand=rng(12624),N=72,R=GATE.r
 // A genuinely open annulus is joined at its outer contour to the ledges.
 function edgeAt(a){
  let x=sin(a),y=cos(a)
  return min(abs(18.3/(x||.001)),abs((y>0?19.9:15.4)/(y||.001)))
 }
 const joins=[[],[]]
 for(let d of sides){
  const seam=joins[d===1?1:0]
  b.add(surface(N,5,(u,v,i,j)=>{
   const a=u*tau,r=lerp(R+.012,edgeAt(a),v)
   let z=d*(11.11+v*(rand(-1.17,1.15)+sin(a*8)*1.56)-v*max(cos(a),0)*1.672)
   const color=tint(0xcbbfb4,rand(.68,1.093))
   if(i===N)z=seam[j][0]
   else{seam[j]??=[];seam[j][i]=z}
   return [sin(a)*r,cy+cos(a)*r,z,sin(a)*r/9.51,cos(a)*r/13.94,color]
  },d<0),WHITE,STONE)
  let z=d*11.51
  moonFace(s,cy,d,R)
  const motion=new Batch()
  for(let j=0;j<120;j++){
   let a=j*tau/120,r=10.43,q=j%5===0
   motion.box(q?edge:0xe9b473,sin(a)*r,cos(a)*r,0,.051,q?.51:.19,.044,0,0,0,-a)
   if(j%10===0)motion.box(0xfffbca,sin(a)*9.922,cos(a)*9.922,0,.208,.208,.035,0,0,0,-a+PI/4)
  }
  motion.ring(0xffdc80,0,0,0,10.328,.024,0,0,0,108,4)
  const halo=motion.draw(p,w.pal.light)
  halo.position.set(0,cy,z+d*.489)
  w.actors.push(({t})=>{halo.rotation.z=d*(t*.033+w.gatePulse*.01)})
 }
 // Close the outer rim with the very same edge samples as the two faces.
 b.add(surface(N,6,(u,v,i)=>{
   const angle=u*tau,r=edgeAt(angle)
   const z=lerp(joins[0][5][i%N],joins[1][5][i%N],v)
   return [sin(angle)*r,cy+cos(angle)*r,z,u*15,v*2.6,tint(0xbab6b3,.74+.15*cos(2*angle))]
 }),WHITE,STONE)
 b.add(surface(120,30,(u,v,i,j)=>{
  let a=u*tau
  return [(R+1.423*sin(v*PI))*sin(a),cy+(R+1.423*sin(v*PI))*cos(a),lerp(-11.558,11.558,v),u*13,v*3,tint(0xafaba4,.26+.69*abs(v-.5)*2)]
 }),WHITE,STONE)
 innerVault(s,cy,R)
 w.blocks.push({kind:'gate',...GATE})
 baseRock(b,0,-34.091,0,16.83,10.4,32.3,1023,0,15,.35)
 w.blocks.push({kind:'island',x:32,y:-1.13,z:-91,rx:16.83,rz:10.4,h:32.3})
 for(let j of [-1,0,1]){
   fall(w,s,j*7.11,-31.751,j?16.737:16.822,j?1.106:2.496,43,j*.133,1.746,
      j<0?.362:j>0?.194:.219,.026,j?1.393:2.329,j?1:2)
 }
 for(let a of sides){
   const x=a*25.21
   baseRock(b,x,-19,0,12.34,11.706,24,467+a*17,0,10)
   w.blocks.push({kind:'island',x:32+x,y:14,z:-91,rx:12.19,rz:11.21,h:24})
   for(let j=0;j<5;j++){
    let xx=a*(15.78+2.39*j),y=-3.721-j*2.49
    cliff(b,xx,y,-5.43,3.64,34,5.89,392+j+a*74,3,9,0xcbc6bd)
    // The inside of this slope is solid rock. Trees on the three low
    // ledges are planted on the outboard shelves facing the waterfalls.
    if(j>=2){
      const tx=xx+a*(.36+(j-2)*1.214),tz=[.752,.162,-1.065][j-2],level=y-.471
      cliff(b,tx,level,tz,2.74,16.31,j===2?2.081:2.852,755+j*13+a,3,10,0xcabeb2)
      tree(b,t,tx,level+.105,tz,3.697,37*j+a*534,j===3)
    }
   }
   for(let j=0;j<5;j++)crag(b,a*(14.68+j*2.15),-19.97,11.41,1.49,1.743,1.4,327+j)
   cover(b,x,-19.05,0,11.94,11.33)
   ledge(s,x,-18.928,6.411,16.72,8.621,.925)
   pavilion(s,x,-18.913,6.434,11.809,4.106,3.215,0,1)
   sideChapel(s,x,-18.926,6.434,0,a)
   fence(s,x-8,-18.907,10.388,15.94,0,true)
   tree(b,t,x+7.878*a,-18.93,.547,3.079,2388+a*29,true,2)
   tree(b,t,x+9.887*a,-18.997,4.455,3.101,431+a*22,true)
   postcard(t,x+9.443*a,-19.281,-2.31,4.563,11)
   fall(w,s,a*27.62,-19.527,12.693,.837,52,a*.091,1.7,a<0?5.425:5.518,.018,1.54,1)
   
   for(let j=0;j<13;j++){
    let u=(j%7-3)*2.35,off=j<7?12.81:-.03
    crag(b,x+u,-19.514,off,1.88,rand(.25,1.04),2.13,321+j)
    grass(t,x+u,-18.978,off,2.25,68+j)
    if(j%3===2)postcard(t,x+u,-19.24,off,rand(2.52,4.64),j*.26)
    if(j%4===1)cliff(b,x+u,-19.143,off,2.55,rand(9.55,14.44),2.15,582+j,3,8,0xe9dec2)
  }
  for(let j=0;j<17;j++){
   let v=rand(-1,1),xx=a*(15.26+rand(-1.23,2.85)),yy=-10.31+7.82*v,zz=12.04+rand(.97,3.19)
   cliff(b,xx,yy,zz,rand(1.37,2.95),rand(5,11),rand(1.21,2.432),23+j*a,3,8,0xe5d7c8)
   b.egg(0xdaef88,xx,yy-.072,zz,1.547,.621,1.45,MOSS,8)
   if(j%3===0)postcard(t,xx,yy-.17,zz,rand(2.35,4.012),j*.36)
  }
  // Cascades start just below the opening. Each rock carries smaller moss shelves.
  for(let j=0;j<23;j++){
   let a1=(j+.35)*.619,x=((j+.44)/23*13)*a,zz=13.82+sin(a1)*.829
   const h=-31.786-.123*rand(0,5)-.61*cos(a1*.443)
   cliff(b,x,h,zz,1.773,rand(6.4,14.42),rand(1.663,2.477),1274+j*a,3,8,0xc6bcaa)
   let open=abs(x)<1.09||abs(abs(x)-7.11)<.793
   if(open)continue
   b.egg(0xd8d687,x,h+.126,zz+.479,1.579,.642,1.53,MOSS,7)
   if(j%3===0)grass(t,x,h+.386,zz+1.2,1.34,72+j)
   if(j%5===0)postcard(t,x,h+.346,zz,2.654,117+j)
  }
  for(let i=0;i<13;i++){
   let u=i/12,xx=(1.542+u*13.176)*a,yy=-2.016-u*2.829+.61*cos(i),zz=13.66-2.61*u
   cliff(b,xx,yy,zz,1.681,rand(2.72,5),1.907,741+i*37,3,8,0xd4cebb)
   b.egg(0xd0e58f,xx,yy+.281,zz+1.073,1.584,.426,1.677,MOSS,7)
   if(i>5&&i%3===1)postcard(t,xx,yy+.331,zz+.972,rand(2.118,4.771),i*236)
   if(i%2===0)grass(t,xx,yy+.182,zz+1.49,1.864,126+i)
  }
  // Moss-covered terraces on both flanks frame a pair of distinct falls.
  for(let j=0;j<18;j++){
    const dx=12.141+j*1.526
    const yy=-3.27-smooth(dx,12,28)*(14.614+(a<0?1.117:-.41))+rand(-1.38,1.8)
    const zz=rand(-7.241,-2.961),k=rand(2.732,4.86)
    const xx=a*max(dx,12.96+k*1.176)
   cliff(b,xx,yy,zz,k,rand(14.56,25.46),3.78,339+j*a,3,10,0xeaddcc)
    b.egg(0xc3d678,xx,yy,zz,k*.92,.79,3.36,MOSS,9)
    for(let i=0;i<3;i++)postcard(t,xx+rand(-1.98,2),yy+.14,zz+rand(-1.73,1.57)+.328,rand(2.76,5.81),.7+j)
  }
  for(let j=0;j<14;j++){
    let q=j/13*tau-.153,x=a*rand(12.83,17.71)
    let y=-31+cos(q)*2.11,z=12.263+sin(q)*1.715
    cliff(b,x,y,z,rand(1.2,2.9),rand(6,16),2.031,j+902,3,8,0xcecbc3)
    b.egg(0xb9d879,x,y+.09,z,1.62,.698,1.72,MOSS,8)
    if(j%5===1)postcard(t,x,y,z,3.31,j)
  }
  let bx=a*25.874
  ledge(s,bx,-14.631,15.152,11.62,6.732,2.54)
  pavilion(s,bx,-14.61,15.573,7.419,3.784,3.166,0,1)
  sideChapel(s,bx,-14.61,15.573,1,a)
  fence(s,bx-5.5,-14.593,18.172,11.02,0,true,8)
  for(let j=0;j<8;j++){
    const px=bx+(j-3.5)*1.44,pz=15.207+rand(-.51,.85),py=-16.681+rand(-1.16,.41)
    cliff(b,px,py,pz,2.346,rand(8.197,15.03),2.32,j*7+369,3,8,0xe1dac4)
    b.egg(0xcfdf78,px,py,pz+1.533,1.92,.761,1.6,MOSS,7)
    grass(t,px,py+.51,pz+2,2.57,j)
    if(j===0||j===7){
       const gx=px+Math.sign(j-2)*.924
       cliff(b,gx,py+.196,18.38,1.282,7.63,1.396,1397+j*a,3,10)
       tree(b,t,gx,py+.211,18.48,2.347,491+j*a,true)
    }
  }
  fall(w,s,a*17.594,-15.131,18.332,1.439,49,a*.046,1.82,a<0?-.92:-.846,0,2.11,1)
  for(let j=0;j<5;j++){
    const x=bx+(j-2)*1.873
    lantern(s,x,-12.371,17.471,.698,true,-11.753)
  }
  for(const [u,top,z] of [[6.182,-14.78,16.39],[-6.608,-16.225,16.01]]){
    cliff(b,bx+u*a,top,z,1.481,6.723,1.394,1532+u*4,3,9)
  }
  tree(b,t,bx+6.182*a,-14.78,16.39,2.598,34+a,true)
  tree(b,t,bx-6.608*a,-16.225,16.01,2.894,683+a,false)
  const xx=a*38.175
   cliff(b,xx,-18.514,-14.851,6.92,22,6.4,1079+a,3,12,0xe3dad2)
   ledge(s,xx,-16.78,-14.811,9.85,7.41,2.29)
   pavilion(s,xx,-16.77,-14.851,7.46,5.53,3.043,0,1,2)
   sideChapel(s,xx,-16.77,-14.851,2,a)
 }
}
function palace(w){
 const is=w.blocks.length,js=w.floors.length
 const s=floorSite(w,sites[1]),{b,t,p,l,solid,pad,floor}=s
 p.rotation.y=GATE.turn
 archway(w,s)
 cover(b,0,-.06,0,18.6,15.9,MOSS,0xbac793)
 floor(0,-.04,0,18.52,15.88,true,1.25)
 // Exposed cap above the circular arch
 b.cyl(0xc8bfb1,0,-.891,0,15.81,1.486,16.043,STONE,48,7,1)
 ledge(s,0,0,0,21.373,22.665,.862)
 ledge(s,0,1.814,-4.166,21.862,13.67,1.846)
 steps(s,0,1.802,2.659,6.071,11,.164,.324,1)
 pavilion(s,0,1.814,-3.742,18.931,9.72,5.36,1,0,2)
 palaceArts(s)
 plaque(s,0,6.476,1.477,'天阙宫',3.657,1.197)
 for(let d of sides){
  for(let j=0;j<4;j++){
    let a=([4.721,6.118,7.394,8.49][j])*d
    if(j===1)continue
    lantern(s,a,5.081,1.451,.84,true,6.843)
  }
 }
 medallion(b,0,.012,8.37,1.924,0,true)
 for(let d of sides){
  ledge(s,14.311*d,.054,2.409,6.228,10.83,.48)
  pavilion(s,15.329*d,.062,2.395,4.112,4.691,3.814,0,1,2)
  wingRooms(s,d)
  fence(s,10.34*d,0,8,0,3.25,true)
  fence(s,d*3,0,11.21,d*7.33,0,true)
  lantern(s,d*2.81,1.34,10.897,.983,false)
  for(let j=0;j<3;j++)lantern(s,d*4.088,1.31,3.02+j*2.96,.814,false)
  const tx=7.741*d
  b.cyl(0xa99b83,tx,.097,7.162,1.273,.237,1.244,STONE,16)
  b.cyl(0xb5d487,tx,.213,7.162,1.132,.042,1.11,MOSS,20)
  b.ring(0xd7ba88,tx,.219,7.162,1.172,.058,half,0,0,24,5)
  tree(b,t,tx,.229,7.162,4.777,d===-1?331:43,d===-1,2)
  tree(b,t,d*14.197,-.07,-5.82,4.366,d+784,d>0,2)
  solid(tx,0,7.162,1.232,.232,1.232,true)
  for(let j=0;j<4;j++){
   let x=(14.051+j*1.337)*d,y=.824+j*.953
   crag(b,x,-.467,-10.703-j,2.992,y+2.772,3.532,719+j+d)
   postcard(t,x,y+1.47,-10.998-j,2.782+j*.793,67+j)
  }
  for(let j=0;j<5;j++){
    let x=(4.52+2.515*j)*d,z=13.553-j*.687
    cliff(b,x,-.01,z,2.834,5.9+sin(x)*2.12,2.211,163+j+d,3,8)
    grass(t,x,-.037,z,1.785,165+j)
    if(j===1||j===4)postcard(t,x,-.1,z,4.042,33+j)
  }
 }
 for(let d of sides){
   tree(b,t,8.024*d,-.2,12.733,d<0?4.36:4.811,375+d,true,2)
   for(let j=0;j<16;j++){
    let a=d*(.14+.064*j),r=14.686
    let xx=sin(a)*r,zz=cos(a)*r+.37
    cliff(b,xx,-.853,zz,1.927,4+sin(j)*2.4,1.87,38+j,3,7)
    b.egg(0xaabd69,xx,-.031,zz,2.23,.396,1.73,MOSS,8)
    grass(t,xx,.12,zz,1.46,91+j)
   }
 }
 for(let a of [...w.blocks.slice(is),...w.floors.slice(js)])a.rotate=true
 s.finish()
}
export function worldMap(w){
 horizon(w);terrace(w);palace(w)
}

