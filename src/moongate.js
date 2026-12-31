import {T,PI,half,tau,abs,cos,sin,hypot,min,max,sqrt,smooth,lerp,vec,col,rng,surface,group,mesh,glow,lit,flat,Batch,WHITE} from './base'
import {sweep,plume,X,Y} from './carving'
import {turn,gilt,teal,malachite,wire,bronze,pair,leafRelief,flourish} from './craft'
import {moonTree} from './osmanthus'
import {pendants} from './moonchimes'
import {lunarJade} from './jadedisk'
import {moonCasting} from './mooncast'
import {height,angle,moonSteps} from './moonstep'
const flame=0xdb3626,ice=0x81ffed,pearl=0xffecd3,ink=0x0d3840
function bronzeBell(b,x,y,z,h){
 b.frame(x,y,z,0,()=>{
    turn(b,0,0,0,[[-.843,.172,ink],[-.843,.224,wire],[-.791,.229,gilt],[-.723,.174,bronze],[-.626,.168,teal],
      [-.562,.169,gilt],[-.471,.163,ink],[-.366,.154,gilt],[-.297,.083,bronze],[-.292,0,wire]],13)
    b.ring(gilt,0,-.191,0,.116,.026,0,0,0,14,6)
    b.rod(bronze,[0,-.78,0],[0,-1.081,0],.021,.019,0,5)
    b.egg(0xffaf41,0,-.904,0,.079,.082,.077,0,9)
    b.egg(ice,0,-1.102,0,.051,.078,.051,0,8)
    for(let i=0;i<6;i++){
      const a=tau*i/6,r=.032
      b.tube(i%2?0xff5034:0xb8211e,[[0,-1.13,0],[r*cos(a),-1.316,r*sin(a)],[.027+r*cos(a),-1.724,.073+r*sin(a)]],.016,5,4,.013)
    }
 },h)
}
function gateway(){
 const base=new Batch(),light=new Batch()
 base.ring(teal,0,0,0,5.267,.086,0,0,0,96,7)
 for(let d of pair){
   base.ring(gilt,0,0,.045*d,5.213,.021,0,0,0,96,5)
   base.ring(wire,0,0,.054*d,5.306,.017,0,0,0,96,5)
 }
 light.ring(wire,0,0,0,5.099,.031,0,0,0,96,5)
 light.ring(ice,0,0,0,5.534,.019,0,0,0,96,4)
 for(let i=0;i<24;i++){
   const a=tau*i/24,x=sin(a),y=cos(a)
   base.box(gilt,x*5.423,y*5.423,0,.16,.128,.103,0,0,0,.787-a)
   if(i%3)continue
   light.egg(ice,x*5.486,y*5.486,0,.126,.126,.126,0,8)
   for(let d of pair){
     flourish(base,(u,v,h)=>[(5.263+v*1.331)*x+d*u*1.142*y,(5.263+v*1.331)*y-d*u*1.142*x,h],.042)
   }
 }
 for(let d of pair){
   for(let e of pair){
      const map=(x,y,h)=>[d*x,y,e*h]
      leafRelief(base,map,[.005,5.442],[1.374,6.329],.242,[gilt,ink,wire],.093,14,.137)
      leafRelief(base,map,[.055,5.483],[.493,6.62],.178,[gilt,bronze,pearl],.079,12,.183)
   }
   const arc=[0,.176,.489,.713,1].map(u=>[d*(5.314+u*2.201),.65*sin(7*u)-.143*u,.055+u*.247])
   plume(base,arc,.143,[0x8c151a,0xf24a24,flame,0xffaf51],Y,.73,19,.263,8)
   const arc2=arc.map(([x,y,z],i)=>[x,y-.229-.236*i,z+.054])
   sweep(base,arc2,[.056,.112,.086,.046,.003],[bronze,rimColor,gilt,wire],.276,6,15,Y,.361)
   bronzeBell(base,d*5.583,-.015,.119,1.194)
 }
 light.egg(0xffae4b,0,5.521,0,.356,.43,.194,0,12)
 return [base.geo(),light.geo()]
}
const rimColor=0xffba6b
export function windGates(w,path){
 const [geo,shine]=gateway()
 const near=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:54,specular:0x89633b})
 const moon=flat(WHITE,{side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false,opacity:.915})
 const preview=flat(0x71ede8,{transparent:true,opacity:.512,depthWrite:false,side:T.DoubleSide})
 const trace=new T.TorusGeometry(5.167,.045,4,81)
 const gates=path.map((pos,i)=>{
   const o=group(w.scene);o.position.copy(pos)
   const dir=path[min(i+1,path.length-1)].clone().sub(path[max(0,i-1)]).normalize()
   o.lookAt(pos.clone().add(dir))
   const body=mesh(o,geo,near),ornament=mesh(o,shine,moon),future=mesh(o,trace,preview)
   const halo=glow(o,w.maps.glow,0xffb23f,0,5.546,0,2.153,.876)
   o.visible=false;o.name='引月铃 · '+(i+1)
   return {o,pos,dir,body,ornament,future,halo,t:-1e4}
 })
 const thread=new T.InstancedMesh(new T.OctahedronGeometry(1),flat(0xffdb84,{transparent:true,opacity:.877,depthWrite:false}),21)
 const ball=new T.InstancedMesh(new T.OctahedronGeometry(1),flat(0xfdf6a6),56)
 thread.frustumCulled=ball.frustumCulled=false;w.scene.add(thread,ball)
 const dummy=new T.Object3D()
 function sync(race,t){
   let count=0
   thread.visible=!!race;ball.visible=false
   if(!race){for(let g of gates)g.o.visible=false;return}
   for(let i=0;i<gates.length;i++){
      const g=gates[i],next=i-race.step,dt=t-g.t
      const now=next===0,trail=next===-1&&dt<.747
      g.o.visible=now||trail||next===1||next===2
      if(!g.o.visible)continue
      g.body.visible=now;g.halo.visible=now;g.ornament.visible=now||trail;g.future.visible=next>0
      g.o.scale.setScalar(trail?1+smooth(dt,0,.764)*.332:now?.871+.129*smooth(t-race.tick,0,.373):1)
      g.halo.material.opacity=.636+.291*sin(t*4)
      if(trail){
        const f=dt/.747
        ball.visible=true
        for(let k=0;k<56;k++){
          const a=k*2.39,r=4.95+f*(1.15+sin(k)*1.774)
          dummy.position.set(r*cos(a),r*sin(a)-f*f*1.5,(sin(k*1.1)*2.33+.1)*f).applyQuaternion(g.o.quaternion).add(g.pos)
          dummy.scale.setScalar(.098*(1-f));dummy.rotation.set(3*k,t*3,0);dummy.updateMatrix();ball.setMatrixAt(k,dummy.matrix)
        }
        ball.instanceMatrix.needsUpdate=true
      }
   }
   const A=race.step?gates[race.step-1].pos:race.launch,B=gates[race.step]?.pos||race.finish
   for(let i=0;i<21;i++){
      let f=((i+t*3.117)%21)/21
      dummy.position.lerpVectors(A,B,f)
      dummy.position.y-=.776+.061*sin(t*4+i)
      dummy.rotation.set(t,i*4,0)
      dummy.scale.setScalar((.037+.044*sin(f*PI))*(i%3===0?1:.597))
      dummy.updateMatrix();thread.setMatrixAt(count++,dummy.matrix)
   }
   thread.count=count;thread.instanceMatrix.needsUpdate=true
 }
 return {gates,sync}
}

// A small moon altar. The curved horns are chased bronze, with cut-outs in
// the casting. Anchored through the summit's varying rock height.
export const shrine=vec(18.767,height,127.415)
export function crescent(w){
 const o=group(w.scene,...shrine.toArray())
 o.name='月轮台';o.rotation.y=angle
 moonSteps(w,o)
 const energy={value:0}
 const base=moonCasting(w,o,energy)
 const drawMoon=lunarJade(w,o,energy)
 const ring=pendants(w,o,energy)
 const bloom=moonTree(o,w)
 w.actors.push(({t,pos})=>{
   o.visible=pos.distanceToSquared(shrine)<156**2
   if(!o.visible)return
   const age=w.realm?.has('moon')?w.realm.elapsed('moon'):-10
   const a=energy.value=smooth(age,.019,1.482)
   drawMoon(t,a,age);ring(t,age);bloom(t,age,a,pos)
 })
 return o
}
