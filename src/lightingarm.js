// Each lamp has a visible load path to a post, lintel or coffer. All offsets
// are in site space. The two floors of the house have different soffits.
import {PI,tau,half,abs,sin,cos,max,min,WOOD} from './base'
import {fine,turn,pair,leafRelief} from './craft'
const cinnabar=0xa8472a,chestnut=0x743921,dark=0x432229,band=0x895131,brass=0xd7a265,blue=0x265052
export function suspension(b,x,y,z,h){
 b.frame(x,h,z,0,()=>{
   if(x>10){
      // A transverse arm of the quay lintel, whose lower edge is at y=2.745.
      b.box(chestnut,.156,.057,0,.589,.114,.197,65)
      b.box(blue,.085,.099,0,.419,.055,.212,65)
      for(let a of [-.112,.052])b.box(band,a,.052,0,.015,.116,.206,66)
   }else if(z< -4.812&&(abs(x)>3||y>5)){
      const L=-4.965-z
      b.box(chestnut,0,.054,L*.5-.064,.173,.108,L+.166,65)
      b.box(blue,0,.109,L*.5-.064,.186,.028,L+.162,65)
      b.box(band,0,.053,-.123,.197,.126,.037,66)
      b.box(dark,0,.042,L,.241,.169,.146,65)
      const pts=[[0,-.19,L],[0,-.173,L*.771],[0,-.084,L*.604],[0,-.041,L*.45],[0,-.024,.158],[0,.012,.108]]
      b.tube(cinnabar,pts,.058,16,7,.038,65)
      fine(b,f=>{
         b.frame(0,0,0,0,()=>{
            for(let d of pair){
               f.egg(brass,d*.098,.053,-.123,.009,.017,.014,66,8)
               f.rod(brass,[d*.09,.078,-.086],[d*.09,.078,L-.04],.004,.004,66,5)
               for(let j=0;j<3;j++){
                  const a=pts[j],c=pts[j+1]
                  f.rod(band,[d*.053,a[1],a[2]],[d*.053,c[1],c[2]],.0062,.0056,66,5)
               }
            }
         })
      })
   }else{
      const bottom=y<5?(z< -4.812?4.296:4.24):8.1
      const dy=bottom-h
      // The boss surrounds a through-pin, including at the low cap over
      // the tea table. It meets the actual floor plate of the next storey.
      b.cyl(dark,0,dy*.5,0,.108,dy,.143,65,12)
      if(dy>.053)b.cyl(blue,0,.062*dy+.018,0,.126,.031,.124,65,16)
      if(dy>.079)b.cyl(band,0,dy-.02,0,.147,.022,.152,66,16)
   }
   fine(b,f=>{
     turn(f,0,0,0,[[-.037,0,band],[-.021,.079,brass],[-.017,.082,band],[-.012,.104,blue],[0,.111,band]],20)
     for(let i=0;i<8;i++){
        const a=PI*i*.25
        leafRelief(f,(u,v,q)=>[u*cos(a)+v*sin(a),-.033+.2*v-q,v*cos(a)-u*sin(a)],
            [0,.024],[0,.097],.016,[chestnut,band,brass],.004,6,.0043)
     }
   })
 })
}
