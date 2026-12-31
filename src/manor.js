import {T,PI,tau,half,sin,cos,hypot,atan2,abs,min,max,ceil,lerp,vec,group,mesh,rng,tint,col,surface,Batch,STONE,PAVE,MOSS,WOOD,TILE,GOLD,DOOR,WHITE} from './base'
import {floorSite,ledge,roof,steps,lantern,column,medallion,bell} from './timber'
import {frontTiles} from './tileends'
import {tileBed} from './tilework'
import {tree,cover,baseRock} from './nature'
import {scholars} from './lingbi'
import {springBeds} from './springbeds'
import {soffit,balconyBeams} from './flyingrafter'
import {screens} from './eaves'
import {pair,wire,gilt,bronze,teal,malachite,turn,fine,flourish,corbel,lotusBoss} from './craft'
import {door,boards,rail,posts} from './joinery'
import {eastPort} from './eastport'
import {plaque} from './insignia'
import {moonWindow,hinged} from './panel'
import {ceiling} from './coffer'
import {pottery} from './kiln'
import {tinyCourt} from './tiny'
import {catGuide} from './catguide'
import {chambers} from './chambers'
import {moonwort} from './moondew'
import {crossing} from './springbridge'
import {lightCourt} from './wickstand'

export const house={id:0,x:0,y:0,z:40,r:14.14,zh:'浮生院',en:'House of the Four Seasons'}
const verm=0xd45237,dark=0x722824,floorY=.582,upper=4.482,eave=8.226
const X=7.511,front=-4.837,rear=5.363

