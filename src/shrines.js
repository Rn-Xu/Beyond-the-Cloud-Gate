import {T,PI,tau,half,sin,cos,hypot,sqrt,abs,clamp,lerp,smooth,vec,col,rng,floor,max,min,group,mesh,surface,tint,flat,lit,glow,Batch,PAVE,STONE,MOSS,WOOD,GOLD,DOOR,TILE,DISK,WHITE} from './base'
import {cliff,baseRock,crag,cover,postcard,grass,tree,orchard} from './nature'
import {floorSite,ledge,steps,fence,lantern,bell,medallion,roof,column,pavilion} from './timber'
import {spring,fall} from './sky'
import {greatBell} from './bell'
import {sanctuary} from './sanctuary'
import {sites,GATE,court,localToWorld} from './places'

import {moonBridges,garland} from './moonbridge'
import {lotusSeal} from './blossom'
import {armillary} from './armillary'
const sides=[-1,1],brass=0xffbe57,edge=0xffe6a3,white=0xffefd6,bronze=0x90633a,old=0x77512b,jade=0x30777c,dark=0x1b3840
function shrine(w,id,p,x,y,z,color,fn){
 const a=group(p,x,y,z),pos=p.localToWorld(vec(x,y,z))
 let g=glow(a,w.maps.glow,color,0,.227,0,3,.5)
 const ring=new Batch()
 for(let j=0;j<28;j++){
   const h=tau*j/28
   ring.box(j%2?color:edge,sin(h)*1.631,cos(h)*1.631,0,.06,j%7===0?.282:.13,.043,0,0,0,-h+PI/4)
 }
 ring.ring(color,0,0,0,1.547,.015,0,0,0,56,4)
 const circle=ring.draw(a,w.pal.light)
 circle.position.set(0,.16,-.81)
 let obj={id,pos,a,aura:g,circle,active:false,when:-100,accents:[],turns:0,color}
 w.nodes[id]=obj
 w.actors.push(({t})=>{
   let dt=t-obj.when,pulse=0
   // Contiguous attack and release, including repeated resonance on the same object.
   for(let at of obj.accents){
     const a=t-at,amount=smooth(a,0,.788)*(1-smooth(a,.86,4.684))
     pulse+=amount*(1-pulse)
   }
   g.material.opacity=.35+sin(t*2.34)*.126+pulse*.63
   circle.rotation.z=t*.127+pulse*2;circle.scale.setScalar((obj.active?1.13:.96)+pulse*.231)
   fn?.(obj,t,dt,pulse)
 })
 return obj
}
function lotus(s,x,y,z,r){
 const {b,l}=s
 b.cyl(0xa6814c,x,y-.37,z,r*.43,.514,r*.861,0,12)
 for(let row=0;row<2;row++)for(let j=0;j<9;j++){
   let a=j*tau/9+.29*row
   let R=r*(1.07-.35*row)
   let g=surface(5,6,(u,v)=>{
     let t=a+(u*2-1)*.46*(.22+sin(PI*v)*.78),d=R*(.16+.84*v)
     let h=r*(v*v*(.54+row*.37)+.09*sin(PI*u))+.093*row
     return [x+sin(t)*d,y+h,z+cos(t)*d,u,v,tint(row?0xffcfb4:0xff9d9e,.68+v*.52)]
   },true)
   b.add(g,WHITE)
 }
 l.egg(0xffdf86,x,y+r*.44,z,r*.25,r*.24,r*.25)
}
function peachCourt(w){
 const s=floorSite(w,sites[2]),{p,b,l,t,solid,floor,pad}=s
 court(s,29,26)
 orchard(w,b,t,0,0,0,14.878,245,.942,26,a=>(cos(a)>.71||sin(a)<-.9||abs(sin(a))<.21),sides.map(d=>[d*11.812,-1.316,3.2,3.74]))
 const rand=rng(3179)
 // The pond and footbridge sit on the same shelf, with a walk around either bank.
 cover(b,0,.006,-1.31,8.163,8.163,STONE,0x4e7878)
 spring(w,p,0,.109,-1.31,8.13)
 for(let i=0;i<32;i++){
  let a=tau*i/32,x=8.09*sin(a),z=-1.31+8.09*cos(a)
  if(abs(x)<2.1||abs(z+1.31)<1.67)continue
  crag(b,x,-.09,z,rand(.57,1.491),rand(.25,1.122),1.211,i+42)
  grass(t,x,.276,z,rand(.53,1.132),i)
  if(i%7===0){
   let h=rand(4,6),side=Math.sign(x)
   tree(b,t,x-side*.535,.43,z+.742*Math.sign(z),h*.838,i*17,true,2)
  }
 }
 for(let j=0;j<64;j++){
  let a=j*2.4,r=rand(2.95,7.87),x=sin(a)*r,z=cos(a)*r-1.31
  if(abs(x)<1.82||abs(z+1.31)<1.67)continue
  b.egg(0x7aab69,x,.133,z,.247,.018,.216,MOSS,9)
  if(j%9===0)lotus(s,x,.18,z,.265)
 }
 moonBridges(s)
 ledge(s,0,.287,-1.316,5.627,5.624,.332)
 medallion(b,0,.294,-1.316,2.61,0,true)
 lotusSeal(w,s,shrine)
 const dx=-2.512
 tree(b,t,dx,.016,-10.579,10.51,84,true,2)
 tree(b,t,dx+.913,.09,-10.212,8.151,282,true,2)
 solid(dx+.298,0,-10.437,1.021,6.62,.777,true)
 garland(s)
 for(let j of sides){
  ledge(s,j*11.812,.131,-1.316,4.554,5.853)
  pavilion(s,j*11.812,.158,-1.316,3.554,4.731,2.885,1,1)
  tree(b,t,j*4.913,0,11.212,5.26,795+j,true,2)
  lantern(s,j*3.16,1.296,10.512,.872,false)
 }
 fall(w,p,1,.067,-14.982,3.025,45,PI,2.39)
 s.finish()
}
function starCourt(w){
 const s=floorSite(w,sites[3]),{p,b,t,l,solid}=s
 court(s,44,21);orchard(w,b,t,0,-.026,0,14.639,846,.175,14,a=>cos(a)>.7,sides.map(d=>[d*10.857,-.31,3.436,3.36]))
 cover(b,0,.009,0,12.748,12.748,PAVE,0x798797)
 spring(w,p,0,.052,-.37,11.003,1)
 ledge(s,0,.161,7.78,4.825,10.866)
 ledge(s,0,.157,-.486,20.58,3.417)
 for(let i=0;i<16;i++){
  let a=tau*i/16
  let x=sin(a)*11.67,z=cos(a)*11.67
  if(i===0||i===4||i===12)continue
  let h=3.45+1.58*(1-cos(a))
  b.cyl(0xa19485,x,h*.5,z,.412,h,.349,STONE,10,1,2.32)
  b.cyl(jade,x,.312,z,.628,.624,.491)
  b.cyl(brass,x,h-.17,z,.611,.17,.66)
  b.cyl(jade,x,h-.04,z,.654,.162,.591)
  b.cyl(0xaca096,x,.188,z,.739,.297,.623,PAVE,12)
  for(let [height,r,depth,c] of [[.374,.613,.076,brass],[.618,.528,.166,dark],[.709,.512,.063,brass],
    [h-.686,.409,.055,brass],[h-.511,.428,.259,dark],[h-.367,.47,.081,brass],[h-.024,.67,.041,brass],[h+.089,.521,.146,dark],[h+.178,.433,.062,brass]]){
      b.cyl(c,x,height,z,r,depth,r,0,12)
  }
  for(let k=0;k<8;k++){
    const f=k*tau/8
    b.box(brass,x+.418*sin(f),h-.526,z+.418*cos(f),.122,.122,.043,0,0,f,PI/4)
    b.rod(edge,[x+.316*sin(f),h+.182,z+.316*cos(f)],[x+.117*sin(f),h+.553,z+.117*cos(f)],.048,.018,0,5)
  }
  b.cyl(0x70c5c2,x,h+.373,z,.063,.354,.161,0,6)
  l.cyl(0x9bffff,x,h+.619,z,.16,.354,.009,0,6)
  solid(x,0,z,.616,h+.799,.616,true)
  if((i<15&&i!==3&&i!==11)){
   let q=a+tau/16,y=3.45+1.58*(1-cos(q))
   b.rod(0xb29d78,[x,h-.11,z],[11.67*sin(q),y-.11,11.67*cos(q)],.277,.277,PAVE,8)
   b.rod(0xe8bd72,[x,h+.145,z],[11.67*sin(q),y+.145,11.67*cos(q)],.062)
   const mid=(a+q)*.5,dx=11.67*sin(q),dz=11.67*cos(q)
   const mp=[(x+dx)*.5,(h+y)*.5-.563,(z+dz)*.5]
   b.rod(brass,[x,h-.346,z],mp,.042,.022)
   b.rod(brass,mp,[dx,y-.346,dz],.022,.042)
   b.ring(brass,mp[0],mp[1]-.152,mp[2],.165,.022,0,mid,0,22,5)
   l.egg(0x95edff,mp[0],mp[1]-.152,mp[2],.054,.106,.054,0,8)
  }
 }
 for(let d of sides){
  ledge(s,d*10.894,.141,-.429,5.164,5.116,.61)
  pavilion(s,d*10.857,.165,-.31,3.933,3.78,3.239,0,1,3)
  lantern(s,d*2.036,1.441,10.95,.936,false)
  fence(s,d*2.277,.183,4.077,0,5.512,false,4)
  fall(w,p,14.61*d,-.071,1.27,1.626,52,half*d)
 }
 b.cyl(0xdad7bf,0,.101,-.73,4.73,.289,4.577,PAVE,48)
 medallion(b,0,.259,-.73,4.011,0,true)
 s.pad(0,.26,-.73,4.599,4.599,true)
 armillary(w,s,shrine)
 s.finish()
}
function bladeCourt(w){
 const s=floorSite(w,sites[4]),{p,b,t,l,solid}=s
 court(s,39,22);orchard(w,b,t,0,.012,0,13.693,4033,.12,13,a=>cos(a)>.66,sides.map(d=>[d*8.45,-1.666,3.458,3.122]))
 const rand=rng(3614)
 for(let k=0;k<13;k++){
  let a=k*.26+1.58,outer=smooth(abs(k-6),2.46,4.021),x=sin(a)*11.854+outer*Math.sign(sin(a))*3.499,z=cos(a)*10.892-.632*outer-.83*smooth(abs(k-6),1.64,3),h=rand(4.82,12.16)
  cliff(b,x,h,z,3.181-.593*outer,h+5.736,3.074-.213*outer,k*81,3,9,0xadb8bf)
  solid(x,-1,z,1.697,h+1,1.639,true)
  tree(b,t,x,h,z,rand(2.63,5.78),477+k,false)
  if(k===5||k===8)fall(w,p,x,h,z+2.021,1.818,h+2,-.18,2.53)
 }
 cover(b,0,.029,0,10.86,10.86,PAVE,0xbdb7ae)
 ledge(s,0,.098,7.563,4.167,9.779)
 for(let j=0;j<3;j++){
  b.cyl(0xdad5c4,0,.105+j*.171,-.774,5.662-j*.428,.198,5.623-j*.428,PAVE,48)
  s.pad(0,.204+j*.171,-.774,5.642-j*.428,5.642-j*.428,true)
 }
 medallion(b,0,.559,-.774,4.517,0,true)
 for(let a of sides){
  lantern(s,a*2.202,1.351,9.843,.92,false)
  fence(s,a*2.062,.122,6.375,0,2.745,false)
  pavilion(s,8.23*a,.055,-1.418,3.627,3.228,3.205,1,1)
 }
 sanctuary(w,s,shrine)
 s.finish()
}
export function sanctuaries(w){
 w.nodes=[];greatBell(w,shrine);peachCourt(w);starCourt(w);bladeCourt(w)
}

