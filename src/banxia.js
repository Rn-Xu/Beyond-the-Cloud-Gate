// The keeper of the herb drawers. Dimensions in metres, facing +Z.
import {T,PI,half,tau,sin,cos,exp,abs,mod,lerp,min,max,smooth,clamp,col,vec,tint,group,mesh,lit,WHITE,Batch,surface} from './base'
import {ramp,pa,sweep,side,X,Y,plume} from './carving'
import {pair,wire,gilt,bronze,turn,weld,lotusBoss} from './craft'
import {milk,peach,apricot,toast,burnt,oxblood,jade,spruce,light,finishCat,catFace} from './tabby'
import {pelt} from './pelt'
const cream=col(milk),stripe=col(toast),orange=col(apricot)
const band=(u,c,h)=>1-smooth(abs(u-c),h*.591,h)
const lerpPoint=(p,x,y,z,fx,fy,fz,u)=>p.set(lerp(x,fx,u),lerp(y,fy,u),lerp(z,fz,u))
export const stepLength=.706

function trunk(p,m,rich){
 const radius=[.026,.143,.186,.171,.153,.163,.152,.113,.058]
 const a=pelt(p,m.fur,'虎纹 · 脊背',rich?52:30,rich?62:32,radius,
   [.026,.142,.183,.169,.168,.195,.169,.128,.076],(t,x,y)=>{
      let tone=col(apricot).lerp(col(peach),.313+.187*abs(x)-y*.199)
      let line=0
      for(let i=0;i<6;i++){
         const mid=.081+.143*i+.044*sin(y*3+i*.84)+.027*x
         const low=i%2?-.201:.151
         line=max(line,band(t,mid,.031+.018*y)*smooth(y,low,low+.43))
      }
      tone.lerp(stripe,.735*max(line,.64*smooth(y,.864,.986)))
      const bib=lerp(-.416,.78,smooth(t,.577,.968))
      return tone.lerp(cream,1-smooth(y,bib-.067,bib+.041))
   },2)
 return (sit,breath,bob,step,sway)=>{
    const v=a.knots
    const y=.413+breath,py=y-.183*sit
    v[0].set(sway*.7,py-.013,-.379)
    v[1].set(sway,py,-.321)
    v[2].set(sway,py+.006+.019*sit,-.218)
    v[3].set(sway*.46,py+.067*sit,-.119)
    v[4].set(0,y-.021-.005*sit,.003-.039*sit)
    v[5].set(-sway*.41,y+step+.038*sit,.139-.078*sit)
    v[6].set(-sway*.83,y+.05+step+.053*sit,.225-.084*sit)
    v[7].set(-sway,y+.117+bob+.051*sit,.274-.113*sit)
    v[8].set(-sway,y+.188+bob+.043*sit,.299-.146*sit)
    a.bend()
 }
}
function tail(p,m,rich){
 const r=[.042,.051,.059,.061,.065,.067,.067,.064,.056,.029,.001]
 const a=pelt(p,m.fur,'回云 · 蓬尾',rich?21:13,rich?78:44,r,r,(t,x,y)=>{
   const shade=.909+.064*cos(y*17+t*7)+.049*cos(x*9+t*4.4)
   const q=.5+.5*cos(t*tau*6.66+.496*x+.148*y)
   return col(peach).lerp(orange,.783).lerp(stripe,.842*smooth(q,.494,.823)).lerp(cream,smooth(t,.734,.791)).multiplyScalar(shade)
 })
 // The last three vertebrae are bent separately; the tip stays supple
 // even when the heavier part of the tail lies still against the floor.
 const parameters=[[-.262,.436,0,-.227,.221,0],[-.405,.467,.033,-.403,.184,.042],[-.507,.548,.101,-.483,.122,.24],
      [-.551,.672,.159,-.319,.094,.425],[-.561,.823,.187,-.063,.083,.489],
      [-.516,.961,.166,.176,.087,.423],[-.435,1.033,.117,.33,.084,.314],[-.365,1.055,.023,.411,.086,.15],
      [-.313,1.034,-.086,.437,.082,.003],[-.298,.972,-.163,.411,.084,-.078],[-.304,.954,-.181,.408,.086,-.086]]
 return (t,sit,walk,cycle)=>{
    const c=1-sit
    for(let i=0;i<a.knots.length;i++){
       const [z,y,x,Z,Y,X]=parameters[i],u=i/10
       const wag=u*u*(sin(t*2.19-u)*.125+.103*sin(t*.961-1.827*u))
       const swish=.174*sin(cycle*tau-u*3.1)*u*walk
       const high=.061*u*u*cos(2.372*t-2*u)
       lerpPoint(a.knots[i],x+wag+swish,y+high,z-.34*u*walk,X+.029*wag,Y+.07*wag+.57*u**6*(.104+high),Z+.36*wag,sit)
       // At intermediate poses take the tail around the rump, never through it.
       a.knots[i].x+=.283*4*sit*c*smooth(u,.083,.65)
    }
    a.bend()
 }
}
function paw(s,front,d,m,rich){
 const p=group(s),b=new Batch(),n=rich?15:9
 const sock=front?milk:0xffdfac
 b.egg(sock,0,.057,.021,.066,.053,.083,0,n,-.089)
 for(let j=0;j<3;j++){
    const x=(j-1)*.036
    b.egg(sock,x,.044,.078+(j===1?.009:0),.029,.036,.039,0,n,0,.13*(j-1))
    if(rich)b.egg(0xcd7860,x,.009,.084,.017,.011,.021,0,9)
 }
 b.egg(0xbc654e,0,.006,.014,.039,.012,.033,0,n)
 if(rich){
    for(let k of pair)sweep(b,side([[.02,.025,.11],[.02,.048,.113],[.018,.063,.102],[.017,.067,.081]],k),
      [.0013,.002,.0019,.0005],0xc68d64,.62,5,9,X)
 }
 b.draw(p,m.fur).name='踏雪 · 趾垫'
 return p
}
function limb(p,m,rich,d,front){
 const foot=paw(p,front,d,m,rich)
 const r=front?[.034,.079,.081,.058,.05,.047,.033]:[.043,.089,.099,.091,.056,.046,.03]
 const a=pelt(p,m.fur,(front?'前':'后')+(d>0?'左':'右')+' · 步态',rich?21:12,rich?30:16,r,
   front?[.047,.077,.069,.06,.048,.037,.024]:[.041,.096,.114,.104,.063,.044,.028],(t,x,y)=>{
      let c=col(peach).lerp(orange,.57+.36*x)
      const v=t+.048*y-.006*x
      c.lerp(stripe,.64*max(band(v,.279,.057),band(v,.439,.041)))
      return c.lerp(cream,smooth(v,front?.442:.628,front?.536:.706))
   },1)
 return (sit,walk,cycle,sway,bob,lift,step)=>{
    const phase=mod(cycle+(d>0?.5:0)+(front?0:.284))
    const stance=.596
    const swing=clamp((phase-stance)/(1-stance))
    // Horizontal displacement exactly cancels forward motion for the
    // stance part of a stride. Opposite fore/hind feet lift in pairs.
    const liftOff=sin(PI*swing)**1.36
    const reach=stepLength*(.5*stance-phase+smooth(swing))*walk
    const up=walk*liftOff*(front?.098:.089)
    const wave=front&&d===1?lift:0
    const K=a.knots
    const X=d*(front?.103:.118),Y=front?.442+step:.425+.01*walk
    const x=X+d*(wave*.022+up*.101),z=(front?.195:-.233)+reach+(front?-.003:.176)*sit+.163*wave
    const h=.006+up+.328*wave
    foot.position.set(x,h,z)
    foot.rotation.set(-.803*wave+.36*liftOff*walk*cos(PI*swing),d*.057,-.183*d*wave)
    if(front){
       K[0].set(.592*X-sway,Y+.057,.165-.048*sit)
       K[1].set(.876*X-sway,Y-.018,.191-.048*sit)
       K[2].set(X,Y-.083,.182+.192*reach-.036*sit)
       K[3].set(X*1.054,.262+.135*wave+up*.37,.149+.446*reach+.026*sit+.082*wave)
       K[4].set(X,.182+up*.818+.226*wave,.159+.751*reach+.013*sit+.136*wave)
       K[5].set(x,h+.079-.021*wave,z-.021-.018*wave)
    }else{
       K[0].set(.551*X+sway,Y+.084-sit*.187,-.213)
       K[1].set(.855*X+sway,Y+.004-sit*.18,-.218)
       K[2].set(X*1.074+sway,.341-.13*sit+.023*walk*liftOff,-.198+.269*reach+.023*sit)
       K[3].set(X*1.192,.25-.084*sit+up*.66,-.182+.506*reach+.052*sit)
       K[4].set(X*1.201,.151-.058*sit+up*.65,-.251+.766*reach+.119*sit)
       K[5].set(x,h+.078,z-.044-.011*sit)
    }
    K[6].set(x,h+.048+.009*wave,z+.004)
    a.bend()
 }
}
function collar(p,m,rich){
 const frame=group(p),b=new Batch(),f=new Batch(),a=new Batch()
 const necklace=(s,dy=0,w=.168)=>[w*sin(s),-.097*cos(s)+dy,.144*cos(s)]
 let pts=Array.from({length:46},(_,i)=>necklace(i/45*tau))
 b.tube(oxblood,pts,.028,rich?58:29,rich?12:6)
 for(let d of pair){
    const P=Array.from({length:55},(_,i)=>necklace(i/54*tau,.023*d,.171))
    f.tube(gilt,P,.006,rich?64:22,rich?7:4)
 }
 if(rich)for(let j=0;j<19;j++){
    const xyz=necklace((j+.5)*tau/19,0,.194)
    f.egg(j%2?wire:gilt,xyz[0],xyz[1]-.009,xyz[2]*1.14,.006,.007,.005,0,8)
 }
 b.draw(frame,m.fur).name='绛绳'
 f.draw(frame,m.gold)
 const knot=group(frame,0,-.092,.159)
 const r=new Batch()
 r.ring(gilt,0,-.018,.014,.025,.005,0,0,0,22,6)
 r.ring(wire,0,-.046,.016,.016,.004,0,half,0,20,6)
 // A double gourd pierced by a gilt neck ring and tied on red silk.
 turn(a,0,-.128,.023,[[0,0,spruce],[.003,.016,spruce],[.012,.031,jade],[.034,.039,jade],
   [.051,.032,jade],[.063,.018,spruce],[.068,.016,spruce],[.077,.022,jade],[.092,.023,jade],[.104,.014,light],[.112,0,spruce]],rich?22:13)
 for(const [h,R] of [[-.117,.03],[-.061,.019],[-.029,.02]]){
    r.ring(wire,0,h,.023,R,.004,half,0,0,rich?26:14,5)
 }
 if(rich){
    for(let d of pair)plume(a,side([[0,-.057,.021],[.019,-.05,.045],[.042,-.047,.052],[.059,-.066,.027]],d),.012,
      [spruce,jade,light],Y,.88*d,12,.338,9)
    lotusBoss(r,0,-.091,.062,.026,0,6)
 }
 a.draw(knot,m.gem).name='药葫芦 · 青玉'
 r.draw(knot,m.gold)
 return (sit,walk,cycle,sway,bob,lift)=>{
    frame.position.set(-sway,.468+.068*sit+bob,.208-.096*sit)
    frame.rotation.x=-.293*sit
    knot.rotation.set(-.314-.141*walk*cos(tau*cycle)-.123*sit,.217*sin(cycle*tau),.223*sway-.38*walk*sin(tau*cycle)+.073*lift)
 }
}
export function houseCat(w,p,rich=!w.compact){
 const m=finishCat(w),root=group(p)
 root.name='半夏 · 守药灵狸'
 const back=trunk(root,m,rich),swayTail=tail(root,m,rich)
 const dress=collar(root,m,rich)
 const mask=catFace(root,m,rich)
 const limbs=pair.flatMap(d=>[limb(root,m,rich,d,true),limb(root,m,rich,d,false)])
 const {head,eyes,ears}=mask
 function animate({t,sit=0,walk=0,cycle=0,pet=0,paw=0,yaw=0,pitch=0,roll=0,drowsy=0}){
    const step=-.0173*cos(2*tau*cycle+.191)*walk
    const breath=.0091*sin(2.91*t)
    const sway=walk*.023*sin(tau*cycle)
    const bob=breath+step-.037*pet+.007*paw
    back(sit,breath,step,step,sway)
    swayTail(t,sit,walk,cycle)
    dress(sit,walk,cycle,sway,bob,pet)
    for(const move of limbs)move(sit,walk,cycle,sway,bob,paw,step)
    head.position.set(-sway+.019*pet,.657+.049*sit+bob,.327-.136*sit+.032*pet)
    head.rotation.set(-pitch+.052*pet+.019*sin(1.43*t)-.016*walk*sin(tau*cycle*2)+.142*drowsy,
      yaw+.05*walk*sin(tau*cycle)+.047*sin(1.942*t)*pet,roll-.15*pet+.023*cos(1.736*t),'YXZ')
    const blink=max(pet*.99,1-smooth(abs(mod(t+1.57,4.184)-3.407),.027,.134),
          1-smooth(abs(mod(t+1.89,7.235)-4.936),.014,.153),drowsy*.826)
    for(let i=0;i<2;i++){
       const d=pair[i],o=eyes[i]
       o.opened.scale.y=max(.012,1-blink*1.23)
       o.opened.visible=blink<.706
       o.closed.visible=!o.opened.visible
       const twitch=(1-smooth(abs(mod(t+i*1.62,5.71)-2.976),0,.336))*sin((t+i*1.62-2.976)*25)
       ears[i].rotation.set(.064*cos(t*1.935+d)-.221*pet-.142*twitch,.093*d+.194*twitch,-d*(.062+.107*pet-.223*twitch),'YXZ')
    }
 }
 animate({t:0})
 return {root,head,ears,eyes,animate}
}