// Real timber stair with an open well on the upper floor. Leave a passage
// under the top landing into the back of the room.
export const staircase={x:5.304,w:2.132,z0:-3.619,z1:3.171}
function stair(s){
 const {b,pad}=s,{x,w,z0,z1}=staircase,N=20,step=(z1-z0)/N,H=upper-floorY,rise=H/N
 const coords=i=>[floorY+rise*i,z0+step*i]
 for(let i=0;i<N;i++){
   const [y,z]=coords(i+1),c=z-step*.5
   b.box(i%3===0?0xf6a366:0xf6b586,x,y-.057,c,w,.113,step+.018,WOOD,0,0,0,.986,.335)
   b.box(0x913e23,x,y-.151,z-step+.026,w-.055,.145,.061,WOOD)
   b.box(gilt,x,y-.047,z-step-.008,w-.036,.016,.019)
   b.box(0x917d4d,x,y+.002,c,w-.366,.006,.018)
   for(const d of pair){
      b.box(0x9b7c39,x+.838*d,y+.002,c,.039,.007,step-.008)
      b.egg(wire,x+.909*d,y+.011,c,.017,.009,.017,0,6)
   }
   pad(x,y,c,w*.5,step*.5+.005)
 }
 const angle=-atan2(H,z1-z0)
 const bar=(b,X,offset,wd,ht,k,c)=>b.box(c,X,(upper+floorY)*.5+offset,(z0+z1)*.5,wd,ht,hypot(H,z1-z0)+.211,k,angle)
 bar(b,x,-.16,w-.146,.154,WOOD,dark)
 for(let d of pair){
   const X=x+d*(w*.5-.013)
   bar(b,X,.821,.119,.121,WOOD,0xd37544)
   bar(b,X,.752,.122,.023,0,gilt)
   bar(b,X,.313,.067,.079,WOOD,verm)
   bar(b,X,-.021,.147,.293,WOOD,0x994526)
   for(let k=0;k<=N;k++){
     const [y,z]=coords(k)
     if(k%4===0){
       posts(b,X,y-.06,z,1.139,.079)
       b.egg(teal,X,y+1.127,z,.089,.102,.089,0,10)
       b.egg(wire,X,y+1.219,z,.044,.061,.044,0,8)
     }else{
       b.box(0xbc5732,X,y+.456,z,.066,.693,.063,WOOD)
       b.box(k%2===0?gilt:teal,X,y+.557,z,.084,.127,.127,0,.785)
     }
   }
   // The last flight bears on the upper landing. A pair of short knees
   // transfer the load to the floor edges and keep the east aisle open.
   b.rod(0x792819,[X,upper-.681,z1-1.057],[X+d*.157,upper-.206,z1-.404],.108,.132,WOOD,9)
   b.box(gilt,X,upper-.69,z1-1.044,.219,.037,.158)
   for(const i of [7,13]){
     const [h,z]=coords(i)
     posts(b,X,floorY,z,h-floorY-.051,.091)
   }
 }
 const x0=x-w*.5-.112,x1=x+w*.5+.112
 boards(s,(x0-X)*.5,upper,(rear+front)*.5,X+x0,rear-front)
 boards(s,(x1+X)*.5,upper,(rear+front)*.5,X-x1,rear-front)
 boards(s,x,upper,(front+z0)*.5,x1-x0,z0-front)
 boards(s,x,upper,(rear+z1)*.5,x1-x0,rear-z1)
 for(const side of [x0,x1])rail(s,side,upper,z0,0,(z1-z0)-.866,6)
 rail(s,x0,upper,z0,x1-x0,0,3)
 // The last posts line the top tread, leaving an unobstructed exit to the gallery.
 for(const side of [x0,x1])b.box(gilt,side,upper-.136,(z1+z0)*.5,.147,.029,z1-z0)
}
function canopy(s,x,z,width,y,yaw,side=0){
 const {b}=s
 const span=width*.5,depth=2.082
 const line=(u,v)=>{
   const a=u*2-1,F=width*.5
   const X=side?side*lerp(2.973,span+depth*v,u):a*(span+depth*v)
   return [X,.794*(1-v)**2+.028+.436*v*((X/(span+depth*v))**8),depth*v]
 }
 b.frame(x,y,z,yaw,()=>{
    b.add(surface(34,8,(u,v)=>{
       const [x0,y0,z0]=line(u,v)
       return [x0,y0-.013,z0,u*width*.341,v,tint(0x95aeb6,.75+.113*v)]
    },side!==-1),WHITE,TILE)
    const bounds=t=>{
       const w=span+depth*(1-t)
       return side===-1?[-w,-2.973]:side===1?[2.973,w]:[-w,w]
    }
    const field=tileBed(b,{side:4+side,variant:0,width:bounds,length:2.371,F:(x,t)=>{
       const w=span+depth*(1-t)
       return [x,.794*t*t+.028+.436*(1-t)*(x/w)**8,depth*(1-t)]
    }})
    frontTiles(b,field,u=>line(side<0?1-u:u,1))
    const path=(k,l)=>Array.from({length:42},(_,j)=>{let [x,y,z]=line(j/41,1);return [x,y+k,z+l]})
    b.tube(0x7c3324,path(-.149,-.067),.088,43,7,.088,WOOD)
    b.tube(malachite,path(-.066,-.041),.054,43,7)
    b.tube(0xae753c,path(-.231,-.068),.024,42,6)
    for(let k of [0,1]){
       if(!side&&k===0)continue
       const pts=Array.from({length:13},(_,i)=>{const [x,y,z]=line(k,i/12);return [x,y+.033,z]})
       b.tube(0x31545d,pts,.062,14,8,.092)
       b.tube(0xbd8541,pts.map(([x,y,z])=>[x,y+.068,z]),.011,14,5,.018)
    }
    soffit(b,(u,v)=>line(u,1-v),side?span+depth-2.973:width+2*depth,false,side!==-1)
 })
}

