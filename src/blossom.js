import {T,PI,half,tau,sin,cos,abs,min,max,pow,smooth,lerp,group,surface,col,tint,glow,Batch,WHITE} from './base'
import {turn,weld,flourish,leafRelief,jewel,malachite,wire,teal} from './craft'
import {glaze,ramp} from './carving'

const gilt=0xe9a23b,cream=0xffdf8d,bronze=0x995622,aqua=0x2f867f,deep=0x123a45,
  light=0xfff4c2,vermilion=0xf16a71,centerZ=-1.316,sides=[-1,1]

function vessel(base,w){
 const cup=new Batch(),gold=glaze(w,4)
 turn(cup,0,0,0,[[.298,.017,bronze],[.298,.758,bronze],[.321,.789,gilt],[.349,.811,cream],
   [.389,.809,bronze],[.407,.796,aqua],[.423,.777,deep],[.44,.741,gilt],
   [.459,.721,cream],[.472,.712,bronze],[.529,.633,malachite],[.579,.584,aqua],
   [.596,.594,bronze],[.614,.607,cream],[.629,.657,gilt],[.641,.697,bronze],
   [.709,.758,teal],[.751,.821,malachite],[.813,.861,deep],[.839,.865,gilt],
   [.857,.897,bronze],[.868,.881,cream],[.866,.769,aqua],[.842,.611,malachite],
   [.819,.121,deep],[.836,0,deep]],64,(a,v)=>.009*cos(20*a)*sin(PI*v)**4)
 for(let j=0;j<20;j++)cup.frame(0,0,0,tau*j/20,b=>{
   leafRelief(b,(u,v,d)=>{
     const r=.726-.142*v+d
     return [r*sin(u),.459+.124*v,r*cos(u)]
   },[0,0],[0,1],.138,[gilt,bronze,cream],0,7,.029)
   const panel=(u,v,d)=>{
     const r=.693+.17*v+.026*sin(v*PI)+d
     return [r*sin(u),.638+.193*v,r*cos(u)]
   }
   leafRelief(b,panel,[0,.016],[0,.984],.145,[0x108785,deep,0x6bd4c2],0,7,.019)
   for(const d of sides)b.tube(gilt,[[0,.013],[d*.089,.32],[d*.124,.59],[d*.098,.816],[0,.984]].map(([a,v])=>panel(a,v,.017)),.011,9,4,.005)
   b.egg(j%2?wire:0xf7be70,...panel(0,.684,.032),.028,.028,.021,0,7)
   b.box(0xffdea2,0,.39,.808,.026,.026,.011,0,0,0,PI*.25)
 })
 for(let i=0;i<4;i++)cup.frame(0,.564,0,i*half,b=>{
   b.rod(bronze,[0,0,.544],[0,0,.692],.096,.091,0,12)
   b.ring(gilt,0,0,.694,.105,.016,0,0,0,22,5)
   jewel(b,0,0,.708,.082,0x2eae9d)
   for(let d of sides){
     const map=(u,v,h)=>[d*(.076+u*.31),.049+v*.238,.677-.042*u+h]
     flourish(b,map,.012)
   }
 })
 const o=cup.draw(base,gold);o.name='Lotus • cloisonné foot'
 const sepals=new Batch()
 // Overlapping rings of enamel descend into a continuous cupped calyx.
 turn(sepals,0,0,0,[[.836,.112,deep],[.84,.774,deep],[.868,.662,teal],[.875,.531,0x2b766f],
   [.892,.394,0xdf8a45],[.951,.297,bronze],[1.038,.218,gilt],[1.083,.174,cream],[1.067,0,bronze]],72,(a,v)=>.031*sin(a*13)*sin(v*PI))
 for(let j=0;j<26;j++){
   const a=j*tau/26+.021
   leafRelief(sepals,(u,v,h)=>{
     const r=.339+v*.423
     return [sin(a+u)*r,.89-.036*v+.046*sin(PI*v)+h,cos(a+u)*r]
   },[0,0],[0,1],.101,[0xffb462,0xc06744,0xffdb83],0,7,.011)
 }
 for(let i=0;i<12;i++)sepals.frame(0,.805,0,tau*i/12+.23,b=>{
   b.add(surface(10,8,(u,v)=>{
    const p=u*2-1,r=.666+.351*v
    const a=p*.265*(.91-.885*v**3)
    const y=.117*v**2-.082*sin(PI*v)+.028*p*p*(1-v)
    return [r*sin(a),y,r*cos(a),u,v,abs(p)>.92||v>.94?gilt:tint(aqua,.47+v*.73)]
   },true),WHITE)
   b.tube(gilt,[[0,0,.68],[0,-.054,.765],[0,-.052,.847],[0,.012,.94],[0,.117,1.017]],.009,8,5,.003)
 })
 sepals.draw(base,glaze(w,0)).name='Lotus • jade sepals'
}

