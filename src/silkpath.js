// A real stair of 76 fan-shaped treads on each margin. Brackets bear on
// the two rollers before the path curves round the back of the mountains.
// The final landing changes altitude with the actual ink, not a visual scale.
import {T,PI,tau,half,sin,cos,lerp,hypot,max,min,abs,clamp,smooth,vec,col,mesh,group,surface,Batch,WHITE,WOOD,GLAZE,PAVE} from './base'
import {pair,gilt,wire,bronze,malachite,teal,turn,flourish,lotusBoss} from './craft'
const width=.852,sideX=17.963,front=1.412,back=-11.864,R=2.836,neck=1.788
const elbow=front-back-R,arc=half*R,bend=elbow+arc,total=bend+sideX-R-neck
const n=76
const red=0xb6452a,cedar=0x7b331e,ink=0x1f3e45,ochre=0xffb554,honey=0xffea94
function height(q){return .186+(q.H-.186)*(q.s+.092*sin(PI*q.s))}
export function switchback(hill){
 const center=hill.at(0,hill.top(0))
 const H=clamp(max(6.753,hill.high[1]*.804,center+.523),6.41,14.346)
 const at=(side,t,h=0,v=0)=>{
    const s=t*total
    let x,z
    if(s<elbow){x=sideX+v;z=front-s}
    else if(s<bend){
      const a=(s-elbow)/R
      x=sideX-R+(R+v)*cos(a)
      z=back+R-(R+v)*sin(a)
    }else{x=sideX-R-(s-bend);z=back-v}
    return [side*x,height({H,s:t})+h,z]
 }
 return {at,H,n,width,neck,front,back,sideX,total}
}
function stair(block,rail,f,l,side,track,small){
 const {at,H}=track
 const pt=(k,v,h)=>at(side,k/n,h,v)
 const t0=height({H,s:1/n})
 for(let i=0;i<n;i++){
   const base=pt(i,0,0)[1],prev=i?pt(i-1,0,0)[1]:0
   const u=pt(i,-width,0),v=pt(i,width,0),r=pt(i+1,-width,0),s=pt(i+1,width,0)
   const p=(a,t,y=0)=>[lerp(lerp(u[0],r[0],t),lerp(v[0],s[0],t),a),base+y,lerp(lerp(u[2],r[2],t),lerp(v[2],s[2],t),a)]
   const rise=base-prev+.091
   // Top, bottom, riser and visible edges share exact seams. No boxy
   // overlap at the two quarter turns. Only these treads grant support.
   block.add(surface(1,1,(a,t)=>p(a,t),side===-1),i%4===0?0xffc593:i%4===2?0xffb675:0xe99065,WOOD)
   block.add(surface(1,1,(a,t)=>p(a,t,-.276),side===1),cedar,WOOD)
   block.add(surface(1,1,(a,v)=>p(a,0,-v*rise)),red,WOOD)
   for(let k of [0,1]){
      block.add(surface(1,1,(v,t)=>p(k,t,-v*.276)),cedar,WOOD)
      const a=k===0?.066:.934
      f.add(surface(1,1,(u,t)=>p(a+(u-.5)*.083,t,.0037)),malachite)
      f.add(surface(1,1,(u,t)=>p(a+(u-.5)*.017,t,.0061)),wire)
   }
   f.add(surface(1,1,(u,t)=>p(.118+.764*u,.013+.066*t,.006)),i%4?0x8f481e:gilt)
   if(i%4===0){
      const [x,y,z]=pt(i+.121,.002,-.009)
      f.box(0xffcb60,x,base+.009,z,.093,.012,.093,0,0,PI/4)
   }
 }
 for(let a of pair){
   // Bottom chord is pinned on the outside of the wood.
   for(let i=0;i<n;i+=4){
      const N=pt(i,.822*a,-.241),P=pt(i+4,.822*a,-.241)
      rail.rod(0x332e2b,N,P,.097,.097,WOOD,7)
      f.rod(gilt,pt(i,.847*a,-.294),pt(i+4,.847*a,-.294),.052,.051,0,6)
   }
   for(let i=0;i<=n;i+=4){
      const v=.844*a,[x,y,z]=pt(i,v,0)
      const lamp=i%20===0||i===n
      rail.box(red,x,y+.327,z,.096,1.213,.096,WOOD)
      f.box(malachite,x,y+.151,z,.146,.29,.146)
      f.box(gilt,x,y+.316,z,.152,.044,.152)
      f.box(gilt,x,y+.953,z,.136,.078,.136)
      if(!lamp)f.egg(teal,x,y+.986,z,.067,.097,.067,GLAZE,8)
      else{
         const pieces=[[0,.181,bronze],[.031,.189,gilt],[.061,.141,teal],[.297,.141,teal],[.323,.187,gilt],[.368,.159,malachite],[.416,.098,teal],[.457,.049,wire],[.49,.003,bronze]]
         turn(f,x,y+.962,z,pieces,8)
         l.cyl(0xffb542,x,y+1.14,z,.15,.213,.15,0,8)
         for(let m=0;m<4;m++){
           const X=x+.148*sin(m*half),Z=z+.148*cos(m*half)
           f.rod(0x5d2b1e,[X,y+1.013,Z],[X,y+1.283,Z],.012,.012,0,5)
         }
      }
      if(i===n)continue
      for(let h of [.394,.851]){
        const A=pt(i,v,h),B=pt(i+4,v,h)
        rail.rod(red,A,B,h>.5?.051:.033,h>.5?.051:.033,WOOD,7)
        if(h>.5)f.rod(gilt,pt(i,v,h+.041),pt(i+4,v,h+.041),.019,.019,0,6)
      }
      if(i%8===4&&i>14){
        const [X,Y,Z]=pt(i,0,-.32)
        f.rod(gilt,[x,y-.161,z],[X,Y-.45,Z],.033,.019,0,5)
      }
   }
 }
 // Fitted brackets where the path climbs past the roller. The remaining
 // span hangs from curled iron braces and droppers.
 for(let i=8;i<27;i+=6){
   const [x,y,z]=pt(i,.596,-.315)
   const base=[side*19.532,1.417,z]
   rail.rod(red,[x,y,z],base,.086,.117,WOOD,8)
   rail.rod(ink,pt(i,-.463,-.284),base,.094,.109,WOOD,8)
   f.egg(gilt,...base,.184,.16,.216,0,9)
 }
 for(let i=34;i<n-2;i+=8){
    const [x,y,z]=pt(i,0,-.29)
    f.rod(0x7b3e2c,pt(i,-.851,-.248),pt(i,.85,-.248),.136,.137,WOOD,8)
    f.cyl(gilt,x,y-.14,z,.167,.217,.233,0,8)
    f.cyl(teal,x,y-.624,z,.007,.783,.128,0,9)
    f.ring(wire,x,y-.317,z,.152,.019,half,0,0,12,5)
 }
}
function terrace(b,rail,f,l,H){
 b.box(0x864633,0,H-.153,back,2*neck,.293,3.327,WOOD)
 for(let k=-6;k<=6;k++){
    const z=back+k*.255
    f.box(k%2?0xe67341:0xff9a59,0,H-.019,z,2*neck,.034,.251,WOOD)
 }
 f.box(teal,0,H-.273,back,2*neck+.114,.142,3.462)
 f.box(gilt,0,H-.173,back,2*neck+.177,.055,3.415)
 for(let d of pair){
   const z=back+d*1.542
   for(let i=-1;i<=1;i++){
     let x=i*1.657
     rail.box(red,x,H+.366,z,.129,1.107,.129,WOOD)
     f.box(gilt,x,H+.93,z,.189,.071,.189)
     f.egg(teal,x,H+1.037,z,.083,.119,.087,GLAZE,8)
     if(i===1)continue
     for(let h of [.37,.845])rail.rod(red,[x,H+h,z],[x+1.657,H+h,z],.071,.069,WOOD,9)
     f.rod(wire,[x,H+.893,z],[x+1.657,H+.893,z],.027,.027,0,6)
     f.frame(x+.837,H+.558,z,d===1?0:PI,()=>lotusBoss(f,0,0,0,.185))
   }
   for(let a of pair){
      rail.rod(red,[a*1.657,H+.821,z],[a*neck,H+.827,back+d*.871],.067,.067,WOOD,7)
   }
 }
 const profile=[[-2.061,.04,gilt],[-1.686,.283,teal],[-1.172,.577,malachite],[-1.047,.681,gilt],[-.919,.961,bronze],[-.784,1.16,teal],[-.645,1.28,gilt],[-.344,1.537,ink]]
 turn(rail,0,H,back,profile,20)
 for(let i=0;i<10;i++){
   const a=i*tau/10
   const p=(v,u)=>[v*sin(a),H+u,back+v*cos(a)]
   f.tube(wire,[p(1.521,-.346),p(1.182,-.72),p(.883,-.956)],.048,7,5,.015)
 }
}
export function rise(w,field){
 const track=field.track=switchback(field.hill)
 const b=new Batch(),rail=new Batch(),f=new Batch(),l=new Batch()
 for(let side of pair)stair(b,rail,f,l,side,track,w.compact)
 terrace(b,rail,f,l,track.H)
 const all=[[b,w.pal.arch,2,'踏云 · 两道扇阶'],[rail,w.pal.arch,1,'踏云 · 栏与望柱'],[f,w.pal.arch,0,'踏云 · 铜饰'],[l,w.pal.light,0,'踏云 · 短灯']]
 for(let [batch,mat,solid,name] of all){
   const o=batch.draw(null,mat)
   o.name=name;field.share(o,solid)
   batch.release()
 }
}
