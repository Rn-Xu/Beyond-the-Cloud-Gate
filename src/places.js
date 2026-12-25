import {T,PI,tau,half,sin,cos,hypot,sqrt,abs,clamp,lerp,smooth,vec,col,rng,floor,max,min,group,mesh,surface,tint,flat,glow,Batch,PAVE,STONE,MOSS,WOOD,GOLD,DOOR,TILE,DISK,WHITE} from './base'
import {cliff,baseRock,crag,cover,postcard,grass,tree,orchard,horizon} from './nature'
import {floorSite,ledge,steps,fence,lantern,bell,medallion,roof,column,pavilion} from './timber'
import {spring,fall} from './sky'
export const GATE={x:32,y:13,z:-91,r:10.75,depth:11.5,turn:-.265}
export const sites=[
 {id:0,zh:'听风台',en:'Wind Terrace',x:0,y:0,z:6,r:12,rz:12.16,spawn:[-.892,1.65,-2.032,.017,.034]},
 {id:1,zh:'天阙宫',en:'Cloud Palace',x:32,y:33,z:-91,r:18,rz:16,spawn:[29.574,34.65,-82.04,.265,.072]},
 {id:2,zh:'照花汀',en:'Peach Spring',x:-86,y:6,z:-54,r:15,spawn:[-86,8.102351,-43.8,0,0]},
 {id:3,zh:'摘星楼',en:'Star Pavilion',x:89,y:22,z:-30,r:15,spawn:[89,23.811,-20,0,.05]},
 {id:4,zh:'藏剑峰',en:'Sword Sanctuary',x:27,y:8,z:-176,r:14,spawn:[27,9.748,-165.7,0,.07]}
]
export function localToWorld(id,point){
 let {x,y,z}=sites[id],p=vec(...point)
 if(id===1)p.applyAxisAngle(vec(0,1,0),GATE.turn)
 return p.add(vec(x,y,z))
}
const sides=[-1,1],brass=0xdb9d51,edge=0xffdf95,white=0xffedce,bronze=0x896438,jade=0x256168
export function court(s,h=29,amount=18){
 const {data,b,w,floor}=s,{r,rz=r,x,y,z,id}=data
 baseRock(b,0,-.07,0,r,rz,h,id*78+67,0,amount)
 cover(b,0,-.027,0,r,rz,MOSS,0xdfdaaf)
 floor(0,0,0,r*.984,rz*.984,true,2)
 w.blocks.push({kind:'island',x,y:y-.21,z,rx:r,rz,h})
}
function terrace(w){
 const s=floorSite(w,sites[0]),{b,t,l,p,solid,pad,floor}=s
 baseRock(b,0,-1.092,0,12.11,11.93,31,67,0,21)
 cover(b,0,-.94,0,12.1,11.88,MOSS,0xdadeaf)
 floor(0,-.92,0,11.645,11.8,true,2)
 w.blocks.push({kind:'island',x:0,y:-1.168,z:6,rx:12,rz:11.9,h:31})
 ledge(s,0,0,0,6.4,6.59,.561)
 ledge(s,0,0,-6.907,5.919,3.746,.919)
 steps(s,0,-.042,-8.775,5.122,6,.138,.415,-1)
 ledge(s,0,-.876,-10.531,7.01,2.738,.52)
 // A projecting corner from a lower lookout, with carved soffits and hanging chimes
 ledge(s,-4.164,.058,-10.763,2.962,3.862,.897)
 column(b,-3.342,.062,-11.358,3.508,.163,true)
 solid(-3.342,.062,-11.358,.191,3.508,.191,true)
 b.box(0xa94d2c,-3.471,3.57,-10.502,3.445,.362,.31,WOOD)
 b.box(0xcda25a,-3.471,3.375,-10.502,3.515,.052,.312)
 b.plane(0xffdc93,-3.471,3.578,-10.34,3.373,.301,GOLD,0,0,0,2,1)
 for(let j=0;j<11;j++)b.box(0xd68242,-5.643+.313*j,3.745,-10.717,.134,.181,2.81,WOOD)
 roof(b,-4.486,3.825,-10.59,5.11,3.243,1.181,1)
 bell(s,-2.437,3.397,-11.187,.816,1.24)
 bell(s,-2.846,3.453,-10.903,.646,3.42)
 tree(b,t,-4.486,-1.279,-12.779,2.923,49,true,2)
 crag(b,-4.39,-1.751,-12.473,1.43,1.483,1.143,38)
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
   lantern(s,x-a*.18,2.4,-5.63,.71)
   bell(s,x-a*.553,3.078,-8.73,.794,a)
   bell(s,x-a*.16,3.029,-8.73,.58,a*2.7)
 }
 for(let z of [-8.72,-5.43]){
   b.box(0xaa4732,0,3.455,z,6.67,.557,.39,WOOD)
   for(let d of sides)b.plane(0xfff0d4,0,3.457,z+d*.196,5.01,.405,GOLD,0,d<0?PI:0,0,3,1)
   b.box(brass,0,3.158,z,6.56,.07,.398)
 }
 b.box(0x974326,0,3.652,-7.05,5.31,.14,3.92,WOOD)
 solid(0,3.063,-7.05,3.45,2.12,2.85)
 for(let i=-9;i<=9;i++)b.box(0xcd6540,i*.339,3.563,-7.05,.114,.189,5.921,WOOD)
 roof(b,0,3.637,-7.07,8.28,6.61,1.91,1)
 medallion(b,0,3.565,-7.02,1.247,0,true)
 ledge(s,0,0,2.93,13.52,7.21)
 pavilion(s,0,.013,3.76,9.41,4.68,3.97,2,0)
 ledge(s,0,0,-3.23,10.68,3.96)
 for(let a of sides){
   fence(s,5.208*a,0,-5.21,0,5.41,true)
   lantern(s,4.4*a,1.31,-4.842,.96,false)
 }
 // A split stone railing, deliberately open down the middle
 for(let a of sides){
  let xx=a*(a<0?4.846:6.784)
  crag(b,xx,-.963,-9.32,1.73,1.632,1.55,a+89)
  tree(b,t,xx,-.362,-9.03,a===-1?3.272:3.445,a===-1?28:32,a===-1,2)
  solid(xx,-.05,-9.04,.627,2.23,.751,true)
  for(let j=0;j<6;j++)grass(t,xx-.65*a,-.873,-8.14+j*.411,.62+j*.036,j+12)
  lantern(s,a*2.785,1.245,-9.026,.8,false)
 }
 medallion(b,0,.009,-4.336,.761,0,true)
 orchard(w,b,t,0,-.914,0,11.61,42,.51,18,a=>cos(a)<-.45,[[0,3.76,6.36,3.841]])
 fall(w,p,-8.71,-1.01,-8.47,1.366,37,-2.23)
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
 for(let d of sides){
  b.add(surface(N,5,(u,v,i,j)=>{
   const a=u*tau,r=lerp(R+.012,edgeAt(a),v)
   let z=d*(11.11+v*(rand(-1.17,1.15)+sin(a*8)*1.56)-v*max(cos(a),0)*1.672)
   return [sin(a)*r,cy+cos(a)*r,z,sin(a)*r/9.51,cos(a)*r/13.94,tint(0xcbbfb4,rand(.68,1.093))]
  },d<0),WHITE,STONE)
  let z=d*11.51
  for(let j=0;j<48;j++){
   let a=(j+.5)*tau/48
   let y=cy+cos(a)*11.8
   b.box(tint(0xe1d1b5,rand(.82,1.09)),sin(a)*11.8,y,z,1.58,2.09,.74,PAVE,0,0,-a,.334,.334)
   if(j%6===0)medallion(b,sin(a)*11.8,y,z+d*.413,.709,d<0?PI:0)
   else {
     b.box(bronze,sin(a)*11.8,y,z+d*.379,.37,.37,.084,0,0,0,-a+PI/4)
     b.box(edge,sin(a)*11.8,y,z+d*.429,.24,.24,.047,0,0,0,-a+PI/4)
   }
  }
  for(let [r,h,c] of [[10.78,.13,brass],[11.026,.08,bronze],[11.19,.063,jade],[12.36,.109,jade],[12.65,.196,brass]]){
    b.ring(c,0,cy,z+d*.309,r,h,0,0,0,112,7)
  }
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
 b.add(surface(N,10,(u,v,i,j)=>{
  let a=u*tau
  return [(R+1.423*sin(v*PI))*sin(a),cy+(R+1.423*sin(v*PI))*cos(a),lerp(-11.558,11.558,v),u*13,v*3,tint(0xafaba4,.26+.69*abs(v-.5)*2)]
 }),WHITE,STONE)
 for(let j=-2;j<=2;j+=2){
  b.ring(0x66524a,0,cy,j*4.23,j?11.729:12.123,.214,0,0,0,96,6)
  l.ring(j?edge:0x9bfff6,0,cy,j*4.23,j?11.549:11.908,.059,0,0,0,96,5)
 }
 w.blocks.push({kind:'gate',...GATE})
 baseRock(b,0,-34.091,0,16.83,10.4,32.3,1023,0,15,.35)
 w.blocks.push({kind:'island',x:32,y:-1.13,z:-91,rx:16.83,rz:10.4,h:32.3})
 for(let j of [-1,0,1]){
   fall(w,p,j*7.11,-31.751,j?16.737:16.822,j?1.106:2.496,43,j*.133,1.46)
 }
 for(let a of sides){
   const x=a*25.21
   baseRock(b,x,-19,0,12.34,11.706,24,467+a*17,0,10)
   w.blocks.push({kind:'island',x:32+x,y:14,z:-91,rx:12.19,rz:11.21,h:24})
   for(let j=0;j<5;j++){
    let xx=a*(15.78+2.39*j),y=-3.721-j*2.49
    cliff(b,xx,y,-5.43,3.64,34,5.89,392+j+a*74,3,9,0xcbc6bd)
    tree(b,t,xx,y,-5.63,3.932,37*j+a*534,j===1)
   }
   for(let j=0;j<5;j++)crag(b,a*(14.68+j*2.15),-19.97,11.41,1.49,1.743,1.4,327+j)
   cover(b,x,-19.05,0,11.94,11.33)
   ledge(s,x,-18.928,6.411,16.72,8.621,.925)
   pavilion(s,x,-18.913,6.434,11.809,4.106,3.215,0,1)
   fence(s,x-8,-18.907,10.388,15.94,0,true)
   tree(b,t,x+7.878*a,-18.93,.547,3.079,2388+a*29,true,2)
   tree(b,t,x-6.531*a,-18.95,.317,3.101,431+a*22,true)
   postcard(t,x+9.443*a,-19.281,-2.31,4.563,11)
   fall(w,p,a*28.74,-19.527,12.693,.72,52,a*.091)
   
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
    const dx=12.141+j*1.526,xx=dx*a
    const yy=-3.27-smooth(dx,12,28)*(14.614+(a<0?1.117:-.41))+rand(-1.38,1.8)
    const zz=rand(-7.241,-2.961),k=rand(2.732,4.86)
    cliff(b,xx,yy,zz,k,rand(14.56,25.46),3.78,339+j*a,3,10,0xeaddcc)
    b.egg(0xc3d678,xx,yy,zz,k*.92,.79,3.36,MOSS,9)
    for(let i=0;i<3;i++)postcard(t,xx+rand(-1.98,2),yy+.14,zz+rand(-1.73,1.57),rand(2.76,5.81),.7+j)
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
  fence(s,bx-5.5,-14.593,18.172,11.02,0,true,8)
  for(let j=0;j<8;j++){
    const px=bx+(j-3.5)*1.44,pz=15.207+rand(-.51,.85),py=-16.681+rand(-1.16,.41)
    cliff(b,px,py,pz,2.346,rand(8.197,15.03),2.32,j*7+369,3,8,0xe1dac4)
    b.egg(0xcfdf78,px,py,pz+1.533,1.92,.761,1.6,MOSS,7)
    grass(t,px,py+.51,pz+2,2.57,j)
    if(j===0||j===7)tree(b,t,px+Math.sign(j-2)*.924,py+.23,18.48,2.347,491+j*a,true)
  }
  fall(w,p,a*17.594,-15.131,18.332,1.439,49,a*.046,1.82)
  for(let j=0;j<5;j++){
    const x=bx+(j-2)*1.873
    lantern(s,x,-12.371,17.471,.73)
  }
  tree(b,t,bx+6.182*a,-14.78,16.39,2.598,34+a,true)
  tree(b,t,bx-6.608*a,-16.225,16.01,2.894,683+a,false)
  const xx=a*38.175
   cliff(b,xx,-18.514,-14.851,6.92,22,6.4,1079+a,3,12,0xe3dad2)
   ledge(s,xx,-16.78,-14.811,9.85,7.41,2.29)
   pavilion(s,xx,-16.77,-14.851,7.46,5.53,3.043,0,1,2)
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
 pavilion(s,0,1.825,-3.742,18.931,9.72,5.36,1,0,2)
 for(let d of sides){
  for(let j=0;j<4;j++){
    let a=(5.23+j*1.51)*d
    lantern(s,a,4.865,1.481,.936)
  }
 }
 medallion(b,0,.012,8.37,1.924,0,true)
 for(let d of sides){
  ledge(s,14.311*d,.054,2.409,6.228,10.83,.48)
  pavilion(s,15.036*d,.062,2.395,4.112,4.691,3.814,0,1,2)
  fence(s,10.34*d,0,8,0,3.25,true)
  fence(s,d*3,0,11.21,d*7.33,0,true)
  lantern(s,d*2.81,1.34,10.897,.983,false)
  for(let j=0;j<3;j++)lantern(s,d*4.088,1.31,3.02+j*2.96,.814,false)
  tree(b,t,8.05*d,.009,7.046,4.777,d===-1?331:43,d===-1,2)
  tree(b,t,d*14.197,-.07,-5.82,4.366,d+784,d>0,2)
  solid(d*8.055,0,7.046,.32,3.23,.32,true)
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

