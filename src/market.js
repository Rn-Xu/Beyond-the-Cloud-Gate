// The dry market on the shell. Both tenons and furnishings leave a through
// passage. The middle of the street is one unobstructed sight line.
import {T,PI,tau,half,sin,cos,sqrt,abs,max,min,hypot,surface,vec,col,rng,group,mesh,lit,Batch,tint,GLAZE,WOOD,WHITE,STONE,PAVE,GOLD} from './base'
import {turn,pair,wire,bronze,gilt,teal,malachite,fine,leafRelief,lotusBoss,flourish,corbel} from './craft'
import {floorSite,column,roof,medallion,lantern,bell} from './timber'
import {setStone} from './marketstone'
import {windowBay,sideGate} from './marketwall'
import {ceiling} from './eaves'
import {boards} from './joinery'
import {plaque} from './insignia'
import {aoPort,aoParts} from './ao'
import {carveGate} from './fairgate'
import {fairLamp} from './fairlamp'
import {gateLions} from './leogate'
import {fairground} from './fairground'
import {parade} from './parade'
import {ritual} from './constellation'
import {lanternShop} from './lanternshop'
import {kitchen} from './kitchen'
import {warmLanterns,pastryLight} from './riceglow'

const red=0x983127,ochre=0xc77135,crimson=0xb62716,tea=0x563220,dark=0x3c2527,cream=0xf2dfb3,indigo=0x183646
const stripY=.147,shopY=.231
export function street(s){
 const {b,pad}=s
 // Course ends are clipped to the actual breadth of the shell.
 const rand=rng(51888)
 for(let i=0;i<37;i++){
   const z=12.474-i*.728
   const w=max(1.123,min(7.186,4.193+min(12.47-z,z+11.314)*.651))
   const L=2*w,n=Math.floor(L/1.532)
   const xs=Array.from({length:n+1},(_,k)=>k===0?-w:k===n?w:k*L/n-w+(i%2?.295:-.295))
   for(let j=0;j<n;j++){
      const x=(xs[j]+xs[j+1])/2,span=xs[j+1]-xs[j]
      setStone(b,x,stripY-.002,z,span-.008,.721,rand(0,1))
   }
   pad(0,stripY,z,w,.371)
   for(let d of pair){
      b.box(0xc48049,d*(w-.091),.131,z,.136,.043,.724)
      if((z> -4.26||z< -11.6)&&(z<8.376||z>11.984)){
         b.box(malachite,d*2.497,.141,z,.144,.029,.725)
         b.box(gilt,d*2.483,.144,z,.025,.027,.727)
         if(i%3===0)b.box(wire,d*2.486,.159,z,.14,.013,.131,0,0,PI/4)
      }
   }
 }
 for(let i=0;i<6;i++){
    const z=13.129+i*.478,x=.073*sin(i)
    setStone(b,x,.094,z,6.536-.735*i,.453,(i*.754877)%1,true,i)
    pad(x,.094,z,3.268-.366*i,.251)
 }
 // Two rows of shallow ceramic running tiles, well below the walking step.
 for(let side of pair){
    for(let z of [7.34,-6.167])for(let i=0;i<3;i++){
       const X=side*(7.169+i*.742),size=(i%2===0?.72:.621)
       b.cyl(i%2?0x7a998e:0x9ea58a,X,.047,z,size,.096,size,STONE,6)
       pad(X,.096,z,size,size,true)
    }
 }
}
function marketGate(s){
 const {b,solid}=s,h=4.51,z=9.183
 for(let d of pair){
    const x=d*2.649
    column(b,x,stripY,z,h,.26,true);solid(x,stripY,z,.268,h,.268,true)
    b.contact(x,stripY+.003,z,2,1.894,.64)
    turn(b,x,stripY,z,[[0,.446,malachite],[.064,.46,gilt],[.103,.459,0x447376],[.44,.374,teal],[.448,.415,gilt],[.513,.421,wire]],12)
    b.box(red,x,h-.647,z,.449,.195,2.346,WOOD)
    b.box(ochre,x,h-1.062,z,.283,.136,2.031,WOOD)
    b.box(gilt,x,h-.988,z,.297,.018,2.036)
    for(let q of pair){
       b.rod(red,[x,h-1.626,z],[x,h-.688,z+q*.994],.096,.113,WOOD,8)
       fairLamp(s,x,h-1.769,z+q*.929,d,q)
       bell(s,d*3.847,h+.472,z+q*1.339,.756,d*43+q)
    }
    b.box(ochre,x,h-.987,z,.31,.191,1.819,WOOD)
    b.box(gilt,d*2.677,h-.662,z,.46,.052,2.381)
 }
 b.box(red,0,h-.297,z,7.791,.433,.535,WOOD,0,0,0,3,1)
 b.box(teal,0,h-.62,z,7.124,.185,.452,WOOD)
 b.box(ochre,0,h-1.246,z,5.89,.241,.482,WOOD)
 b.box(0x81291e,0,h-1.399,z,5.927,.06,.499,WOOD,0,0,0,3,.526)
 b.box(0xb17639,0,h-1.392,z,5.945,.016,.51)
 b.box(0x542117,0,h-1.422,z,5.908,.026,.524,WOOD)
 // Five carved diamond bosses meet the returning player on the underside.
 fine(b,f=>{
    for(let d of pair)f.box(0xbe8244,0,h-1.435,z+d*.211,4.879,.009,.013)
    for(let i=-2;i<=2;i++){
       const x=i*.284
       f.box(malachite,x,h-1.439,z,.178,.016,.178,0,0,PI*.25)
       f.box(0xb47638,x,h-1.446,z,.133,.011,.133,0,0,PI*.25)
       f.box(0x5b2c1b,x,h-1.452,z,.113,.011,.113,0,0,PI*.25)
       f.egg(i===0?0x449a7f:0xce8a48,x,h-1.456,z,.039,.017,.039,0,14)
    }
 })
 for(let d of pair){
    b.plane(0xfac272,0,h-.286,z+.269*d,6.812,.266,GOLD,0,d>0?0:PI,0,7,.94)
 }
 carveGate(s,z,h)
 for(let d of pair)plaque(s,0,h-.877,z+.367*d,d>0?'鳌背集':'云上逢',2.253,.818,d>0?0:PI,false,true)
 roof(b,0,h,z,7.821,2.861,1.127,1)
}
const amber=0xeaa946
function pendants(s){
 const {b}=s
 for(let i=0;i<3;i++){
    const z=-3.91+3.665*i
    const point=u=>[-4.797+u*9.594,4.9+.238*sin(i*3)-.781*sin(PI*u),z+.126*sin(tau*u)]
    b.tube(0x6c372a,Array.from({length:13},(_,j)=>point(j/12)),.026,20,6)
    for(let j=1;j<7;j++){
       const [x,y,Z]=point(j/7)
       if((i+j)%3!==2)lantern(s,x,y-.573,Z,.706+.113*sin(j*2),true,y)
       else{
          b.rod(gilt,[x,y,Z],[x,y-.299,Z],.013,.013,0,5)
          b.egg(teal,x,y-.297,Z,.076,.103,.076,0,9)
          b.ring(amber,x,y-.496,Z,.161,.018,0,.213*i,PI/4,8,5)
          b.box(0xaa2f14,x,y-.486,Z,.168,.172,.057,0,0,.213*i,PI/4)
          b.egg(wire,x,y-.482,Z+.027,.043,.043,.018,0,8)
          for(let d of [-1,0,1])b.tube(d?crimson:amber,[[x,y-.628,Z],[x+.037*d,y-.787,Z],[x-.048+.063*d,y-.968,Z+.046]],.021,8,4,.003)
       }
    }
 }
}

