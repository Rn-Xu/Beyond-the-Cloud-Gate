import {PI,half,tau,sin,cos,abs,lerp,atan2,hypot,rng,tint,surface,col,WOOD,PAVE,STONE,WHITE,GLAZE} from './base'
import {gilt as gold,wire,bronze,malachite,weld,fine,flourish,jewel} from './craft'
import {lantern} from './timber'
import {spanHeight,beamY,beamDepth} from './riversill'

const lacquer=0xb23e20,lacquerLight=0xe46137,shadow=0x60211d,jade=0x1b6863,
 ochre=0xca8438,gilt=0xffce74,stone=0xe9d6bd,sides=[-1,1]

// From the socket to the closed bud the metal and the green glaze share
// a single surface. Compact and distant forms keep all six petal creases.
function lotusFinial(b,X,h,Z){
 const n=b.compact?36:48
 const rows=[
  [.872,.1,0x754627],[.875,.112,0x8c5224],[.88,.114,0xfac262],[.884,.114,0xffd776],
  [.886,.112,bronze],[.889,.109,0x522d18],[.892,.107,0xb7873c],[.894,.107,wire],
  [.899,.103,0xc88332],[.904,.093,0x9e5a27],[.906,.086,0x522718],[.909,.083,0x184538],
  [.916,.074,0x19736a],[.921,.059,0x0c4949],[.93,.045,0x133534],[.939,.051,0x948049],
  [.942,.06,0xa36228],[.947,.065,wire],[.951,.065,0xc27b32],[.954,.059,0x7e3f18],
  [.957,.057,0x543224],[.965,.067,0x986033],[.971,.077,gold],[.981,.084,0xdb9b4e],
  [.992,.089,0xb77127],[.997,.091,gold],[1.001,.09,wire],[1.005,.087,0x986231],
  [1.006,.083,0x533321],[1.009,.081,0x0a413b],[1.02,.08,0x167770],[1.041,.074,0x119389],
  [1.063,.061,0x2abda3],[1.085,.042,0x58bc9d],[1.099,.025,0x106662],[1.103,.021,0x73351e],
  [1.105,.022,gold],[1.109,.022,wire],[1.114,.016,0x905120],[1.123,.011,0xe2a255],[1.13,0,gilt]]
 const g=surface(n,rows.length-1,(u,v,i,k)=>{
   let [y,r,c]=rows[k]
   const a=i===n?0:u*tau,fold=.5+.5*cos(6*a)
   let light=1
   const hue=col(c)
   if(k>19&&k<35){
     const tip=k<=26?((k-20)/6)**1.47:((35-k)/9)**.8
     const lobe=fold**1.47
     const rise=.034*lobe*tip
     const edge=(1-fold)**3.69
     y+=rise
     r+=.0065*tip*(fold-.66)-rise*Math.max(0,(k-24)*.127)
     const incise=1-.21*(.5+.5*cos(24*a))
     light=(.61+.461*fold+.192*lobe)*incise
     if(k>=21&&k<=25)hue.lerp(col(0xffda88),.811*lobe**8)
     if(k>=29&&k<=34){
       // Faint veins in the jade alternate with the gold calyx ribs.
       hue.lerp(col(0x052a30),.467*fold*fold)
       hue.lerp(col(0xb3e5b6),.217*edge)
       light=.691+.431*edge
     }
   }
   if(k>=6&&k<=10){
     const notch=cos(24*a)
     r+=.001*notch
     light=.91+.226*notch
   }
   return [X+r*sin(a),h+y,Z+r*cos(a),u,v,hue.multiplyScalar(light)]
 })
 const pole=(rows.length-1)*(n+1),idx=Array.from(g.index.array.slice(0,-6*n))
 for(let i=0;i<n;i++)idx.push(pole-n-1+i,pole-n+i,pole)
 g.setIndex(idx)
 g.computeVertexNormals()
 for(let i=0;i<=n;i++)g.attributes.normal.setXYZ(pole+i,0,1,0)
 b.add(weld(g,n),WHITE,GLAZE)
}

