import {T,tau,half,PI,sin,cos,hypot,min,max,abs,vec,group,flat,lit,clamp,smooth,lerp,mod,Batch,WHITE,surface} from './base'
import {shell,sweep,side,plume,ramp,X,Y,pa} from './carving'
import {pair,gilt,bronze,wire,malachite,teal,weld,turn,lotusBoss,flourish} from './craft'
import {penumbra} from './penumbra'

// 铜钱, the little drummer. Local coordinates are millimetres. Each
// pivot (including the two hands) is in the same frame as the drum head.
const fur=0xa38b81,beige=0xf3d5a6,cream=0xffefd0,coral=0xff8b73,berry=0x8d2439,
      claret=0x631827,carmine=0xd43b24,silk=0xff5f24,ink=0x201827,blue=0x123355,
      rim=0x0d2033,lapis=0x276092,pupil=0x100b13
const cloth=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:15,specular:0x221913})
const sheen=lit(WHITE,{vertexColors:true,shininess:61,specular:0x5f3219})
const glint=flat(WHITE,{vertexColors:true})
const post=[.594,-.625],facing=-.852
const DZ=209,dRadius=93
const m=(b,parent,material,label)=>{
 const o=b.draw(parent,material);o.name=label;return o
}

function ears(b,d){
 // A rolled rim over a concave inner ear, with a dark fold at the base.
 const fav=sin(d*.279),right=cos(d*.279)
 const curves=[
   [0,-12,fur],[.54,-10,0x836968],[.915,-5,0xa78b71],[.992,0,0xc8ac85],
   [1.01,4,beige],[.949,9,cream],[.876,11.5,beige],[.75,9,coral],
   [.71,6,0xde665b],[.56,2,0xe18579],[.32,-2,0xd06b65],[.003,-4,0x9a4653]]
 b.add(weld(surface(36,curves.length-1,(u,v,i,k)=>{
    const [r,h,color]=curves[k],a=tau*u,wx=cos(a)*r*32,wy=sin(a)*r*36
    return [58*d+wx*right+h*fav,39+wy,10+h*right-wx*fav,u,v,color]
 }),36),WHITE)
 for(let i=0;i<3;i++){
    const x=51+i*5,z=14+i*2
    plume(b,side([[x,20,z],[x+2,31,z+2],[x+6,38+i*3,z+1]],d),3.2,[fur,beige,cream],X,-.16,8,.586,7)
 }
}
function face(parent){
 const head=group(parent,0,235,2)
 head.name='铜钱 · 司鼓'
 const b=new Batch(),stones=new Batch(),light=new Batch()
 const tone=ramp([0x8c6759,fur,0xceb59d,cream])
 const zones=[
    [-55,.001,8,4],[-49,27,31,-17],[-35,47,48,-34],[-13,61,55,-44],
    [4,64,54,-48],[19,61,48,-45],[34,57,39,-42],[44,44,29,-39],
    [56,31,13,-31],[69,20,4,-24],[79,9,-3,-18],[83,.01,-8,-13]]
 shell(b,zones,(q,v,p,[x,y,z])=>{
    const bib=smooth(9-y+z*.178+5*sin(x*.087)-abs(x)*.11,-6,13)*smooth(z,-31,42)
    const cap=smooth(y+z*.12,18,60)
    const streak=.043*sin(27*p+9*v)+.026*sin(31*q+8*v)
    return tone(.321+cap*.271+streak+v*.161+.369*bib,.838+.14*v+.216*bib)
 },46,40,(x,y,z,p,q,v)=>[x*(1+.091*smooth(-y,0,27)),y+min(q,0)*.83,z])
 // Traces of the fur grow out of the cheek rather than ending in rings.
 for(const d of pair){
    ears(b,d)
    for(let i=0;i<4;i++){
       const h=-11-i*5
       plume(b,side([[42,h,27],[56,h-4,22],[67-i,h-7-i*1.881,15-i]],d),
             6.1,[0xa6806c,beige,cream],Y,d*.37,13,.688,8)
    }
    b.egg(cream,14*d,-21,58,17,10,13,0,18,.16,d*.3,.18*d)
    b.egg(0xe99577,43*d,-14,45,9.5,4.24,3.115,0,16,.11,d*.775,.137*d)
    b.tube(0x542928,side([[0,-16,78],[4,-21,75],[10,-21,71],[14,-19,68]],d),1.36,10,7,.51)
    // Whisker follicles and swept tips.
    for(let i=0;i<3;i++){
       const x=15+3*i,y=-17-3*i,z=70-i*2
       b.egg(0x795342,x*d,y,z,1.125,1.127,1,0,9)
       sweep(b,side([[x,y,z],[35,y+4-i*2,68-i],[61,y+11-8*i,66-i*7],[88-5*i,y+7-i*11,54-i*9]],d),
          [.71,.528,.173],[0x643b29,0xe6b888,cream],1,5,11)
    }
    const brow=side([[17,31,42],[29,34,41],[42,26,34]],d)
    sweep(b,brow,[.167,3.13,1],[0x684432,0x997454,beige],1.21,8,12)
 }
 b.egg(0x632941,0,-9.5,80,11.73,7.16,6.33,0,21)
 stones.egg(0xff8b73,0,-8,82,10.37,6.63,6.91,0,21)
 light.egg(0xffdab2,-2,-5,88,3.212,1.689,1,0,11)
 b.egg(cream,0,-34,46,11,5,11,0,16)
 for(let d of pair)b.egg(cream,d*2.761,-24.61,69,2.38,4.843,1.87,0,12,-.46)
 // Red knot headband, two trailing ties and a filigree coin.
 const circ=(u,v)=>{
    const a=u*tau
    return [sin(a)*(51-6*v),36+11*v-4.7*cos(a),cos(a)*(44-7*v)-2]
 }
 b.add(weld(surface(48,7,(u,v)=>[...circ(u,v),u,v,v<.4?claret:v>.87?gilt:carmine]),48),WHITE)
 for(let i=0;i<2;i++)b.tube(i?wire:carmine,Array.from({length:37},(_,j)=>circ(j/36,i)),1.86,44,6)
 b.egg(carmine,0,51,-27,17,11,16,0,18)
 for(let d of pair)plume(b,side([[0,46,-33],[15,57,-43],[41,40,-51],[49,2,-63]],d),10.7,[berry,carmine,silk,gilt],X,d*1.362,21,.312,9)
 b.egg(claret,0,39,38,17.7,16.71,6,0,22)
 stones.ring(gilt,0,39,44,12.915,2.87,0,0,0,30,7)
 stones.rod(gilt,[0,39,40],[0,39,45],12,12.57,0,32)
 for(let d of pair){
    stones.box(wire,d*5,39,45.59,1.418,11.6,1.286)
    stones.box(wire,0,39+d*5,45.59,11.6,1.418,1.286)
 }
 stones.box(0x682619,0,39,45.262,8,8,1.11)
 // Short irregular fringe above the brow.
 for(let i=-2;i<=2;i++){
    plume(b,[[i*5,44,12],[i*7+4,52+5*cos(i),16],[i*8+7,61+6*cos(i),12]],5.83,[fur,beige,cream],X,.679,11,.741,8)
 }
 m(b,head,cloth,'茸耳和丹巾')
 m(stones,head,sheen,'金钱额饰')
 m(light,head,glint,'鼻尖反光')
 const eyes=pair.map(d=>{
    const pivot=group(head,29*d,9,46)
    pivot.rotation.y=.386*d
    const b=new Batch(),c=new Batch()
    b.egg(0x542735,0,1,0,13,16,7,0,20)
    b.egg(cream,0,0,1,12.335,14.51,8,0,20)
    b.egg(pupil,-1*d,.433,4.181,11.589,14.118,7.53,0,22)
    b.egg(0x8a4a24,0,-1.121,7.221,9.836,11.71,5.766,0,19)
    b.egg(0x190f19,-1*d,1.237,8.345,8.667,10.682,6.58,0,20)
    c.egg(WHITE,-3,5,14,3.877,4.177,1.53,0,13)
    c.egg(0xffdd99,3,-5,13,1.636,1.627,.964,0,10)
    m(b,pivot,sheen,'琥珀瞳');m(c,pivot,glint,'灯火')
    return pivot
 })
 return {head,eyes}
}

