import {T,PI,tau,half,sin,cos,abs,clamp,lerp,smooth,vec,col,group,surface,tint,lit,glow,Batch,WHITE,WOOD,GOLD} from './base'
import {glaze} from './carving'
import {floorSite,medallion,column,lantern} from './timber'
import {sites,GATE} from './places'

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
function cast(w,moving,metal){
 const rings=[...wall,...inner],drum=new Batch(),raised=new Batch(),litMarks=new Batch()
 drum.add(surface(104,rings.length-1,(u,v,i,j)=>{
   const [dep,r]=rings[j],a=u*tau,dark=j>=wall.length+2
   let pigment=dark?0x412a29:dep>2.714?0xb17537:dep<.724?0xbd8748:dep>2.01?0x82603d:0x704735
   let hue=col(pigment).lerp(col(0x235653),(dark?0:.132)*(.956+.609*cos(a*11+dep*.681)))
   return [r*sin(a),-dep,r*cos(a),u,dep,hue]
 },true),WHITE)
 const mat=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:34,specular:0x693e21})
 mat.customProgramCacheKey=()=> 'bronze-casting'
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 bellUv;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbellUv=uv;')
  s.uniforms.ornament={value:w.maps.lacquer}
  s.fragmentShader='varying vec2 bellUv;uniform sampler2D ornament;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    vec2 a=bellUv*vec2(8.,1.84);
    vec3 streak=texture2D(ornament,vec2(.011,.586)+fract(a)*vec2(.474,.389)).rgb;
    float copper=dot(streak,vec3(.65,.21,.14));
    float grain=fract(317.17*fract(dot(floor(bellUv*vec2(1900.,570.)),vec2(.7947,.4814))));
    diffuseColor.rgb*=.731+.66*sqrt(copper)+.156*grain;
    float band=1.-smoothstep(.045,.087,abs(bellUv.y-2.561));
    diffuseColor.rgb+=vec3(.366,.179,.037)*smoothstep(.157,.492,copper)*band;
   `)
   .replace('#include <opaque_fragment>',`
     float facing=max(dot(normalize(normal),normalize(vViewPosition)),0.);
     float aura=pow(1.-facing,3.);
     vec3 filmN=normalize((vec4(normal,0.)*viewMatrix).xyz);
     float litEdge=.047+pow(abs(filmN.x),7.)*.338+pow(max(0.,-filmN.z),6.)*.371;
     outgoingLight=outgoingLight*.71+diffuseColor.rgb*(.348+litEdge)+vec3(.166,.074,.033)*aura;
     #include <opaque_fragment>`)
 }
 const surfaceMesh=drum.draw(moving,mat)
 surfaceMesh.name='Hollow cast bronze'
 // Reinforcing ribs are integral to the tapered outer surface.
 for(let [depth,thick,color] of [[.402,.023,bronze],[.573,.019,edge],[.685,.031,gold],[.732,.014,soft],[.836,.014,edge],[.962,.024,gold],[1.038,.013,edge],[2.014,.016,gold],[2.07,.029,edge],[2.273,.019,gold],[2.368,.034,edge],[2.446,.018,gold],[2.677,.017,edge],[2.762,.042,gold],[2.848,.018,soft]]){
   raised.ring(color,0,-depth,0,radius(depth)+thick*.151,thick,half,0,0,88,7)
 }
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
   // Raised lotus panels follow the casting, including their centres and rims.
   for(let j=0;j<3;j++){
    const R=[.213,.296,.327][j]
    const curve=Array.from({length:45},(_,k)=>onBell(a+R*sin(k*tau/44),1.512-R*cos(k*tau/44),.018))
    raised.tube(j===0?bronze:gold,curve,j===2?.012:.019,52,6)
   }
   for(let k=0;k<8;k++){
    let f=k*PI/4
    const point=(q,v)=>{
      let r=.036+.226*v,b=f+(.245*sin(PI*v)+.061)*q
      return onBell(a+r*sin(b),1.514-r*cos(b),.026+.024*sin(PI*v)*(1.061-q*q))
    }
    raised.add(surface(5,6,(u,v)=>[...point(u*2-1,v),u,v,tint(k%2?patina:bronze,.616+v*.665)]),WHITE)
    for(let d of [-1,1])raised.tube(soft,Array.from({length:8},(_,m)=>point(d,m/7)),.011,8,4,.005)
   }
   raised.egg(0xd29541,...onBell(a,1.513,.059),.098,.099,.099,0,12)
   litMarks.egg(0xffb854,...onBell(a,1.513,.137),.039,.039,.038,0,8)
   for(let y of [1.136,1.864])for(let d of [-1,1]){
    let q=[[.023,.045],[.072,-.023],[.138,-.056],[.217,-.048],[.308,.005],[.294,.078],[.23,.087],[.216,.029]]
    raised.tube(gold,q.map(([j,h])=>onBell(a+j*d,y+h*(y<1.5?1:-1),.016)),.014,15,5,.009)
   }
   for(let j=-1;j<=1;j++)for(let k=0;k<4;k++){
     const y=1.183+k*.217
     raised.egg(0xc78e40,...onBell(a+PI*.25+j*.203,y),.052,.053,.052,0,8)
   }
 }
 // Single captive eye. The hanger is fixed to the beam, the eye turns on its axle.
 raised.ring(0xdb933a,0,0,0,.148,.044,0,0,0,36,8)
 raised.cyl(0xe9aa54,0,-.257,0,.162,.164,.083,0,24)
 raised.ring(edge,0,-.308,0,.164,.028,half,0,0,28)
 for(let d of [-1,1]){
  raised.tube(gold,[[0,-.174,0],[d*.112,-.221,0],[d*.261,-.184,0],[d*.348,-.258,0],[d*.379,-.417,0]],.045,14,7,.066)
 }
 const tracer=raised.draw(moving,metal)
 tracer.name='Embossed lotus borders and suspension eye'
 litMarks.draw(moving,w.pal.light)
 return {surfaceMesh,tracer}
}

