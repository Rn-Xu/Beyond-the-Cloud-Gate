import {T,PI,tau,half,sin,cos,smooth,clamp,abs,min,max,hypot,atan2,pow,lerp,tint,col,vec,group,mesh,flat,lit,glow,canvasMap,rng,surface,Batch,STONE,PAVE,GLAZE,WOOD,WHITE} from './base'
import {pair,gilt,wire,bronze,teal,malachite,turn,lotusBoss,flourish,fine} from './craft'
import {point} from './interest'

function wardPaper(){
 const map=canvasMap(192,640,(c,W,H)=>{
   const g=c.createLinearGradient(0,0,W,H)
   g.addColorStop(0,'#e08e32');g.addColorStop(.24,'#fff4b7');g.addColorStop(.78,'#fce083');g.addColorStop(1,'#dd6829')
   c.fillStyle=g;c.fillRect(0,0,W,H)
   c.strokeStyle='#a92717';c.lineWidth=7;c.strokeRect(9,11,W-18,H-23)
   c.lineWidth=2;c.strokeRect(19,19,W-38,H-40)
   c.fillStyle='#b21e10';c.font='bold 119px KaiTi, STKaiti, serif';c.textAlign='center';c.fillText('封',96,164)
   c.lineCap='round';c.lineJoin='round'
   for(const pts of [[[96,175],[96,358],[127,298],[144,413],[53,365],[50,511],[97,478],[98,579],[129,557]],
     [[46,236],[96,189],[146,236]],[[45,272],[95,231],[145,272]],[[47,334],[144,334],[129,386],[45,432],[139,474],[141,513],[76,537]],
     [[51,576],[94,595],[141,569]]]){
      c.beginPath();c.lineWidth=9
      for(const [x,y] of pts)c.lineTo(x,y)
      c.stroke()
   }
 })
 return lit(WHITE,{map,emissiveMap:map,emissive:0xffb868,emissiveIntensity:.506,side:T.DoubleSide})
}
export function fetters(s){
 const {w,b,p}=s,Y=2.541,Z=.712,X=2.536
 const centre=p.localToWorld(vec(0,Y,Z+.094))
 const power=group(p,0,Y,Z)
 power.name='断锁 · 剑符'
 const chains=[],strips=[],embers=[],paper=wardPaper(),r=rng(7218)
 const gauge=glow(power,w.maps.glow,0xff7823,0,0,.053,2.044,.361)
 const stamp=new Batch()
 for(let i=0;i<8;i++){
   const a=i*PI/4
   stamp.box(malachite,sin(a)*.494,cos(a)*.494,0,.383,.243,.153,0,0,0,-a)
   stamp.box(gilt,sin(a)*.494,cos(a)*.494,.08,.335,.179,.019,0,0,0,-a)
   stamp.box(0x9d2618,sin(a)*.494,cos(a)*.494,.092,.308,.14,.016,0,0,0,-a)
   stamp.egg(0xffe39a,sin(a)*.519,cos(a)*.519,.118,.056,.054,.031,GLAZE,9)
 }
 for(const radius of [.329,.379,.601])stamp.ring(wire,0,0,.058,radius,.022,0,0,0,48,6)
 const sun=stamp.draw(power,w.pal.arch)
 for(let d of pair){
   // Reinforced heads of the two anchor pillars.
   turn(b,d*X,.557,Z,[[0,.388,0x564134],[.111,.443,0x9c8975],[.206,.377,0xc9b680],[.232,.427,bronze],[.294,.389,teal],[.413,.244,malachite],
     [.479,.255,gilt],[.523,.313,wire],[.598,.221,bronze],[.797,.131,0x18504e],[2.309,.084,0x237573],
     [2.421,.161,gilt],[2.483,.221,bronze],[2.564,.193,gilt],[2.616,.104,malachite],[2.773,.04,wire],[2.779,.0,gilt]],10)
   for(let h of [1.416,2.877]){
     b.ring(gilt,d*X,h,Z,.167,.021,0,half,0,23,5)
     b.egg(0x72d9bd,d*X,h,Z+.027,.123,.171,.133,GLAZE,11)
   }
   fine(b,f=>{
     for(let h of [1.416,2.877])lotusBoss(f,d*X,h,Z+.168,.191)
     for(let i=0;i<4;i++){
       const a=i*half
       f.frame(d*X,1.49,Z,a,()=>{
         f.box(teal,0,.638,.116,.073,1.25,.038,0)
         f.box(gilt,0,.638,.139,.018,1.262,.009)
         for(let h of [.076,.601,1.209])f.box(wire,0,h,.139,.086,.086,.019,0,0,0,.785)
       })
     }
   })
   const chain=new Batch()
   for(let high of [0,1]){
      const point=u=>vec(d*lerp(.468,X-.082,u),lerp(high?.197:-.134,high?.353:-1.028,u)-(high?.253:.19)*sin(PI*u),.033*sin(PI*u))
      for(let k=0;k<=18;k++){
        const a=point(k/18),h=point(k/18+.011).sub(a).normalize()
        const g=new T.TorusGeometry(.073,.015,5,14)
        g.scale(1.344,.826,1)
        g.rotateX(k%2===1?1.133:-.318)
        g.rotateZ(atan2(h.y,h.x));g.translate(a.x,a.y,a.z)
        chain.add(g,k%3===2?wire:gilt)
      }
   }
   const obj=chain.draw(power,w.pal.arch)
   chains.push([obj,d])
 }
 for(const k of [-1,0,1]){
    const col=group(power,k*.423,abs(k)*.059,.379-abs(k)*.23)
    col.scale.setScalar(k?.684:1)
    for(let d of pair){
       const g=surface(6,12,(u,v)=>{
          const q=(v-.5+d*.5)*.5
          const f=q+(u-.5)*.08*(1-abs(q)*2)
          return [(u-.5)*.472,f*1.513,.089*sin(q*8.23)+.016*cos(3*PI*u),u,f+.5]
       })
       const part=mesh(col,g,paper)
       part.name='朱书金箓'
       strips.push({part,col,d,k})
    }
 }
 const motes=new T.InstancedMesh(new T.OctahedronGeometry(.035),flat(0xffc030),107)
 motes.frustumCulled=false
 power.add(motes)
 const dummy=new T.Object3D()
 for(let i=0;i<motes.count;i++)embers.push(vec(r(-1.92,1.92),r(-1.129,2.276),r(-.248,1.3)))
 const ward={pos:centre,range:13.15,tolerance:.329,closed:(_r,j)=>!j.saved.has(4),
    strike:(r,j)=>{r.obtain('sunder');j.wake(4)}}
 ;(w.wards??=[]).push(ward)
 // Static anchor bases are in the mesh collider, the links retract when
 // cut. Block only their visible band, with no full disc around the altar.
 s.solid(0,1.276,Z,X-.12,1.849,.082)
 const wall=w.blocks.at(-1)
 wall.mobile=true;ward.wall=wall
 const sync=()=>{
    const j=w.journey
    wall.off=!!j?.saved.has(4)&&j.t-w.nodes[4].when>.347
 }
 ;(w.movingParts??=[]).push({update:sync})
 w.actors.push(({t,pos})=>{
   const j=w.journey,unbound=j.saved.has(4),dt=unbound?t-w.nodes[4].when:0,leap=smooth(dt,0,1.361)
   sync()
   power.visible=dt<1.603&&centre.distanceToSquared(pos)<46**2
   if(!power.visible)return
   gauge.material.opacity=.338+.089*sin(t*3.91)+.82*smooth(dt,0,.131)*(1-smooth(dt,.131,.713))
   gauge.scale.setScalar(2.38*(1-smooth(dt,.389,1.092)))
   sun.rotation.z=-.206*t-1.799*leap
   sun.scale.setScalar((1+.109*sin(11*dt))*(1-smooth(dt,.071,.571)))
   for(let [c,d] of chains){
      const k=smooth(dt,.037,.657)
      c.scale.set(1-k,1-k*.094,1-k)
      c.position.set(d*(X-.081)*k,-1.212*k*k,-.043*sin(PI*k))
      c.visible=k<.99
   }
   for(let {part,col,d,k} of strips){
      col.rotation.z=-k*.515+.033*sin(2.313*t+k)
      const u=smooth(dt,.02,1.212)
      part.position.set((k*.68+d*.469)*u,d*u*1.413+.551*u*u,1.032*u)
      part.rotation.set(.066*sin(t*3.191+k)+u*d*4.126,.173*sin(t*2.61+k)+k*u*2.47,u*d*.63)
      part.scale.setScalar(1-smooth(u,.441,1))
   }
   for(let i=0;i<motes.count;i++){
      const t0=(t*.389+i*.414)%1
      if(unbound){
        const k=smooth(dt-i*.001,0,1.423)
        dummy.position.copy(embers[i]).multiplyScalar(1.36*k)
        dummy.position.y+=k*.752
        dummy.scale.setScalar((1-k)*sin(PI*k)*1.291)
      }else{
        const a=i*4.17+t0*.132
        dummy.position.set(.612*sin(a),.551*cos(a)+t0*.586,.1+.129*sin(a*2.134))
        dummy.scale.setScalar(sin(PI*t0)*.294)
      }
      dummy.updateMatrix();motes.setMatrixAt(i,dummy.matrix)
   }
   motes.instanceMatrix.needsUpdate=true
 })
 if(__DEBUG__)w.sealTest={power,ward,wall,chains,strips}
}
