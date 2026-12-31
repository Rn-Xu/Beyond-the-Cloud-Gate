import {T,Batch,vec,group,mesh,lit,flat,glow,WHITE,PI,half,tau,sin,cos,abs,hypot,lerp,min,max,clamp,damp,smooth,tint,surface} from './base'
import {teal,bronze,gilt,wire,turn,pair,lotusBoss,leafRelief,jewel,flourish} from './craft'
import {deck,stern} from './boatyard'
import {rigFor} from './swallow'
import {point} from './interest'
const X=-1.313,Y=deck(stern-.127)+.886,Z=stern-.073
const red=0x982d21,wood=0x59221a,gold=0xffbe59,blue=0x14405a,navy=0x0a2538,silk=0xefe3b8,cyan=0x54ffee
const height=.246
const marks=[[-2.673,4.421],[2.718,3.179],[.458,6.063]]
const shelf=[X,Y,Z]
function spool(w,p){
 const b=new Batch()
 for(let d of pair){
    const x=.211*d
    turn(b,x,0,-.023,[[.001,.081,red],[.037,.088,bronze],[.05,.071,wire],[.082,.042,blue],[.231,.031,teal],[.292,.046,gilt],[.317,.037,navy],[.336,.001,blue]],16)
    b.box(wood,x,.018,-.031,.121,.034,.262)
    b.box(gilt,x,.053,-.11,.079,.013,.066)
    jewel(b,x,.079,-.072,.038,teal,PI)
 }
 const axle=group(p,0,height,-.023)
 const f=new Batch()
 f.rod(wood,[-.319,0,0],[.292,0,0],.028,.024,0,16)
 f.rod(silk,[-.133,0,0],[.133,0,0],.098,.098,0,24)
 for(let i=0;i<29;i++){
    const x=i*.00885-.125
    f.ring(i%4?0xe0ae61:silk,x,0,0,.101,.0046,0,half,0,19,4)
 }
 for(let d of pair){
    const x=.15*d
    f.rod(red,[x-d*.013,0,0],[x+d*.013,0,0],.147,.147,0,24)
    f.ring(wire,x,0,0,.145,.013,0,half,0,24,6)
    f.ring(bronze,x+d*.014,0,0,.117,.007,0,half,0,24,5)
    f.rod(gilt,[x+d*.018,0,0],[d*.252,0,0],.034,.027,0,12)
    for(let k=0;k<8;k++){
       const a=k*tau/8
       f.egg(teal,x+d*.014,.091*sin(a),.091*cos(a),.008,.017,.016,0,7)
    }
 }
 f.box(wood,-.311,.075,0,.037,.221,.041)
 f.rod(gilt,[-.311,.172,0],[-.409,.172,0],.037,.043,0,12)
 f.rod(teal,[-.357,.172,0],[-.433,.172,0],.052,.047,0,12)
 f.draw(axle,w.pal.arch)
 // Stagger the fork behind the drum. The silk line slips through a
 // polished eye above it instead of running through the folded wings.
 b.rod(teal,[0,.021,.158],[0,.737,.211],.024,.017,0,12)
 b.tube(bronze,[[.168,.018,.128],[.085,.233,.157],[.028,.38,.188],[0,.642,.205]],.022,11,6,.013)
 b.tube(gilt,[[0,.612,.201],[0,.694,.135],[0,.67,.035]],.012,9,6)
 b.ring(wire,0,.648,.034,.032,.006,0,half,0,14,6)
 b.rod(silk,[0,height,-.12],[0,.626,.033],.006,.005,0,5)
 b.draw(p,w.pal.arch)
 return axle
}
function guidingStar(w,p){
 const near=group(p),b=new Batch(),f=new Batch(),burst=group(near)
 for(let i=0;i<8;i++){
    const a=i*tau/8,s=sin(a),c=cos(a)
    const map=(u,v,h)=>[c*u+s*v,-s*u+c*v,h]
    leafRelief(f,map,[0,.062],[0,i%2?.282:.434],.073,[wire,bronze,silk],.031,8,.054)
    b.box(i%2?wire:teal,-s*.836,c*.836,0,.063,.129,.062,0,0,0,a)
    f.egg(i%2?0xffeda1:cyan,-s*.848,c*.848,-.032,.044,.08,.038,0,11,0,0,a)
 }
 b.ring(blue,0,0,0,.827,.039,0,0,0,57,7)
 f.ring(wire,0,0,0,.828,.021,0,0,0,58,7)
 f.ring(cyan,0,0,-.021,.777,.009,0,0,0,58,5)
 b.egg(red,0,0,0,.159,.154,.116,0,13)
 f.egg(0xffdf79,0,0,-.071,.121,.121,.113,0,14)
 b.draw(burst,w.pal.arch);f.draw(burst,w.pal.light)
 const pulse=glow(near,w.maps.glow,0xffcc59,0,0,-.139,1.716,.624)
 const sparks=new Batch()
 for(let i=0;i<44;i++){
    const a=tau*i/44,d=.71+.317*cos(i*13.66)
    sparks.egg(i%3?0xffef9c:0x76ffde,d*cos(a),d*sin(a),.083*cos(7*a),.017,.035,.017,0,5,0,0,a-half)
 }
 const shower=sparks.draw(near,w.pal.light)
 return {near,burst,pulse,shower}
}
function kiteString(w,p){
 const m=lit(0xffce7e,{emissive:0x6f5027,side:T.DoubleSide})
 const n=23
 const g=surface(5,n,(u,v)=>[.005*sin(tau*u),.005*cos(tau*u),v])
 const a=g.attributes.position
 const line=mesh(p,g,m)
 line.frustumCulled=false
 const start=vec(0,.645,.037),at=vec()
 return function(end,age){
    const L=start.distanceTo(end)
    for(let i=0;i<=n;i++){
       let u=i/n,k=sin(PI*u)
       at.lerpVectors(start,end,u)
       at.y-=L*.047*k
       at.x+=.014*sin(u*9+age*2.24)*k*L
       for(let j=0;j<=5;j++){
          a.setXYZ(i*6+j,at.x+.0056*cos(j*tau/5),at.y+.0056*sin(j*tau/5),at.z)
       }
    }
    a.needsUpdate=true
    g.computeVertexNormals()
 }
}
function streamer(w,p,d){
 const n=37
 const g=surface(n,6,(u,v)=>[u,0,v,u,v,tint(v===0||v===1?0xffce51:d>0?0xff5433:0x1facc5,.815+.22*cos(v*PI*3))])
 const m=lit(WHITE,{vertexColors:true,side:T.DoubleSide,emissive:0x271620,shininess:38})
 const a=g.attributes.position,tail=mesh(p,g,m)
 tail.frustumCulled=false
 function run(t,start,extent,bright){
   tail.visible=extent>.007
   if(!tail.visible)return
   m.emissive.set(bright?(d<0?0x0c4768:0x8f280e):0x161218)
   for(let i=0;i<=n;i++){
       const u=i/n,h=t*3.671+1.072*d-u*8.171
       const x=d*(.477+.528*sin(h*.831))*u*extent
       const y=(.443*sin(h)-.927+.174*cos(u*5))*u*extent
       const z=u*(2.201+(bright?.818:0))*extent
       const a0=cos(h*1.26)+d*.13
       for(let j=0;j<=6;j++){
          const v=j/3-1,H=v*(.067-.031*u)*extent
          a.setXYZ(i+(n+1)*j,start.x+x+H*sin(a0),start.y+y+H*cos(a0),start.z+z-.19*u**7*extent*(1-abs(v)))
       }
   }
   a.needsUpdate=true;g.computeVertexNormals()
 }
 return {run}
}
export function launchKite(w,base){
 const ship=w.ship,r=w.realm,j=w.journey
 const p=group(ship.root,...shelf)
 p.name='丹翎 · 船尾绞盘'
 const axle=spool(w,p)
 const frame=group(p),rig=rigFor(base,frame)
 rig.root.rotation.y=PI
 const aim=guidingStar(w,p),rope=kiteString(w,p)
 const tails=pair.map(d=>streamer(w,p,d))
 const eye=vec(),A=vec(),B=vec(),q=vec(),v=vec()
 let away=false,index=0,dtwin=0,progress=0,hit=-30,buoy=-30,inRange=false
 const spot=vec(),location=vec(0,2.652,7.312),target=vec(0,2.652,7.312),last=vec()
 const locked=()=>r.has('kite')&&ship.aboard()&&!ship.returning&&!ship.piloting&&!w.angling?.active
 function reset(){
    progress=0;away=inRange=false;index=0;dtwin=0;hit=buoy=-30
    location.set(0,2.652,7.312);target.copy(location);last.copy(location)
 }
 function launch(){
    if(!locked())return false
    if(!away){
       w.sound.event('arrive')
       away=true;index=0;hit=buoy=-30;dtwin=0
       r.obtain('release-kite')
       r.message('牵鸢逐星','Fly the kite','站在绞盘旁，转动视线追逐三颗星。再碰绞盘可以收线。','Face each of the three stars from beside the reel. Touch the reel again to bring it back.',6.471)
    }else{
       away=false
       w.sound.event('stone',3)
       r.message('纸鸢回栖','Reeling in','再碰绞盘就能重新放飞。','Touch the reel to fly again.')
    }
    return true
 }
 const s={w,p,data:{id:-6}}
 for(let i of [0,1])point(s,'kite-'+(i?'in':'out'),[0,i?.26:.543,-.031],i?'收起纸鸢':'放鸢逐星',i?'Reel in':'Fly the kite',launch,
   {when:()=>!!i===away&&locked(),range:2.688,facing:.457,tolerance:.279,aim:i?.417:.729,weight:.258})
 function tick(dt){
    if(!r.has('kite'))return
    progress=clamp(progress+(away?dt:-dt)/2.538)
    if(!progress)return
    const t=j.t
    let watch=index<3&&t-hit>.749
    const next=marks[index]
    if(watch)spot.set(next[0]+.286*sin(1.451*t+index),next[1]+.217*cos(1.215*t),7.312)
    const can=away&&locked()
    if(can){
      eye.copy(ship.space.attach(j.pos)).sub(q.set(...shelf))
    }
    inRange=can&&eye.lengthSq()<3.178**2&&eye.z<-.212&&eye.y<1.375
    if(inRange){
       if(j.vr&&w.vr?.heading)v.copy(w.vr.heading)
       else v.set(sin(j.yaw)*cos(j.pitch),sin(j.pitch),-cos(j.yaw)*cos(j.pitch))
       q.copy(j.pos).add(v)
       const dir=ship.space.attach(q).sub(A.copy(eye).add(B.set(...shelf)))
       if(dir.z>.272&&index<3){
          const h=(7.312-eye.z)/dir.z
          target.set(clamp(eye.x+dir.x*h,-3.766,3.768),clamp(eye.y+h*dir.y,2.234,6.833),7.312)
       }else inRange=false
    }
    if(!inRange){
       const q=index===3?1.58:1
       target.set(1.722*q*sin(.723*t),4.228+.771*cos(1.141*t),7.115+.281*cos(.633*t))
    }
    last.copy(location)
    location.lerp(target,1-Math.exp(-dt*(inRange?3.762:1.773)))
    if(away&&inRange&&watch&&progress>.927){
       const hitTest=spot.distanceTo(location)<.806&&spot.distanceTo(target)<.947
       dtwin=clamp(dtwin+(hitTest?dt:-dt*1.621),0,.319)
       if(dtwin>=.31){
          index++;hit=t;dtwin=0
          w.sound.event('stone',index)
          if(index===3){
             r.obtain('kiteflight');w.sound.event('summon')
             r.message('三星归羽','Three stars gathered','星光落进了双尾。让它随船同行，或再碰绞盘收回。','Twin tails shimmer with starlight. Sail with your kite or use the reel to bring it in.',6.148)
          }
       }
    }else dtwin=0
 }
 function pose(t,k,goal){
    const e=smooth(k),open=smooth(k,.118,.679)
    const here=frame.position.set(0,.821,.497).lerp(goal,e)
    frame.rotation.x=lerp(-.049,.247+.12*sin(t*1.993),open)
    frame.rotation.z=open*(-.091*here.x+.078*sin(2.427*t))
    frame.rotation.y=-.086*here.x+.071*sin(2.491*t)*open
    frame.scale.setScalar(.397+.706*open)
    rig.pose(t,1-open,.014+open*.146,frame.rotation.z*.132)
    axle.rotation.x=-k*28.692
    frame.updateMatrix();rig.root.updateMatrix()
    const tip=vec(0,-.126,.09).applyMatrix4(rig.root.matrix).applyMatrix4(frame.matrix)
    rope(tip,t)
    for(let n=0;n<2;n++){
       const row=rig.nodes[n]
       row.tail.updateMatrix()
       const tail=vec(row.d*.427,-.791,-.018)
       tail.applyMatrix4(row.tail.matrix).applyMatrix4(rig.root.matrix).applyMatrix4(frame.matrix)
       tails[n].run(t,tail,smooth(k,.368,.921),r.has('kiteflight'))
    }
 }
 reset()
 w.actors.push(({t,pos})=>{
    const d=pos.distanceToSquared(ship.root.position)
    p.visible=d<(w.compact?63:86)**2
    if(!p.visible)return
    const owned=r.has('kite')
    frame.visible=owned
    if(!owned){
       aim.near.visible=false
       for(let c of p.children)if(c.frustumCulled===false)c.visible=false
       return
    }
    for(let c of p.children)if(c.frustumCulled===false)c.visible=true
    pose(t,progress,location)
    const age=t-hit
    aim.near.visible=away&&progress>.342&&inRange&&(index<3||age<.739)
    if(!aim.near.visible)return
    // Bring the chime in front of the silk along the line of sight.
    aim.near.position.lerpVectors(eye,spot,.852)
    const k=1-smooth(age,.124,.694)
    aim.shower.visible=age<.727
    aim.shower.scale.setScalar(.669+2.334*(1-k))
    aim.pulse.material.opacity=.547+.237*sin(t*6)+dtwin*.601
    aim.burst.rotation.z=1.718*t
    aim.burst.scale.setScalar(clamp(age/.246,.015,1))
    aim.burst.visible=age>=.741
 })
 return {root:p,frame,rig,reset,tick,pose,spot,location,launch,get position(){return frame.position},get index(){return index},get following(){return inRange},get away(){return away},get progress(){return progress}}
}
