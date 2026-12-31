// The shrine below the rear steps. The shells, scales, fins, coral and the
// hinge are meshes. The fish has a spine wave independent of its guiding path.
import {T,PI,half,tau,sin,cos,max,min,hypot,pow,sqrt,abs,clamp,lerp,smooth,tint,rng,col,vec,group,mesh,surface,Batch,lit,flat,glow,STONE,GLAZE,GOLD,WHITE} from './base'
import {pair,weld,turn,flourish,leafRelief,wire,gilt,bronze} from './craft'
import {tideChamber} from './tide'
import {point} from './interest'
import {bed} from './basin'
import {brocadeGlaze} from './brocadewake'
import {scaledCarp} from './silverscale'

const shellZ=-7.761,gemZ=-7.331
const porcelain=0xf6f3ce,foam=0x8ffeee,peony=0xff9871,amber=0xf9c04f
function shell(parent,w,top){
 const b=new Batch()
 const at=(u,v,inside,d=0)=>{
   let a=(u-.5)*2.891
   let flute=cos(u*tau*14)
   const lobes=1+.027*flute*v+.049*cos(2*a)
   const x=sin(a)*v*.746*lobes,z=cos(a)*v*.78*lobes
   const factor=(1.-.318*(a/1.445)**2)
   const bell=(.205*sin(PI*v)**.72+.021*v*(1-v))*factor
   const y=(top?1:-1)*(bell+.025*v+(inside?-.013:.015)+(.014*v+.019*sin(PI*v))*flute+d)
   return [x,y,z]
 }
 for(let side of [false,true]){
   b.add(surface(84,18,(u,v)=>{
     const edge=smooth(v,.812,1),g=sin(u*tau*14+1.572),n=sin(11*v+u*4.42)
     let c=col(side?0x88dcd4:0xd68e84).lerp(col(side?0xffdec6:0xffe9bb),.44+.313*n+.22*g)
     c=c.multiplyScalar(.974+.172*g).lerp(col(side?0xf6ba91:0xea884f),.72*edge)
     return [...at(u,v,side),u,v,c]
   },top!==side),WHITE,GLAZE)
 }
 b.add(surface(84,1,(u,v)=>[...at(u,1,!!v),u,v,v?wire:gilt],top),WHITE)
 for(let i=0;i<=14;i++){
   const u=i/14
   b.tube(i%2?0xffca8a:0xffebb4,Array.from({length:11},(_,k)=>at(u,.039+.96*k/10,false,.002)),.013,12,5,.004)
   if(i>0&&i<14)b.egg(foam,...at(u,.926,true,-.009),.018,.012,.018,0,8)
 }
 for(let d of pair){
   const side=d>0?1:0
   // Solid selvage where the two fluted layers meet the pivot.
   b.add(surface(18,1,(u,v)=>[...at(side,u,!!v),u,v,v?gilt:peony],top!==!!side),WHITE)
   b.tube(wire,Array.from({length:12},(_,k)=>at(side,k/11,true,.013)),.021,16,7,.014)
   const s=top?1:-1
   b.add(surface(13,7,(u,v)=>{
      const [x,y,z]=at(side,.066+u*.574,true,.009),f=sin(PI*u)
      return [lerp(x,d*(.039+.246*u),v),lerp(y,s*(.022+.059*f),v),lerp(z,.006,v)-.041*f*sin(v*PI),u,v,
         col(0x469c99).lerp(col(0xffc677),v*.876)]
   },top===!!side),WHITE)
   b.tube(amber,[[d*.053,0,0],[d*.166,s*.079,.015],[d*.324,s*.145,.029],at(side,.686,true,.016)],.02,19,8,.009)
   if(!top){
     // The lower valve carries the axle. The upper half rotates about its centre.
     const p=x=>[x*d,0,0]
     b.rod(bronze,p(0),p(.287),.043,.043,0,16)
     for(let k of [.074,.132,.244,.275])b.rod(k===.244?0x17726b:gilt,p(k-.012),p(k+.006),.052,.052,GLAZE,18)
     b.egg(gilt,d*.288,0,0,.036,.061,.061,GLAZE,16)
     b.egg(foam,d*.313,0,0,.021,.04,.04,0,14)
   }else b.rod(0x32736f,[d*.145,0,0],[d*.229,0,0],.051,.051,GLAZE,18)
 }
 b.tube(gilt,Array.from({length:85},(_,k)=>at(k/84,1,true,.011)),.016,97,5,.016)
 const o=b.draw(parent,w.pal.arch)
 o.name=top?'珠母 · 上瓣':'珠母 · 下瓣'
 o.position.set(0,-2.143,shellZ)
 return o
}
function coral(f,x,y,z,h,seed){
 const r=rng(seed)
 function branch(o,a,l,k,depth){
   const e=[o[0]+sin(a)*l,o[1]+cos(a)*l,o[2]+r(-.141,.141)*l]
   const m=[lerp(o[0],e[0],.48)+r(-.082,.084)*l,lerp(o[1],e[1],.58),lerp(o[2],e[2],.44)]
   f.tube([0xfdbd8d,0xff8b6c,0xcd574c,0x994546][depth],[o,m,e],k,4,5,k*.736)
   if(depth){
     branch(e,a*.643+r(-.457,.452),l*r(.651,.94),k*.803,depth-1)
     branch(m,a*.48+(r()>.5?1:-1)*r(.63,.96),l*r(.628,.898),k*.698,depth-1)
   }else f.egg(0xffd1ab,...e,k*.904,k*1.538,k*.92,0,6)
 }
 for(let i=-2;i<=2;i++)branch([x,y,z],i*.458,h*r(.346,.475),h*.046,3)
}

