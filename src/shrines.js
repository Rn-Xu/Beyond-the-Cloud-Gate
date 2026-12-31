import {T,PI,tau,half,sin,cos,hypot,sqrt,abs,clamp,lerp,smooth,vec,col,rng,floor,max,min,group,mesh,surface,tint,flat,lit,glow,Batch,PAVE,STONE,MOSS,WOOD,GOLD,DOOR,TILE,DISK,WHITE} from './base'
import {cliff,baseRock,crag,cover,postcard,grass,tree,orchard} from './nature'
import {floorSite,ledge,steps,fence,lantern,bell,medallion,roof,column,pavilion} from './timber'
import {spring,fall} from './sky'
import {greatBell} from './bell'
import {guideStars} from './chartlights'
import {ironHall} from './ironhall'
import {sanctuary} from './sanctuary'
import {sites,GATE,court,localToWorld} from './places'

import {marker} from './insignia'
import {moonBridges,garland} from './moonbridge'
import {stoneMargin} from './wornbank'
import {reflectingPool} from './pond'
import {jetty} from './basin'
import {sunkenPalace} from './grotto'
import {fetters} from './bindings'
import {landing} from './pier'
import {school} from './glassfish'
import {reefLight} from './nightpearl'
import {garden as reefGarden} from './reefseed'
import {keeper} from './sealord'
import {banks} from './benthos'
import {stonework} from './reefstone'
import {starsInWater} from './starpool'
import {starway} from './starway'
import {peachProblem} from './weichi'
import {teahouse} from './atelier'
import {moonWindow} from './panel'
import {wingRooms} from './offerings'
import {apron,mountainMeadow} from './scree'
import {lotusSeal} from './blossom'
import {armillary} from './armillary'
import {skyPillar,solarBeam,starChart} from './astrolabe'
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
function peachCourt(w){
 const s=floorSite(w,sites[2]),{p,b,l,t,solid,floor,pad}=s
 court(s,29,26)
 orchard(w,b,t,0,0,0,14.878,245,.942,26,a=>(cos(a)>.71||sin(a)<-.9||abs(sin(a))<.21),sides.map(d=>[d*11.812,-1.316,3.2,3.74]))
 const rand=rng(3179)
 jetty(s)
 spring(w,p,0,.109,-1.31,8.13)
 const waterside=stoneMargin(s)
 for(let i=0;i<32;i++){
  let a=tau*i/32,x=8.09*sin(a),z=-1.31+8.09*cos(a)
  if(abs(x)<2.1||abs(z+1.31)<1.67||[4,12,20,28].includes(i))continue
  waterside.stone(x,z,rand(.57,1.491),rand(.25,1.122),1.211,i+42)
  rand(.53,1.132) // Keep all the established tree positions and heights.
  if(i%7===0){
   let h=rand(4,6),side=Math.sign(x)
   // Move the rooted rock and its entire crown together behind the bridge lantern.
   const tx=x-side*(i===21?1.086:.535),tz=z+(i===21?-1.853:.742*Math.sign(z))
   waterside.stone(tx,tz,1.044,.412,.978,221+i,true)
   tree(b,t,tx,.398,tz,h*.838,i*17,true,2)
  }
 }
 waterside.commit()
 reflectingPool(w,s)
 sunkenPalace(w,s)
 marker(s,-2.618,.017,8.787,sites[2].zh,.411)
 moonBridges(s)
 ledge(s,0,.287,-1.316,5.627,5.624,.332)
 medallion(b,0,.294,-1.316,2.61,0,true)
 lotusSeal(w,s,shrine)
 const dx=-2.512
 tree(b,t,dx,.016,-10.579,10.51,84,true,2)
 // The rear tree leans into the empty space above the lip of the fall.
 // Root it independently so its fork passes behind the old tree.
 tree(b,t,dx+1.441,.016,-12.552,8.151,282,true,2,-PI/4)
 garland(s)
 for(let j of sides){
  ledge(s,j*11.812,.131,-1.316,4.554,5.853)
  pavilion(s,j*11.812,.131,-1.316,3.554,4.731,3.076,1,1)
  moonWindow(b,j*11.812,.131,-3.681,3.554,3.076)
  if(j===-1)peachProblem(s,-11.812,.131,-2.565)
  else teahouse(s,11.812,.131,-2.579,0,'tea-spring')
  tree(b,t,j*4.913,0,11.212,5.26,795+j,true,2)
  lantern(s,j*3.16,1.296,10.512,.872,false)
 }
 fall(w,s,1,.067,-14.982,3.025,45,PI,2.39,.911,.052,2.071)
 s.finish()
}
function starCourt(w){
 const s=floorSite(w,sites[3]),{p,b,t,l,solid}=s
 court(s,44,21)
 // Seat each cloud pine in the gap between adjacent meridians. The tips
 // stay below the pendant, including their wind displacement.
 for(const i of [1,2,5,6,7,8,9,10,13,14]){
   const a=(i+.5)*tau/16,r=13.773
   const x=sin(a)*r,z=cos(a)*r,bed=.61+.196*cos(a*7)
   const low=3.45+1.58*(1-cos(a-PI/16))-.975
   crag(b,x,-.082,z,1.189,bed,1.35,i*301)
   grass(t,x+.812,0,z+.39,.691,i*37)
   if(i%4!==2)tree(b,t,x,bed*.986,z,min(3.65,(low-bed)*.779),i*45+846,false)
 }
 jetty(s)
 mountainMeadow(b,t,-.022,12.82,14.71,9357)
 apron(b,12.784,.009,72,0,a=>abs(sin(a))<.219&&cos(a)>0||abs(cos(a))<.281)
 spring(w,p,0,.052,-.37,11.003,1)
 ledge(s,0,.161,7.78,4.825,10.866)
 ledge(s,0,.157,-.486,20.58,3.417)
 for(let i=0;i<16;i++){
  let a=tau*i/16
  let x=sin(a)*11.67,z=cos(a)*11.67
  if(i===0||i===4||i===12)continue
  let h=3.45+1.58*(1-cos(a))
  skyPillar(s,i,x,z,h)
  if(i<15&&i!==3&&i!==11){
    const q=a+tau/16,y=3.45+1.58*(1-cos(q))
    solarBeam(s,(a+q)*.5,[x,h,z],[11.67*sin(q),y,11.67*cos(q)])
  }
 }
 for(let d of sides){
  ledge(s,d*10.894,.141,-.429,5.164,5.116,.61)
  ;(w.axisPlanks??=[]).push({p,x:d*10.894,z:-.429,h:.117,rx:2.582,rz:2.558})
  pavilion(s,d*10.857,.141,-.31,3.933,3.78,3.239,1,1,3)
  wingRooms(s,d)
  lantern(s,d*2.036,1.441,10.95,.936,false)
  fence(s,d*2.277,.183,4.077,0,3.174,false,2)
  fence(s,d*2.277,.183,9.258,0,1.035,false,1)
  fall(w,s,14.61*d,-.071,1.27,1.626,52,half*d,1.72,d<0?1.02:1.914,.13,d<0?2.011:2.866,1)
 }
 b.cyl(0xdad7bf,0,.101,-.73,4.73,.289,4.577,PAVE,48)
 medallion(b,0,.259,-.73,4.011,0,true)
 s.pad(0,.26,-.73,4.599,4.599,true)
 marker(s,-3.662,.023,10.546,sites[3].zh,.492)
 starChart(s)
 guideStars(s)
 armillary(w,s,shrine)
 landing(s,0)
 const submarine=group(p)
 stonework(s,submarine)
 banks(s,submarine)
 w.reef=keeper(s,submarine)
 Object.assign(w.reef,reefGarden(s,group(submarine),w.reef),reefLight(w))
 w.reef.school=school(w,p,w.reef)
 w.actors.push(({pos})=>{submarine.visible=p.position.distanceToSquared(pos)<82*82})
 starsInWater(w,s)
 starway(w,s)
 s.finish()
}
function bladeCourt(w){
 const s=floorSite(w,sites[4]),{p,b,t,l,solid}=s
 court(s,39,22);orchard(w,b,t,0,.012,0,13.693,4033,.12,13,a=>cos(a)>.66,[[0,-11.41,16.6,3.417],...sides.map(d=>[d*9.082,-1.666,3.551,3.401])])
 const rand=rng(3614)
 for(let k=0;k<13;k++){
  let a=k*.26+1.58,outer=smooth(abs(k-6),2.46,4.021),x=sin(a)*11.854+outer*Math.sign(sin(a))*4.938-(k===10?.61:0),z=cos(a)*10.892-.632*outer-.83*smooth(abs(k-6),1.64,3)-(k===10?.539:0),h=rand(4.82,12.16)
  const passage=k===5||k===7
  if(passage)x=k===5?4.951:-5.027
  if(k===6)h=max(9.38,h)
  cliff(b,x,h,z,passage?2.113:k===6?3.781:3.181-.593*outer,k===6?h-4.796:h+5.736,3.074-.213*outer,k*81,3,9,0xadb8bf)
  if(k!==6)solid(x,-1,z,passage?1.237:1.697,h+1,1.639,true)
  if(outer>.51){
    cliff(b,x*.827,-.146,z*.906,3.812,12.517,3.147,710+k,3,11,0xbdc2c9)
    cliff(b,x*.901,-1.475,z*.843,2.674,10.381,2.827,640+k,3,10,0xa2b1ba)
  }
  tree(b,t,x+(k===4?.847:k===5?.721:k===7?-.764:k===12?-.402:0),h,z+(k===4?.612:k===5?-.356:k===7?.692:k===12?.814:0),rand(2.63,5.78),477+k,false)
  if(k>=3&&k<=9&&k!==6){
    const ledgeX=x+sin(k*.568)*.704+(k===7?1.403:0),front=z+2.341+(k===7?1.187:k===4?.708:0),level=h*(.287+.244*Math.sin(k)**2)
    cliff(b,ledgeX,level,front,1.786,level+3.671,1.361,512+k,3,10,0x9eabb2)
    b.egg(0x9cab67,ledgeX,level+.026,front+.088,1.148,.257,.851,MOSS,11,.041,-.227)
    for(let j=0;j<4;j++)grass(t,ledgeX-.789+j*.416,level+.112,front+.332,.648,k+j*33)
    if(k===4||k===7)tree(b,t,ledgeX,level+.217,front+.209,2.261,144+k,false)
  }
  if(k===5||k===8)fall(w,s,x,h,z+2.021,1.634,h+2,-.18,k===8?1.74:2.486,.628,.12,2.183)
 }
 cover(b,0,.029,0,10.86,10.86,PAVE,0xbdb7ae)
 mountainMeadow(b,t,-.023,11.027,13.87,9321)
 apron(b,10.898,.029,64,0,a=>abs(sin(a))<.354&&cos(a)>0||abs(cos(a)+.131)<.24||cos(a)<-.656)
 ledge(s,0,.098,7.563,4.167,9.779)
 for(let j=0;j<3;j++){
  b.cyl(0xdad5c4,0,.105+j*.171,-.774,5.662-j*.428,.198,5.623-j*.428,PAVE,48)
  s.pad(0,.204+j*.171,-.774,5.642-j*.428,5.642-j*.428,true)
 }
 medallion(b,0,.559,-.774,4.517,0,true)
 for(let a of sides){
  lantern(s,a*2.202,1.351,9.843,.92,false)
  fence(s,a*2.062,.122,6.375,0,2.745,false)
  ledge(s,9.116*a,.049,-1.418,4.433,4.197,.321)
  pavilion(s,9.116*a,.055,-1.418,3.627,3.228,3.205,1,1)
  wingRooms(s,a)
 }
 marker(s,3.313,.017,8.912,sites[4].zh,-.482)
 sanctuary(w,s,shrine)
 fetters(s)
 s.finish()
 ironHall(w)
}
export function sanctuaries(w){
 w.nodes=[];w.relics=[];greatBell(w,shrine);peachCourt(w);starCourt(w);bladeCourt(w)
}