// The tread returns around both sides. A low stone verge used to
// block the path across the front garden even where it looked level.
function fanSteps({b,floor}){
 const rear=-6.693
 for(let i=3;i>=0;i--){
    const h=.481-.122*i,r=1.944+i*.339,front=rear-.352*(i+1),c=(front+rear)*.5,L=rear-front
    b.box(0xbdb6a9,0,h-.084,c,r*2,.158,L-.017,STONE,0,0,0,r*.5,.179)
    b.box(0xf0e7d3,0,h-.037,c,r*2+.026,.073,L+.013,PAVE,0,0,0,r*.5,L*.511)
    floor(0,h,c,r,L*.5+.003,false,.182)
    b.box(gilt,0,h-.051,front-.011,r*2,.014,.018)
    for(const d of pair){
       b.box(0x977248,d*(r-.219),h+.002,c,.014,.003,L-.079)
       b.box(0xc28842,d*(r-.106),h+.002,front+.119,.142,.006,.142,0,0,PI/4)
       b.box(teal,d*(r-.106),h+.006,front+.119,.09,.004,.09,0,0,PI/4)
       b.box(wire,d*(r-.106),h+.009,front+.119,.044,.002,.044,0,0,PI/4)
    }
 }
}
function hall(s){
 const {b,solid}=s
 ledge(s,0,floorY-.11,.052,16.201,13.511,.509)
 boards(s,0,floorY,.058,16.191,13.494)
 fanSteps(s)
 steps(s,0,.484,6.814,3.921,4,.124,.345)
 // The east workshop has a route past the rising stair to the jetty.
 // The opposite doorway still opens into the ceramic court.
 for(let i=0;i<4;i++){
   const at=-8.263-i*.357,h=.469-i*.122
   ledge(s,at,h,.274,.373,2.476,h+.128)
   b.box(0xb9823d,at-.152,h+.004,.274,.016,.009,2.389)
   ledge(s,-at,h,3.639,.373,2.312,h+.128)
   b.box(0xb9823d,-at+.152,h+.004,3.639,.016,.009,2.254)
 }
 stair(s)
 const width=X*2/5
 for(let level=0;level<2;level++){
   const y=level===0?floorY:upper,h=level===0?upper-floorY:eave-upper
   for(let d of pair){
     const z=d<0?front:rear
     for(let i=0;i<=5;i++){
       const x=-X+i*width
       column(b,x,y,z,h,.151,true)
       if(i===5)continue
       const mid=x+width*.5
       if(i===2&&(d===-1||!level)){
          if(level===0)door(s,mid,y,z,width,h,3.751,d)
          else{
            b.box(0x8d3723,mid,y+.041,z,width,.081,.251,WOOD)
            for(let a of pair)flourish(b,(u,v,l)=>[mid+a*(1.376-.517*u),y+2.886+.53*v,z-.242-l],.026,gilt)
          }
       }else if(i===0||i===4||d>0&&i===2){
          moonWindow(b,mid,y,z,width,h)
       }else if(d>0||level){
          hinged(b,mid,y,z,width,h,d>0?0:PI,d>0&&!level)
       }else{
          screens(b,mid,y,z,width,h)
          solid(mid,y,z,width*.5,h,.079)
       }
     }
     b.box(0x8e3e23,0,y+h-.296,z,X*2+.431,.434,.451,WOOD)
     for(let a of pair){
       b.plane(0xf6b460,0,y+h-.228,z+.228*a,2*X,.28,GOLD,0,a===1?0:PI,0,11,1)
       b.box(gilt,0,y+h-.48,z+a*.035,X*2+.326,.048,.469)
     }
     // Side windows. The middle bay on the ground floor is a second exit on the west.
     for(let k=0;k<3;k++){
        const a=(rear-front)/3,Z=front+(k+.5)*a
        if(k>0)column(b,d*X,y,Z-a*.5,h,.15,true)
        if(d<0&&k===1&&!level)continue
        if(d>0&&k===2&&!level){
           for(let sign of pair){
              const Z1=Z+sign*1.328
              b.box(0x8e3524,X,y+1.505,Z1,.174,3.016,.569,WOOD)
              b.box(0xffc767,X,y+1.731,Z1,.186,1.937,.397,DOOR)
              for(let h of [.664,1.593,2.74])b.box(gilt,X,y+h,Z1,.231,.023,.506)
              b.box(teal,X,y+1.439,Z+sign*1.04,.226,2.877,.091)
              b.box(gilt,X,y+1.529,Z+sign*1.071,.235,3.053,.031)
           }
           b.box(0x783222,X,y+3.111,Z,.275,.769,a-.171,WOOD)
           b.box(teal,X,y+2.736,Z,.239,.116,2.89)
           b.box(gilt,X,y+2.675,Z,.251,.022,2.928)
           plaque(s,X-.141,y+3.083,Z,'栖鸾埠',1.303,.451,-half)
           continue
        }
        if(k===0)moonWindow(b,d*X,y,Z,a,h,d*half)
        else if(k===2&&d<0)screens(b,d*X,y,Z,a,h,half)
        else hinged(b,d*X,y,Z,a,h,d*half)
     }
     b.box(0x9b4623,d*X,y+h-.253,.263,.423,.337,rear-front,WOOD)
     b.box(gilt,d*X,y+h-.45,.263,.421,.08,rear-front)
   }
 }
 canopy(s,0,rear-.032,X*2,upper+.106,0)
 for(let side of pair)canopy(s,0,front+.032,X*2,upper+.106,PI,side)
 for(let d of pair)canopy(s,d*X,.263,rear-front,upper+.106,d*half)
 // A balcony above the front canopy must stand above its highest tile.
 // Replace the apron here with a flat bay in the centre of the overhang.
 boards(s,0,upper+.056,front-.843,5.849,1.696)
 balconyBeams(b,0,upper+.056-.242,front-.843)
 for(let d of pair)b.box(dark,d*2.947,upper+.177,front-.85,.127,.432,1.722,WOOD)
 rail(s,-2.923,upper+.056,front-1.686,5.846,0,6)
 for(let d of pair){
   rail(s,d*2.923,upper+.056,front-1.686,0,1.681,2)
   for(let k=0;k<2;k++){
     const x=d*(1.503+3.004*k)
     corbel(b,x,eave-.546,front,.692,PI)
     lantern(s,d*(2.117+3.004*k),floorY+2.531,front-.842,.885,true,upper-.251)
     lantern(s,d*(2.114+3.004*k),upper+2.531,front-.552,.885,true,eave-.251)
   }
   bell(s,d*(X+1.459),eave+.392,front-1.383,.693,d)
 }
 plaque(s,0,upper-.665,front-.437,'浮生阁',2.023,.632,PI)
 b.box(dark,0,eave-.017,.263,X*2+.33,.218,rear-front+.475,WOOD)
 for(let h of [upper,eave]){
   for(let i=-2;i<=2;i++){
     if(h===upper&&i===2)continue
     const x=i*2.489
     b.box(0x963c22,x,h-.285,.263,.21,.319,rear-front,WOOD)
     b.box(gilt,x,h-.441,.263,.214,.037,rear-front)
   }
 }
 ceiling(b,0,eave-.126,.263,2.489*6,rear-front-.223,true,true)
 roof(b,0,eave,.263,2*X+4.184,rear-front+4.316,3.771,1)
}
export function manor(w){
 const s=floorSite(w,house),{b,t,floor}=s,r=house.r
 s.wickCourt=true
 b.handGarden=true
 baseRock(b,0,-.091,0,r,13.99,30,12271,0,23)
 cover(b,0,-.036,0,r,13.99,MOSS,0xc7d298)
 floor(0,0,0,r*.987,13.81,true,1.07)
 w.blocks.push({kind:'island',x:0,y:-.204,z:house.z,rx:r,rz:13.99,h:30})
 ledge(s,0,.038,-9.042,7.081,1.881,.36)
 crossing(s)
 hall(s)
 chambers(s,floorY,upper)
 catGuide(s,floorY)
 tinyCourt(s,floorY)
 pottery(s)
 eastPort(s)
 for(let d of pair)moonwort(s,d*4.534,-.034,-8.351,'flower-'+d)
 for(let d of pair){
   for(let i=0;i<2;i++){
      const x=d*(3.437+.29*i),z=-8.441-i*1.243
      lantern(s,x,1.33,z,.884,false)
   }
   const k=d>0?113:251
   // Root positions, crown directions and branch fans chosen for the
   // low awning as well as the upper roof. Leave room for wind at the tips.
   if(d>0){
      tree(b,t,7.196,-.008,-10.448,6.39,k,true,2,1.408,[1,.769])
      tree(b,t,12.103,-.013,5.166,4.41,k+11,false,2,3.595,[.642,1])
      tree(b,t,5.737,-.036,11.177,6.977,k-4,false,2,5.288,[1,.763])
   }else{
      tree(b,t,-6.977,-.008,-10.111,5.47,k,true,2,.285,[1,.867])
      tree(b,t,-12.204,-.013,-3.568,5.976,k+11,false,2,5.829,[.64,1])
      tree(b,t,-5.798,-.036,10.977,7.144,k-4,true,2,5.637,[1,.906])
   }

 }
 scholars(s)
 springBeds(s)
 lightCourt(w)
 s.finish()
}
