// A walk-through, two-level cut in the north rim of Peach Spring. The
// player may stand in the orchard above this vault without opening it.
import {T,PI,half,tau,sin,cos,hypot,min,max,abs,lerp,clamp,smooth,damp,vec,col,group,mesh,lit,flat,glow,Batch,surface,STONE,GLAZE,PAVE,WHITE} from './base'
import {threshold,bore} from './basin'
import {gilt,bronze,wire,teal,malachite,pair,turn,fine,flourish,leafRelief} from './craft'
import {movingPart} from './joinery'
import {point} from './interest'
import {tidePuzzle} from './tidemoon'
import {ceiling} from './coffer'
const ground=-3.041,roof=-.442,portal=threshold-.267,hall=-9.312,end=-12.638
const sand=0xbcb394,shell=0xffefc1,coral=0xd87746,ink=0x1c404b,jade=0x217b7a,azur=0x8ffbec
const ht=roof-ground
function doorLeaf(s,d){
 const b=new Batch()
 b.box(ink,0,0,0,bore-.011,ht,.138)
 b.box(malachite,0,0,.062,bore-.107,ht-.162,.049)
 b.box(0x14747a,0,0,.091,bore-.202,ht-.291,.018,PAVE)
 for(let a of pair){
   b.box(gilt,a*(bore*.5-.046),0,.077,.035,ht-.028,.029)
   b.box(bronze,a*(bore*.5-.089),0,.086,.041,ht-.033,.027)
   for(const sign of pair)b.frame(0,a*1.027,.106,0,()=>{
      flourish(b,(x,y,h)=>[sign*x*.447,y*a*.589,h],.014)
   })
   for(let i=0;i<12;i++){
      b.egg(wire,a*(bore*.5-.071),(i-5.5)*.185,.096,.022,.022,.022,0,8)
   }
 }
 const at=(a,r,h=0)=>[d*(cos(a)*r-bore*.5),sin(a)*r,.113+h]
 for(let r of [.629,.786,.891])b.tube(r===.786?bronze:gilt,Array.from({length:49},(_,i)=>at((i/48-.5)*PI,r)),r>.85?.015:.028,47,6)
 for(let i=0;i<12;i++){
   const a=(i/12-.5)*PI
   leafRelief(b,(u,v,h)=>at(a+u+.137,v,h+.021),[-.087,.649],[.079,.877],.065,[wire,teal,gilt],.043,9,.018)
 }
 // Half of a luminous double fish roundel on each leaf.
 const swim=(u,v,h)=>[d*(u-bore*.5),d*v,.117+h]
 leafRelief(b,swim,[.153,.261],[.119,-.403],.143,[teal,bronze,shell],-.179,18,.077)
 for(let k of pair){
    leafRelief(b,swim,[.139,-.341],[.188+.119*k,-.573],.061,[wire,gilt,coral],.044*k,12,.049)
    leafRelief(b,swim,[.299,.073],[.32+.211*k,-.217],.067,[wire,gilt,teal],.052*k,10,.035)
 }
 for(let i=0;i<6;i++)b.egg(i%2?gilt:shell,...swim(.376-.015*i,.383+.021*i,.031),.018,.022,.021,0,7)
 b.egg(gilt,...swim(.224,.241,.023),.121,.136,.071,0,18)
 b.egg(ink,...swim(.219,.291,.093),.044,.04,.021,0,11)
 b.egg(azur,...swim(.211,.294,.114),.016,.016,.011,0,9)
 for(let k=1;k<b.a.length;k+=3)b.a[k]+=ht*.5
 const centre=d*bore*.5
 return movingPart(s,b,centre,ground,portal,bore*.5,ht,.133,[d*(bore+.098),0],(_,r)=>r?.has('dew')&&r.elapsed('dew')>1.407?1:0,'潮纹石扉')
}
function buildHall(s){
 const {b,floor,pad}=s
 const L=4.426,C=(hall+end)*.5,D=hall-end
 const slab=(x,z,span,depth,ceil=true)=>{
   floor(x,ground,z,span*.5,depth*.5,false,.224)
   b.box(0x365c60,x,ground-.118,z,span,.224,depth,STONE,0,0,0,span*.452,depth*.391)
   if(ceil)b.box(0x365157,x,roof+.081,z,span,.161,depth,STONE,0,0,0,span*.421,depth*.417)
 }
 slab(0,C,2*L+.273,D+.241)
 slab(0,(threshold+hall)*.5,bore*2+.011,threshold-hall+.126)
 for(let d of pair){
    // A deep pocket between the tunnel lining and the shore for each leaf.
    const width=L-bore+.1
    b.box(0x2c5459,d*(bore+width*.5),(ground+roof)*.5,hall,width,ht+.035,.142,STONE,0,0,0,width*.44,1.312)
    b.box(jade,d*(bore+.086),(ground+roof)*.5,(hall+portal-.215)*.5,.171,ht,portal-hall-.219,STONE)
    b.box(0x3b6366,d*L,(ground+roof)*.5,C,.223,ht+.088,D+.218,STONE,0,0,0,1.487,1.641)
    b.box(0x9cb0a0,d*(bore+.087),(ground+roof)*.5,threshold-.024,.17,ht,.056,STONE)
    for(let a of pair){
       const Z=a<0?end+.147:hall-.142
       for(let x of [1.41,3.981]){
          const X=x*d
          turn(b,X,ground,Z,[[0,.216,ink],[.044,.242,gilt],[.107,.197,teal],[.131,.183,wire],[.19,.144,bronze],[.356,.098,jade],[1.981,.097,teal],[2.012,.127,gilt],[2.266,.143,malachite],[2.385,.215,bronze],[2.411,.186,wire],[2.574,.234,jade]],16)
          for(let k=0;k<3;k++){
             const trace=Array.from({length:30},(_,i)=>{
                const a=k*tau/3+i*.291
                return [X+.101*sin(a),ground+.332+i*.057,Z+.101*cos(a)]
             })
             fine(b,f=>f.tube(k?gilt:wire,trace,.008,26,5))
          }
       }
    }
 }
 b.box(ink,0,(ground+roof)*.5,end,2*L+.146,ht+.064,.164,STONE,0,0,0,3.667,1.94)
 for(let z of [hall-.136,end+.128])for(let h of [.141,.257,ht-.268]){
    const r=z> -11?bore+.12:0
    for(let d of pair)b.box(h<.2?bronze:gilt,d*(r+L)*.5,ground+h,z,L-r,.039,.051)
 }
 for(let i=-1;i<=1;i++)ceiling(b,i*2.824,roof,C,2.773,D-.262)
 // Hand-laid blue and sand tesserae, over the same level as the
 // collision floor. The entire lower passage is shaded by the orchard.
 for(let row=0;row<5;row++)for(let column=-6;column<=6;column++){
    const w=(2*L-.211)/13,t=(D-.151)/5,x=column*w,z=C+(row-2)*t
    b.box((column+row)%2?0x518185:0x456b74,x,ground-.032,z,w-.011,.068,t-.009,PAVE,0,0,0,.291,.343)
    fine(b,f=>{
       for(let k of pair)f.box(k===1?gilt:jade,x,ground+.006,z+k*(t*.5-.021),w-.043,.008,.017)
       f.box(0xdaa969,x,ground+.006,z,.083,.012,.083,0,0,.785)
    })
 }
 for(let i=0;i<4;i++){
    b.box(i%2?0x518983:0x466269,0,ground-.036,hall+.156+.331*i,bore*2,.084,.322,PAVE)
    b.box(gilt,0,ground+.007,hall+.017+.331*i,bore*2-.129,.009,.016)
 }
}

