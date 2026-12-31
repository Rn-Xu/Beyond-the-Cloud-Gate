import {T,PI,tau,half,sin,cos,abs,clamp,lerp,smooth,vec,col,group,surface,tint,lit,glow,Batch,WHITE,WOOD,GOLD} from './base'
import {pivot,hanger,striker} from './chime'
import {sweep} from './carving'
import {turn,weld,pair,wire,gilt,teal,malachite,leafRelief,jewel,flourish,fine,lotusBoss} from './craft'
import {floorSite,medallion,column,lantern} from './timber'
import {sites,GATE} from './locations'
import {lotusSeal,boss,bellFinish,pinCap,castScroll} from './bellmetal'

const edge=0xffd083,patina=0x387675,gold=0xe4a247,bronze=0x976135,soft=0xffe6b8
const pinHeight=6.086,postX=2.203,beamHeight=6.662,Z=-2.06
// Distance below the bearing and radius. The lip folds under into a complete inner casting.
const wall=[
 [.307,.045],[.331,.211],[.372,.335],[.437,.496],[.512,.576],[.612,.665],[.712,.717],[.799,.739],
 [.968,.756],[1.224,.778],[1.531,.802],[1.878,.837],[2.112,.861],[2.259,.886],[2.373,.909],
 [2.46,.955],[2.598,1.042],[2.699,1.108],[2.788,1.144],[2.846,1.152],[2.891,1.135],[2.918,1.078]]
const inner=[[2.918,1.055],[2.89,1.013],[2.823,.997],[2.721,.963],[2.538,.857],[2.408,.799],[2.309,.757],
 [2.119,.732],[1.763,.703],[1.428,.684],[.887,.647],[.68,.544],[.555,.337],[.504,.048],[.501,.002]]