function petals(parent,w){
 const rings=[],silk=glaze(w,5),fine=w.compact?13:22
 // A petal occupies a polar sector. Its margins roll up just before the
 // tip, while the common midrib stays above the next, lower corolla.
 for(const [layer,n,r,h,offset] of [[0,13,1.294,.487,.123],[1,11,1.02,.822,.393],[2,9,.716,1.076,0]]){
   const petals=new Batch(),blush=ramp([
     [0x842440,0xcb315d,0xf66586,0xffcfa7,0xffa698,0xce3057],
     [0xd34958,0xff9179,0xffc4a9,0xffdcd7,0xffacb4,0xd53c76],
     [0xff963f,0xffc563,0xffefb8,0xffebcb,0xffc2bb,0xd64b72]
   ][layer])
   for(let j=0;j<n;j++)petals.frame(0,0,0,tau*j/n+offset,b=>{
     const tall=h*(1+.057*sin(j*9.123+layer)),reach=r*(1+.034*sin(j*2.781))
     const point=(p,v,relief=0)=>{
       const k=max(0,sin(PI*v)),side=p*p
       const lobe=pow(k,.706)*(.998+.053*v)
       const breadth=.296*(1-v)+.751*lobe
       const theta=PI/n*(p*breadth+.039*sin(j*7+layer)*v*v+.129*v**4)
       const R=lerp(.38-.071*layer,reach,v**.874)+(.047+.043*layer)*k-.009*side*k
       const radius=R+.047*layer*v**7+relief*.79
       const lift=.056*side*k+.012*(1-cos(PI*p*2))*k+.018*p*k
       const y=tall*(.165*v+.835*v*v+.152*k)-.012*k+lift-.078*v**7+relief
       return [radius*sin(theta),y,radius*cos(theta)]
     }
     b.add(surface(fine,24,(u,v)=>{
       const p=2*u-1,g=.778+.272*v+.216*(1-abs(p))+.097*cos(PI*p*6)
       const c=blush(v**1.096,g).lerp(tint(vermilion),.471*abs(p)**5)
       return [...point(p,v),u,v,c]
     },true),WHITE)
     for(const d of sides){
       const rim=Array.from({length:15},(_,i)=>point(.997*d,i/14,.001))
       b.tube(0xffc778,rim,.0064,16,5,.002)
       // Paired, branching capillaries are visible from above and below.
       if(!w.compact)for(const k of [0,1]){
         const pts=Array.from({length:9},(_,i)=>{
           const t=i/8,u=d*(.026+t*(k?.71:.376))
           const v=(k?.259:.177)+t*(k?.453:.694)
           return point(u,v,-.0006)
         })
         b.tube(k?0xff9c86:0xffd49e,pts,.0034,9,4,.0009)
       }
     }
     const rib=Array.from({length:13},(_,i)=>point(0,i/12,-.002))
     b.tube(0xffdf9c,rib,.0068,13,4,.0019)
     if(j%2===0&&!w.compact){
       const [x,y,z]=point(.278,.623,.0081)
       b.egg(0xffedc1,x,y,z,.012,.013,.011,0,7)
     }
   })
   const ring=petals.draw(parent,silk)
   ring.position.y=.893+.056*layer;ring.name='Petal whorl '+(layer+1)
   ring.userData.count=n
   rings.push(ring)
 }
 return rings
}
function heart(parent,w){
 const b=new Batch(),pollen=new Batch()
 turn(b,0,0,0,[[.83,.006,deep],[.846,.233,deep],[1.12,.174,bronze],[1.398,.192,gilt],[1.514,.254,cream],[1.561,.259,gilt],[1.589,.234,bronze],[1.612,0,0xfbbd49]],32)
 for(let j=0;j<13;j++){
   const a=j*2.4,r=.202*Math.sqrt(j/13)
   b.egg(0x724227,r*sin(a),1.591+(1-r/.204)*.021,r*cos(a),.036,.015,.036,0,8)
   pollen.egg(0xffc654,r*sin(a),1.612+(1-r/.204)*.016,r*cos(a),.023,.011,.023,0,8)
 }
 for(let j=0;j<30;j++){
   const a=j*tau/30,r=j%2?.374:.296,h=1.674+.031*cos(j*4.337)
   b.frame(0,0,0,a,b=>{
     b.tube(gilt,[[0,1.143,.147],[0,1.445,r*.787],[0,h,r]],.016,6,5,.011)
   })
   pollen.egg(cream,r*sin(a),h,r*cos(a),.024,.044,.024,0,6)
 }
 b.draw(parent,glaze(w,1)).name='Lotus • stamens'
 pollen.draw(parent,w.pal.light).name='Lotus • pollen'
 const body=group(parent),stone=new Batch(),spine=new Batch()
 const paint=ramp([0xb24c21,0xe68135,0xffcd5b,0xfff7d1,0xffefb0])
 const radius=v=>.183*max(0,sin(PI*v))**.729*(1.42-.812*v)
 const at=(a,v,q=0)=>[sin(a)*(radius(v)+q),.557*v-.218,cos(a)*(radius(v)+q)]
 stone.add(weld(surface(48,32,(u,v)=>{
   const a=u*tau
   return [...at(a,v),u,v,paint(v,.914+.131*cos(a*9+v*4.81))]
 }),48),WHITE)
 stone.draw(body,w.pal.light).name='Lotus • dew'
 for(let j=0;j<6;j++){
    const f=j*PI/3
    const edge=(a,v,d)=>at(f+a+.813*v,v,d+.004)
    leafRelief(spine,edge,[0,.037],[0,.309],.393,[gilt,bronze,wire],.055,8,.013)
    for(const s of sides){
       spine.tube(wire,Array.from({length:14},(_,i)=>{
         const t=i/13
         return edge(.511*sin(PI*t)*s,.029+.642*t,.003)
       }),.006,15,4,.0016)
    }
    spine.egg(0xb6ffff,...edge(0,.674,.005),.011,.019,.011,0,7)
 }
 spine.egg(cream,0,-.222,0,.038,.05,.038)
 spine.draw(body,glaze(w,4)).name='Lotus • filigree'
 return body
}
export function lotusSeal(w,s,shrine){
 const base=group(s.p,0,0,centerZ)
 vessel(base,w)
 const rings=petals(base,w),pearl=heart(base,w)
 const glint=glow(pearl,w.maps.glow,0xffda71,0,0,0,1.171,.572)
 const seal=shrine(w,2,s.p,0,2.108,centerZ,0xffa87c,(o,t,dt,pulse)=>{
    for(let i=0;i<rings.length;i++){
      const v=pulse*(.122+i*.044)+sin(t*1.37-i*.446)*.011
      rings[i].scale.set(1+v,1-.737*v,1+v)
      rings[i].rotation.y=.025*sin(t*.982-.77*i)+.142*v
    }
    const realm=w.realm
    const open=w.journey.mode!=='play'||w.journey.saved.has(2)
    const amount=realm?.has('dew')?smooth(realm.elapsed('dew'),2.559,3.186):1
    pearl.visible=open;pearl.scale.setScalar(amount)
    pearl.position.y=2.142+.083*sin(t*1.693)+pulse*.837
    pearl.rotation.y=t*.724+pulse*1.806
    o.aura.position.y=pearl.position.y-2.108
    o.aura.material.opacity=.233+pulse*.24
    glint.material.opacity=.644+sin(t*3.26)*.108+pulse*.163
 })
 seal.circle.visible=false
 s.solid(0,.217,centerZ,1.551,1.965,1.551,true,.557)
 w.blocks.at(-1).walkBerth=.079
 w.relics.push({at:seal.pos,nodes:[base]})
 if(__DEBUG__)w.flowerProps={base,rings,pearl,seal}
}