export function tideChamber(w,s,altar,wall){
 const centre=vec(-86,4.53,-64.91),{b,p}=s
 buildHall(s)
 const doors=pair.map(d=>doorLeaf(s,d))
 // A real sliding pedestal. It moves clear of the stone jamb before
 // sliding to the left. The old and new places are connected by a rail.
 const track=(k,d=0)=>[-2.079*k,-3.017,-7.46+.333*sin(PI*k)+d]
 for(let d of pair)fine(b,f=>f.tube(gilt,Array.from({length:25},(_,i)=>track(i/24,.116*d)),.013,30,6))
 let k=0,told=false
 const slides={doors,altar}
 function update(pos,dt,jump){
    const j=w.journey,r=w.realm
    const up=!!r?.has('dew')&&j?.mode==='play'
    const target=up?smooth(r.elapsed('dew'),.311,2.557):0
    if(!up)told=false
    let progress=jump?target:clamp(target,k-dt*.779,k+dt*.779)
    const [x,y,z]=track(progress)
    if(progress!==k&&!jump&&pos.y<6.13&&
       ((pos.x+86-x)/1.021)**2+((pos.z+54-z)/.903)**2<1.032&&
       ((pos.x+86-x)/1.021)**2+((pos.z+54-z)/.903)**2<((pos.x-wall.x)/1.021)**2+((pos.z-wall.z)/.903)**2)return
    k=progress
    altar.position.set(x,.036*smooth(k,.666,1),z+7.46)
    wall.x=x-86;wall.z=z-54
    if(up&&!told&&!jump&&k>.91&&r.elapsed('dew')<6.363&&pos.distanceToSquared(centre)<8.6**2){
       told=true
       r.message('蚌台移开了','Beyond the shell','沿池底穿过石门，里面还有一座潮生殿。','Walk through the open doors into the sunken hall.',5.327)
    }
 }
 ;(w.movingParts??=[]).push({update})
 slides.update=update
 w.tides=slides
 tidePuzzle(w,s,slides)
}