function radius(y){
 let i=0;while(i+2<wall.length&&y>wall[i+1][0])i++
 const [a,x]=wall[i],[b,z]=wall[i+1]
 return lerp(x,z,clamp((y-a)/(b-a)))
}
function onBell(a,y,relief=.008){
 let r=radius(y)+relief
 return [r*sin(a),-y,r*cos(a)]
}
// A cast double-head handle carries the load between the single rotating
// eye and the shoulders. Horns and whiskers remain inside the hanger.
function beastHandles(b){
 for(const d of pair){
   const flip=pts=>pts.map(([x,y,z])=>[x*d,y,z])
   sweep(b,flip([[.048,-.185,0],[.199,-.235,0],[.266,-.147,0],[.366,-.151,0],[.434,-.268,0],[.396,-.393,0],[.279,-.403,0]]),
    [.059,.057,.071,.061,.063,.089,.074],[0x734322,gold,0x90582d,0xbe8443,bronze],1.17,12,31)
   sweep(b,flip([[.217,-.224,0],[.268,-.191,0],[.333,-.201,0],[.376,-.281,0],[.377,-.402,0]]),
    [.043,.058,.061,.066,.078],[0x834621,0x8a4a22,patina],1.08,10,18)
   b.egg(0xbe8041,.287*d,-.182,0,.124,.094,.093,0,14,0,0,.11*d)
   b.egg(0xd69954,.193*d,-.211,0,.065,.041,.081,0,12)
   for(const e of pair){
      b.egg(0x4a3227,.266*d,-.176,e*.083,.041,.033,.018,0,10)
      b.egg(0xf5c870,.261*d,-.174,e*.097,.015,.014,.011,0,8)
      b.egg(0x552e19,.171*d,-.187,e*.033,.019,.012,.013,0,7)
      const line=(g,pts,r,h)=>b.tube(g,flip(pts.map(([x,y,z])=>[x,y,e*z])),r,13,6,h)
      line(edge,[[.201,-.174,.061],[.249,-.134,.094],[.324,-.121,.089],[.375,-.152,.073]],.017,.005)
      line(gold,[[.167,-.221,.057],[.212,-.254,.096],[.322,-.273,.106],[.365,-.332,.104],[.308,-.344,.094]],.009,.004)
      line(0x814628,[[.159,-.218,.016],[.203,-.221,.081],[.263,-.217,.092],[.293,-.229,.081]],.008,.005)
      line(gold,[[.32,-.123,.038],[.394,-.063,.063],[.47,-.061,.069],[.535,-.11,.063]],.031,.003)
      line(wire,[[.41,-.061,.058],[.452,-.018,.071],[.491,-.013,.078]],.014,.003)
      line(edge,[[.323,-.175,.08],[.367,-.215,.099],[.461,-.241,.106],[.514,-.337,.082],[.45,-.364,.077]],.011,.005)
   }
 }
}
function castingRelief(b,small){
 // The lappets, bosses and fretwork follow the bell's actual radius.
 for(let j=0;j<24;j++){
    const a=tau*j/24
    const shoulder=(u,v,q)=>onBell(a+u,.406+.269*v,.012+q)
    leafRelief(b,shoulder,[0,.03],[0,.981],.119,[gilt,0x855233,0xffd37e],.016,9,.022)
    const base=(u,v,q)=>onBell(a+u,2.471+.191*v,.011+q)
    leafRelief(b,base,[0,.86],[0,.117],.081,[patina,0x123d44,0xb6995a],-.015,7,.009)
    b.egg(0xedbe70,...base(0,.066,.016),.014,.016,.014,0,7)
    for(const d of pair){
      b.tube(gilt,[[0,.028],[d*.098,.382],[d*.092,.733],[d*.061,.868],[0,.968]].map(([x,y])=>shoulder(x,y,.012)),.007,9,4,.004)
    }
 }
 for(let j=0;j<8;j++){
   const a=(j+.5)*PI/4
   for(const d of pair){
      const map=(u,v,h)=>onBell(a+d*(.018+.337*u),2.179-.231*v,.019+h)
      flourish(b,map,.009,0xd39342,wire)
   }
   // A recessed geometric key on the shoulder, with a dark border.
   for(const y of [.782,2.325]){
      let pts=[]
      for(let k=0;k<6;k++){
         const start=a+(k-3)*PI/24
         for(const [u,v] of [[0,-1],[.45,-1],[.45,1],[1,1]])pts.push(onBell(start+u*PI/24,y+.021*v,.012))
      }
      for(let k=1;k<pts.length;k++)b.rod(j%2?0xd39c5a:0xb48046,pts[k-1],pts[k],.006,.006,0,4)
   }
 }
 for(let i=0;i<4;i++){
   const a=i*half
   for(let j=-1;j<=1;j++)for(let k=0;k<4;k++){
      const y=1.183+k*.217,z=a+PI*.25+j*.203
      boss(b,onBell,z,y,small)
   }
 }
}
function cast(w,moving,strike){
 const rings=[...wall,...inner],drum=new Batch(),raised=new Batch()
 drum.add(weld(surface(128,rings.length-1,(u,v,i,j)=>{
   const [dep,r]=rings[j],a=u*tau,dark=j>=wall.length+2
   let pigment=dark?0x3e2b28:dep>2.714?0xb07535:dep<.724?0x976031:dep>2.01?0x634637:0x603a2b
   const age=(.738+.294*cos(a*13+dep*2.623)+.245*cos(a*21+dep*6.115))
   let hue=col(pigment).lerp(col(0x175c57),(dark?0:dep>1.04&&dep<2.014?.67:.35)*age)
   const notch=.025*cos(a*8)*smooth(dep,2.786,2.919)
   return [r*sin(a),-dep+notch,r*cos(a),u,dep,hue]
 },true),128),WHITE)
 const mat=bellFinish(w,true,strike)
 const surfaceMesh=drum.draw(moving,mat)
 castingRelief(raised,w.compact)
 const rimStart=raised.n
 for(const [d,r] of [[2.861,1.005],[2.807,.984],[2.704,.947],[2.395,.787],[2.105,.724]]){
   raised.ring(0x845b34,0,-d,0,r,.012,half,0,0,92,5)
 }
 surfaceMesh.name='Hollow cast bronze'
 // Reinforcing ribs are integral to the tapered outer surface.
 for(let [depth,thick,color] of [[.402,.023,bronze],[.573,.019,edge],[.685,.031,gold],[.732,.014,soft],[.836,.014,edge],[.962,.024,gold],[1.038,.013,edge],[2.014,.016,gold],[2.07,.029,edge],[2.273,.019,gold],[2.368,.034,edge],[2.446,.018,gold],[2.677,.017,edge],[2.762,.042,gold],[2.848,.018,soft]]){
   raised.ring(color,0,-depth,0,radius(depth)+thick*.151,thick,half,0,0,88,7)
 }
 const rimEnd=raised.n
 for(let i=0;i<40;i++){
   const a=tau*i/40
   for(let y of [.901,2.171]){
     const r=i%5?.022:.039
     raised.egg(i%5?gold:edge,...onBell(a,y),r,r,r,0,7)
   }
   if(i%5===0){
     raised.tube(gold,[onBell(a,.469),onBell(a,.589),onBell(a,.687)],.019,7,5,.026)
     raised.tube(0xc88836,[onBell(a+.387,1.04),onBell(a+.387,1.507),onBell(a+.387,2.005)],.013,8,5,.012)
   }
   if(i%2===0){
     const pts=Array.from({length:8},(_,j)=>onBell(a+(j/7-.5)*PI*.095,2.599-.099*sin(j*PI/7),.01))
     raised.tube(i%4?bronze:edge,pts,.012,9,4,.009)
   }
 }
 for(let i=0;i<4;i++){
   const a=half*i
   lotusSeal(raised,onBell,a,w.compact)
   for(let y of [1.136,1.899])for(let d of pair)castScroll(raised,onBell,a,y,d,w.compact)
 }
 const handleStart=raised.n
 // Single captive eye. The hanger is fixed to the beam, the eye turns on its axle.
 raised.ring(0xdb933a,0,0,0,.148,.044,0,0,0,36,8)
 raised.cyl(0xe9aa54,0,-.257,0,.162,.164,.083,0,24)
 raised.ring(edge,0,-.308,0,.164,.028,half,0,0,28)
 beastHandles(raised)
 hanger(raised)
 const tracer=raised.draw(moving,bellFinish(w,false,strike))
 tracer.name='Embossed lotus borders and suspension eye'
 // Far silhouettes use the same light response and rocking pivot.
 // The cast shoulder, handle, axle and ten reinforcement bands survive.
 tracer.geometry.hanger=[rimStart,rimEnd,handleStart]
 surfaceMesh.geometry.castingRows=rings.length-1
 return {surfaceMesh,tracer}
}