function coat(root){
 const b=new Batch(),metal=new Batch()
 const skirt=[
    [1,0,ink],[4,61,ink],[11,67,blue],[15,69,gilt],[18,67,wire],[20,68,teal],
    [26,68,teal],[30,67,bronze],[33,66,gilt],[37,66,blue],[69,56,lapis],[91,55,blue],
    [108,57,teal],[146,55,malachite],[167,51,blue],[185,39,claret],[196,22,beige],[197,0,beige]]
 turn(b,0,5,0,skirt,44,(a,v,k)=>.061*cos(11*a)*(.3+.7*(1-smooth(k,6,12))))
 for(let i=0;i<13;i++){
    const a=i*tau/13
    b.frame(0,0,0,a,b=>{
       b.box(gilt,0,53,64,.925*9,9,3.65,0,0,0,PI/4)
       b.box(rim,0,53,66,4.5,4.5,1,0,0,0,PI/4)
    })
 }
 // Sash and crossover collar terminate in fabric frogs at the front.
 turn(b,0,0,0,[[81,55,blue],[85,59,claret],[89,60,gilt],[93,60,carmine],[106,60,berry],[110,60,gilt],[114,57,teal]],38)
 for(let d of pair){
    sweep(b,side([[34,188,23],[31,178,41],[13,161,55],[-9,148,58],[-39,131,43]],d),
       [4.3,7.65,8.51,6.421,2.45],[claret,carmine,wire],.667,9,19,X)
    b.tube(gilt,side([[31,183,34],[6,157,60],[-37,135,44]],d),1.678,16,6)
    for(let h of [125,142]){
       b.ring(gilt,d*9,h,56.741,5.832,1.986,0,0,0,16,6)
       b.egg(wire,0,h,61.31,4.675,3.721,3.459,0,10)
    }
    b.egg(0x322435,d*39,13,55,27,11.351,25,0,17,0,.191*d)
    b.egg(carmine,d*39,17,65,22,9.779,19,0,17)
    b.egg(wire,d*39,19,79,7.9,6.14,5.22,0,11)
 }
 lotusBoss(metal,0,98,64,15.8,0,6)
 sweep(b,[[27,34,-33],[69,19,-69],[129,8,-49],[164,12,13],[163,17,79],[134,34,88],[128,36,61]],
   [9.1,7.6,6.3,4.83,3.731,2.196,.84],[fur,0xce7d68,0xff9a71],.986,10,47)
 m(b,root,cloth,'交领与云靴');m(metal,root,sheen,'铜莲腰扣')
}
function arm(root,d){
 const pivot=group(root,d*49,156.955,8)
 const b=new Batch(),hard=new Batch()
 const path=side([[0,0,-12],[19,-7,14],[23,-13,39],[18,-13,59],[14,-10,82]],d)
 sweep(b,path,[11,26,26.57,26,23.58],[rim,blue,lapis,teal],.95,18,24)
 b.rod(gilt,path[3],path[4],27.36,24.31,0,20)
 b.rod(carmine,side([[17,-12,66]],d)[0],side([[15,-11,79]],d)[0],27.6,26,0,20)
 b.egg(beige,d*11,-9,93,18,14.6,15.533,0,18)
 for(let i=0;i<3;i++){
    b.egg(i===0?cream:0xf6b885,d*(4+7*i),-10+i*2,103,6.71,8.29,5.7,0,11,.28,.21*d)
 }
 // The mallet head is tangent to the drum hide at the low stop.
 const a=[d*17,-14,74],c=[-d*17,4,196]
 hard.rod(0x7b2714,a,c,5.311,3.131,0,12)
 hard.rod(gilt,[-d*12.98,1.71,181],c,4.44,5.239,0,10)
 hard.egg(berry,...c,11.239,11.94,10.91,0,16)
 hard.egg(silk,-d*17,6,196,11.9,10.5,10.95,0,18)
 hard.egg(gilt,-d*18,9,199,7.6,8.1,8.2,0,14)
 m(b,pivot,cloth,'分色云袖');m(hard,pivot,sheen,'鼓槌')
 return {pivot,tip:vec(...c)}
}