// Split silk awnings, with a scalloped hem and individual brass weights.
// The front never hangs below the head of a walking visitor.
function noren(s,X,H,Z,d){
 const {b}=s
 const tone=d>0?0x1a7785:0xc43d25,shadow=d>0?0x164b64:0x842b25
 const P=(a,v,h=0)=>[X-d*(1.217*v+h),H-.388-.21*v-.135*sin(PI*v)+.039*cos(a*4),Z+a]
 b.add(surface(38,8,(u,v)=>{
    let a=(u-.5)*8.46
    return [...P(a,v),u,v,tint(Math.floor(u*19.002)%2?shadow:tone,.948+.073*sin(v*PI))]
 },d>0),WHITE)
 for(let j=0;j<10;j++){
    const l=(j-5)*.846+.011,w=.819
    const tab=(u,v,h=0)=>{
       const pt=P(l+u*w,1,h)
       pt[0]-=d*(.021*cos(u*4*PI)+v*.084);pt[1]-=(.349+.12*sin(u*PI))*v
       return pt
    }
    b.add(surface(10,4,(u,v)=>[...tab(u,v),u,v,tint(j%2?tone:shadow,.886+.131*cos(u*4*PI))],d<0),WHITE)
    b.tube(wire,Array.from({length:12},(_,k)=>tab(k/11,.944,.011)),.012,12,5,.012)
    b.egg(amber,...tab(.5,1),.026,.041,.027,0,7)
    if(j%2)fine(b,f=>{
       const map=(u,v,h)=>tab(.5+u*.5,.55-v*.5,h+.016)
       for(let side of pair)flourish(f,(u,v,h)=>map(side*u,v,h),.012,cream)
    })
 }
 for(let a of [-4.213,-2.118,0,2.118,4.213])b.rod(ochre,[X,H-1.134,Z+a],P(a,1),.04,.047,WOOD,8)
 b.rod(bronze,P(-4.243,1),P(4.243,1),.053,.053,0,10)
}
export function shopFrame(s,d){
 const {b,pad,solid}=s
 const x=d*7.406,z=.318,y=shopY,W=5.762,D=8.476,H=d>0?4.581:4.187
 const front=x-d*W/2,back=x+d*W/2
 boards(s,x,y,z,W+.838,D+.777)
 b.contact(x,stripY+.007,z,W+2.578,D+1.43,.746,true)
 const upper=y+H
 // One continuous panel of oiled silk is set into the four back
 // windows, between the two lattices. The returning walls, open
 // doors and unglazed bays at the entrance remain open.
 b.silkScreen=true
 b.box(d<0?0xf2bf74:0xf2c682,back,y+(H-.288)*.5+.022,z,.041,H-.288,D+.012,0)
 b.silkScreen=false
 for(let a of pair){
    const xx=x+a*W/2
    for(let k=-1;k<=1;k++){
       const zz=z+k*D/2
       if(k===0&&a===-d)continue
       column(b,xx,y,zz,H,.187,true)
       solid(xx,y,zz,.208,H,.208,true)
       b.contact(xx,y+.002,zz,.931,.98,.521)
    }
    const zz=z+a*D/2
    b.box(red,x,upper-.123,zz,W+.52,.434,.338,WOOD)
    b.box(ochre,xx,upper-.115,z,.323,.441,D+.436,WOOD)
    b.box(gilt,xx,upper-.371,z,.351,.067,D+.562)
    b.box(ochre,x,upper-.391,zz,W+.434,.079,.38)
    // Leave the end of each shop open toward the square. The stall keeper
    // is reachable from both sides of the counter.
    if(a===1){
       for(let i=0;i<2;i++){
          const w=W*.326,X=back-d*(i+.5)*w
          windowBay(s,X,y,zz,w,H,0,i===0,i===0)
       }
       column(b,back-d*W*.652,y,zz,H,.144,false)
       solid(back-d*W*.652,y,zz,.168,H,.168,true)
    }else sideGate(s,d,x,y,zz,W,H)
    for(let k=0;k<2;k++){
       const Z=z+a*(k+.5)*D/4
       windowBay(s,back,y,Z,D/4,H,half,true)
    }
    // Narrow side banners. Real depth for the eave beam and the bracket.
    b.box(malachite,front-d*.379,upper-.424,zz,.834,.168,.166)
    b.box(gilt,front-d*.412,upper-.302,zz,.934,.063,.148)
    lantern(s,front-d*.71,upper-1.57,zz,1.067,true,upper-.315)
    b.contact(front-d*.218,y+.005,zz,1.436,1.481,.44)
    for(let q of pair)fine(b,f=>f.frame(xx,upper-.512,zz,q*half,()=>corbel(f,0,0,0,.816,0)))
 }
 const high=upper+.144
 b.box(0x954226,x,upper+.026,z,W+.504,.268,D+.479,WOOD,0,0,0,2.4,2.6)
 medallion(b,x,ceiling(b,x,upper,z,W,D,.924),z,1.602,0,true)
 roof(b,x,high,z,W+1.893,D+1.976,d>0?2.384:1.773,1)
 noren(s,front,upper,z,d)
 b.box(malachite,front,upper-1.132,z,.205,.441,4.53,WOOD)
 plaque(s,front-d*.228,upper-1.174,z,d<0?'桂月坊':'千灯铺',2.776,.746,-half*d)
 for(let a of pair){
    const zz=z+3.244*a,xx=front-d*.122
    b.box(0x7e3124,xx,upper-.804,zz,.189,1.03,.167,WOOD)
    b.box(0x7e3124,front,upper-1.113,z+a*2.558,.186,.206,1.627,WOOD)
    b.tube(amber,[[xx,upper-.841,zz],[xx,upper-1.486,zz],[xx,upper-1.61,zz]],.016,6,5)
    b.egg(teal,xx,upper-1.633,zz,.086,.123,.086,0,10)
 }
 return {x,y,z,W,D,front,back,upper,side:d,yaw:-d*half}
}
export function market(w){
 const s=floorSite(w,aoPort)
 aoParts(s)
 street(s);marketGate(s)
 const west=shopFrame(s,-1),east=shopFrame(s,1)
 pendants(s)
 fairground(s)
 gateLions(s)
 kitchen(s,west)
 warmLanterns(s,west)
 lanternShop(s,east)
 ritual(s)
 parade(s)
 s.finish()
 pastryLight(s)
}
