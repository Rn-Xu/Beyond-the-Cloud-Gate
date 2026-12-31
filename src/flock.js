import {T,PI,tau,half,sin,cos,abs,max,min,mod,lerp,vec,group,rng,surface,tint,clamp,floor,smooth,Batch,WHITE} from './base'
import {sweep,plume,shell,Y,X} from './carving'
import {airYield} from './airspace'
const snow=0xfffdfa,ivory=0xf5efdf,ink=0x172132,slate=0x354459,silk=0xbcc7cd
const dirs=[-1,1],up=vec(0,1,0)
// Sample the real skyline before a flight. Limit climb and descent over
// distance, then smooth the periodic profile across its seam. No jumping
// to a new height when an actor reaches a roof.
export function safeAltitude(w,point,length,span,clear,layer=0){
 const N=Math.ceil(length/.51),dy=length/N*.346
 const p=vec(),d=vec(),n=vec(),ray=vec(0,-95,0),floors=new Float32Array(N),upper=new Float32Array(N)
 for(let i=0;i<N;i++){
    point(i/N,p);point(mod((i+1)/N),d)
    n.subVectors(d,p).cross(up).normalize()
    let top=p.y
    for(let j=-1;j<=1;j++){
       const x=p.x+n.x*span*j,z=p.z+n.z*span*j
       const h=w.collision.cast(x,61,z,ray,1,0)
       if(h<1)top=max(top,61-95*h+clear)
    }
    const [normal,high]=w.reserve(p,layer)
    floors[i]=max(top,normal);upper[i]=max(top,high)
 }
 function grade(floors){
 for(let pass=0;pass<2;pass++){
    for(let i=0;i<N;i++)floors[i]=max(floors[i],floors[(i-1+N)%N]-dy)
    for(let i=N-1;i>=0;i--)floors[i]=max(floors[i],floors[(i+1)%N]-dy)
 }
 const curve=floors.map((h,i)=>{
   let sum=0
   for(let u=-7;u<=7;u++)sum+=floors[(i+u+N)%N]*(8-abs(u))
   return sum/64+.285
 })
 return u=>{
   const k=mod(u)*N,i=floor(k)
   return lerp(curve[i],curve[(i+1)%N],k-i)
 }
 }
 const idle=grade(floors),awake=grade(upper)
 return (u,rise)=>lerp(idle(u),awake(u),rise)
}
function feather(b,d,origin,tip,width,curve,primary,small){
 const [x,y,z]=origin,[xx,yy,zz]=tip,dir=Math.atan2(zz-z,xx-x)
 const P=(p,v)=>{
   const t=sin(v*PI),widthAt=width*(.316+.779*t**.61)*(1-.827*v**6)
   const s=p*widthAt+t*curve
   return [d*(lerp(x,xx,v)-s*sin(dir)),lerp(y,yy,v)+t*width*(.341-.314*abs(p)),lerp(z,zz,v)+s*cos(dir)]
 }
 b.add(surface(2,small?4:7,(u,v)=>{
    const pigment=primary?(u===.5?slate:ink):(u===.5?snow:silk)
    return [...P(2*u-1,v),u,v,tint(pigment,.677+.467*v)]
 },d<0),WHITE)
 if(!small&&primary)b.tube(0x566677,[P(0,.116),P(0,.54),P(0,.86)],.004,4,3,.001)
}
// Same shoulders, same carpal pivot and stroke at all three distances.
// A long shot uses the edge of each vane instead of the individual shafts.
// The close mesh is also the source used for tea reflections and GLB.
export function crane(w,level=0){
 const far=level===2,root=group(),b=new Batch(),small=w.compact||level>0
 root.name='丹顶鹤'
 shell(b,[[-.457,.023,.117,.042],[-.298,.139,.149,-.057],[-.074,.176,.177,-.144],
    [.189,.201,.124,-.175],[.405,.122,.119,-.058],[.59,.029,.102,.061]],(q,v)=>tint(v>.816?silk:ivory,.846+.232*q),far?7:level?10:16,far?6:level?10:15)
 const neck=[[0,.062,-.209],[0,.141,-.389],[0,.116,-.548],[0,.162,-.73],[0,.216,-.939],[0,.228,-1.026]]
 sweep(b,neck,[.113,.088,.076,.054,.047,.041],[snow,ivory,ink,ink,slate],.837,far?5:level?7:10,far?6:level?10:16)
 sweep(b,neck.map(([x,y,z],j)=>[x,y+.069-.005*j,z]),[.071,.054,.043,.032,.018,.007],[ivory,ivory,snow],.691,far?4:level?5:7,far?5:level?9:15)
 b.egg(snow,0,.249,-1.047,.086,.082,.14,0,far?6:level?9:14,-.073)
 b.egg(0xc32d17,0,.317,-1.052,.058,.026,.093,0,far?5:level?7:12,-.06)
 for(let d of dirs){
   const p=pts=>pts.map(([x,y,z])=>[x*d,y,z])
   if(!far){
   b.egg(ink,.068*d,.247,-1.03,.022,.038,.077,0,level?5:9)
   b.egg(0xffb446,.087*d,.264,-1.062,.011,.013,.016,0,level?5:9)
   if(!level)b.egg(ink,.094*d,.265,-1.065,.006,.009,.011,0,9)
   if(!level)b.egg(0xfff6cb,.098*d,.269,-1.068,.003,.004,.003,0,6)
   }
   for(let i=0;i<4;i++)feather(b,d,[.034*i,.079-.021*i,.211],[.057*i,.049-i*.037,.714-i*.031],.071,.013,i>1,small)
   // Hocks and three close-set trailing toes stay behind the tail fan.
   const joints=p([[.061,-.066,.217],[.106,-.147,.436],[.109,-.081,.735],[.114,-.041,1.154]])
   for(let j=0;j<3;j++)b.rod(j===0?0x64616a:0x393947,joints[j],joints[j+1],j?.014:.046,j===0?.028:.012,0,level?4:6)
   if(!level)b.egg(ink,...joints[2],.021,.021,.033,0,6)
   if(!far)for(let k=-1;k<=1;k++)b.rod(0x37353f,joints[3],p([[.114+.026*k,-.068-.009*k,1.277-.049*abs(k)]])[0],.009,.002,0,4)
   const wing=group(root,.124*d,.048,-.038),hand=group(wing,.582*d,.089,-.021)
   wing.name=d<0?'左翼':'右翼';hand.name='腕'
   const A=new Batch(),B=new Batch()
   A.add(surface(far?3:level?5:9,far?2:level?3:5,(u,v)=>[d*u*.589,.067*sin(PI*v)+u*.092,-.201+v*(.522+.037*u)-.048*u,u,v,tint(snow,1-.215*v)]),WHITE)
   if(far){
      // Sample the fan at every primary tip, and notch the intervening
      // trailing edge. The coverts are white through the carpal bend.
      A.add(surface(16,3,(u,v,i)=>{
         const x=.51*u+v*(.103+.019*u)
         return [d*x,.041+.079*u-.019*v+.026*sin(PI*v),lerp(.058,.492-.049*u-(i%2)*.034,v),u,v,tint(u<.24?slate:snow,.684+.421*v)]
      },d<0),WHITE)
      B.add(surface(18,4,(u,v,i)=>{
         const r=.756-.395*u**1.74-.053*(i%2)
         return [d*lerp(.082+.117*u,r,v),lerp(.027,-.147+.147*u,v)+.018*sin(PI*v),lerp(-.176+.367*u,-.102+.683*u,v),u,v,tint(v>.33?ink:snow,.69+.427*v)]
      },d<0),WHITE)
   }else for(let i=0;i<11;i++){
      const t=i/10
      feather(A,d,[.51*t,.041+.079*t,.058],[.103+.529*t,.026+.073*t,.492-.049*t],.091,.026,i<3,small)
      if(i<9&&(!level||i%2===0))feather(A,d,[.036+.061*i,.038+.091*t,-.173],[.119+.052*i,.091+.067*t,.214],.082,.017,false,small)
   }
   // The wrist bends through a wide angle. Overlapping carpal
   // coverts on both bones maintain the continuous white leading edge.
   A.egg(ivory,.547*d,.101,.016,.113,.052,.239,0,far?6:level?8:14)
   B.egg(snow,.054*d,.022,.004,.132,.043,.213,0,far?6:level?8:14)
   if(!far)for(let row=0;row<7;row+=level?2:1){
      const z=-.177+row*.058
      feather(A,d,[.391,.147,z-.012],[.642,.106,z+.027],.043,.009,false,small)
      feather(B,d,[-.015,.056,z],[.269,-.004,z+.048],.053,.009,false,small)
   }
   B.add(surface(far?3:5,far?2:4,(u,v)=>[d*u*.422,.049*sin(PI*v)-.05*u,-.214+v*(.496-.243*u)+.13*u,u,v,tint(snow,.946-u*.316)]),WHITE)
   if(!far)for(let i=0;i<10;i++){
      const t=i/9
      feather(B,d,[.082+.117*t,.027,-.176+t*.367],[.756-.395*t**1.74,-.147+.147*t,-.102+.683*t],.071+.023*t,.036,true,small)
      if(i<7&&(!level||i%2===0))feather(B,d,[.021,.06,-.192+.049*i],[.479-.163*t,-.015,-.069+.68*t],.071,.026,false,small)
   }
   A.draw(wing,w.pal.arch);B.draw(hand,w.pal.arch)
 }
 sweep(b,[[0,.239,-1.119],[0,.243,-1.206],[0,.241,-1.354],[0,.23,-1.496]],[.036,.032,.019,.001],[0x715b36,0xb79d59,0x494539],.841,far?4:level?6:8,level?3:10)
 if(!level)b.rod(0x443420,[0,.219,-1.164],[0,.228,-1.486],.012,.001,0,5)
 b.draw(root,w.pal.arch)
 return root
}
export function cranes(w){
 const rand=rng(371),source=crane(w),packs=[]
 const meshes=p=>{const list=[];p.traverse(o=>{if(o.isMesh)list.push(o)});return list}
 const variants=[meshes(crane(w,1)),meshes(crane(w,2))]
 w.paintedCrane=source
 for(let i=0;i<10;i++){
   const p=i===0?source:source.clone()
   w.scene.add(p)
   const near=i<3,index=near?i:i-3,speed=near?.198:.167
   const radius=near?24.61+rand(-1.93,1.89):38+rand(-2.84,2.83)
   const phase=near?-2.689-index*.151:-.871+index*.118
   const x=near?-.5:31,z=near?1:-93,y=near?7.51+rand(-.89,1.621):21.39+rand(-1.2,4.86)
   const path=(u,V)=>V.set(x+sin(u*tau)*radius,y,z+cos(u*tau)*radius)
   const height=safeAltitude(w,path,tau*radius,1.54,3.421)
   const wings=p.children.filter(o=>o.isGroup)
   const bodies=meshes(p),envelope=new T.Box3()
   ;(w.performers??=[]).push({o:p,bounds:envelope})
   const vantage={distance:eye=>p.position.distanceTo(eye)/(1+1.27*(w.journey.zoom||0))}
   for(let [level,bank] of variants.entries()){
      for(let [n,o] of bodies.entries()){
         const far=bank[n].geometry
         ;(w.ranges??=[]).push({o,full:o.geometry,far,bounds:vantage,range:level?82.5:34,independent:true})
      }
   }
   packs.push({p,wings,envelope,near,i,phase,speed,path,height,bank:airYield(2.637,.374,i%2?1:-1)})
 }
 const target=vec(),basis=new T.Matrix4()
 function poseCrane(t,pos){
    const rise=w.rise(t)
    for(let {p,wings,envelope,near,i,phase,speed,path,height,bank} of packs){
      const a=phase-speed*t
      const at=(v,P)=>{
        path(v/tau,P)
        P.y=height(v/tau,rise)+sin(v*2+i*.421)*.784+sin(v*5+i)*.243
        return P
      }
      at(a,p.position);at(a-.036,target)
      const shift=bank(p.position,pos,t)
      p.position.add(shift);target.add(shift)
      if(pos&&w.journey.mode==='play')w.dragonGuard.addBird(p.position,near?1.724:1.898)
      p.quaternion.setFromRotationMatrix(basis.lookAt(p.position,target,up))
      p.rotateZ(-.129-.048*sin(a*3.))
      p.scale.setScalar(near?1.074:1.181)
      envelope.min.copy(p.position).addScalar(-2.083)
      envelope.max.copy(p.position).addScalar(2.083)
      const u=t*4.631+i*2.41,f=.139+.861*smooth(sin(t*1.129+i*.71),-.52,.331)
      for(let j=0;j<2;j++){
        const d=j===0?-1:1,wing=wings[j],hand=wing.children[0]
        wing.rotation.z=d*(.089+f*.584*sin(u))
        hand.rotation.z=d*(-.127+f*.623*sin(u-1.018))
        hand.rotation.x=-.082+f*.079*cos(u-.764)
      }
    }
 }
 w.actors.push(({t,pos})=>poseCrane(t,pos))
 if(__DEBUG__)w.cranes={packs,pose:poseCrane}
}
