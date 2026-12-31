import {T,abs,tau,cos,sin,smooth,vec,lerp,col,surface,mesh,group,Batch,WHITE} from './base'
import {stamp,clothKit,profile,contour} from './anvilcraft'
import {ramp,sweep,X,Y} from './carving'
import {pair,weld} from './craft'
import {cream,champagne,gold,brass,leaf,deep,night,dark,snow,ink} from './doecoat'
const toe=profile([
 [0,16.316,39.4,1.6],[1.9,19.891,45.1,1.211],[6,22.346,47.679,.116],
 [14,23.061,49.78,-1.6],[32,21.89,43.45,-11.71],[49,20.14,36.21,-19.763],
 [61,16.84,30.944,-26.18],[70,11.131,25.3,-32.12],[74.24,.146,.11,-32.142]
])
const distal=ramp([0x451f1a,brass,champagne,gold,0xbf652c,0x672a28,0x321b2d,0x17182e,night])
export function splits(hoof,fore,appearance){
 const b=new Batch(),m=new Batch()
 for(let d of pair){
    b.add(weld(surface(22,16,(u,v)=>{
       const a=tau*u,y=v*toe.hi,[w,l,z]=toe.at(y),x=sin(a)
       const h=contour(cos(a),.714)
       const wave=sin(177*v+2.667*sin(a))*.024+sin(a*19.4)*.058
       // Each half rolls away from a cleft. The nearly flat print is the
       // contact constraint for the leg, not the centre of the fetlock.
       return [(w+2.56+2*h)*d+w*contour(x,.745),y,z+l*h,u,v,distal(v**.741,1+wave)]
    }),22),WHITE)
    b.egg(ink,d*17.118,3.74,1.683,17.4,3.74,40.249,0,9)
    const crown=Array.from({length:16},(_,i)=>{
       const a=tau*i/15,y=38+6.42*cos(a)
       const [w,l,z]=toe.at(y)
       return [(w+2.561+2*cos(a))*d+(w+.87)*contour(sin(a),.745),y,z+(l+.36)*contour(cos(a),.714)]
    })
    sweep(m,crown,[1.97,1.163,2.197,1.23,1.96],[brass,gold,champagne,gold],1,5,22,Y)
    sweep(m,[[d*21,39,24],[d*22.793,33.16,29.53],[d*27.7,21.22,38.276],[d*33.31,15.1,38.52]],
       [.17,1.648,1.96,.114],[gold,champagne,gold],1,5,9,X)
 }
 stamp(hoof,b,appearance.skin,'蹄瓣')
 stamp(hoof,m,appearance.metal,'护蹄金边')
}
export function pasterns(joint,front,appearance){
 const b=new Batch(),m=new Batch(),a=front?1:-1
 for(let d of pair){
   const x=d*19
   sweep(b,[[x,7,-16],[1.22*x,-11,-29],[1.274*x,-29,-41],[1.278*x,-48,-41]],
      [3.31,10.674,8.871,.411],[deep,ink,brass,gold],.681,8,11,X)
 }
 for(let j=0;j<3;j++){
    const y=55+j*8.741,z=front?2.84+y*.022:-3.91-y*.069
    const pts=Array.from({length:27},(_,i)=>{
       let q=tau*i/26
       return [27.41*sin(q),y+3.771*cos(q),z+33.211*cos(q)]
    })
    sweep(m,pts,j===1?[6.46,6.4]:[3.222,3.222],j===1?deep:[gold,champagne,gold,brass,gold],1,7,26,Y)
 }
 for(let d of pair)m.egg(champagne,d*27.51,64.47,a*4.18,6.074,9.294,6.947,0,8)
 stamp(joint,b,appearance.skin,'悬蹄')
 stamp(joint,m,appearance.metal,'踏月环')
}