export function dreamKoi(parent,w){
 const m=brocadeGlaze(w,w.time,true),o=mesh(parent,scaledCarp(4,0),m)
 // Keep the original animation axes, true dimensions and approach path.
 const size=1.856
 o.geometry.scale(size,size,size)
 o.geometry.boundingSphere.radius+=.237
 m.userData.scale=size
 glow(o,w.maps.glow,0xf7a33a,0,.041,0,1.21,.079)
 o.name='金鳞 · 引路'
 return o
}
export function sunkenPalace(w,s){
 const {p,b,solid}=s,f=b.detail
 const base=group(p)
 base.name='沉珠窟'
 const Z=-7.46
 // Bronze iris behind the clam, half buried in the stone.
 for(let i=0;i<23;i++){
   const a=(i-11)*PI/22,mid=[1.226*sin(a),-1.827+1.226*cos(a),-7.989]
   b.box(i%2?0x407675:0x346466,...mid,.163,.223,.271,STONE,0,0,-a)
   f.box(gilt,mid[0],mid[1],mid[2]+.143,.031,.169,.012,0,0,0,-a)
   if(i%3===2){
     f.box(0xffca6d,1.451*sin(a),-1.827+1.451*cos(a),-7.965,.153,.156,.097,0,0,0,.785-a)
     f.egg(foam,1.451*sin(a),-1.827+1.451*cos(a),-7.893,.044,.054,.041,0,9)
   }
 }
 for(let r of [1.087,1.343]){
   b.tube(gilt,Array.from({length:31},(_,i)=>[sin((i-15)*PI/30)*r,-1.827+cos((i-15)*PI/30)*r,-7.869]),.023,37,7,.023)
 }
 for(let d of pair){
   const x=d*1.219
   turn(b,x,-2.886,-7.982,[[0,.242,0x346554],[.64,.212,0x347674],[.76,.143,gilt],[.79,.123,foam],[1.019,.142,0x356963],[1.103,.187,gilt]],10)
   if(d>0)coral(f,d*.912,-2.98,-7.526,.741,d+127)
   if(d>0)coral(f,d*1.72,-2.996,-7.305,.557,d+144)
   coral(f,d*2.913,-2.761,-6.604,.867,d+161)
 }
 const altar=group(base),platform=new Batch()
 altar.name='鲛珠台 · 活轨'
 turn(platform,0,-3.131,Z,[[.002,0,0x15383b],[.002,.686,0x234d52],[.231,.71,0x477067],[.288,.678,gilt],[.327,.636,0x477067],
    [.426,.489,0x234747],[.508,.31,bronze],[.579,.284,gilt],[.646,.409,0x337374],[.732,.436,gilt],[.763,.427,wire],[.767,0,0x224854]],36)
 for(let [y,r,t,c] of [[.029,.693,.018,bronze],[.055,.698,.009,wire],[.214,.71,.013,gilt],[.322,.65,.013,wire],[.488,.358,.011,gilt]]){
    platform.ring(c,0,-3.131+y,Z,r,t,half,0,0,56,7)
 }
 for(let i=0;i<18;i++){
    const a=tau*(i+.5)/18
    platform.frame(0,-3.131,Z,a,()=>{
       const P=(x,y,h=0)=>[x,y,.692+y*.091-x*x*.712+h]
       const pts=Array.from({length:12},(_,i)=>P(-.123+.246*i/11,.096+.088*sin(PI*i/11)))
       platform.tube(gilt,pts,.008,13,6,.008)
       for(let d of pair){
          leafRelief(platform,P,[d*.083,.098],[d*.016,.145],.019,[gilt,bronze,wire],.012*d,5,.011)
          leafRelief(platform,P,[d*.061,.186],[d*.12,.135],.012,[0x478687,0x234746,0x8deed9],-.011*d,5,.012)
       }
       platform.egg(foam,0,.115,.702,.019,.027,.015,0,8)
    })
 }
 for(let i=0;i<14;i++){
   const a=tau*i/14
   platform.egg(i%2?0x4d968e:0x43968c,sin(a)*.463,-2.448,Z+cos(a)*.463,.098,.046,.224,GLAZE,10,-.293,a)
   platform.egg(amber,sin(a)*.583,-2.39,Z+cos(a)*.583,.032,.028,.062,0,8,-.193,a)
 }
 platform.draw(altar,w.pal.arch)
 solid(0,-3.24,Z,.619,1.192,.467,true)
 const wall=w.blocks.at(-1);wall.mobile=true
 tideChamber(w,s,altar,wall)
 shell(altar,w,false)
 const lid=shell(altar,w,true),pearl=group(p),tmp=new Batch()
 tmp.egg(0xfff5a9,0,0,0,.136,.136,.136,0,22)
 tmp.draw(pearl,lit(WHITE,{emissive:0xe5bf73,vertexColors:true,shininess:125,specular:0xffffeb}))
 for(let d of pair){
   const hoop=new Batch()
   hoop.ring(d>0?wire:foam,0,0,0,d>0?.185:.212,.006,half-.172*d,.044,d*.621,38,6)
   hoop.draw(pearl,w.pal.light)
 }
 const halo=glow(pearl,w.maps.glow,0xffca6e,0,0,0,1.241,.91)
 const pearlAt=vec(0,-1.419,gemZ)
 const koi=dreamKoi(base,w)
 const home=vec(),ahead=vec()
 const pool=w.lakes.find(o=>o.id===2)
 const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshPhongMaterial({color:0xa1f3e3,shininess:97,specular:0xe4fffd,opacity:.35,transparent:true,depthWrite:false}),w.compact?36:78)
 const foamDot=new T.Object3D()
 base.add(bubbles);bubbles.frustumCulled=false
 // A submerged route from the stair landing, through the surface and into
 // the lotus. The return trip stays in the world; changing view does not reset it.
 const returnPath=new T.CatmullRomCurve3([pearlAt.clone(),vec(.041,-.475,-6.701),vec(.326,.699,-6.032),vec(.805,2.497,-4.38),vec(.44,2.914,-2.77),vec(0,2.162,-1.316)])
 const invitation=new T.CatmullRomCurve3([vec(3.781,-.247,3.026),vec(3.726,.137,3.89),vec(4.297,1.88,2.471),
    vec(4.541,2.953,.647),vec(4.718,3.194,-1.281),vec(4.355,2.827,-3.436),vec(3.119,1.084,-4.467),vec(1.874,.013,-5.366),
    vec(.619,-.574,-6.027),vec(-.418,-.831,-6.38)])
 // Two open-water runs joined by high arcs across the three railings.
 const orbit=new T.CatmullRomCurve3([
   vec(0,-.527,-6.051),vec(2.052,.082,-5.364),vec(3.436,1.017,-4.61),vec(4.341,2.728,-3.49),
   vec(4.642,3.241,-1.282),vec(4.437,2.812,.912),vec(3.938,.734,2.658),vec(3.409,.604,3.424),
   vec(2.307,2.706,4.127),vec(0,3.583,4.746),vec(-2.358,2.867,4.112),vec(-3.434,1.024,3.207),
   vec(-3.937,.557,2.601),vec(-4.524,2.875,.986),vec(-4.813,3.348,-1.126),vec(-4.53,2.851,-3.458),
   vec(-3.576,1.175,-4.448),vec(-2.143,.023,-5.512)
 ],true)
 const eye=vec(),depart=vec()
 const swim=(t,P,guide,since)=>{
   const a=t*.876
   const r=1.754+sin(t*.781)*.277
   P.set(sin(a)*r,-.874+sin(t*1.732)*.239,-6.429+cos(a)*.349)
   if(guide<6.81)P.lerp(invitation.getPointAt(clamp(guide/6.41)),1-smooth(guide,5.341,6.81))
   if(since>=0){
      // Rejoin the circuit at its nearest end, without teleporting on pickup.
      orbit.getPointAt((max(0,since-.864)/12.831)%1,depart)
      P.lerp(depart,smooth(since,.041,1.557))
   }
   // Leave enough space for someone stooping to look into the shell.
   const gap=P.distanceTo(eye)
   if(gap<1.534){
      const down=P.y<0&&(P.z> -7&&P.z< -5.746)
      const side=down?1-smooth(eye.y,-1.7,-.21):1
      const u=1-smooth(gap,.36,1.534)
      P.y+=u*(.128+side*.735)
      P.z+=u*(1-side)*.538
   }
   return P
 }
 point(s,'clam',[0,-1.544,gemZ],'拾取鲛珠','Take the pearl',(realm,j)=>{
   if(!realm.has('shoal'))return realm.trace('circle')
   if(realm.elapsed('shoal')<1.14)return
   realm.obtain('dew')
   j.wake(2)
 },{range:2.63,weight:.275,facing:-.37,when:(realm,j)=>!j.saved.has(2)&&j.depth>1.31,through:false})
 w.actors.push(({pos,t})=>{
   const j=w.journey,r=w.realm
   const owned=j.saved.has(2),called=r?.has('shoal')||owned
   const since=owned?r?.elapsed('dew')??20:0
   base.visible=pos.distanceToSquared(p.position)<33**2
   pearl.visible=base.visible&&!owned||owned&&since<2.937
   if(!base.visible&&!pearl.visible)return
   const open=called?owned?1:smooth(r.elapsed('shoal'),.163,1.31):.05
   lid.rotation.x=-.044-open*1.269+.039*sin(t*1.146)
   if(owned){
     returnPath.getPointAt(smooth(since,0,2.926),pearl.position)
     pearl.scale.setScalar(1-smooth(since,2.544,2.926))
   }else{
     pearl.position.copy(pearlAt)
     pearl.position.y=-2.151+open*(.75+.069*sin(t*2.994))
     pearl.scale.setScalar(.683+open*.317)
   }
   pearl.rotation.y=t;pearl.rotation.z=sin(t*.91)*.3
   halo.material.opacity=.548+open*.349+sin(3.722*t)*.121
   koi.visible=called
   if(called){
     const guide=r?.elapsed('shoal')??20
     eye.copy(pos).sub(p.position)
     swim(t,home,guide,owned?since:-1);swim(t+.07,ahead,guide+.07,owned?since+.07:-1)
     koi.position.copy(home)
     koi.lookAt(p.localToWorld(ahead))
     koi.rotateZ(-.078*sin(t*2.21));koi.scale.setScalar(owned?.874:.673*smooth(guide,.165,1.147))
   }
   for(let i=0;i<bubbles.count;i++){
     const f=(i*.5915+t*(.136+.018*(i%7)))%1
     const a=i*2.37
     foamDot.position.set(sin(a)*(i%3===0?2.623:.877)+.121*sin(i+f*6.8),-2.863+f*2.948,-6.677+.91*cos(a)+.153*cos(a+f*4.6))
     foamDot.scale.setScalar((.007+.004*(i%5))*sin(f*PI)**.39)
     foamDot.updateMatrix();bubbles.setMatrixAt(i,foamDot.matrix)
   }
   bubbles.instanceMatrix.needsUpdate=true
 })
 if(__DEBUG__)w.grotto={base,pearl,lid,koi}
}
