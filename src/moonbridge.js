import {PI,half,sin,lerp,atan2,hypot,rng,tint,WOOD,PAVE,STONE} from './base'
import {lantern} from './timber'

const lacquer=0xb23e20,lacquerLight=0xe46137,shadow=0x60211d,jade=0x1b6863,
 ochre=0xca8438,gilt=0xffce74,stone=0xe9d6bd,sides=[-1,1]

// The first and last joints meet the stone coping. Each span has its own
// length so the outer balusters end before the pavilion, leaving its floor open.
export function moonBridges({b,pad,solid}){
 const rand=rng(1397)
 for(let arm of [0,-1,1]){
   const x=arm*2.863,z=arm?-1.316:1.542,L=arm?6.619:10.43
   const bays=arm?4:6,n=bays*6,run=L/bays,step=L/n
   const height=u=>lerp(.289,arm?.134:.051,u)+(arm?.458:.667)*sin(PI*u)
   const toLocal=(dx,y,dz)=>arm?[x+arm*dz,y,z-arm*dx]:[dx,y,z+dz]
   b.frame(x,0,z,arm*half,()=>{
    for(let i=0;i<n;i++){
     const Z=step*(i+.5),dy=height((i+1)/n)-height(i/n),h=height((i+.5)/n)
     const len=hypot(step,dy),r=-atan2(dy,step)
     b.box(tint(0xca8258,rand(.836,1.145)),0,h-.073,Z,3.047,.147,len-.007,WOOD,r,0,0,1,.306)
     b.box(shadow,0,h-.192,Z,2.88,.113,len+.012,WOOD,r)
     if(i%2===0)for(let d of sides)b.cyl(ochre,d*1.183,h+.003,Z,.022,.01,.02,0,6)
     pad(...toLocal(0,h,Z),arm?step*.506:1.505,arm?1.505:step*.506)
     solid(...toLocal(0,h-.238,Z),arm?step*.506:1.505,.173,arm?1.505:step*.506)
    }
    for(let i=0;i<=bays;i++){
     const h=height(i/bays),Z=i*run
     b.box(shadow,0,h-.312,Z,3.412,.213,.245,WOOD)
     for(let d of sides){
       const X=1.421*d
       b.box(0xcd5730,X,(h+.892)*.5-.082,Z,.145,h+1.056,.144,WOOD)
       b.box(lacquer,X,h+.089,Z,.214,.195,.213,WOOD)
       b.box(ochre,X,h+.176,Z,.218,.044,.215)
       b.box(jade,X,h+.826,Z,.186,.087,.186)
       b.box(gilt,X,h+.881,Z,.218,.034,.218)
       b.cyl(ochre,X,h+.934,Z,.096,.085,.049,0,8)
       b.egg(gilt,X,h+1.004,Z,.079,.089,.079,0,8)
       b.cyl(ochre,X,h+1.09,Z,.039,.074,.007,0,8)
       if(i===bays)continue
       const next=height((i+1)/bays),span=hypot(run,next-h),theta=-atan2(next-h,run)
       const mid=Z+run*.5,H=(h+next)/2
       const beam=(color,y,width,thick,k=0)=>b.box(color,X,H+y,mid,width,thick,span+.009,k,theta)
       beam(lacquer,-.126,.152,.205,WOOD)
       beam(ochre,-.219,.164,.026)
       beam(lacquer,.277,.107,.089,WOOD)
       beam(lacquer,.683,.114,.141,WOOD)
       beam(ochre,.611,.117,.022)
       b.rod(lacquerLight,[X,h+.754,Z],[X,next+.754,Z+run],.078,.078,WOOD,8)
       for(let e of sides){
        const offset=e*.249*run,Y=H+e*.249*(next-h)
        b.box(lacquerLight,X,Y+.456,mid+offset,.074,.363,.069,WOOD)
        b.box(ochre,X,Y+.463,mid+offset,.085,.061,.093)
        b.rod(lacquer,[X,H-.231,mid],[X,Y-.524,mid+offset*1.77],.085,.097,WOOD,4)
        for(let f of sides)b.rod(ochre,[X,H+.466,mid+e*.257],[X,H+.467+f*.152,mid],.026,.026,0,4)
       }
       b.box(jade,X,H+.466,mid,.067,.178,.178,0,PI/4)
       b.box(gilt,X,H+.466,mid,.079,.085,.085,0,PI/4)
       solid(...toLocal(X,Math.min(h,next)-.235,mid),arm?run*.5:.086,1.31+Math.abs(next-h),arm?.086:run*.5)
     }
    }
   })
 }
}

export function garland(s){
 const {b,solid}=s
 const point=t=>[lerp(-6.985,4.29,t),4.47-.933*sin(PI*t),-7.915+.335*sin(PI*t)]
 for(let u of [0,1]){
   const [x,y,z]=point(u)
   b.box(stone,x,.237,z,.474,.56,.474,STONE)
   b.cyl(stone,x,.531,z,.257,.191,.168,PAVE,8)
   b.cyl(lacquer,x,y*.5+.31,z,.117,y-.464,.085,WOOD)
   b.cyl(ochre,x,y,z,.163,.127,.15,0,8)
   b.egg(gilt,x,y+.148,z,.103,.171,.103,0,8)
   for(let h of [.671,.807,4.28])b.cyl(ochre,x,h,z,.128,.06,.128,0,8)
   solid(x,0,z,.16,y+.31,.16,true)
 }
 b.tube(0x743620,Array.from({length:13},(_,i)=>point(i/12)),.019,24,5)
 for(let i=1;i<9;i++){
   const [x,y,z]=point(i/9),r=i%2?.783:.605
   lantern(s,x,y-.863*r,z,r)
   b.egg(ochre,x,y,z,.044,.069,.045,0,6)
 }
}