export function greatBell(w,shrine){
 const s=floorSite(w,sites[1]),{p,b,l,solid}=s;p.rotation.y=GATE.turn
 const moving=group(p,0,pinHeight,Z),clapper=group(moving,0,-.541,0)
 const metal=glaze(w,1),fixed=new Batch(),hammer=new Batch()
 moving.name='Bell bearing'
 const castings=cast(w,moving,metal)
 hammer.cyl(0x733c1d,0,-.922,0,.031,1.841,.023,0,12)
 hammer.egg(0x9c5723,0,-1.958,0,.149,.244,.149,0,20)
 hammer.ring(edge,0,-1.964,0,.138,.026,half)
 hammer.draw(clapper,metal).name='Clapper'
 const bearing=group(p,0,pinHeight,Z)
 fixed.rod(gold,[0,0,-.241],[0,0,.241],.094,.094,0,22)
 for(let d of [-1,1]){
  fixed.box(0x986637,0,.218,d*.152,.191,.534,.076)
  fixed.egg(edge,0,0,d*.214,.143,.143,.046,0,15)
  fixed.ring(0xd4aa67,0,0,d*.237,.135,.016,0,0,0,28,6)
  fixed.box(gold,0,.375,d*.177,.356,.116,.127)
  column(b,d*postX,1.824,Z,4.737,.186,true)
  b.rod(0x98522b,[d*postX,5.137,Z],[d*1.083,6.512,Z],.077,.094,WOOD)
  b.rod(edge,[d*postX,5.187,Z+.076],[d*1.083,6.537,Z+.076],.015,.019)
  lantern(s,d*2.914,5.646,Z,.921)
 }
 const axle=fixed.draw(bearing,metal);axle.name='Bronze bearings'
 b.box(0x9f492b,0,beamHeight,Z,6.275,.431,.487,WOOD)
 b.plane(0xffda93,0,beamHeight,Z+.247,5.962,.293,GOLD,0,0,0,4,1)
 for(let y of [beamHeight-.18,beamHeight+.18])b.box(0xbd7c32,0,y,Z+.024,6.361,.034,.457)
 medallion(b,0,1.842,Z,1.833,0,true)
 for(let j=0;j<3;j++)l.ring(j===0?soft:0xffc07e,0,1.85,Z,1.847+j*.107,.009,half,0,0,72,5)
 const peal=group(p,0,4.539,Z-1.709)
 const wave=new Batch()
 for(let i=0;i<2;i++)wave.ring(i?soft:gold,0,0,0,1.545+i*.072,.014,0,0,0,90,5)
 for(let i=0;i<36;i++){
    const a=tau*i/36,R=i%3===0?1.819:1.707
    wave.rod(edge,[sin(a)*1.617,cos(a)*1.617,0],[sin(a)*R,cos(a)*R,0],i%3===0?.032:.014,.003)
 }
 const halo=wave.draw(peal,w.pal.light)
 const echo=meshEcho(w,p)
 const light=glow(p,w.maps.glow,0xfec156,0,4.616,Z-.866,5.451,.55)
 function animate(dt,pulse){
  const age=Math.max(0,dt),decay=Math.exp(-.596*age)*(1-smooth(age,6.89,8.91))
  moving.rotation.z=.164*sin(age*3.263)*decay
  clapper.rotation.z=-.267*sin(age*4.012)*decay
  peal.rotation.z=age*.094
  light.material.opacity=.334+.47*pulse
  const u=clamp(age*.491)
  echo.visible=u>0&&u<1
  if(echo.visible){echo.material.opacity=.671*sin(PI*u)**.689;echo.scale.setScalar(1.636+u*2.67)}
 }
 const node=shrine(w,1,p,0,4.561,Z,0xffb95a,(state,t,dt,pulse)=>animate(dt,pulse))
 node.circle.visible=false
 const idx=w.blocks.length
 // The flight envelope includes the bottom rim at full deflection, not just a static cylinder.
 solid(0,1.81,Z,1.732,4.572,1.204,true,1.404)
 solid(0,6.294,Z,3.214,.59,.38)
 for(let d of [-1,1]){
    solid(d*postX,1.82,Z,.289,4.712,.287)
    solid(d*2.914,4.771,Z,.344,1.721,.36,true)
    solid(d*1.876,5.051,Z,.469,1.492,.264)
 }
 for(let item of w.blocks.slice(idx)){item.rotate=true;item.bell=true}
 s.finish()
 if(__DEBUG__)w.bellProps={moving,clapper,peal,halo,echo,bearing,axle,p,castings,animate,postX,pinHeight,beamHeight}
}
function meshEcho(w,p){
 const m=new Batch()
 m.ring(0xffdf93,0,0,0,1,.016,half,0,0,96)
 const mat=new T.MeshBasicMaterial({color:WHITE,vertexColors:true,side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,opacity:.61,depthWrite:false})
 const o=m.draw(p,mat);o.position.set(0,2.008,Z);o.visible=false;return o
}
