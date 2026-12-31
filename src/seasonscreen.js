// Raised lacquer mountains. Three cut ridges stand proud of the backboard,
// between the crossbars of a gold-rimmed lattice. No door handles.
import {min,rng,col,WOOD,GOLD} from './base'
import {fine,gilt,pair,flourish} from './craft'
import {seasons} from './starpool'
import {lacquerHills} from './lacquerhills'
export function seasonScreen(b,x,y,z,W,H,k){
 const trim=[0x803f56,0x14584d,0x85381d,0x284366][k],c=seasons[k],a=W/2,rng1=rng(209+k*175),base=col(trim).multiplyScalar(.58)
 b.frame(x,y,z,0,()=>{
    b.box(0x542823,0,H*.47,0,W,H*.947,.09,WOOD)
    const L=W-.457
    b.box(base,0,H*.46,.049,L+.14,H*.853,.014)
    b.box(0x1b3c44,0,H*.46,-.047,L,H*.833,.017)
    for(let d of pair){
       for(let u of pair){
         b.box(0x682922,d*(a-.191),H*.476,.064*u,.133,H*.932,.079,WOOD)
         b.box(gilt,d*(a-.26),H*.475,.077*u,.021,H*.951,.048)
       }
       b.box(gilt,0,H*(.464+.357*d),.077,L,.034,.046)
       b.box(0x274f52,0,H*(.46+.38*d),.069,L,.088,.045)
       b.plane(0xffe3a2,0,H*(.46+.38*d),.094,L,.084,GOLD,0,0,0,3,1)
    }
    fine(b,f=>{
      const X=-.34,R=min(.983,L*.35),Y=H*.519
      f.egg(0x0b2a33,X,Y,.058,R,R,.022,0,36)
      f.ring(gilt,X,Y,.084,R,.019,0,0,0,54,6)
      f.ring(0xffdaa8,X,Y,.077,R+.039,.008,0,0,0,53,4)
      f.egg(c,X-.44,Y+.488,.077,.209,.209,.016,0,28)
      for(let j=0;j<39;j++){
         let u=rng1(-R*1.046,R*1.14),v=rng1(-.091,.864),r=rng1(.003,.019)
         f.egg(j%2?gilt:c,X+u,Y+v,.081,r,.92*r,.006,0,5)
      }
      lacquerHills(f,L,k)
      const L1=L/2-.048
      for(let side of pair){
         f.box(gilt,side*L1,1.341,.12,.021,1.952,.015)
         for(let j=0;j<3;j++){
            const Y=2.274-j*.087,W=.553-j*.101
            f.box(gilt,side*(L1-W/2),Y,.107,W,.015,.023)
            f.box(gilt,side*(L1-.118*j),Y-.142,.137,.017,.289,.017)
         }
         flourish(f,(u,v,z)=>[side*(.646+.624*u),.594+.174*v,.141+z],.012)
      }
    })
 })
}
