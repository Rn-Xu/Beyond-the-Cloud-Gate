// Each floor is built around a square well. The only surface in the well
// is a bronze-edged platform, shared by drawing, walking, and the sword.
import {T,PI,tau,half,abs,sin,cos,hypot,clamp,smooth,lerp,max,min,vec,group,mesh,lit,flat,glow,Batch,WOOD,STONE,WHITE} from './base'
import {gilt,bronze,wire,teal,malachite,pair,turn,leafRelief} from './craft'
import {point} from './interest'
import {skyPlate} from './skyplate'
import {silkLeaf,silkPose} from './driftleaf'
export const well=.879
const deep=0x1a3844,amber=0xffc34a,ice=0x81fcf6
function floatPlate(s,x,z){
 const {p,w}=s,b=new Batch(),l=new Batch(),o=group(p,x,0,z)
 o.name='步步生莲 · 回风台'
 b.box(malachite,0,-.129,0,1.705,.194,1.705,WOOD)
 for(let k=0;k<4;k++)b.frame(0,0,0,half*k,()=>{
    b.box(gilt,0,-.048,.806,1.711,.036,.102)
    b.box(bronze,0,-.137,.847,1.678,.085,.027)
    l.box(ice,0,-.137,.862,1.667,.021,.017)
    b.box(teal,0,-.034,.693,1.494,.017,.132)
    b.box(gilt,0,-.019,.742,1.438,.014,.014)
    b.box(gilt,.673,-.023,.674,.132,.044,.132,0,0,.785)
    l.box(amber,.674,.007,.674,.079,.014,.079,0,0,.785)
    for(let d of pair){
       b.box(gilt,d*.091,-.024,.774,.22,.048,.048,0,0,-d*.376)
       l.box(0xffe5a3,d*.077,.002,.751,.183,.014,.019,0,0,-d*.398)
    }
 })
 b.cyl(deep,0,-.037,0,.713,.056,.702,0,43)
 for(let r of [.434,.559,.683])b.ring(gilt,0,-.007,0,r,.012,half,0,0,53,5)
 l.ring(ice,0,.001,0,.644,.008,half,0,0,61,5)
 for(let k=0;k<16;k++)b.frame(0,0,0,k*tau/16,()=>{
   leafRelief(b,(a,h,r)=>[a,r,h],[0,.077],[0,k%2?.407:.537],k%2?.061:.092,k%2?[gilt,bronze,wire]:[0x135562,0x2f8586,ice],0,10,.023)
   b.egg(gilt,0,.002,.597,.016,.014,.026,0,6)
 })
 l.cyl(wire,0,.008,0,.111,.017,.113,0,12)
 b.ring(bronze,0,-.231,0,.57,.032,half,0,0,31,7)
 b.draw(o,w.pal.arch);l.draw(o,w.pal.light)
 const halo=glow(o,w.maps.glow,0x6deadd,0,.117,0,1.138,.41)
 return {o,halo}
}

