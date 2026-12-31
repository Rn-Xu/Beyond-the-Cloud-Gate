// Raise each carved stone from below the cloud line. A stone cannot be
// stepped on before its ascent, and its moving body follows the same height.
import {T,PI,half,tau,sin,cos,abs,lerp,clamp,smooth,min,max,vec,group,mesh,flat,lit,glow,col,tint,rng,surface,Batch,WHITE,STONE,MOSS,GLAZE,PAVE} from './base'
import {pair,gilt,wire,malachite,teal,bronze,turn,fine,flourish,leafRelief} from './craft'
import {ledge,lantern,medallion,column} from './timber'
import {tree,cover,baseRock,crag,grass} from './nature'
import {plaque} from './insignia'
import {point} from './interest'
import {dialMotion} from './polaraxis'
import {backing,courtStone} from './starcourt'
import {dipper} from './jadepole'

const ice=0x8ffff1,night=0x18394e,brass=0xc17c37
const start=12.831,bend=-.451,finish=33.473,summit=5.443,C=40.221,count=29,run=(finish-start)/count
const stars=[2,6,10,14,18,22,26]
function platformStone(lit){
 const b=new Batch()
 // Octagonal tablet, thick jade band and a hanging crystal on the underside.
 const X=run*.495,Z=1.44
 const ring=[[1,.878],[.693,1],[-.693,1],[-1,.878],[-1,-.878],[-.693,-1],[.693,-1],[1,-.878]]
 const layers=[[.0,-1.13,night],[.28,-.948,teal],[.719,-.493,night],[.94,-.364,0x326466],[1,-.312,bronze],[1,-.276,wire],[.98,-.239,night],[.98,-.106,teal],[1,-.099,gilt],[1,-.066,wire],[.937,-.003,0x477c86],[0,0,0x9ec9be]]
 b.add(surface(8,layers.length-1,(u,v,i,k)=>{
    let [s,y,c]=layers[k],a=ring[i%8]
    return [a[0]*X*s,y,a[1]*Z*s,u,v,c]
 },true),WHITE)
 // Inset a shaped bead and a two-tone border into the bevel. The knots
 // and pendant mounts work from below as well as from the walking side.
 for(let [scale,y,r,c] of [[.913,.004,.012,gilt],[.831,.007,.007,night]]){
   const q=ring.map(([x,z])=>[x*X*scale,y,z*Z*scale])
   for(let i=0;i<8;i++)b.rod(c,q[i],q[(i+1)%8],r,r,0,5)
 }
 for(let d of pair){
   const R=lit?.189:.129,Z0=d*1.092
   b.box(lit?night:teal,0,.011,Z0,.365,.017,.365,0,0,.785)
   b.ring(gilt,0,.024,Z0,R,.011,half,0,0,21,5)
   b.ring(wire,0,.022,Z0,R*.819,.006,half,0,0,19,4)
   for(let k=0;k<(lit?8:4);k++)b.frame(0,.024,Z0,tau*k/(lit?8:4),()=>{
      leafRelief(b,(a,h,v)=>[a,v,h],[0,.008],[0,.136],.027,[bronze,gilt,wire],.008,6,.01)
   })
   b.egg(ice,0,.038,Z0,.042,.027,.042,0,9)
   const dir=d>0?0:PI
   b.frame(0,0,0,dir,()=>{
      b.rod(0x70574a,[0,-.296,1.168],[0,-.432,1.356],.073,.039,0,8)
      b.ring(gilt,0,-.47,1.383,.066,.012,0,half,0,17,6)
      turn(b,0,-.837,1.398,[[0,.008,wire],[.192,.081,0x52b9bd],[.254,.063,ice],[.261,.094,gilt],[.307,.061,bronze]],6)
      for(let sign of pair){
         const at=(a,h,r)=>[sign*a,.012+r,h]
         b.tube(malachite,[[.048*sign,.012,.227],[.196*sign,.012,.428],[.117*sign,.012,.579],[.031*sign,.012,.473],[.102*sign,.012,.431],[.139*sign,.012,.493]],.013,14,5,.006)
         leafRelief(b,at,[.181,.886],[.19,.537],.037,[teal,malachite,gilt],.039,9,.011)
         leafRelief(b,at,[.116,.687],[.024,.864],.028,[gilt,bronze,wire],.052,8,.009)
         b.rod(bronze,[sign*.034,-.161,1.431],[sign*.11,-.158,1.432],.047,.031,0,6)
      }
      if(lit){
        const R=1.378
        b.box(gilt,0,-.187,R,.362,.244,.257)
        b.box(night,0,-.143,R+.025,.331,.185,.292)
        turn(b,0,-.141,R+.041,[[0,.156,gilt],[.083,.181,bronze],[.119,.143,gilt],[.154,.097,teal],[.204,.081,wire],[.246,.032,gilt]],8)
        b.egg(ice,0,.176,R+.041,.091,.139,.083,0,10)
        b.ring(gilt,0,.172,R+.041,.139,.014,0,half,0,24,6)
      }
   })
 }
 for(let a of [0,half,PI,half*3])b.frame(0,.018,0,a,()=>{
   b.box(gilt,.024,0,.142,.051,.011,.082,0,0,.457)
 })
 const R=lit?.212:.146
 b.cyl(lit?brass:malachite,0,.013,0,R,.019,R*.99,0,15)
 b.ring(wire,0,.021,0,R,.011,half,0,0,20,5)
 if(lit){
    for(let i=0;i<8;i++)b.frame(0,.022,0,i*PI/4,()=>{
       leafRelief(b,(a,h,r)=>[a,r,h],[0,-.027],[0,i%2?.116:.178],.043,[teal,malachite,wire],0,6,.017)
    })
 }else{
    b.box(0xc39351,0,.028,0,.141,.014,.141,0,0,PI/4)
    b.box(0x386161,0,.037,0,.091,.007,.091,0,0,PI/4)
 }
 return b.geo()
}
export function northStar(b,r,colors=[0xffffdf,0x76f5ef,0xffc457]){
 for(let d of pair){
   for(let i=0;i<16;i++){
     const a=i*tau/16,k=i%2===0?i%4===0?1:.643:.267
     const c=(i+1)*tau/16,q=i%2===1?i%4===3?1:.643:.267
     b.add(surface(1,1,(u,v)=>[r*lerp(sin(a)*k,sin(c)*q,u)*v,r*lerp(cos(a)*k,cos(c)*q,u)*v,r*d*.271*(1-v),u,v,
       v===0?colors[0]:colors[i%2===0?1:2]],d>0),WHITE)
   }
 }
}
// Two strands sag between adjacent star sockets. A little star at the
// lowest point rises into place with each span instead of popping in.
function festoons(p,shards){
 const rails=[]
 for(let k=0;k<stars.length-1;k++){
   const strand=new Batch(),lamps=new Batch(),from=shards[stars[k]],to=shards[stars[k+1]]
   for(const d of pair){
      const at=(u,v,h=0)=>[lerp(from.X,to.X,u),lerp(from.Y,to.Y,u)-.481-v*4*u*(1-u)+h,lerp(from.Z,to.Z,u)+d*(1.383+.244*sin(u*PI))]
      const path=(drop)=>Array.from({length:13},(_,i)=>at(i/12,drop))
      strand.tube(gilt,path(.927),.021,17,6)
      strand.tube(teal,path(.653),.013,17,5)
      for(let j=1;j<6;j++){
        const A=at(j/6,.653),B=at(j/6,.927)
        strand.rod(bronze,A,B,.012,.008,0,5)
        strand.egg(j%2?ice:wire,...B,.039,.056,.039,0,7)
      }
      const [x,y,z]=at(.5,.927)
      strand.ring(gilt,x,y-.206,z,.187,.016,0,0,0,23,5)
      strand.rod(teal,[x,y-.401,z],[x,y-.656,z],.05,.008,0,7)
      lamps.frame(x,y-.21,z,0,()=>northStar(lamps,.157))
   }
   const a=group(p);a.visible=false
   a.name='斗宿 · 悬珰'
   strand.draw(a,lit(WHITE,{side:T.DoubleSide,vertexColors:true,specular:0x846749,shininess:48}))
   const l=lamps.draw(a,flat(WHITE,{side:T.DoubleSide,vertexColors:true}))
   rails.push({root:a,light:l,to:to.i,k})
 }
 return rails
}
function summitScene(w,s){
 const {p,b,t,l,solid,pad,floor}=s,z=bend,x=C,y=summit
 baseRock(b,x,y-.211,z,7.42,7.177,21,431,0,13)
 cover(b,x,y-.021,z,7.321,7.18,MOSS,0xc8cd9a)
 floor(x,y,z,7.176,7.057,true,1.12)
 w.blocks.push({kind:'island',x:s.data.x+x,y:s.data.y+y-.27,z:s.data.z+z,rx:7.386,rz:7.051,h:20})
 ledge(s,x-5.71,y+.087,z,2.572,3.351,.411)
 b.cyl(0xc1b9ae,x,y-.075,z,5.196,.326,5.128,PAVE,48,2,.31)
 pad(x,y+.09,z,5.171,5.171,true)
 courtStone(w,s,x,y+.101,z)
 pad(x,y+.11,z,4.165,4.165,true)
 for(let d of pair){
   lantern(s,x-5.977,y+1.391,z+d*1.473,.86,false)
   tree(b,t,x+3.282,y-.018,z+d*4.765,d>0?4.641:5.671,d+378,d<0,2,half*d)
   crag(b,x+1.211,y-.032,z+d*5.503,.939,.638,1.231,d+342)
   grass(t,x+1.883,y,z+d*5.107,1.2,d+277)
 }
 // A vertical brass sextant against the open sky, its seven lights connect
 // in the same order as the seven rune stones on the crossing.
 const dial=group(p,x+1.254,y+2.376,z);dial.rotation.y=-half
 dial.name='步斗台 · 浑天尺'
 backing(w,s,dial)
 const motion=dialMotion(w,s,x-.373,y+.106,z)
 const constellation=new Batch()
 let prior=null
 for(const [a,b] of dipper){
   if(prior)constellation.rod(0x96fff2,prior,[a,b,0],.014,.011,0,5)
   prior=[a,b,0]
   constellation.egg(0xffebb3,a,b,0,.067,.065,.067,0,10)
 }
 constellation.rod(ice,prior,[0,.293,0],.013,.011,0,5)
 const lights=constellation.draw(dial,w.pal.light)
 w.bridgeEnd=p.localToWorld(vec(x-.373,y+1.829,z))
 ;(w.actors).push(({t,pos})=>{
   const j=w.journey,awake=j.saved.has(3),r=w.realm
   const age=awake?r.elapsed('star'):0
   const a=smooth(age,0,1.466)
   dial.visible=pos.distanceToSquared(w.bridgeEnd)<85*85
   motion.tick(t,pos,age,awake)
   lights.visible=a>.02;lights.scale.setScalar(max(.001,a))
 })
 point(s,'pole-star',[x-.374,y+1.913,z],'引星入剑','Receive starlight',(r,j)=>{
   if(!r.has('steps'))return r.trace('wind')
   r.obtain('star');j.wake(3);w.verse?.begin('pole')
 },{range:3.482,when:(r,j)=>!j.saved.has(3),facing:-.319,tolerance:.426})
}

