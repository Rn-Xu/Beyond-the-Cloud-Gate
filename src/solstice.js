// A cabinet for each season. All dimensions inside a cabinet are mm.
// The visitor stands on the same floor as the table. Nothing in this
// module takes the camera, moves the table or inserts a walking barrier.
import {T,PI,tau,half,sin,cos,sqrt,min,max,abs,clamp,smooth,lerp,tint,col,vec,group,mesh,lit,flat,glow,surface,rng,WHITE,Batch} from './base'
import {teal,wire,gilt,bronze,malachite,turn,weld,pair,lotusBoss,leafRelief,flourish,jewel} from './craft'
import {ramp,shell,sweep} from './carving'
import {miniature} from './seasonscape'
import {fourFires,cabinetLight} from './fourfires'

const ink=0x142037,black=0x1b1523,cream=0xffdfa4,cinnabar=0x9d331d
export const nameplates=['春燕衔桃','荷塘点翠','枫下听鹿','鹤雪相依']
const woods=[0x823948,0x174d50,0x894022,0x1b3857]
const stones=[0xff977d,0x4de5c2,0xffaf37,0xaedcff]
const lights=[0xffffb6,0xbcffe3,0xffcf64,0xd6f8ff]
const palettes=[
 [0x311e33,0x66213e,0xa33757,0xbd514a,0x772037],
 [0x0d333d,0x08505a,0x197565,0x19705b,0x0b343e],
 [0x4c2015,0x914019,0xb24716,0xc45e21,0x732011],
 [0x152249,0x1c3f62,0x215686,0x3876a6,0x183659]
]
const halfW=396,openR=132,H=383,N=6,L=halfW/N,C=667
// Wide, jointed screens meet over a circular window. The inner edges are
// actual curved cut-outs. Templates are split at their hinge positions.
function shutter(root,k,d,i,material){
 const b=new Batch(),w=L*.5-2.3
 const skin=ramp(palettes[k]),ton=stones[k]
 const radius=(x,r=openR)=>sqrt(max(0,r*r-x*x))
 const edge=x=>d*(halfW-(.5+i)*L)+x
 const panel=group(root)
 const relief=(x,y)=>sin(x*.044+y*.019+k)*.072+.036*cos(x*.169-y*.021)
 for(let q of pair){
    const hull=(x,h)=>[x,q*lerp(radius(edge(x)),H,h)]
    // Recto and verso with the same curved border.
    for(const side of pair){
       b.add(surface(8,9,(u,v)=>{
           const x=w*(u*2-1),[X,Y]=hull(x,v)
           const c=skin((.262+.543*v+.065*cos(.916*i))*(side===1?1:.66),.911+relief(edge(x),Y))
           return [X,Y,side*2.72,u,v,c]
       },q*side<0),WHITE)
    }
    b.add(surface(12,1,(u,v)=>[...hull(w*(u*2-1),0),lerp(-2.78,2.78,v),u,v,bronze],q>0),WHITE)
    for(let sign of pair){
       const X=sign*w,[,a]=hull(X,0)
       b.box(black,X,(a+q*H)*.5,0,3,H-abs(a),5.612)
       b.box(gilt,X-sign*4,(a+q*H)*.5,3.19,1.689,H-abs(a)-6,1.818)
    }
    // The outer corners carry four genuinely different carved borders.
    const ornament=(s,v,h)=>[w*.59*s,q*(156+v*173),3.002+h]
    for(const sign of pair){
       leafRelief(b,ornament,[0,.073],[.76*sign,.56],.118,[bronze,gilt,wire],sign*.204,7,1.691)
       leafRelief(b,ornament,[.38*sign,.421],[0,.917],.12,[wire,ton,gilt],sign*.199,7,1.21)
    }
    jewel(b,0,q*149,4.112,11.02,i%2?0x95371d:ton)
    b.box(gilt,0,q*348,3.526,32,3.45,1.862)
    b.box(gilt,0,q*336,3.511,17,2.57,1.383)
    b.box(ink,0,q*377,1.871,2*w,10,6.7)
    b.box(cream,0,q*372,4.947,2*w,2.371,2.11)
    if(i>=N-3){
       for(let [r,k,t] of [[openR+3,gilt,2.315],[openR+11,wire,1.538]]){
          const path=[]
          for(let n=0;n<=23;n++){
             const x=lerp(-w+1,w-1,n/23)
             if(abs(edge(x))>=r)continue
             path.push([x,q*radius(edge(x),r),3.8])
          }
          if(path.length>1)b.tube(k,path,t,Math.max(5,path.length),6)
       }
    }
 }
 for(const sign of pair){
    for(let y of [-293,293]){
       b.cyl(bronze,sign*(w+2.23),y,1.992,3.19,34,3.191,0,7)
       b.cyl(wire,sign*(w+2.23),y,1.973,3.245,5.367,3.245,0,7)
    }
 }
 if(i<4){
    lotusBoss(b,0,0,3.36,20.473,0,k+5)
    for(let h of [-91,-52,52,91])b.box(gilt,0,h,3.526,11,11,2.271,0,0,0,PI/4)
 }
 const o=b.draw(panel,material);o.name='折扇窗 · '+(d<0?'左':'右')+(i+1)
 function move(angle){
    const p=cos(angle),q=sin(angle)
    panel.position.set(d*(halfW-(i+.5)*L*p),C,162+q*L*.5)
    panel.rotation.y=angle*d*(i%2?-1:1)
 }
 move(0)
 return {d,i,panel,move}
}