export function lotusLift(s,X,Z,levels,key){
 const {p,w,b,solid,pad}=s
 // The ground storey is unbroken stone. Seat the whole disc on a low
 // bronze sill, including the backing and the mobile contact surface.
 levels[0]+=.078
 const {o,halo,response}=(key.startsWith('stars')||key==='hallW')?skyPlate(s,X,Z,key):floatPlate(s,X,Z)
 const temp=vec()
 let level=0,trip=null
 const lift={key,levels,X,Z,p,root:o}
 const by=s.data.y
 pad(X,levels[0],Z,.861,.861)
 const platform=w.floors.at(-1);platform.lift=key
 solid(X,levels[0]-.222,Z,.856,.173,.856)
 const box=w.blocks.at(-1);box.mobile=true
 const {g:petal,m:cloth}=silkLeaf(w,key),visitor=vec()
 const petals=new T.InstancedMesh(petal,cloth,19),q=new T.Object3D()
 petals.name='莲台 · 轻绢'
 petals.frustumCulled=false;petals.visible=false;o.add(petals)
 function put(y){
   o.position.y=y
   platform.y=by+y;box.y=by+y-.027;box.low=by+y-.216
 }
 put(levels[0])
 function move(j,to,occupant){
   trip={from:level,to,t:0,d:max(1.927,abs(levels[level]-levels[to])/(j.vr?1.097:1.82)),occupant}
   if(occupant){j.riding=lift;j.vel.set(0,0,0)}
   w.sound.event('summon')
 }
 function proximity(j){
   p.worldToLocal(temp.copy(j.pos))
   return max(abs(temp.x-X),abs(temp.z-Z))
 }
 lift.occupied=j=>proximity(j)<.568
 function update(pos,dt,jump){
   const j=w.journey
   if(jump){
      trip=null;level=0;put(levels[0]);petals.visible=false;return
   }
   if(!j||!trip||j.mode!=='play')return
   const a=trip
   // Stop for a rider flying into the shaft while calling the plate.
   if(!a.occupant&&proximity(j)<well+.238&&
      ((a.to<a.from&&temp.y<o.position.y+.183&&temp.y>o.position.y-.65)||
       (a.to>a.from&&temp.y>o.position.y&&temp.y<o.position.y+j.eyeH+.19))){
      if(!j.fly&&abs(temp.y-j.eyeH-o.position.y)<.273){a.occupant=true;j.riding=lift}
      else return
   }
   a.t+=dt
   const t=clamp(a.t/a.d)
   put(lerp(levels[a.from],levels[a.to],t*t*(3-2*t)))
   if(a.occupant&&j.riding===lift)pos.y=platform.y+j.eyeH
   if(t>=1){
      level=a.to;trip=null;petals.visible=false
      if(j.riding===lift)j.riding=null
      w.sound.event('stone',level)
      if(level>0)w.realm.obtain('loft-'+key+'-'+level)
      const name=level===0?'一层':level===1?'二层':'三层'
      if(a.occupant&&level===1&&key==='hallW'&&w.realm.kunMark&&!w.realm.guide&&!w.realm.has('annals')&&!w.realm.has('year')){
         w.realm.message('二楼 · 天门志','The chronicles','离开莲台，往殿中央走。翻开笔架旁的书卷。','Walk to the centre of the hall. Open the book beside the brushes.',5.137,['chronicle'])
         return
      }
      w.realm.message(a.occupant?'抵达'+name:'莲台已到',a.occupant?'Floor '+(level+1):'The lift is here',
        a.occupant?'迈出莲台探索。再回台上，可继续升降。':'站到莲花中央，再启动莲台。',
        a.occupant?'Step off to explore. Return to ride again.':'Stand on the lotus and interact to ride.',3.14)
   }
 }
 ;(w.movingParts??=[]).push({update})
 ;(w.lifts??=[]).push(lift)
 w.actors.push(({pos,t})=>{
   o.visible=p.position.distanceToSquared(pos)<76**2
   if(!o.visible)return
   if(response)response(t,trip,pos,level)
   else halo.material.opacity=(trip?.543:.244)+.114*sin(3.74*t)
   petals.visible=!!trip
   if(!trip)return
   o.worldToLocal(visitor.copy(pos))
   for(let i=0;i<petals.count;i++){
      silkPose(q,trip.t,trip.d,trip.from<trip.to,i,visitor)
      petals.setMatrixAt(i,q.matrix)
   }
   petals.instanceMatrix.needsUpdate=true
 })
 for(let i=0;i<levels.length;i++){
    const from=levels[i],to=(i+1)%levels.length
    const label=to===0?'乘莲台回一层':to===1?'乘莲台上二层':'乘莲台上三层'
    // The call lip is part of the floor. The four sides remain accessible.
    for(let f=0;f<4;f++){
       b.frame(X,from,Z,f*half,()=>{
          b.box(0x452a2b,0,i===0?-.028:0,.921,1.913,i===0?.131:.073,.113,WOOD)
          b.box(gilt,0,.036,.924,1.884,.012,.077)
          for(let d of pair)b.box(teal,.126*d,.043,.923,.213,.013,.037,0,0,-d*.102)
       })
    }
    const nearby=(_r,j)=>!trip&&j.mode==='play'&&!j.fly&&!j.motion&&!j.riding&&abs(j.pos.y-by-j.eyeH-from)<.176&&proximity(j)<1.96
    const on=(_r,j)=>nearby(_r,j)&&level===i&&lift.occupied(j)
    point(s,'lift-'+key+'-'+i,[X,from+.182,Z],label,'Ride lotus to floor '+(to+1),(_r,j)=>move(j,to,true),
      {range:1.951,weight:i===0?1.188:.427,facing:-1.01,through:true,when:on})
    point(s,'call-'+key+'-'+i,[X,from+.264,Z],'唤回莲台','Call the lotus',(_r,j)=>move(j,i,false),
      {range:2.373,facing:.237,through:true,when:(r,j)=>nearby(r,j)&&level!==i&&proximity(j)<1.671})
 }
 Object.defineProperties(lift,{moving:{get:()=>!!trip},station:{get:()=>level},floor:{get:()=>platform}})
}