function drum(root){
 const b=new Batch(),c=new Batch()
 for(let d of pair){
    b.box(rim,61*d,10,DZ,23,13,146)
    for(let side of pair){
       b.box(gilt,61*d,15,DZ+side*63,24,11,15)
       b.box(carmine,61*d,26,DZ+side*56,18,16,20)
    }
 }
 turn(b,0,0,DZ,[[21,0,ink],[22,81,ink],[27,92,berry],[32,91,gilt],[36,92,carmine],[48,93,berry],[76,96,carmine],[98,95,silk],[121,dRadius,carmine],[134,92,claret],[136,92,wire],[141,92,bronze],[146,92,gilt],[148,90,beige],[149,77,cream],[149,0,cream]],48)
 for(let i=0;i<20;i++){
    const a=tau*i/20,dx=sin(a),dz=cos(a)
    for(let y of [42,128])c.egg(gilt,93*dx,y,DZ+93*dz,4.6,4.51,4.66,0,10)
    const point=(q,y,r=98)=>[sin(q)*r,y,DZ+cos(q)*r]
    b.tube(i%2?bronze:wire,[point(a,47,93),point(a+.078,87),point(a+.157,122,94)],2.31,8,6)
    b.tube(i%2?bronze:wire,[point(a,47,93),point(a-.078,87),point(a-.157,122,94)],1.923,8,6)
    if(i%2===0)c.box(0xf3a731,97*dx,85,DZ+97*dz,13.17,13.17,4.12,0,0,a,PI/4)
    if(i%4===0){
       for(let k=-1;k<=1;k++){
          const ang=a+k*.227
          b.egg(berry,75*sin(ang),149,DZ+75*cos(ang),6.44,1.826,3.13,0,8,0,ang)
       }
    }
 }
 b.ring(berry,0,149,DZ,70,1.64,half,0,0,48,6)
 b.ring(0xb66126,0,149,DZ,82,1.438,half,0,0,48,6)
 m(b,root,cloth,'梅花鼓皮与交索');m(c,root,sheen,'鼓钉')
}
export function drummer(w,parent){
 const root=group(parent,post[0],.012,post[1])
 root.rotation.y=facing
 root.scale.setScalar(.001)
 root.name='寸鼓吏 · 铜钱'
 const {head,eyes}=face(root),arms=pair.map(d=>arm(root,d))
 coat(root);drum(root)
 const sh=penumbra(root)
 sh.at(0,2,0,256,203,.675)
 sh.at(0,2,DZ,271,254,.893)
 sh.finish()
 const spot=root.localToWorld(vec(0,214,72))
 const drumspot=root.localToWorld(vec(0,148,DZ))
 const postspot=root.localToWorld(vec())
 const target=vec()
 const flash=pair.map(d=>{
    const b=new Batch()
    b.ring(0xffb544,0,0,0,16,2.36,half,0,0,26,5)
    const o=m(b,root,flat(0xffe89c,{transparent:true,vertexColors:true,blending:T.AdditiveBlending,depthWrite:false}),'鼓响')
    o.position.set(32*d,152,204)
    o.visible=false
    return o
 })
 let last=-1,stage=0,offset=0,changed=-20
 const speed=[1,1.46,.667]
 const time=t=>offset+t*speed[stage]
 function play(t,traveller){
    const u=time(t),beat=2.146*u
    for(let i=0;i<2;i++){
        const h=mod(beat+i,2)
        // Both wrists are zero at impact. Settle, raise, then snap down.
        const s=.377*smooth(h,0,.33)-.139*smooth(h,.46,.899)+.316*smooth(h,.98,1.64)
        arms[i].pivot.rotation.x=-(1-smooth(h,1.69,2))*s
        flash[i].visible=h<.377
        if(h<.377){flash[i].material.opacity=.75*(1-h/.377);flash[i].scale.setScalar(.18+1.88*h/.377)}
    }
    const nod=1-smooth(abs(mod(beat+.166)-.166),.008,.181)
    const nearby=traveller&&w.borrow?.on&&traveller.distanceToSquared(spot)<4.91
    const glance=nearby?.94*(1-smooth(t-changed,.493,2.7)):.0
    if(nearby)root.worldToLocal(target.copy(traveller))
    const look=clamp(Math.atan2(target.x,target.z),-.46,.46)
    head.rotation.set(.064*nod-.054*glance,.217*sin(2.1*u)-.16+look*glance,.077*sin(1.137*u))
    const blink=1-.967*(1-smooth(abs(mod(t+1.187,3.531)-1.9),.021,.107))
    for(const e of eyes)e.scale.y=blink
    let k=Math.floor(beat)
    if(nearby&&last===k-1&&mod(beat)<.25)w.sound?.event('knock',drumspot)
    last=k
 }
 function change(r){
    const t=w.journey.t,before=time(t)
    stage=(stage+1)%3;offset=before-t*speed[stage];changed=t
    const names=[['平鼓','Steady'],['急鼓','Quick'],['慢鼓','Slow']]
    r.message('铜钱 · '+names[stage][0],'Drummer · '+names[stage][1],
       '看龙跟着鼓点走。再碰一下小鼓就能换拍。','Watch the dragon change pace. Tap the drum to change it again.',3.117)
    w.sound?.event('knock',drumspot)
 }
 function clear(x,y,z){
    if(y>postspot.y+.319||y<postspot.y-.371)return true
    return hypot(x-drumspot.x,z-drumspot.z)>.159&&hypot(x-postspot.x,z-postspot.z)>.154
 }
 play(0)
 return {root,head,arms,spot,drumspot,clear,play,time,change,get rate(){return speed[stage]}}
}