function joinery(frame,k){
 const b=new Batch(),c=stones[k],wood=woods[k]
 // Octagonal plinth with cut feet and mother-of-pearl inset.
 turn(b,0,0,-29,[[0,166,ink],[14,192,bronze],[31,202,gilt],[37,199,wire],[42,179,black],
    [55,171,wood],[64,165,teal],[69,162,gilt],[78,134,teal],[81,111,gilt],
    [111,99,wood],[127,126,bronze],[133,137,wire],[139,127,ink],[168,167,wood],[180,228,ink]],24)
 for(let i=0;i<12;i++){
    const a=i*tau/12
    b.frame(0,0,-29,a,b=>{
       const f=(u,v,h)=>[u*24,14+v*75,199-32*v+h]
       leafRelief(b,f,[0,.08],[0,.816],.393,[bronze,cream,gilt],.016,7,4.7)
       b.egg(c,0,87,135,7,11,9,0,9)
    })
 }
 for(let d of pair){
    const X=d*359
    b.box(ink,X,19,-18,146,37,339)
    b.box(gilt,X,39,-18,128,12,316)
    b.box(wood,X,89,-18,91,107,291)
    b.box(bronze,X,147,-18,126,17,307)
    for(let sign of pair){
       b.box(teal,X+sign*47,87,-16,18,109,307)
       b.box(wire,X+sign*47,86,138,3.543,114,6)
    }
    jewel(b,X,89,128,25,c)
    b.box(wood,d*421,C,-21,51,789,378)
    b.box(teal,d*423,C,161,46,787,26)
    b.box(gilt,d*405,C,176,7,782,6)
    b.box(wire,d*434,C,174,4.33,792,8)
    for(let q of pair){
       const h=C+q*337
       b.box(ink,d*419,h,181,49,61,24)
       b.box(gilt,d*416,h,194,30.73,31.17,7.89,0,0,0,PI/4)
       b.egg(c,d*416,h,203,10,10,6.33,0,13)
    }
    for(let z of [-188,140]){
       b.tube(wood,[[d*367,67,z],[d*301,136,z],[d*227,118,z],[d*186,197,z]],23,13,7)
       b.tube(gilt,[[d*389,112,z],[d*293,137,z],[d*234,122,z],[d*205,191,z]],9,11,6)
    }
    b.tube(gilt,[[d*172,1154,-13],[d*353,1136,-17],[d*436,1137,-23],[d*485,1182,-21]],14,15,7,4)
 }
 for(const [y,w,h,D,c] of [[170,882,34,422,black],[193,943,23,478,teal],[206,958,8,485,gilt],[235,902,51,447,wood],
   [265,936,9,468,gilt],[274,948,12,477,malachite],[283,921,7,454,bronze],
   [1050,903,12,459,gilt],[1075,933,41,478,wood],[1105,981,20,492,teal],[1117,975,6,492,gilt],
   [1129,939,17,472,ink],[1147,824,23,391,wood],[1162,672,11,269,gilt]]){
    b.box(c,0,y,-3,w,h,D)
 }
 for(let i=-8;i<=8;i++){
    const x=i*51
    b.box(gilt,x,235,222,22.8,22.8,6.11,0,0,0,PI/4)
    b.egg(i%2?teal:c,x,235,227,7,7,3.627,0,9)
    b.box(gilt,x,1076,236,17,17,8,0,0,0,PI/4)
 }
 // Relief on the reverse is visible when the model is turned over.
 b.box(wood,0,C,-218,879,781,32)
 for(let d of pair){
    b.box(gilt,0,C+356*d,-235,817,7,6)
    b.box(gilt,403*d,C,-235,7,718,6)
 }
 b.ring(gilt,0,C,-236,232,7.5,0,0,0,49,6)
 b.ring(bronze,0,C,-239,199,4.2,0,0,0,49,6)
 lotusBoss(b,0,C,-244,168,PI,6+k)
 b.ring(teal,0,C,-138,381,27,0,0,0,53,7)
 b.ring(gilt,0,C,-122,372,8,0,0,0,53,7)
 b.ring(wire,0,C,-124,394,3.66,0,0,0,53,6)
 const arch=ramp([teal,wood,black])
 for(const d of pair){
    const a=d*.552
    b.frame(d*189,1152,-8,a,b=>{
       const f=(u,v,h)=>[u*157,4+69*v,59+h]
       leafRelief(b,f,[-.99,0],[.985,.79],.223,[wood,teal,gilt],.265,9,16)
    })
 }
 turn(b,0,1165,0,[[0,167,bronze],[11,128,gilt],[17,96,teal],[28,83,tip(k)],[42,57,wire],[49,36,wood]],18)
 lotusBoss(b,0,1212,2,69,0,k+5)
 b.egg(c,0,1211,0,31,37,29,0,16)
 const casing=b.draw(frame,lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:46,specular:0x573219}))
 casing.name='漆木与鎏金斗座'
 return casing
}
function tip(k){return [0xbf543b,teal,0xf08525,0x569fba][k]}

