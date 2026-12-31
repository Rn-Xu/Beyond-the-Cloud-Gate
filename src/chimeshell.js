// 青荷 · A hollow, lobed bronze casting. The same radius profile drives
// the inside lip, the champlevé band and the feet of every rivet.
import {PI,tau,half,sin,cos,abs,smooth,min,max,lerp,vec,col,tint,Batch,surface,WHITE} from './base'
import {pair,turn,weld} from './craft'
import {CAST,EDGE,GLASS,NEPHRITE,BRAID,RECESS,work} from './chimebronze'
const old=0x82462c,copper=0xb9713f,edge=0xc98646,bright=0xe6b772,ochre=0xe0a45d
const green=0x1a5d5a,black=0x37211f,soft=0x628975
const rib=(a,y)=>1+(.0069+.0271*smooth(-y,.763,.859))*cos(8*a)
const lip=(a,y)=>y-.0113*smooth(-y,.784,.877)*(.5+.5*cos(8*a))
const round=(a,y,r)=>[r*sin(a),y,r*cos(a)]
function braid(b,tier){
   const shell=tier===0
   work(b,BRAID,()=>{
      b.cyl(0x6f2921,0,-.177,0,.012,.365,.012,0,shell?12:7)
      if(tier===2)return
      // Two continuous silk loops cross over and under each other.
      for(let d of pair){
         const n=shell?42:23,points=[]
         for(let i=0;i<=n;i++){
            const t=i/n,a=tau*t
            const r=.109*sin(PI*t)*(.766+.19*cos(2*a))
            points.push([d*r*(.826-.221*cos(a)),
                -.223+.065*sin(a)-.023*cos(2*a),d*.0178*cos(a+.573)])
         }
         b.tube(d===1?0xa83121:0xbe3e21,points,.0101,n,shell?7:5,.0091)
         b.tube(0x932516,[[d*.001,-.146,0],[d*.041,-.169,.002],[d*.051,-.214,-d*.013],
             [d*.047,-.252,-d*.012],[d*.016,-.317,0]],.0088,shell?17:9,5,.0098)
      }
   })
   work(b,CAST,()=>{
      turn(b,0,0,0,[[-.381,.008,old],[-.375,.026,copper],[-.355,.029,ochre],[-.344,.021,old],
         [-.311,.022,edge],[-.301,.032,bright],[-.293,.025,copper],[-.288,.011,old]],12)
      turn(b,0,0,0,[[-.164,.01,old],[-.159,.024,bright],[-.148,.025,copper],[-.138,.017,old],
         [-.129,.016,ochre],[-.112,.024,edge],[-.095,.013,old]],12)
      b.ring(0xaf7039,0,-.441,0,.071,.0126,0,0,0,shell?36:18,shell?10:6)
   })
   work(b,NEPHRITE,()=>{
      b.egg(0x256965,0,-.226,0,.032,.051,.035,0,shell?18:9)
      b.egg(0x37766a,0,-.332,0,.026,.028,.026,0,shell?16:8)
   })
   if(tier!==2)work(b,EDGE,()=>{
      for(let h of [-.248,-.203])b.ring(ochre,0,h,0,.03,.0048,half,0,0,16,5)
      b.ring(bright,0,-.363,0,.028,.0035,half,0,0,14,5)
      if(shell){
         const pts=[]
         for(let i=0;i<=64;i++){
            const t=tau*i/64,r=.071+.0117*cos(9*t)
            pts.push([r*sin(t),-.441+r*cos(t),.0117*sin(9*t)])
         }
         b.tube(0xe2a355,pts,.0029,80,5,.0029)
      }
   })
}
const casting=[
 [-.553,.014,black],[-.568,.063,0x45261f],[-.612,.101,old],
 [-.642,.109,0x753b26],[-.718,.118,0x5b3226],[-.779,.138,0x643726],
 [-.813,.147,0x6d3823],[-.834,.161,old],[-.858,.181,copper],[-.867,.181,old],
 [-.878,.186,0x955631],[-.883,.196,copper],[-.881,.205,ochre],[-.876,.207,bright],
 [-.867,.207,edge],[-.861,.202,copper],[-.856,.191,old],[-.85,.19,0x92502a],
 [-.84,.183,copper],[-.821,.166,0x9d592f],[-.814,.158,old],
 [-.807,.158,bright],[-.801,.161,edge],[-.793,.16,copper],[-.788,.15,0x6b3521],
 [-.783,.151,old],[-.777,.151,edge],[-.773,.147,0x4c2820],
 [-.67,.126,0x633324],[-.664,.126,edge],[-.66,.135,bright],
 [-.651,.138,copper],[-.644,.133,old],[-.639,.13,0x52281c],
 [-.602,.13,0x844329],[-.598,.135,edge],[-.593,.137,ochre],
 [-.586,.133,copper],[-.584,.126,old],[-.577,.119,copper],
 [-.551,.103,copper],[-.536,.075,old],[-.534,.059,0x643024],
 [-.525,.057,ochre],[-.514,.049,copper],[-.51,.038,old],
 [-.496,.029,edge],[-.488,.027,copper],[-.485,.013,old],[-.486,.001,black]
]
function body(b,tier){
 const n=[96,56,32][tier]
 work(b,CAST,()=>{
    const rows=tier!==2?casting:casting.filter((q,i)=>i===0||i%2||i===casting.length-1)
    const g=surface(n,rows.length-1,(u,v,i,j)=>{
       const [y,r,c]=rows[j],a=u*tau
       const k=.896+.073*cos(8*a)+.052*cos(16*a+.1)
       return [...round(a,lip(a,y),r*rib(a,y)),u,v,tint(c,k)]
    })
    b.add(weld(g,n),WHITE)
 })
 // The enamel and leaves grow out of a single tapered shoulder section.
 const radius=y=>lerp(.126,.147,(-y-.67)/.103)
 const field=(a,y,h=0)=>round(a,y,radius(y)*rib(a,y)+h)
 work(b,GLASS,()=>{
    b.add(weld(surface(n,7,(u,v,i,k)=>{
       const a=tau*u,y=-.667-v*.109,h=k===0||k===7?-.006:.0031
       return [...field(a,y,h),u,v,tint(0x195652,.297+.718*sin(PI*v)+.115*cos(8*a))]
    },true),n),WHITE)
 })
 if(tier===2)return b
 work(b,EDGE,()=>{
   // Rolled beads pick up light separately from the old bronze. A slim
   // dark reveal between each pair prevents a broad specular stripe.
   for(let [r,y,thick] of [[.129,-.587,.0042],[.136,-.653,.0048],[.159,-.799,.0047],[.205,-.872,.0057]]){
      const sides=tier===0?8:5
      const g=surface(n,sides,(u,v)=>{
         const a=tau*u,t=tau*v
         return [...round(a,lip(a,y)+thick*sin(t),r*rib(a,y)+thick*cos(t)),u,v,tint(0xdb9c4d,.79+.235*cos(t))]
      })
      b.add(weld(g,n),WHITE)
   }
 })
 const fine=tier===0
 for(let i=0;i<8;i++){
    const a=tau*i/8
    // Set the studs a little into their seats. At grazing angles there
    // must be no sky between the stud and the metal carrying it.
    const rim=.13*rib(a,-.617)
    work(b,EDGE,()=>{
       b.egg(0xd89b57,...round(a,-.617,rim+.001),.0136,.0136,.0136,0,fine?12:7)
       if(fine)for(let d of pair){
          b.egg(ochre,...round(a+d*.267,-.619,.129),.006,.006,.006,0,7)
       }
    })
    if(fine)work(b,RECESS,()=>{
       b.egg(0x70391f,...round(a,-.617,rim-.001),.019,.019,.005,0,10,0,a,0)
    })
    const petal=(base,A,y0,y1,angle,width,rise,c,n)=>{
       b.add(surface(n,fine?11:6,(u,v)=>{
          const f=sin(PI*v),q=u*2-1
          const phi=A+angle*v+q*width*(.033+f**.71*(1.087-.293*v))
          const y=lerp(y0,y1,v)
          const h=base+(.161+.839*f)*(rise*(1-abs(q)**1.62)+.0025*f)
          return [...field(phi,y,h),u,v,tint(c,.641+.179*v+.304*(1-abs(q))+.084*q)]
       }),WHITE)
    }
    work(b,EDGE,()=>{
       petal(.002,a,-.767,-.671,0,.179,.012,ochre,fine?6:4)
       if(fine)for(let d of pair)petal(.002,a+d*.101,-.765,-.694,.206*d,.066,.0042,edge,4)
    })
    if(fine){
       // Split curls cast under the bead. The outside ends are sunk into
       // the lip, which already follows the eight lobes.
       work(b,EDGE,()=>{
          const n=22
          for(let d of pair){
             const wave=[]
             for(let i=0;i<=n;i++){
                const t=i/n,u=lerp(.017,.373,t)+.032*sin(t*tau)
                const v=.314+.393*t+.173*sin(t*tau)
                const theta=a+d*u,y=-.814-v*.027
                const r=v<.259?lerp(.158,.166,v/.259):lerp(.166,.183,(v-.259)/.704)
                wave.push(round(theta,lip(theta,y),rib(theta,y)*r+.00041+.00167*sin(t*PI)))
             }
             b.tube(0xce8c49,wave,.0027,n,5,.0018)
          }
       })
       work(b,NEPHRITE,()=>{
          // An inlaid jade seed, with its long axis on the petal.
          b.egg(i%2?0x86b6a0:0x52978d,...field(a,-.719,.015),.0121,.021,.0094,0,14,0,a)
       })
       work(b,CAST,()=>{
          // Repoussé petals across the curved shoulder.
          b.add(surface(6,11,(u,v)=>{
             const q=u*2-1,r=.061+.059*v,theta=a+q*(.032+.312*sin(PI*v)**.613)
             const z=-.533-.043*(v**2.01)+(.002+.008*sin(PI*v))*(1-q*q)
             return [...round(theta,z,r),u,v,tint(0xc88848,.679+.281*sin(PI*u)+.127*v)]
          },true),WHITE)
       })
       work(b,EDGE,()=>{
          for(let d of pair){
             const pts=Array.from({length:13},(_,k)=>{
               const t=k/12,A=a+d*(.277+.097*t+.042*cos(t*tau))
               return field(A,-.683-.076*t,.001+.004*sin(PI*t))
             })
             b.tube(0xb77742,pts,.0026,12,5,.0011)
          }
       })
    }
 }
}
// At the far eaves a whole bell spans only a few pixels. Keep a real
// cavity, the rolled lip, both ends of the tie and the captive striker pin.
// The oxidised shoulder is cast in the wall, without an appliqué band.
function distantBell(){
 const b=new Batch()
 work(b,BRAID,()=>b.cyl(0x8b3422,0,-.192,0,.014,.397,.014,0,4))
 work(b,NEPHRITE,()=>b.egg(0x34706b,0,-.226,0,.033,.052,.035,0,5))
 work(b,CAST,()=>{
    b.ring(0xb4753a,0,-.441,0,.071,.0147,0,0,0,9,4)
    const rows=[0,3,7,11,13,16,22,27,28,30,34,36,40,43,47,49]
    const n=12
    b.add(weld(surface(n,rows.length-1,(u,v,i,j)=>{
       const [y,r,c]=casting[rows[j]],a=tau*u
       const pigment=rows[j]===27||rows[j]===28?0x1b5450:c
       return [...round(a,lip(a,y),r*rib(a,y)),u,v,tint(pigment,.941+.068*cos(8*a))]
    }),n),WHITE)
 })
 work(b,RECESS,()=>b.cyl(0x562920,0,-.561,0,.022,.057,.026,0,6))
 const g=b.geo()
 if(__DEBUG__)g.partStarts??=new Uint32Array(b.starts)
 return g
}
export function castBell(level){
 if(level===3)return distantBell()
 const b=new Batch()
 // Captive pin under the dome. Its through-hole encloses the suspension
 // of the separate moving tongue, above the visible mouth of the bell.
 work(b,RECESS,()=>{
    b.cyl(0x562920,0,-.559,0,.019,.052,.027,0,12)
    b.egg(0x693b24,0,-.577,0,.027,.019,.027,0,10)
 })
 braid(b,level)
 body(b,level)
 return b.geo()
}