// A clipped square plinth distributes the load to the lacquered post.
// Continuous bevels catch the sun along each arris.
function crownBase(b,X,h,Z){
 const row=[
    [.764,.086,0x874128],[.767,.095,bronze],[.773,.101,wire],[.779,.101,gold],
    [.784,.098,0x8e512e],[.787,.094,0x162b2b],[.793,.106,0x177274],[.804,.107,0x195a57],
    [.842,.107,0x12353b],[.846,.108,bronze],[.852,.115,wire],[.864,.116,0xc99039],
    [.87,.113,gilt],[.873,.107,0x7c462a],[.873,.061,0x743e25]]
 const shape=[[-1,.831],[-.831,1],[.831,1],[1,.831],[1,-.831],[.831,-1],[-.831,-1],[-1,-.831]]
 b.add(weld(surface(8,row.length-1,(u,v,i,j)=>{
    const [k,r,c]=row[j],[x,z]=shape[i%8]
    return [X+x*r,h+k,Z+z*r,u,v,c]
 }),8),WHITE,GLAZE)
}

// The first and last joints meet the stone coping. Each span has its own
// length so the outer balusters end before the pavilion, leaving its floor open.
function baluster(b,X,h,Z,d){
  const bottom=h+beamY-.027
  b.box(0xb94d29,X,(h+.892+bottom)*.5,Z,.152,h+.892-bottom,.153,WOOD)
  b.box(shadow,X,h+.083,Z,.213,.188,.212,WOOD)
  for(const [y,w,t,c] of [[.184,.214,.033,bronze],[.206,.195,.013,wire],[.223,.176,.016,malachite],[.597,.166,.043,ochre]]){
    b.box(c,X,h+y,Z,w,t,w)
  }
  crownBase(b,X,h,Z)
  lotusFinial(b,X,h,Z)
  fine(b,f=>{
    for(let e of sides){
       const yaw=e===1?0:PI
       jewel(f,X,h+.422,Z+.078*e,.049,jade,yaw)
       for(let a of sides)f.rod(gold,[X,h+.418+a*.063,Z+.079*e],[X,h+.418+a*.13,Z+.081*e],.012,.004,0,4)
    }
  })
}
function carvedSpan(b,X,h,Z,run,rise,d){
  const edge=t=>h+t*rise
  // Two fitted arch ribs, pegged at the spring line under the deck.
  const arc=(t,k=0)=>[X+d*.015,edge(t)-.267-.297*(2*t-1)**2+k,Z+run*t]
  const rim=Array.from({length:13},(_,i)=>arc(i/12))
  b.tube(0x8c3326,rim,.067,12,6)
  b.tube(ochre,rim.map(([x,y,z])=>[x+d*.046,y-.043,z]),.014,12,4)
  for(let sign of sides){
    const pos=sign===1?0:1
    b.box(0x603023,X,edge(pos)-.308,Z+pos*run,.242,.238,.132,WOOD)
  }
  fine(b,f=>{
    const mid=Z+run*.5,H=edge(.5)
    for(let face of sides){
      jewel(f,X+face*.056,H+.466,mid,.088,0x24918a,face*half)
      for(let sign of sides){
         const at=(u,v,q)=>{
           const t=.5+sign*(.08+.329*u)
           return [X+face*(.058+q),edge(t)+.421+.273*v,Z+t*run]
         }
         flourish(f,at,.011,0xe8a64f)
         f.tube(bronze,[at(.38,.143,0),at(.552,.378,0),at(.79,.412,0),at(1,.281,0)],.006,6,3,.003)
      }
      const T=t=>[X+face*.081,edge(t)-.114,Z+t*run]
      for(const t of [.114,.27,.43,.57,.73,.886]){
        const [x,y,z]=T(t)
        f.egg(t===.27||t===.73?gold:0xa36031,x,y,z,.009,.023,.023,0,5)
      }
    }
  })
}
import {bed} from './basin'
export function moonBridges({b,pad,solid}){
 const rand=rng(1397)
 for(let arm of [0,-1,1]){
   const x=arm*2.863,z=arm?-1.316:1.542,L=arm?6.619:10.43
   const bays=arm?4:6,n=bays*6,run=L/bays,step=L/n
   const height=u=>spanHeight(arm,u)
   const toLocal=(dx,y,dz)=>arm?[x+arm*dz,y,z-arm*dx]:[dx,y,z+dz]
   // Flush brass saddle bridges the expansion joint at each of the three
   // stone thresholds. Without a support strip a slow step can miss both pads.
   pad(...toLocal(0,.291,-.028),arm?.094:1.456,arm?1.456:.094)
   b.frame(x,0,z,arm*half,()=>{
    b.box(ochre,0,.272,-.028,2.92,.038,.182,0)
    for(let k of [-1,1])b.box(0x854727,0,.292,-.028+k*.056,2.806,.006,.013,0)
    for(let i=0;i<n;i++){
     const Z=step*(i+.5),dy=height((i+1)/n)-height(i/n),h=height((i+.5)/n)
     const len=hypot(step,dy),r=-atan2(dy,step)
     b.box(tint(0xca8258,rand(.836,1.145)),0,h-.073,Z,3.047,.147,len-.007,WOOD,r,0,0,1,.306)
     b.box(shadow,0,h-.192,Z,2.88,.113,len+.012,WOOD,r)
     for(let d of sides){
       b.cyl(0xb28248,d*1.183,h+.004,Z,.018,.012,.016,0,7)
       b.box(0x985530,d*1.284,h+.004,Z,.019,.009,len-.011,0,r)
       b.box(0xc2955c,d*1.318,h+.004,Z,.008,.009,len-.011,0,r)
     }
     const slope=arm?{x:arm*dy/step,z:0}:{x:0,z:dy/step}
     pad(...toLocal(0,h,Z),arm?step*.506:1.505,arm?1.505:step*.506,false,slope)
     solid(...toLocal(0,h-.238,Z),arm?step*.506:1.505,.173,arm?1.505:step*.506)
    }
    for(let i=0;i<=bays;i++){
     const h=height(i/bays),Z=i*run
     b.box(shadow,0,h+beamY,Z,3.412,beamDepth,.245,WOOD)
     for(let d of sides){
       const X=1.421*d
       baluster(b,X,h,Z,d)
       if(i===bays||i===1&&(!arm||d===arm))continue
       const next=height((i+1)/bays),span=hypot(run,next-h),theta=-atan2(next-h,run)
       const mid=Z+run*.5,H=(h+next)/2
       const beam=(color,y,width,thick,k=0)=>b.box(color,X,H+y,mid,width,thick,span+.009,k,theta)
       carvedSpan(b,X,h,Z,run,next-h,d)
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
        b.rod(0x74271e,[X,H-.231,mid+offset*.497],[X,Y-.527,mid+offset*1.902],.041,.057,WOOD,4)
        for(let f of sides)b.rod(ochre,[X,H+.466,mid+e*.257],[X,H+.467+f*.152,mid],.026,.026,0,4)
       }
       b.box(0x6d3b21,X,H+.466,mid,.086,.194,.194,0,PI/4)
       b.box(jade,X,H+.466,mid,.104,.156,.156,0,PI/4)
       b.box(gilt,X,H+.466,mid,.111,.088,.088,0,PI/4)
       solid(...toLocal(X,Math.min(h,next)-.235,mid),arm?run*.5:.086,1.31+Math.abs(next-h),arm?.086:run*.5)
     }
    }
   })
 }
}

export function garland(s){
 const {b,solid}=s
 const point=t=>[lerp(-5.361,4.826,t),4.47-.933*sin(PI*t),-5.873+.169*sin(PI*t)]
 for(let u of [0,1]){
   const [x,y,z]=point(u)
   const foot=bed(2,x,z)-.213
   b.cyl(0x58776d,x,(foot+.053)*.5,z,.634,.053-foot,.463,STONE,10)
   b.cyl(0x827865,x,.092,z,.487,.236,.376,STONE,10)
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
