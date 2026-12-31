// A browpiece following the curved forehead, in the skull's own frame.
// Each wire and its recess is fitted to the same height function.
import {T,PI,tau,abs,sin,cos,min,max,lerp,group,vec,col,surface,Batch,WHITE} from './base'
import {stamp} from './anvilcraft'
import {sweep,plume,pa,ramp,side,X,Y} from './carving'
import {pair,weld} from './craft'
import {snow,cream,biscuit,sandal,walnut,dark,ink,night,deep,fern,leaf,haze,frost,azure,iris,brass,gold,champagne,pale} from './doecoat'

export function crown(root,high,cheek,pal){
 const m=new Batch(),f=new Batch(),gem=new Batch()
 const metal=[brass,gold,champagne,pale,champagne,gold],celadon=[night,deep,leaf,azure,champagne]
 function stroke(track,R,tone,dy=2.176){
    const samples=26,Xs=track.map(p=>p[0]),Zs=track.map(p=>p[1])
    const pts=Array.from({length:samples},(_,i)=>{
       const t=i/(samples-1),x=pa(Xs,t),z=pa(Zs,t)
       return [x,high(x,z)+dy,z]
    })
    sweep(m,pts,R,tone,1,7,27,Y)
 }
 // Open cloud scrolls frame a drop of jade between the two eyebrows.
 for(let d of pair){
    const line=pts=>pts.map(([x,z])=>[x*d,z])
    stroke(line([[0,136],[13,111],[16,94],[11,78],[3,72],[0,73]]),[.591,2.28,2.481,1.53,1.278],metal,3.68)
    stroke(line([[3,72],[17,52],[25,29],[32,18],[53,10],[72,-3]]),[1.82,2.54,2.71,3.123],metal)
    stroke(line([[0,154],[8,134],[24,112],[26,95],[21,78],[32,64],[48,67],[56,44],[67,13]]),
       [.11,1.314,1.614,1.92,2.78,2.912,.416],metal)
    stroke(line([[21,121],[37,108],[40,89],[32,85],[31,94]]),[1.523,2.157,2.217,1.65,.08],metal)
    stroke(line([[45,66],[31,46],[32,32],[41,27],[46,35],[41,38]]),[1.17,2.193,1.94,1.16,.19],metal)
    stroke(line([[44,70],[58,75],[66,61],[75,42],[80,9]]),[.72,1.42,2.36,1.86,.267],metal)
    for(let [x,z,r] of [[34,66,4.1],[58,74,3.7],[24.7,97,2.696],[52,54,2.113],[69,49,2.74]]){
       const y=high(x,z)
       m.egg(gold,x*d,y+2.45,z,r*1.36,r,r*1.53,0,8)
       m.egg(azure,x*d,y+4.31,z,r,r*.986,r*1.271,0,8)
    }
    // A swept forelock emerges behind each antler root.
    for(let i=0;i<4;i++){
       const j=i/3,stem=[[6+13*j,116,-66-11*i],[8+21*j,131,-34-9*i],
        [17+12*j,126,1-7*i],[13+6*j,122,29-7*i],[6+14*j,104,57-9*i]]
       plume(f,side(stem,d),10.773-1.24*i,i===2?celadon:[haze,frost,snow,cream],X,-.447*d,13,.687,9)
    }
    for(let i=0;i<6;i++){
       const y=33-i*11,z=-55+4.46*i,k=cheek(y,z)
       const strands=[[k-4,y,z],[103+i*.67,y+3,-80],[105-i*1.88,y+9,-112-i*2.6],[93-1.61*i,y+25.1-i*2,-153-i*5.471],[75-1.194*i,y+26.2-i*2.12,-199-i*4.862]]
       plume(f,side(strands,d),13.6+i*.635,i<3?[cream,snow,frost,leaf]:[haze,leaf,frost,cream],Y,d*.68,12,.433,9)
    }
    // The occipital cover moves with the skull and overlaps the
    // cervical comb as the animal lowers its head.
    for(let i=0;i<6;i++){
       const k=i/5,u=53*k
       const path=[[u*.62,67-32*k,-74],[u*.97,62-37*k,-131],
          [u*1.18+4,8-34*k,-178],[u*1.22+3,-65-31*k,-204+13*k],
          [u*.971,-119+8*k,-248+14*k],[u*.89-7,-173+24*k,-277+33*k]]
       plume(f,side(path,d),24.12-5*k,i===3?[haze,leaf,haze,cream]:[haze,snow,haze,leaf,frost],X,-.528*d,14,.694,8)
    }
    const cheekWire=[[12,4],[-5,-7],[-1,-21],[16,-28],[24,-42],[19,-49],[13,-45]]
      .map(([z,y])=>[d*(cheek(y,z)+.7),y,z])
    sweep(m,cheekWire,[.031,1.89,1.61,1.31,.287],metal,.722,7,19,Y)
 }
 const gemform=surface(26,19,(u,v)=>{
    const z=84+v*39.31,a=u*tau,h=sin(PI*v)**.66*(1.34-.905*v)
    const x=10.461*h*sin(a)
    return [x,high(x,z)+3.477+7.56*h*cos(a),z,u,v,ramp(celadon)(v,1+.066*cos(6*a))]
 },true)
 gem.add(weld(gemform,26),WHITE)
 for(let [z,r] of [[39,4.1],[59,3.76],[139,3.106],[151,2.114],[168,1.511]]){
    m.egg(champagne,0,high(0,z)+1.236,z,r,r,r*1.629,0,8,.478)
 }
 stamp(root,f,pal.fiber,'雪鬃 · 额发与颊绒')
 stamp(root,m,pal.metal,'眉心 · 流云錾金花丝')
 stamp(root,gem,pal.metal,'玉髓')
}
