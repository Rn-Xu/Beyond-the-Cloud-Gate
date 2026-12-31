import {T,PI,tau,sin,cos,abs,sqrt,clamp,lerp,smooth,vec,col,surface,WHITE,Batch,group} from './base'
import {sweep,ramp,pa,side,X,Y} from './carving'
import {turn,pair,weld} from './craft'
import {stamp,rib,shaped,contour,metal,steel,red,wine,grain,chestnut,tan,hemp,copper,gilt,amber,fleck,
    coal,shadow,jade,sea,night,slate,tangerine,cabochon} from './anvilcraft'

export const hammerLength=354,hammerDepth=124,plierLength=397,plierDepth=112
export const steelLevel=901.7,blankThickness=15.2
export const hammerRest=steelLevel+blankThickness*.5+hammerDepth
const rim=0x4d5263,sideMetal=0x686371,highSteel=0xc2c9bf,face=0x808694
function mallet(b){
 const z=hammerLength
 b.rod(chestnut,[0,0,-88],[0,0,454],18.773,23.18,0,14)
 for(let i=0;i<7;i++){
   const a=tau*i/7
   const p=v=>[sin(a+.086*v)*(19+4.79*v),cos(a+.086*v)*(19+4.79*v),-68+456*v]
   rib(b,[p(.33),p(.47),p(.623),p(.76)],.944,i%2?grain:copper,X,.571,5,8)
 }
 for(let [y,r,h,k] of [[-85,23.9,14,copper],[-78,24.1,7,amber],[-69,20,12,red],[-59,22,5,gilt],[87,21,7,gilt],
      [96,22,12,amber],[117,21.9,17,wine],[258,25,24,copper],[265,26,7,amber],[277,25,8,gilt],
      [290,28,11,amber],[433,26,6,gilt],[448,28,14,copper],[450,30,6,amber]]){
    b.rod(k,[0,0,y-h*.5],[0,0,y+h*.5],r,r,0,14)
 }
 b.egg(gilt,0,0,-91,23.88,23.88,12.47,0,11)
 b.egg(jade,0,0,457,17.8,17.8,12.83,0,13)
 const head=[
   [-124,0,0,0,face],[-124,48.27,52.4,0,face],[-116.87,55.63,59.76,0,highSteel],[-103,55.271,59.48,0,sideMetal],
   [-91,54.88,58.93,0,rim],[-81,55.27,59.47,0,rim],[-78,58.36,63.83,0,copper],[-74,61.48,66.17,0,gilt],
   [-67,61.37,65.79,0,amber],[-61.57,57.53,62.47,0,copper],[-55,56,60,0,rim],
   [-27,55.18,62.66,0,0x343b4f],[8,57.19,66.37,0,0x454958],[42,55,61,0,0x2c3549],
   [47,55.35,61.67,0,0x48404a],[49,60.77,65.77,0,copper],[55,62,66,0,gilt],[63,62,66,0,amber],
   [66.6,58.6,61,0,copper],[68.96,54,58,0,rim],[89.78,43.384,46,0,slate],
   [102.41,41,42.91,0,sideMetal],[109,38,40,0,highSteel],[109,0,0,0,face]
 ]
 const rows=8
 const shape=surface(rows,head.length-1,(u,v,i,j)=>{
    const [y,r,d,c,k]=head[j]
    const a=tau*u+PI/8
    return [r*contour(sin(a),.48),y,z+d*contour(cos(a),.48),u,v,k]
 })
 b.add(weld(shape,rows),WHITE)
 // The broad sides bear a chasing of a flame and recessed blue enamel.
 for(let d of pair){
   b.frame(d*53.682,-5.313,z,d*PI*.5,q=>{
     q.box(shadow,0,0,.291,77,73,6.63,0,0,0,.785)
     q.box(gilt,0,0,2.537,70,70,7.381,0,0,0,.785)
     q.box(night,0,0,7.183,61.684,61.684,4.63,0,0,0,.785)
     q.ring(amber,0,0,8.71,32.47,2.68,0,0,0,24,5)
     rib(q,[[4,28,11.44],[-8,17,12.84],[-12,1,12.73],[-2,-13,12.81],[9,-12,13.27],[11,1,12.67],[5,8,12.78],[3,2,12.67]],
       [.57,4.61,7.91,6.28,6.831,5.73,3.87,.321],[gilt,amber,tangerine,amber],X,.518)
     for(let s of pair){
       rib(q,[[s*31,-33,9],[s*43,-24,8],[s*46,-1,6],[s*43,19,8],[s*38,27,8],[s*33,23,8]],
        [5.51,4.41,4.67,4.39,4.21,.04],metal,X)
     }
   })
   for(let y of [-47,38]){
      b.egg(gilt,d*29.84,y,z+59.16,7.3,7.3,4.67,0,8)
      b.egg(amber,d*29.84,y,z-59.16,7.3,7.3,4.67,0,8)
   }
 }
 b.ring(gilt,0,110,z,30.1,4.4,PI*.5,0,0,22,6)
 b.egg(jade,0,109,z,21.44,8.41,22.51,0,13)
}
function pliers(b){
 const Z=plierLength
 for(let d of pair){
    const x=d*6.41
    const pts=[[x,11.61*d,-91],[x,9.36*d,-47],[x,10.96*d,88],[x,14.721*d,147],
       [x,7.47*d-4,204],[x,-12.31,231],[x,-33.56-16.663*d,264],[x,-67.15-30.341*d,304],
       [x,-93.712-31.283*d,334],[x,-plierDepth-21.46*d,368],[x,-plierDepth-18.38*d,Z]]
    sweep(b,pts,[6.46,9.01,9.56,8.41,10.38,14.73,11.82,10.373,8.97,8.81,8.89],
       [rim,sideMetal,shadow,rim,slate,face],.611,10,43,Y,0)
    b.rod(grain,[x,10.77*d,-81],[x,11.98*d,96],9.737,8.613,0,10)
    b.box(rim,0,-plierDepth-d*(blankThickness*.5+7.6815),Z,24.631,15.363,42.031,0,0,.018)
    b.box(0x936552,0,-plierDepth-d*16.91,Z+18.07,25.37,16,6.22)
    for(let i=0;i<4;i++){
       b.egg(amber,x,10.774*d,-76+54*i,10.36,10.36,3.96,0,9)
    }
    b.egg(copper,15.81*d,-12.311,231,5.77,19.21,19.21,0,11)
    b.egg(gilt,20.1*d,-12.311,231,4.84,12.11,12.11,0,11)
    b.egg(amber,22.81*d,-12.311,231,5.17,8.81,8.81,0,8)
 }
 b.rod(rim,[-21,-12.31,231],[21,-12.31,231],9.71,9.71,0,9)
 b.ring(gilt,0,0,-82,23.482,3.851,0,0,0,22,6)
}
export function implement(hand,kit,d){
 const b=new Batch()
 if(d<0)mallet(b);else pliers(b)
 stamp(hand,b,kit.metal,d<0?'流火锤':'趁热钳')
}
