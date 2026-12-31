// The lacquered bridge is laid out by bay count, the stone causeways
// by their actual deck thickness. Set each capital at its own beam seat.
import {tau,PI,cos,sin,min,max,abs,smooth,lerp,tint,col,WHITE,WOOD,GOLD,surface} from './base'
import {weld,fine} from './craft'
export function spanHeight(arm,v){
 return lerp(.289,arm?.134:.051,v)+(arm?.458:.667)*sin(PI*v)
}
export const beamY=-.312,beamDepth=.213
export const seatHeight=(arm,v)=>spanHeight(arm,v)+beamY-.5*beamDepth
export function pierMap(id){
 const positions=[]
 for(let d of [-1,1]){
    if(id===2){
       for(let z of [-3.683,1.088])positions.push([d*2.429,z,.287-.332,0])
       for(let i of [1,2]){
          positions.push([d*1.211,1.542+10.43*i/6,seatHeight(0,i/6),1])
          for(let f of [-1,1])positions.push([d*(2.863+6.619*i/4),-1.316+f*1.109,seatHeight(1,i/4),2])
       }
    }else{
       for(let z of [5.59,8.936])positions.push([d*2.046,z,.161-.4,0])
       for(let z of [-1.754,.841])for(let x of [5.409,7.773])positions.push([d*x,z,.157-.4,0])
    }
 }
 return positions
}
// One unbroken, weathered drum. Relief at the foot and the matching
// inverted lotus are part of the casting rather than intersecting cones.
export function lotusPier(s,x,z,seat,arm,bed){
 const {b,data:{id}}=s,seed=cos(25.311*x+7.854*z)
 const bottom=min(bed(id,x,z)-.146,seat-.408)
 const H=seat-bottom,k=min(H/.69,1)
 const stone=0x767d70,patina=0x45695e,shade=0x374942,slip=0x5b8678,deep=0x1d4645
 const edge=0xbaa976,green=0x34726b,pale=0xa98f62,bright=0xd4ba82
 // Top and bottom seat against the submerged treads. The widest head
 // radius remains inside the 0.308 m clearance used by the shoal.
 const base=[
    [0,.315,shade],[.145,.311,stone],[.158,.302,patina],[.168,.261,shade],
    [.183,.261,slip],[.191,.249,stone],[.199,.239,patina,.019],
    [.222,.213,slip,.024],[.241,.187,stone,.016],[.254,.165,shade,.004],
    [.261,.169,green],[.269,.173,pale],[.278,.167,edge],[.284,.145,deep],
    [.294,.142,slip],[.316,.137,stone,.003]]
 const cap=[
    [.282,.127,stone,.004],[.226,.133,patina,.006],[.205,.141,shade],
    [.199,.149,slip],[.19,.152,pale],[.186,.151,edge],[.181,.144,deep],
    [.17,.143,patina,.004],[.141,.16,slip,.013],[.107,.195,stone,.029],
    [.086,.222,green,.023],[.077,.24,slip,.013],[.069,.254,edge],
    [.064,.261,shade],[.058,.261,green],[.051,.275,patina],
    [.045,.284,stone],[.024,.284,slip],[.016,.274,shade],
    [.012,.244,pale],[.009,.201,bright],[.007,.184,shade]]
 const rows=[...base.map(([y,r,c,l])=>[bottom+y*k,r,c,l]),
    ...cap.map(([y,r,c,l])=>[seat-y*k,r,c,l]),[seat-.007*k,.006,shade]]
 const N=b.compact?32:48
 const g=surface(N,rows.length-1,(u,v,i,j)=>{
    const [y,r,c,h=0]=rows[j],a=tau*(i%N)/N
    const rib=.5+.5*cos(8*a+seed*.729),flute=r+h*(rib-.418)
    const sheen=1-.332*(1-rib)*min(h*55,1)
    const moss=.142*sin(4*a+2*y)+.182*cos(6*a-5*y+seed)+.132*cos(a*9+12*y)
    const near=smooth(y-bottom,.093*k,.412*k)
    const paint=tint(c,sheen*(.762+.126*near+.132*moss+.079*sin(y*11.5+seed)))
    if(c===stone||c===slip||c===patina)paint.lerp(col(0x445935),max(0,.368-.418*near+.557*moss))
    return [x+flute*sin(a),y,z+flute*cos(a),u*2,y,paint]
 })
 const first=b.n
 b.lod?.push([b.n,N,rows.length-1,'sheet','pier'])
 b.add(weld(g,N),WHITE,87)
 const stop=b.n
 // Inset bearing and a narrow metal strap on each bent, cut to the
 // cross-beam width. The socket bottom sits in the stone channel.
 if(arm){
    b.frame(x,seat,z,arm===2?PI*.5:0,()=>{
       b.box(0x614033,0,.008,0,.415,.052,.217,WOOD)
       b.box(0x368073,0,.001,0,.444,.028,.227)
       for(const d of [-1,1])b.box(0x977148,d*.159,.038,0,.048,.109,.249)
    })
 }else b.cyl(0x6a5d43,x,seat+.003,z,.179,.037,.189,0,24)
 fine(b,f=>{
    const n=b.compact?24:40
    for(const [v,r,c] of [[.196,.147,0xb99151],[.066,.26,0x8c6739]]){
       f.ring(c,x,seat-v*k,z,r,.0044*k,PI*.5,0,0,n,5)
    }
    // An incised leaf with an ivory-coloured midrib. Both ends return
    // into the stone, and its visible margin follows the real flare.
    for(let j=0;j<8;j++){
       const mid=tau*j/8-seed*.729/8
       const blade=surface(b.compact?4:6,8,(u,v)=>{
          const t=v*4,idx=min(3,Math.floor(t)),lo=cap[7+idx],hi=cap[8+idx]
          const q=2*u-1,a=mid+q*(.137*sin(PI*v)**.731+.012)
          const ridge=(.5+.5*cos(8*a+seed*.729))-.418
          const radius=lerp(lo[1]+lo[3]*ridge,hi[1]+hi[3]*ridge,t-idx)
          const y=seat-k*lerp(lo[0],hi[0],t-idx)
          const r=radius-.005+.014*(1-q*q)*sin(PI*v)
          const C=tint(abs(q)<.02?0xe3c686:abs(q)>.58?0x337574:0x9f8053,.738+.279*v)
          return [x+r*sin(a),y,z+r*cos(a),u,v,C]
       })
       f.add(blade,WHITE)
    }
 })
 if(__DEBUG__)(s.piers??=[]).push({id,x,z,seat,arm,bottom,first,stop,N,rows,g})
}
