// A through-axle waterwheel. Each scoop is built from two staves and a
// slanted lip, and the two rim sections leave the middle of the wheel open.
import {T,PI,tau,half,sin,cos,abs,smooth,clamp,lerp,rng,vec,col,tint,surface,group,mesh,Batch,WHITE,STONE,WOOD,PAVE} from './base'
import {pair,wire,gilt,turn,teal,bronze,malachite,leafRelief,lotusBoss,jewel,flourish,weld} from './craft'
const grain=0x823d29,dark=0x49212a,lacquer=0xa74625,slate=0x463849,brass=0xc07e3a,enamel=0x095c62,edge=0xffcd78
export const axleY=2.151,outer=1.941,px=2.858,pz=1.931,poolCenter=.774,standZ=2.299
function rim(b,r,D,dz,width,c,n=64){
 const profile=[[r-width,-dz],[r,-dz],[r,dz],[r-width,dz],[r-width,-dz]]
 for(let j=0;j<4;j++){
    const A=profile[j],B=profile[j+1]
    b.add(weld(surface(n,1,(u,v)=>{
       const a=u*tau,r=lerp(A[0],B[0],v)
       return [r*cos(a),r*sin(a),D+lerp(A[1],B[1],v),u*5,v,c]
    }),n),WHITE,c===grain?WOOD:0)
 }
}
function bath(b,f){
 const section=[[.064,1,slate],[.108,1.014,teal],[.142,1.025,bronze],[.172,1.02,brass],
  [.192,1.008,slate],[.277,.998,0x28727a],[.286,1.012,bronze],[.309,1.012,gilt],
  [.316,1.002,brass],[.33,.994,0x23565c],[.335,.971,0x225662],
  [.334,.947,enamel],[.335,.931,gilt],[.334,.916,edge],[.306,.911,teal],[.109,.909,slate]]
 b.add(weld(surface(80,section.length-1,(u,v,i,j)=>{
    const [h,r,c]=section[j],a=tau*u
    return [px*r*sin(a),h,poolCenter+pz*r*cos(a),5*u,v,c]
 }),80),WHITE)
 b.add(weld(surface(68,6,(u,v)=>{
    const a=tau*u,c=col(0x0a4055).lerp(col(0x4a9690),v**2)
    return [.912*v*px*sin(a),.118,poolCenter+.912*v*pz*cos(a),v*sin(a),v*cos(a),c]
 },true),68),WHITE,PAVE)
 for(let j=0;j<40;j++){
    const a=tau*j/40,X=px*sin(a),Z=pz*cos(a)
    const x=X*.961,z=Z*.961+poolCenter
    f.box(j%5===0?gilt:bronze,x,.339,z,.075,.016,.075,0,0,.785+a)
    const normal=Math.atan2(pz*sin(a),px*cos(a))
    f.frame(1.007*X,.226,poolCenter+1.007*Z,normal,q=>{
       q.box(0x193e48,0,0,0,.196,.095,.028)
       q.box(gilt,0,.002,.014,.073,.073,.023,0,0,0,PI/4)
       for(let d of pair)q.box(brass,d*.075,0,.012,.009,.065,.019)
    })
 }
 for(let i=0;i<3;i++){
    f.add(weld(surface(44,1,(u,v)=>{
        const a=tau*u,r=.712+.071*i+.012*v
        return [px*r*sin(a),.124,poolCenter+pz*r*cos(a)]
    }),44),i===1?enamel:brass)
 }
}
function rest(b,f){
 // A pair of open bronze forks support the finished sword above the water.
 const z=standZ
 for(let d of pair){
    const x=d*.488
    turn(b,x,.108,z,[[0,.213,slate],[.223,.199,slate],[.258,.212,gilt],
     [.321,.162,bronze],[.353,.123,teal],[.399,.081,gilt],[.621,.091,dark],
     [.672,.117,brass],[.719,.101,teal],[.748,.073,bronze],[.81,.052,edge]],10)
    f.ring(gilt,x,.731,z,.096,.016,half,0,0,12,5)
    // The hilt and the mid-blade have unequal thicknesses. Cut both
    // U-shaped bearings to the actual lower edge at the two contacts.
    const y=d<0?1.04587:1.02692
    b.cyl(teal,x,(y+.837)*.5,z,.049,y-.89,.056,0,12)
    b.cyl(brass,x,y-.074,z,.057,.045,.073,0,10)
    b.rod(0x65322b,[x-.037,y-.037,z],[x+.037,y-.037,z],.037,.037,0,16)
    f.rod(brass,[x,y-.037,z-.043],[x,y-.037,z+.043],.031,.031,0,10)
    for(let q of pair){
        b.tube(brass,[[x,y-.045,z],[x,y-.028,z+q*.059],[x,y+.036,z+q*.104],[x,y+.145,z+q*.124],[x,y+.181,z+q*.153]],.032,14,8,.021)
        f.egg(edge,x,y+.183,z+q*.153,.029,.031,.03,0,9)
        f.tube(gilt,[[x,y+.064,z+q*.111],[x,y+.13,z+q*.158],[x,y+.09,z+q*.206],[x,y+.068,z+q*.167]],.012,8,6,.004)
    }
 }
 b.box(dark,0,.71,z,1.097,.159,.127,WOOD)
 for(let y of [.618,.786])b.box(gilt,0,y,z,1.03,.042,.168)
 b.box(enamel,0,.714,z+.069,.855,.126,.014)
 for(let d of pair){
   f.tube(brass,[[d*.032,.615,z],[d*.218,.592,z],[d*.356,.531,z],[d*.417,.454,z]],.032,9,6,.029)
   flourish(f,(x,y,h)=>[d*(x*.339+.069),.687+.238*y,z+.081+h],.008)
 }
 lotusBoss(f,0,.715,z+.105,.121,0,8)
}
export const channelY=4.861,channelX=.534,channelZ=-.198
function flume(b,f){
 // Source buried in the wall. A stepped sluice spills onto the first bucket.
 const h=channelY,x=channelX,z=channelZ,d=4.178
 const Y=q=>h-(q-z)*.092
 for(let [length,X,y,w,t,color] of [[.19,0,-.098,.697,.128,grain],[.19,0,-.202,.561,.091,dark]]){
    b.box(color,x+X,Y(z-d*.5)+y,z-d*.5,w,t,d,WOOD,.092)
 }
 for(let i of pair){
   const a=x+i*.327
   b.box(lacquer,a,Y(z-d*.5)+.087,z-d*.5,.076,.253,d+.093,WOOD,.092)
   b.box(brass,a,Y(z-d*.5)+.216,z-d*.5,.088,.036,d+.108,0,.092)
   for(let q of [-.151,-1.191,-2.158,-3.17]){
     f.box(bronze,a,Y(q+z)+.037,q+z,.097,.396,.101,0,.092)
     f.egg(gilt,a,Y(q+z)+.258,q+z,.064,.064,.064,0,7)
   }
   let Z=z-1.671
   const H=Y(Z)-.16
   b.rod(dark,[x+i*.276,H,Z],[x+i*.469,H-2.321,Z-2.338],.114,.123,WOOD,8)
   b.rod(grain,[a,H,Z],[a,H+1.911,Z],.071,.086,WOOD,8)
   b.rod(bronze,[a,H-.021,Z+.813],[a,H+.742,Z],.048,.048,0,6)
   jewel(f,a,h+.074,z+.053,.066,teal)
 }
 b.box(0x26555a,x,h-.104,z,.866,.209,.138)
 b.box(brass,x,h-.023,z,.856,.042,.154)
 b.box(bronze,x,h-.204,z,.886,.053,.164)
 f.box(dark,x,h-.099,z+.074,.341,.139,.025)
 for(let i of pair){
    f.tube(gilt,[[x+i*.149,h-.033,z],[x+i*.436,h-.091,z],[x+i*.583,h+.034,z],[x+i*.521,h+.167,z],[x+i*.454,h+.131,z]],.052,12,7,.011)
 }
}
export function millwork(parent,pal){
 const root=group(parent),spindle=group(root,0,axleY,0)
 const b=new Batch(),f=new Batch(),r=new Batch()
 float(r)
 bath(b,f)
 hinge(b,f)
 rest(b,f)
 flume(b,f)
 root.name='寒泉 · 汲水轮';spindle.name='二十四斗'
 const shell=b.draw(root,pal.arch,true)
 r.draw(spindle,pal.arch,true)
 const trim=f.draw(root,pal.sculpt)
 b.release();f.release();r.release()
 return {root,shell,trim,spindle,pose(t,k=0){spindle.rotation.z=-t*.578-k}}
}
function float(b){
 for(let d of pair){
   const D=d*.361
   rim(b,1.734,D,.046,.141,grain)
   rim(b,1.748,D,.056,.036,brass)
   rim(b,1.615,D,.055,.042,bronze)
   rim(b,.718,D*.689,.041,.066,enamel,48)
   rim(b,.682,D*.689,.044,.015,edge,48)
   b.ring(brass,0,0,d*.171,1.283,.029,0,0,0,64,5)
 }
 for(let i=0;i<24;i++){
   const a=i*tau/24,c=cos(a),s=sin(a)
   const P=(u,r,z)=>[r*c-u*s,u*c+r*s,z]
   const R=(k,h,r,z,W,H,D,bias=0,f=0)=>b.box(k,...P(h,r,z),W,H,D,f,0,0,a+bias)
   R(dark,-.022,1.723,0,.426,.067,.714,.18,WOOD)
   R(grain,.091,1.873,0,.143,.068,.748,.861,WOOD)
   R(brass,.138,1.926,0,.029,.076,.767,.861)
   for(const d of pair){
      R(oxide(i),.069,1.774,d*.343,.283,.217,.054,-.056,WOOD)
      b.rod(gilt,P(-.009,1.659,d*.416),P(-.009,1.659,d*.451),.046,.042,0,8)
      R(edge,.039,1.819,d*.371,.027,.136,.011)
      b.egg(brass,...P(.074,1.706,d*.372),.035,.035,.026,0,6)
      if(i%2===0){
         const z=d*.26
         const A=P(0,.273,z*.576),B=P(.009*d,1.61,z*1.328)
         b.rod(dark,A,B,.081,.063,WOOD,8)
         for(let [r,q,w] of [[.443,.562,.085],[.746,.829,.078],[1.218,1.273,.071],[1.478,1.581,.073]]){
            const V=u=>P(.006*d*u,u,z*(.422+.565*u))
            b.rod(r<.8?brass:bronze,V(r),V(q),w,w,0,8)
         }
         for(let side of pair){
            const A=P(0,.798,z*.953),B=P(side*.332,1.567,z*1.31)
            b.rod(bronze,A,B,.026,.044,0,6)
         }
         leafRelief(b,(x,y,h)=>P(x,y,z*(.425+.558*y)+d*(.071+h)),[0,.761],[0,1.42],.09,[enamel,malachite,brass],0,6,.036)
      }
   }
 }
 b.rod(dark,[0,0,-.439],[0,0,.439],.419,.419,WOOD,20)
 for(let d of pair){
   for(let [a,q,r,c] of [[.325,.38,.457,gilt],[.366,.439,.439,enamel],[.427,.457,.398,gilt],[.444,.463,.311,dark]]){
      b.rod(c,[0,0,d*a],[0,0,d*q],r,r-.009,0,20)
   }
   for(let i=0;i<12;i++)b.egg(edge,.357*cos(tau*i/12),.357*sin(tau*i/12),d*.458,.024,.024,.027,0,7)
 }
}
const oxide=i=>i%2?0xb34421:0x8a3124
function hinge(b,f){
 b.rod(0x423540,[0,axleY,-1.06],[0,axleY,1.056],.218,.208,WOOD,18)
 for(let d of pair){
    const z=d*.743
    for(let side of pair){
       const x=side*.917
       turn(b,x,.115,z,[[0,.236,slate],[.21,.199,slate],[.233,.208,gilt],[.269,.173,bronze],[.334,.142,teal],[.374,.136,gilt]],8)
       const at=t=>[x*(1-t),lerp(.262,axleY,t),z]
       b.rod(grain,at(.027),at(.967),.116,.142,WOOD,8)
       for(let a of [.14,.175,.666,.724,.826])f.rod(a>.701?bronze:gilt,at(a),at(a+.026),.15,.145,0,8)
       b.rod(dark,[0,1.158,z],at(.859),.05,.058,WOOD,7)
    }
    b.box(dark,0,1.113,z,1.183,.146,.183,WOOD)
    b.rod(brass,[0,axleY,d*.605],[0,axleY,d*.884],.338,.358,0,12)
    b.rod(teal,[0,axleY,d*.883],[0,axleY,d*.982],.34,.325,0,12)
    b.rod(gilt,[0,axleY,d*.951],[0,axleY,d*1.009],.308,.304,0,12)
    f.ring(edge,0,axleY,d*1.028,.248,.016,0,0,0,24,5)
    lotusBoss(f,0,axleY,d*1.064,.199,d>0?0:PI,9)
    for(let k of pair){
       f.rod(brass,[k*.426,1.119,z],[k*.426,1.119,d*.864],.057,.059,0,8)
    }
 }
}