export function seasonBox(w,p,k,x,y,z){
 const root=group(p,x,y,z)
 root.name=nameplates[k]
 root.scale.setScalar(.001)
 // The glow is a world-space sprite. Its corners rotate toward each
 // eye and can project through a lift opening even when every timber
 // of the cabinet lies behind the floor. Cull the case independently.
 const housing=group(root)
 const closet=joinery(housing,k)
 const mat=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:34,specular:0x311f15})
 const leaves=pair.flatMap(d=>Array.from({length:N},(_,i)=>shutter(housing,k,d,i,mat)))
 const interior=group(housing,0,C,0)
 const view=miniature(w,interior,k)
 const paint=cabinetLight(w,root.localToWorld(vec(0,C,0)),k,stones[k],[closet.material,mat,...view.materials])
 const aura=w.maps?glow(root,w.maps.glow,stones[k],0,C,146,613,.122):null
 function pose(t,h,elapsed){
    const angle=1.353*smooth(h,.075,.944)
    for(let leaf of leaves)leaf.move(angle)
    const amount=smooth(h,.015,.997)
    fourFires.value.setComponent(k,amount*(.926+.046*cos(t*1.313+k))+.322*sin(PI*amount)**2)
    paint(fourFires.value.getComponent(k))
    if(aura){
       aura.material.opacity=.037+.047*amount+.551*sin(PI*amount)**2
       const r=616+513*amount
       aura.scale.set(r,r,1)
    }
    view.pose(t,amount,elapsed)
 }
 pose(0,0,0)
 const locus=root.localToWorld(vec(0,C,0))
 const key='season-'+k
 const extent=new T.Box3(vec(-502,-5,-257),vec(502,1293,260)).applyMatrix4(root.matrixWorld)
 ;(w.performers??=[]).push({o:housing,bounds:extent})
 const action=({pos,t})=>{
    const d=pos.distanceToSquared(locus)
    root.visible=d<(w.compact?21.2:31.7)**2
    if(!root.visible)return
    const on=w.realm.has(key),age=on?w.realm.elapsed(key):0
    pose(t,clamp(age/1.52),age)
 }
 w.actors.push(action)
 const rig={root,housing,aura,interior,leaves,pose,locus,key,view}
 ;(w.cabinets??=[])[k]=rig
 return rig
}
