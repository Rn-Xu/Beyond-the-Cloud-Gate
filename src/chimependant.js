// 双鱼合璧 · two pierced jade carp astride the small central bead.
// Ring dimensions, clapper length and lower silk eye share one datum.
import {T,PI,tau,half,sin,cos,abs,sqrt,smooth,min,max,lerp,Batch,surface,tint,col,WHITE} from './base'
import {pa} from './carving'
import {pair,turn,weld} from './craft'
import {CAST,EDGE,GLASS,NEPHRITE,BRAID,RECESS,work} from './chimebronze'
export const pivotY=-.577,tailY=-.835
const coinY=-.673
const iron=0x72391f,bronze=0x95572f,gold=0xd69952,edge=0xddaf67,blue=0x17635d
const pos=(a,r,h=0)=>[r*cos(a),r*sin(a),h]
const fish=(b,A,green,level)=>{
   const fine=level===0
   // Overlapping fins and a narrow caudal peduncle. The porcelain heads
   // touch the rim at the brow, the two tails turn away from one another.
   const breadth=[.009,.025,.032,.0322,.0281,.0226,.0188,.0134,.009,.0082]
   const path=[.072,.073,.076,.076,.068,.06,.058,.06,.067,.071]
   const body=t=>[A+.163+t*2.018,pa(path,t),pa(breadth,t)]
   const n=fine?18:10,rows=fine?32:15
   const c=green?0x61a08d:0xbdc892,shadow=green?0x306755:0x78844c
   const point=(u,t)=>{
      const [a,r,w]=body(t),k=tau*u
      const gill=1-.078*Math.exp(-(((t-.314)/.022)**2))
      const q=w*gill*(1-.121*cos(k))
      return [...pos(a,r+cos(k)*q,sin(k)*q*.569),u,t,tint(c,.924+.143*cos(k)+.041*cos(9*k+14*t))]
   }
   work(b,NEPHRITE,()=>{
      b.add(weld(surface(n,rows,point),n),WHITE)
      for(let t of [0,1]){
         b.add(surface(n/2-1,1,(u,v,i)=>point((v?n-i-1:i)/n,t),t===0),WHITE)
      }
      for(let d of pair){
         const flare=(u,v)=>{
            const a=A+2.129+(.532+(d===1?.099:-.042))*v
            const offset=d===1?.047:-.043
            const t=tau*u
            const r=.069+offset*(1-(1-v)**1.7)+d*.0042*sin(v*PI)
            const h=.0046*(1-v)+.0134*sin(PI*v)**.763+.00033
            return [...pos(a,r+h*cos(t),.453*h*sin(t)),u,v,tint(c,.793+.213*cos(t)+.171*sin(PI*v))]
         }
         b.add(weld(surface(8,11,flare),8),WHITE)
         b.add(surface(3,1,(u,v,i)=>flare((v?7-i:i)/8,1)),WHITE)
      }
      const bridge=(u,v)=>{
         const a=A+.988+.504*v+.136*sin(PI*v)
         const rad=.066-.0554*v
         const w=.009+.011*sin(PI*v)
         // The fin carries the centre bead. It is wider across the plane
         // of the carving than through its thickness.
         return [...pos(a+cos(tau*u)*w/rad,rad,.593*w*sin(tau*u)),u,v,tint(c,.921-.242*v+.142*cos(tau*u))]
      }
      b.add(weld(surface(10,11,bridge),10),WHITE)
   })
   for(let z of pair){
      const pt=(t,k,offset)=>{
         const [a,r,w]=body(t)
         const q=w*(1-.121*k)*(1-.078*Math.exp(-(((t-.314)/.022)**2)))
         return pos(a,r+k*q,z*(q*.569*sqrt(1-k*k)+offset))
      }
      work(b,RECESS,()=>b.egg(0x193533,...pt(.181,.073,.00042),.0061,.0061,.0038,0,10))
      if(fine){
         work(b,EDGE,()=>{
           b.ring(gold,...pt(.181,.073,.001),.0063,.00146,0,0,0,14,5)
           b.egg(0xf8d796,...pt(.189,.122,.00344),.00183,.00183,.00123,0,7)
           const gill=[]
           for(let i=-5;i<=5;i++){
              const k=.127*i
              gill.push(pt(.314-.09*k*k,k,.0002))
           }
           b.tube(0xb57a3f,gill,.0009,12,5,.00106)
         })
         work(b,GLASS,()=>{
            // Stagger the rows of cut scales, tapering them toward the tail.
            for(let i=0;i<5;i++){
               for(let j=-1;j<2;j++){
                  const t=.381+.083*i-.036*abs(j),ar=[]
                  for(let m=-3;m<=3;m++){
                     const x=m/3
                     ar.push(pt(t+.032*(1-x*x),j*.448+x*.228,.00005))
                  }
                  b.tube(shadow,ar,.00074,6,4,.00052)
               }
            }
         })
         work(b,NEPHRITE,()=>{
            b.add(surface(4,9,(u,v)=>{
               const t=.344+.237*v
               const f=sin(PI*v),k=-.12-.621*v+(u*2-1)*.208*f
               return [...pt(t,k,.0047*f*sin(PI*u)-.0006),u,v,tint(c,.723+.344*u)]
            }),WHITE)
         })
      }
   }
}
function roundel(b,level){
 const fine=level===0
 b.frame(0,coinY,0,0,()=>{
   const n=[56,32,18][level]
   work(b,NEPHRITE,()=>{
      const p=[[.098,-.007,blue],[.101,-.011,0x398572],[.113,-.012,0x5ca590],
         [.122,-.008,0x508674],[.124,0,0x225c54],[.122,.008,0x448775],[.114,.012,0x74ae99],
         [.102,.011,0x3d8975],[.098,.007,blue],[.098,-.007,blue]]
      const rim=surface(n,p.length-1,(u,v,i,k)=>{
         const [r,z,c]=p[k],a=tau*u
         return [...pos(a,r,z),u,v,tint(c,.953+.123*sin(a*9))]
      })
      b.add(weld(rim,n),WHITE)
   })
   work(b,CAST,()=>{
      b.ring(0xb67a3c,0,0,0,.124,.0042,0,0,0,n,6)
      b.egg(0xa96634,0,0,0,.022,.022,.014,0,fine?22:10)
   })
   for(let k of pair){
      if(level<2)work(b,EDGE,()=>{
          b.ring(edge,0,0,.0108*k,.102,.0024,0,0,0,n,5)
          if(fine)for(let i=0;i<20;i++){
             const a=tau*(i+.5)/20
             b.egg(0xbe8543,...pos(a,.114,k*.0119),.0038,.006,.0026,0,7,0,0,a)
          }
      })
      work(b,GLASS,()=>b.egg(0xe36f44,0,0,.012*k,.0165,.0165,.0092,0,fine?22:9))
   }
   if(level<2){
      fish(b,-.062,true,level)
      fish(b,PI-.062,false,level)
   }else{
      // Preserve the opening in silhouette, and the two opposing colours.
      for(let j=0;j<2;j++)work(b,NEPHRITE,()=>{
         const c=j?0xb6bc98:0x709b87,pts=[]
         for(let i=0;i<=7;i++)pts.push(pos(PI*j+.374+i*.343,.085-i*.0052))
         b.tube(c,pts,.032,7,5,.011)
         b.rod(c,[0,0,0],pts[3],.011,.021,0,5)
      })
   }
 })
}
// The hinge and bail have the same centres in all tiers. Use the real
// jade opening even where the engraved carp no longer resolve.
function distantClapper(){
 const b=new Batch()
 work(b,CAST,()=>{
    b.cyl(iron,0,-.296,0,.011,.609,.011,0,5)
    b.egg(gold,0,-.335,0,.043,.047,.043,0,6)
    b.rod(0xab6b3a,[0,-.547,0],[0,-.809,0],.012,.013,0,4)
    b.ring(0xaf6936,0,-.811,0,.024,.007,0,half,0,8,4)
 })
 work(b,NEPHRITE,()=>{
    b.ring(0x51967e,0,coinY,0,.104,.022,0,0,0,12,4)
    for(let d of pair)b.rod(d===1?0x998961:0x418979,[0,coinY+.071*d,0],[.102*d,coinY-.043*d,0],.027,.011,0,4)
 })
 const g=b.geo()
 if(__DEBUG__)g.partStarts??=new Uint32Array(b.starts)
 return g
}
function distantSilk(){
 const b=new Batch()
 work(b,BRAID,()=>{
    b.egg(0x852318,0,-.007,0,.026,.034,.027,0,6)
    turn(b,0,0,0,[[-.245,.029,0xa32216],[-.147,.035,0xbb3622],[-.043,.022,0x922222],[-.031,.016,0x6e2116]],6)
 })
 work(b,CAST,()=>b.cyl(gold,0,-.04,0,.026,.034,.027,0,6))
 const g=b.geo()
 if(__DEBUG__)g.partStarts??=new Uint32Array(b.starts)
 return g
}
export function strikingJade(level){
 if(level===3)return distantClapper()
 const b=new Batch(),fine=level===0
 work(b,CAST,()=>{
   // The shaft runs *through* the sounding bead to the first split ring.
   b.cyl(iron,0,-.24,0,.0096,.493,.012,0,9)
   turn(b,0,0,0,[[-.399,.008,iron],[-.384,.021,gold],[-.36,.037,bronze],[-.336,.044,gold],
       [-.321,.043,bronze],[-.297,.029,iron],[-.291,.022,gold],[-.289,.009,iron]],fine?22:11)
   for(let [h,r] of [[-.337,.0436],[-.317,.0415]])b.ring(edge,0,h,0,r,.003,half,0,0,fine?24:14,6)
   b.ring(gold,0,-.513,0,.036,.0076,0,0,0,fine?24:13,6)
   turn(b,0,0,0,[[-.575,.013,bronze],[-.563,.026,gold],[-.553,.022,iron],[-.544,.019,bronze],[-.537,.012,gold]],12)
   b.ring(0xaf6936,0,-.811,0,.024,.006,0,half,0,16,6)
 })
 roundel(b,level)
 return b.geo()
}
export function silkTail(level){
 if(level===3)return distantSilk()
 const b=new Batch(),n=[24,14,7][level]
 work(b,BRAID,()=>{
   b.egg(0x852318,0,-.007,0,.026,.034,.027,0,14)
   for(let i=0;i<n;i++){
      const a=i*2.39996,r=.026*sqrt((i+1)/n)
      const L=.205+.018*sin(i*4.281)+.013*cos(i*2.061)
      const pts=[]
      for(let j=0;j<=5;j++){
         const t=j/5,phi=a+t*.281+sin(t*PI)*.06*sin(i*3.04)
         const rad=r*(.64+.659*smooth(t,.118,1))
         pts.push([rad*sin(phi)+.009*t*t,-.033-L*t,rad*cos(phi)-.006*t*t])
      }
      b.tube([0xbb3622,0xd75631,0x922222,0x9f2619,0xd94a27][i%5],pts,level===2?.012:.0062,level===0?7:4,level===0?6:4,level===2?.005:.0032)
   }
 })
 work(b,CAST,()=>{
   turn(b,0,0,0,[[-.059,.016,iron],[-.057,.026,gold],[-.049,.028,edge],[-.045,.024,bronze],[-.032,.023,iron],[-.028,.028,gold],[-.024,.027,edge],[-.022,.019,bronze]],14)
 })
 return b.geo()
}
