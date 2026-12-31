import {T,PI,tau,sin,cos,abs,sqrt,min,max,clamp,smooth,lerp,vec,surface,WHITE,Batch,group} from './base'
import {sweep,ramp,pa,side,X,Y} from './carving'
import {turn,pair,weld} from './craft'
import {stamp,shaped,rib,contour,steel,metal,gilt,fleck,amber,copper,coal,shadow,raven,tan,hemp,jade,sea,night,wine,red,chestnut,grain,cabochon} from './anvilcraft'

function boots(p,d,kit){
 const b=new Batch(),x=d*241,z=d*92
 const heel=group(p,x,0,z)
 heel.rotation.y=d*.311
 heel.name=d<0?'左履':'右履'
 const rows=[[-103,17,66,49],[-95,52,79,44],[-70,66,109,42],[-25,71,126,49],[25,77,148,74],
    [66,81,132,66],[100,89,112,55],[154,91,96,49],[186,80,103,56],[211,58,116,68],[222,26,127,81],[224,2,129,94]]
 const look=(u,v)=>{
    const [z,r,top,middle]=rows[v],a=u*tau,x=contour(sin(a),.716),y=cos(a)
    const h=middle+(y>0?(top-middle)*y**.69:-middle*abs(y)**.52)
    return [x*r,h,z]
 }
 b.add(weld(surface(34,rows.length-1,(u,v,i,j)=>{
    const [x,y,z]=look(u,j)
    return [x,y,z,u,v,y<36?0x39222a:y<87?0x542c2a:0x6f3429]
 },true),34),WHITE)
 // Lift the toe piece away from the ground, leaving the tread flat.
 for(let f of pair){
    for(let k=0;k<3;k++){
       const pts=rows.map(([z,r])=>[f*r*(.93+.017*k),8.63+k*10.21+smooth(z,134,221)*(17+3*k),z])
       rib(b,pts,[3.21,4.76,4.91,4.46,2.89],[0x241821,0xb36632,gilt][k],Y,.86,6,24)
    }
    rib(b,[[f*62,73,78],[f*76,61,124],[f*83,68,167],[f*61,84,207],[f*38,111,222],[0,130,224]],
        [2.76,5.19,5.879,6.742,7.163,5.186],metal,Y)
    rib(b,[[f*21,152,19],[f*32,134,67],[f*28,110,111],[f*14,98,150],[0,125,201],[0,132,224]],4.39,[gilt,copper,gilt],X)
 }
 shaped(b,[[52,63,64,0,-7],[91,74,86,0,-4],[136,73,81,0,-11],[179,66,69,0,-8],
    [246,71,74,0,-4],[347,80,83,0,-8],[383,81,86,0,-13],[391,76,82,0,-11]],[chestnut,0x58302c,wine,0x632b2a],33,19)
 for(let i=0;i<4;i++){
    const y=148+i*51,r=76+max(0,i-1)*4
    turn(b,0,y,-5,[[0,r,gilt],[3,r+3,amber],[8,r+4,chestnut],[19,r+3,grain],[21,r+4,copper],[26,r,gilt]],25)
    for(let s of pair){
       rib(b,[[s*44,y+7,r-20],[s*24,y+19,r-6],[0,y+33,r-2],[-s*24,y+49,r-6],[-s*43,y+62,r-17]],
          4.21,i<3?grain:tan,Y,.93,6,10)
    }
 }
 turn(b,0,345,-8,[[0,84,copper],[4,87,gilt],[9,88,amber],[14,90,wine],[34,91,red],[39,92,amber],[42,93,gilt],[44,87,copper]],26)
 cabochon(b,0,332,78,.97)
 stamp(heel,b,kit.cloth,'翻翘革履 · 护胫')
}
function pants(b,d){
 // The two loaded knees point to opposite sides of the anvil. Tension
 // pleats narrow toward the leather cuffs and widen above the knees.
 const path=[[349,70,75,238,-6],[390,86,87,238,-6],[409,101,99,239,1],[438,99,96,235,1],
    [489,100,99,224,7],[544,105,117,212,8],[574,102,107,201,1],[614,112,112,193,5],
    [683,112,116,167,3],[751,118,137,147,-4],[851,111,135,119,-22],[951,107,119,103,-33]]
 const rows=path.map(([y,r,q,x,z])=>[y,r,q,d*x,z+d*90*(1-smooth(y,472,962))+49*smooth(y,301,568)*(1-smooth(y,564,786))])
 shaped(b,rows,[shadow,0x314556,0x1b2e43,shadow,0x142b44],35,31,(x,y,z,a,u,v,c,rx,rz)=>{
   const cross=cos(4*a+9*v)+.39*sin(7*a-8*v)
   const strain=sin((y+cos(a)*17+sin(a)*21)*.111)+sin(21*v-2.23*cos(a))
   const load=.413+.519*smooth(y,497,428)+.313*smooth(y,745,567)
   const k=6.4*cross+5.115*load*strain
   return [x+k*sin(a),y+2.17*cross,z+k*cos(a),u,v,c.multiplyScalar(.968+k*.024)]
 })
}
function skirt(b){
 // A single U-shaped mantle over the back, split into two overlapping
 // panels on the front. A real folded return gives the hem a thickness.
 for(let d of pair){
    const at=(u,v,e=0)=>{
       const y=lerp(207+42.8*cos(4.34*PI*u)+186.8*smooth(u,.62,.23)+21.47*d*sin(PI*u),1001,v)
       const up=smooth(y,432,959),thigh=smooth(y,678,965)
       const end=.731
       const back=clamp((u-end)/(1-end))
       const x=lerp(239,99,up),z=90*d*(1-smooth(y,472,962))+49*smooth(y,301,568)*(1-smooth(y,564,786))-28*thigh
       const fold=5.773*sin(11*PI*u-1.2+v*1.4)+7.69*cos(18*PI*u-1.6*v)
       const R=lerp(147,125,thigh)+fold+e
       // Continue the cloth around each knee to a shared, full-length
       // seam at the back. The hems meet at the same ordinate there.
       const Q=lerp(185,158,thigh)+fold+e
       const start=Math.asin(clamp((206-x)/R,-.317,.817))
       const a=lerp(start,PI,min(1,u/end))
       const X=d*(x+sin(a)*R)*(1-back)
       const Z=lerp(z+cos(a)*Q,-234+36*thigh-e,smooth(back))
       return [X,y,Z]
    }
    b.add(surface(53,23,(u,v)=>{
       const f=cos(22*u-4.184*v+sin(31*u)*.71)
       const c=ramp([0x145262,0x0f4750,0x194958,0x1d344c])(v,.942+.175*f)
       return [...at(u,v),u,v,c]
    },d<0),WHITE)
    for(let inset of [0,.013,.034,.041]){
       const h=inset===.013?9.18:3.313
       const pts=Array.from({length:33},(_,i)=>at(.012+i*.985/32,inset,4.9))
       rib(b,pts,h,inset===.013?wine:inset===0?amber:gilt,Y,.711,5,46)
    }
    for(let u of [.003,.012,.019]){
       const pts=Array.from({length:10},(_,i)=>at(u,i/9,6.1))
       rib(b,pts,u===.012?10:3.76,u===.012?red:gilt,[0,0,1],.659,6,18)
    }
 }
}
export function forgeLegs(parent,kit){
 const b=new Batch()
 for(let d of pair){pants(b,d);boots(parent,d,kit)}
 skirt(b)
 stamp(parent,b,kit.cloth,'束口裳 · 云海袍摆')
}
