// The outside stair is a sweep of stone voussoirs, not stacked axis
// aligned platforms. Triangle normals define the treads in both directions.
import {T,PI,tau,half,sin,cos,abs,sqrt,min,max,smooth,clamp,lerp,rng,vec,col,tint,surface,group,mesh,Batch,WHITE,PAVE,STONE,MOSS,WOOD} from './base'
import {pair,weld,turn,bronze,gilt,wire,teal,malachite,lotusBoss,leafRelief} from './craft'
import {floorSite,ledge} from './timber'
import {cliff,tree,crag,grass} from './nature'
import {plaque} from './insignia'
import {scaleZ} from './ironvault'
export const rise={steps:54,first:3.001,last:1.237,lo:.074,hi:10.864,R:15.206,W:2.352}
export function roadPoint(t,r=rise.R,h=0){
   const a=lerp(rise.first,rise.last,t/rise.steps)
   return [r*sin(a),lerp(rise.lo,rise.hi,t/rise.steps)+h,r*cos(a)*scaleZ]
}
const oxide=0x894331,coal=0x392930,slate=0x334657,wood=0x712e23,bright=0xffc96d
function arc(b,low,high,y,inside,outside,thick,c,t=2){
 const point=(u,v,q=0)=>{
    const a=lerp(low,high,u),r=lerp(inside,outside,v)
    return [sin(a)*r,y-q*thick,cos(a)*r*scaleZ]
 }
 const length=(low-high)*.5*(inside+outside)
 b.add(surface(t,1,(u,v)=>[...point(u,v),u*length*.312,v*(outside-inside)*.312,c]),WHITE,PAVE)
 b.add(surface(t,1,(u,v)=>[...point(u,v,1),u,v,0x545158],true),WHITE,STONE)
 for(let k of [0,1]){
    b.add(surface(t,1,(u,v)=>[...point(u,k,v),u,v,0x827774],k===0),WHITE,STONE)
    b.add(surface(1,1,(u,v)=>[...point(k,u,v),u,v,0x51434b],k===1),WHITE,STONE)
 }
}
function lamp(s,x,y,z,k){
 const {b,l}=s,f=b.detail
 turn(b,x,y,z,[[0,.152,coal],[.043,.156,bronze],[.073,.133,wire],[.102,.115,wood],
    [.137,.089,coal],[.619,.079,wood],[.703,.108,oxide],[.729,.131,gilt],[.796,.127,teal],[.86,.106,bronze]],9)
 if(!k){
    f.egg(gilt,x,y+.889,z,.108,.108,.108,0,8)
    return
 }
 turn(f,x,y,z,[[.851,.167,oxide],[.911,.21,gilt],[.927,.191,bronze],[.956,.149,oxide]],6)
 l.cyl(0xffd381,x,y+1.157,z,.155,.483,.139,0,6)
 turn(f,x,y,z,[[1.392,.171,bronze],[1.411,.248,gilt],[1.457,.227,teal],[1.532,.073,malachite],[1.616,.019,bronze]],6)
 f.egg(gilt,x,y+1.649,z,.056,.079,.056,0,8)
 for(let i=0;i<6;i++){
    const a=i*tau/6
    f.rod(wood,[x+.155*sin(a),y+.933,z+.155*cos(a)],[x+.145*sin(a),y+1.405,z+.145*cos(a)],.015,.011,0,5)
 }
}
function stairs(s,walk){
 const {b,l,p,w}=s,f=b.detail
 const {first,last,R,W,steps}=rise
 const inner=R-W*.5,outer=R+W*.5
 ledge(s,-.188,.074,-15.638,6.481,3.474,.491)
 for(let i=1;i<=steps;i++){
    const [x,y,z]=roadPoint(i)
    const a=lerp(first,last,(i-1)/steps),A=lerp(first,last,i/steps)
    arc(walk,a+.00017,A-.00017,y,inner,outer,.324,i%3===0?0xbcb09e:0xa29588)
    function front(r,h,edge=.08){
       const a0=lerp(a,A,edge)
       return [sin(a0)*r,y+h,cos(a0)*r*scaleZ]
    }
    f.rod(gilt,front(inner+.038,-.014),front(outer-.038,-.014),.023,.023,0,5)
    for(let r of [inner+.22,outer-.22]){
       f.box(malachite,...front(r,.005,.49),.16,.014,.16,0,0,A+PI*.25)
       f.box(bright,...front(r,.013,.49),.096,.009,.096,0,0,A+PI*.25)
    }
    if(i%3===0){
       // At the mouth both supports land in the ledge. Farther up, seat
       // every bracket in the rock, below the open arch at the first bay.
       const r=i===3?14.011:i===6?12.721:11.297
       const A=front(r,-.344,.44),B=front(i<=6?11.54:11.186,i<=6?-2.29:-2.18,.44)
       b.rod(coal,A,front(outer+.211,-.344,.44),.124,.131,WOOD,8)
       b.rod(wood,B,front(outer-.091,-.36,.44),.111,.137,WOOD,8)
       if(i<9)b.rod(coal,front(i===3?14.284:13.129,-.344,.44),B,.162,.146,WOOD,8)
       f.rod(bronze,front(outer-.838,-.344,.44),front(outer-.685,-.344,.44),.144,.146,0,8)
       const n=front(outer+.21,-.344,.44)
       f.egg(gilt,...n,.143,.143,.143,0,8)
    }
 }
 function rail(point0,point1){
    for(let [k,t] of [[.389,.043],[.629,.069]]){
       const A=[point0[0],point0[1]+k,point0[2]],B=[point1[0],point1[1]+k,point1[2]]
       b.rod(wood,A,B,t,t,WOOD,8)
    }
 }
 for(let r of [inner+.139,outer-.139]){
    let last=null
    for(let i=0;i<=steps;i+=3){
       const q=roadPoint(i,r,.002)
       lamp(s,...q,i%9===0&&r>R)
       if(last)rail(last,q)
       last=q
    }
 }
 for(let x of [-3.228,-1.581,.074,1.747]){
    lamp(s,x,.079,-17.114,x===-3.228)
    if(x> -3.2)rail([x-1.652,.08,-17.114],[x,.08,-17.114])
 }
 // An elbow landing leads from the last tread to the grassy rim.
 arc(walk,last+.00051,last-.19,rise.hi,inner-.577,outer,.391,0x988f82,6)
 const angle=last-.095
 for(let j=0;j<6;j++){
    const i=7.721+j
    arc(walk,last+.00056,last-.181,rise.hi,i,min(i+1,inner-.577),.296,j%2?0xb5a994:0xb3a291,5)
 }
 let A=roadPoint(steps,outer-.139)
 for(let j=1;j<=2;j++){
    const a=last-.092*j,B=[(outer-.139)*sin(a),rise.hi,(outer-.139)*cos(a)*scaleZ]
    lamp(s,...B,j===2);rail(A,B);A=B
 }
 // Both bridge edges are open on their last span. One can leave the
 // landing to walk onto the entire crown, or summon the sword to lift off.
 for(let [sign,a] of [[-1,last-.18],[1,last]]){
    let point=null
    for(let r of [10.145,11.781,13.364,sign<0?14.886:13.894]){
       const q=[r*sin(a),rise.hi,r*cos(a)*scaleZ]
       if(r!==13.894)lamp(s,...q,r===11.781)
       if(point)rail(point,q)
       point=q
    }
 }
 plaque(s,-1.676,1.271,-16.917,'登天径',1.931,.61)
 for(let x of [-2.411,-.927])b.rod(wood,[x,.071,-17.029],[x,1.454,-17.029],.069,.069,WOOD,7)
}
function rim(s,walk){
 const {p,b,t,w}=s,f=b.detail
 // Walkable annulus with an open centre and eight low banks of stone.
 arc(walk,tau,0,10.845,3.891,6.653,.557,0xb7b29e,112)
 for(let r of [3.941,4.161,4.716,6.202,6.52]){
    f.add(weld(surface(96,1,(u,v)=>[(r+.046*v)*sin(tau*u),10.853,(r+.046*v)*cos(tau*u)*scaleZ]),96),0xb38340)
 }
 for(let i=0;i<24;i++){
    const a=i*tau/24
    if(i%3===0){
       const r=5.32
       f.frame(r*sin(a),10.868,r*cos(a)*scaleZ,a,m=>{
          m.box(0x715635,0,0,0,.822,.012,.822,0,0,PI/4)
          m.box(gilt,0,.005,0,.763,.008,.763,0,0,PI/4)
          m.box(0x264753,0,.011,0,.689,.008,.689,0,0,PI/4)
          m.ring(0xc68544,0,.018,0,.253,.014,half,0,0,22,5)
          for(let e=0;e<3;e++){
             if(((i/3)>>e)%2===0)m.box(wire,0,.029,e*.117-.119,.286,.013,.044)
             else for(let d of pair)m.box(gilt,d*.086,.024,e*.117-.119,.114,.011,.043)
          }
       })
    }
    if(![2,3,4,5,6].includes(i)&&i%2===0){
       lamp(s,6.332*sin(a),10.857,6.332*cos(a)*scaleZ,i%4===0)
    }
    for(let k=0;k<3;k++){
       const r=4.271+.132*k
       f.box(k===1?malachite:bronze,r*sin(a),10.859,r*cos(a)*scaleZ,.212,.017,.085,0,0,a)
    }
 }
}
function terraces(s){
 const front=floorSite(s.w,{...s.data,zh:'剑峰 · 丹崖'})
 const {p,w,b,t}=front
 const rims=[
   // angle, distance, top, radii, tree height, tree offset
   [-.568,12.816,11.51,1.926,1.899,3.614,-.284],
   [-.847,13.513,13.161,2.828,2.562,4.136,.079],
   [-1.218,12.44,11.651,1.867,2.136,0,0],
   [-1.508,13.484,16.812,2.88,3.177,5.094,.113],
   [-1.741,14.411,14.11,1.373,1.45,0,0],
   [-2.041,12.991,13.161,2.414,2.298,3.41,.26],
   [-2.311,12.98,14.575,1.683,2.623,2.418,-.194],
   [-2.519,13.991,17.195,2.471,2.974,4.579,-.186],
   [-2.782,12.134,11.825,2.116,1.864,0,0],
   [2.652,10.243,13.64,1.86,1.475,3.327,.184],
   [2.227,10.714,11.844,1.481,1.869,0,0],
   [.69,10.85,13.611,1.667,1.567,3.126,-.17],
   [.859,11.872,11.331,1.512,1.473,0,0]
 ]
 const random=rng(147221)
 for(let i=0;i<rims.length;i++){
    const [a,r,y,rx,rz,H,d]=rims[i],x=r*sin(a),z=r*cos(a)*scaleZ
    const seed=252931+i*301
    const belly=r>12.1?random(13.21,26.11):2.694
    cliff(b,x,y,z,rx,y-10+belly,rz,seed,3,10,0xbbbbb9,.917)
    if(r>12.1)cliff(b,x*1.083,y*.531,z*1.083,rx*.746,y*.51+belly*.52,rz*.847,seed+17,3,8,0xb9b2b9)
    if(H)tree(b,t,x+d,y,z,H,seed+443,i===1||i===7,1,a*.243)
 }
 for(let i=0;i<37;i++){
    const a=random(-2.841,2.863)
    if(a>.853&&a<1.548||abs(a)<.318)continue
    const r=random(7.866,10.787),x=r*sin(a),z=r*cos(a)*scaleZ
    const w=random(.371,1.186)
    crag(b,x,10.226,z,w,w*random(.661,1.421),w*.864,i*147+27721)
    grass(t,x-.336,10.52,z+.41,random(.416,.811),33551+i*41)
 }
 front.finish()
 w.masonry.at(-1).userData.ridge=true
 s.w.smith.peaks=p
}
export function sunRoad(s){
 const walk=new Batch()
 stairs(s,walk)
 rim(s,walk)
 const o=walk.draw(s.p,s.w.pal.arch,true)
 o.name='登天径 · 外壁五十四阶'
 o.userData.walkSite=4;s.w.masonry.push(o)
 walk.release()
 terraces(s)
 s.w.smith.road=rise
}