export function starway(w,s){
 const {b,p,pad,solid}=s
 // A walkway around the instrument leaves room for hands as well as feet.
 b.cyl(0xa39c90,0,-.071,-.73,5.531,.457,5.469,PAVE,68,1.881,.393)
 for(let r of [4.813,5.216,5.412])b.ring(gilt,0,.167,-.73,r,.014,half,0,0,91,5)
 pad(0,.161,-.73,5.49,5.49,true)
 for(let n=0;n<32;n++){
    const a=tau*n/32
    b.box(malachite,5.012*sin(a),.165,-.73+5.012*cos(a),.108,.017,.108,0,0,a+.785)
 }
 summitScene(w,s)
 const geometry=[platformStone(false),platformStone(true)],shards=[]
 const dummy=new T.Object3D(),mat=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:38,specular:0x524836})
 const groups=geometry.map((g,k)=>{
   const o=new T.InstancedMesh(g,mat,k===0?count-7:7)
   o.setColorAt(0,new T.Color()) // Include instanced colour in shader warm-up.
   p.add(o);o.name='禹步 · '+(k?'星位':'浮石');o.frustumCulled=false
   return o
 })
 // Virtual steps are disabled while they are below the surface. Do not
 // leave an invisible path for walkers or for the blade clearance query.
 for(let i=0;i<count;i++){
    const u=(i+.5)/count,X=start+(i+.5)*run,Y=lerp(.158,summit+.078,u),Z=bend-.792*sin(tau*u)
    pad(X,Y,Z,run*.5+.011,1.359)
    const plane=w.floors.at(-1);plane.off=true;plane.cloud=i
    solid(X,Y-.369,Z,run*.483,.328,1.338)
    const body=w.blocks.at(-1);body.off=true;body.mobile=true;body.keel=.762
    const index=stars.indexOf(i)
    const spark=index>=0?glow(p,w.maps.glow,0xffe592,X,Y+.14,Z,.597,.918):null
    let guide=null
    if(index>=0){
      guide=group(p,X,Y+.407,Z)
      const star=new Batch();northStar(star,.217)
      star.draw(guide,w.pal.light)
    }
    shards.push({i,X,Y,Z,plane,body,index,spark,guide,u:0})
 }
 const rails=festoons(p,shards)
 const route={shards,groups,stars,rails}
 const move=(pos)=>{
   const r=w.realm,j=w.journey
   const active=r?.has('steps')&&j?.mode==='play'
   const since=active?r.elapsed('steps'):-100
   let count0=0,count1=0
   const near=active&&pos.distanceToSquared(p.position)<104**2
   for(const {root,light,to,k} of rails){
      const phase=smooth(since-to*.108,.914,1.761)
      root.visible=near&&phase>0
      if(!root.visible)continue
      root.position.y=-3.176*(1-phase)
      root.scale.y=.711+.289*phase
      light.material.color.set(r.has('sky'+k)&&r.has('sky'+(k+1))?0x90ffee:0xffb563)
   }
   for(const stone of shards){
     const {i,X,Y,Z,plane,body,index,guide,spark}=stone
     const t=since-i*.108,k=smooth(t,0,1.13)
     plane.off=k<.991;body.off=k<.311
     const h=Y-(1-k)*3.876
     body.y=s.data.y+h-.04;body.low=body.y-.331
     if(guide){guide.visible=spark.visible=near&&k>.624}
     if(!near||t<0)continue
     const flag=index>=0&&r.has('sky'+index)
     if(!plane.off&&!j.fly&&index>=0&&!flag&&Math.abs(pos.x-plane.x)<.43&&Math.abs(pos.z-plane.z)<1.36&&Math.abs(pos.y-1.65-plane.y)<.497){
       r.obtain('sky'+index)
       const n=stars.filter((_,k)=>r.has('sky'+k)).length
       w.sound.event('stone',index)
       if(n===1)r.message('踏罡步斗','Seven stars','踩亮七颗星，在云桥尽头摘取星火。','Step on all seven lights. The star waits beyond.',3.282)
       if(n===7){
         r.obtain('dipper')
         r.message('七星相连','The Dipper is whole','北斗已点亮。到对岸牵引星火。','All seven are lit. Take the star at the far end.')
       }
     }
     if(guide){
        guide.rotation.y=-half+.526*sin(j.t+i)
        guide.position.y=Y+(flag?.114:.479)+.067*sin(i+3.719*j.t)
        guide.scale.setScalar((flag?.364:.969)*k)
        spark.material.opacity=(flag?.44:.867)*(.83+.157*sin(j.t*3.221+i))
        spark.position.y=guide.position.y
     }
     dummy.position.set(X,h,Z)
     dummy.rotation.set((1-k)*.733*sin(i),.11*(1-k),.563*(1-k)*cos(i))
     dummy.scale.setScalar(.77+.23*k);dummy.updateMatrix()
     const c=flag?col(0x82fff9):index>=0?col(0xffda88):col(0xcef4eb).multiplyScalar(.91+.089*cos(i*2.28))
     const group=index>=0?groups[1]:groups[0],slot=index>=0?count1++:count0++
     group.setMatrixAt(slot,dummy.matrix);group.setColorAt(slot,c)
   }
   for(let k=0;k<2;k++){
      const g=groups[k]
      g.count=k?count1:count0;g.visible=near&&g.count>0
      if(g.visible){g.instanceMatrix.needsUpdate=true;g.instanceColor.needsUpdate=true}
   }
 }
 ;(w.movingParts??=[]).push({update:move})
 w.actors.push(({pos})=>move(pos))
 w.causeway=route
}