export function greatBell(w,shrine){
 const s=floorSite(w,sites[1]),{p,b,l,solid}=s;p.rotation.y=GATE.turn
 const moving=group(p,0,pinHeight,Z),clapper=group(moving,0,-pivot,0)
 const fixed=new Batch(),hammer=new Batch()
 moving.name='Bell bearing'
 const strike={value:new T.Vector2(0,0)}
 const castings=cast(w,moving,strike)
 striker(hammer,w.compact)
 hammer.draw(clapper,castings.tracer.material).name='Clapper'
 const bearing=group(p,0,pinHeight,Z)
 fixed.rod(gold,[0,0,-.241],[0,0,.241],.094,.094,0,22)
 for(let d of [-1,1]){
  fixed.box(0x986637,0,.218,d*.152,.191,.534,.076)
  pinCap(fixed,d)
  fixed.box(gold,0,.375,d*.177,.356,.116,.127)
  column(b,d*postX,1.824,Z,4.737,.186,true)
  b.rod(0x98522b,[d*postX,5.137,Z],[d*1.083,6.512,Z],.077,.094,WOOD)
  b.rod(edge,[d*postX,5.187,Z+.076],[d*1.083,6.537,Z+.076],.015,.019)
  lantern(s,d*2.914,5.646,Z,.921,true,beamHeight-.2)
  for(const e of pair){
     const map=(u,v,h)=>[d*(postX-.167-u*.671),6.247-.814*v,Z+e*(.17+h)]
     fine(b,f=>{
       flourish(f,map,.031)
       lotusBoss(f,d*postX,6.111,Z+e*.206,.162,e===1?0:PI)
     })
     b.box(0xad6a37,d*2.19,6.381,Z+e*.23,.561,.127,.094)
  }
 }
 const axle=fixed.draw(bearing,castings.tracer.material);axle.name='Bronze bearings'
 b.box(0x9f492b,0,beamHeight,Z,6.275,.431,.487,WOOD)
 b.plane(0xffda93,0,beamHeight,Z+.247,5.962,.293,GOLD,0,0,0,4,1)
 for(let y of [beamHeight-.18,beamHeight+.18])b.box(0xbd7c32,0,y,Z+.024,6.361,.034,.457)
 medallion(b,0,1.842,Z,1.833,0,true)
 for(let j=0;j<3;j++)l.ring(j===0?soft:0xffc07e,0,1.85,Z,1.617+j*.092,.009,half,0,0,88,5)
 const peal=group(p,0,4.539,Z-1.709)
 const wave=new Batch()
 for(let i=0;i<2;i++)wave.ring(i?soft:gold,0,0,0,1.545+i*.072,.014,0,0,0,90,5)
 for(let i=0;i<36;i++){
    const a=tau*i/36,R=i%3===0?1.819:1.707
    wave.rod(edge,[sin(a)*1.617,cos(a)*1.617,0],[sin(a)*R,cos(a)*R,0],i%3===0?.032:.014,.003)
 }
 const halo=wave.draw(peal,w.pal.light)
 const echo=meshEcho(w,p),previousEcho=echo.clone()
 previousEcho.material=echo.material.clone()
 previousEcho.visible=false;p.add(previousEcho)
 const light=glow(p,w.maps.glow,0xfec156,0,4.616,Z-.866,5.451,.55)
 function ring(mesh,age){
   const u=clamp(age*.491)
   mesh.visible=u>0&&u<1
   if(mesh.visible){mesh.material.opacity=.714*sin(PI*u)**.84;mesh.scale.setScalar(.279+1.51*(1-(1-u)**1.73))}
 }
 function swing(age,hz){
   return sin(age*hz)*Math.exp(-.596*age)*(1-smooth(age,6.89,8.91))
 }
 function animate(dt,pulse,prev=100,clock=dt){
  const age=Math.max(0,dt)
  // A second peal may arrive before the first has died away. Crossfade
  // from the preceding oscillator so both joints stay continuous at impact.
  const release=prev<8.91?smooth(age,0,.281):1
  const pendulum=hz=>lerp(swing(prev,hz),swing(age,hz),release)
  moving.rotation.z=.164*pendulum(3.263)
  clapper.rotation.z=-.425*pendulum(4.012)
  peal.rotation.z=clock*.094
  strike.value.set(Math.min(age,2)*1.308,pulse)
  light.material.opacity=.225+.387*pulse
  ring(echo,age)
  ring(previousEcho,prev)
 }
 const node=shrine(w,1,p,0,4.561,Z,0xffb95a,(state,t,dt,pulse)=>animate(dt,pulse,t-(state.previousStrike??-100),t))
 node.circle.visible=false
 const idx=w.blocks.length
 // The flight envelope includes the bottom rim at full deflection, not just a static cylinder.
 solid(0,1.81,Z,1.732,4.572,1.204,true,1.404)
 w.blocks.at(-1).walkBerth=.378
 solid(0,6.294,Z,3.214,.59,.38)
 for(let d of [-1,1]){
    solid(d*postX,1.82,Z,.289,4.712,.287)
    solid(d*2.914,4.771,Z,.344,1.721,.36,true)
    solid(d*1.876,5.051,Z,.469,1.492,.264)
 }
 for(let item of w.blocks.slice(idx)){item.rotate=true;item.bell=true}
 s.finish()
 w.relics.push({at:node.pos,nodes:[moving,bearing]})
 if(__DEBUG__)w.bellProps={moving,clapper,peal,halo,echo,bearing,axle,p,castings,animate,postX,pinHeight,beamHeight}
}
function meshEcho(w,p){
 const m=new Batch()
 for(let j=0;j<3;j++)m.ring(j===1?0xf0b663:0xffdf93,0,.002*j,0,1-j*.09,j?.006:.012,half,0,0,96)
 for(let j=0;j<48;j++){
   const a=tau*j/48
   m.rod(0xffe4ab,[.827*sin(a),0,.827*cos(a)],[.91*sin(a),0,.91*cos(a)],.012,.001,0,4)
 }
 const mat=new T.MeshBasicMaterial({color:WHITE,vertexColors:true,side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,opacity:.61,depthWrite:false})
 const o=m.draw(p,mat);o.position.set(0,1.881,Z);o.visible=false;return o
}
