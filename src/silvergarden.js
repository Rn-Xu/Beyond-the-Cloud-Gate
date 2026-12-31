// Plants are rooted by casting onto the built stones, not the height of
// a bounding box. Large fronds sit on the rim. Pendant bell flowers hang
// under the ledges. Stems articulate the spaces between rock and water.
import {soilProbe} from './plantground'
import {T,PI,tau,abs,sin,cos,sqrt,pow,max,min,hypot,lerp,smooth,floor,rng,vec,col,tint,WHITE,Batch,surface,LEAF} from './base'
import {fern,broadleaf,reed,starflower,bogIris,bluebell,herbarium,rib} from './herbarium'
import {spring,lake,meadow} from './valleystone'
import {sweep,X,Y} from './carving'
import {stem} from './bough'
const {x:X0,z:Z0}=spring
const u0=0x36532e,u1=0x6c7b3b,u2=0xb3bc73
export function stoneGarden(s){
 const {w,b,t,p}=s,f=b.detail
 const {faces,rock}=s.bed,rnd=rng(61927)
 const {place}=herbarium(s)
 const A=vec(),normal=vec(),probe=soilProbe(rock)
 const top=(x,z)=>{
    A.set(x,7,z).add(p.position)
    const point=probe(A)
    if(point)normal.copy(point.face.normal)
    else normal.set(0,1,0)
    return point?point.point.y-p.position.y:-30
 }
 const eye=(x,h,z)=>h>1.221&&h<3.793&&abs(x-X0+.094)<1.156&&z-Z0> -4.913
 const sites=[]
 for(let [i,face] of faces.entries()){
    const {x,y,z,rx,rz}=face
    const d=atan(x-X0,z-Z0)
    for(let j=0;j<(i<29?6:3);j++){
       const a=d+2.4*j+rnd(-.379,.382)
       const k=rnd(.23,.749),u=x+sin(a)*rx*k,v=z+cos(a)*rz*k
       const h=top(u,v)
       if(h<-.081||abs(h-y)>.149||normal.y<.466||eye(u,h,v))continue
       if(sites.some(q=>Math.hypot(q[0]-u,q[1]-v)<.283))continue
       sites.push([u,v])
       const r=rnd(.187,.514)*min(1.167,.5+rx*.66)
       const at=vec(u,h-.024,v)
       const base=tint([0xaaca8b,0xfff4b7,0xfcfff7,0xd5edca,0xf7ebcd][i%5],rnd(.717,1.145))
       place(j%3===1?fern:broadleaf,at,[r,r*rnd(.581,1.351),r],a,base)
       if((i+j)%4===2||j===0&&i%2===1){
          const n=i%2?3:5
          for(let q=0;q<n;q++){
             const a=rnd(0,tau),len=r*rnd(.17,.453),stem=r*rnd(.479,1.146)
             const tip=at.clone().add(vec(len*sin(a),stem,len*cos(a)))
             const joint=tip.clone().lerp(at,.462);joint.x+=.017;joint.z+=.027
             f.rod(u0,at,joint,.0051,.0031,0,4)
             f.rod(u1,joint,tip,.0031,.0022,0,4)
             place(starflower,tip,rnd(.052,.134),a,i%6===0?0xff9d57:i%3?0xffebc5:0xfdb4b2,.227*sin(a),rnd(-.503,.19))
          }
       }
    }
    if(y<.624||i%3===0||z<Z0-5.34)continue
    const anchor=d+rnd(-.346,.371)
    const x2=x+sin(anchor)*.642*rx,z2=z+cos(anchor)*.642*rz,h=top(x2,z2)
    if(h<.531||h>y+.151||eye(x2,h,z2))continue
    const footing=vec(x2,h-.031,z2)
    for(let j=0;j<3;j++){
       const a=anchor+(j-1)*.383
       const len=min(h-.073,rz*rnd(.532,1.164)),spread=rnd(.866,1.079)
       const at=k=>vec(lerp(x2,x+rx*spread*sin(a),smooth(k,0,.721))+.037*sin(k*4.7+a)*k,
           h+.146*sin(PI*k)-len*k*k,lerp(z2,z+rz*spread*cos(a),smooth(k,0,.682))+.05*k*sin(k*8.91))
       const path=Array.from({length:11},(_,k)=>at(k/10).toArray())
       path[0]=footing.toArray()
       sweep(f,path,[.013,.009,.004],[u0,u1,u2],1,5,12,X)
       for(let m=0;m<8;m++){
          const start=at(.116+.119*m),phi=a+(m%2?1.051:-.784)
          const q=at(.163+.119*m)
          q.x+=.137*sin(phi);q.z+=.131*cos(phi)
          rib(f,start.toArray(),q.toArray(),.061,[u0,u1,0xadbe64],4,.071,.311)
          if(j!==2&&m>4&&rnd()>.291){
             const point=start.clone().lerp(q,.717);point.y-=.015
             f.rod(u1,start,point,.005,.003,0,5)
             place(bluebell,point,rnd(.064,.117),phi,0xffefc4,rnd(-.227,.237),rnd(-.219,.254))
          }
       }
    }
 }
 // Water garden. Keep the shallow gaps on the south, west and east in
 // the same places as the three walk-in paths.
 const edge=[
   [-2.613,-1.294,.814],[-1.523,-2.329,.953],[-3.482,-.878,.551],[-3.796,-.636,.517],
   [1.851,-1.862,.889],[2.913,-1.316,.833],[3.451,-.733,.506],[3.169,1.017,.492],
   [-2.984,1.028,.407],[-2.204,2.431,.442],[-1.914,2.619,.495],[2.061,2.616,.579],
   [2.731,2.091,.622],[1.811,2.846,.552],[3.838,1.462,.439],[-3.467,1.873,.479]]
 for(let [i,[x,z,r]] of edge.entries()){
    const dx=x+X0,dz=z+Z0
    for(let a=0;a<4;a++){
       const X1=dx+r*rnd(-.411,.391),Z1=dz+r*rnd(-.317,.382)
       const y=max(s.elevation(X1,Z1),top(X1,Z1))-.031
       const size=(r+rnd(.116,.313))*.774+max(0,-.114-y)
       const origin=vec(X1,y,Z1)
       const q=rnd(0,tau)
       place(reed,origin,[r*rnd(.547,.974),size*(.714+.123*sin(i*2.9+q)),r*.79],q,i%2?0xf0ffd3:0xc0e3c5,.134*sin(q+1.188),.136*cos(2*q))
       if(a===2||a===1||a===0&&i%2===1){
          const h=size*rnd(.713,1.236)
          const point=origin.clone().add(vec(r*.197*sin(q),h,r*.186*cos(q)))
          const mid=origin.clone().lerp(point,.664);mid.x+=.038;mid.z+=.042
          f.rod(0x52792e,origin,mid,.007,.005,0,6)
          f.rod(0x8bb249,mid,point,.005,.004,0,6)
          place(bogIris,point,rnd(.148,.231),q,i%3===0?0xdcc8ff:i%3===1?0xb7c9ff:0xffefde,rnd(-.37,.281),rnd(-.426,.217))
          const end=mid.clone().add(vec(.075,h*.171,-.115))
          f.rod(u1,mid,end,.004,.003,0,4)
          f.egg(i%3===1?0x949fbc:0x8e79be,end.x,end.y,end.z,.019,.058,.016,0,7,-.316,.118,-.16)
       }
    }
 }
 const pineX=X0+1.401,pineZ=Z0-6.236
 const high=top(pineX,pineZ)
 if(high>2.4)welcomePine(s,pineX,high,pineZ)
 // Discard construction buffers after all plants have their anchors.
 s.bed.n=faces.length;s.bed.pine=[pineX,high,pineZ]
 s.bed.faces=null
}
const atan=(x,z)=>Math.atan2(-x,-z)
// Winds have flattened this old tree into distinct tiers. Long branches
// counterbalance the upright horns, leaving open sky above the spring.
export function welcomePine(s,x,y,z){
 const b=s.b,f=b.detail,t=s.t
 const roll=rng(627143),earth=0x89674b
 const point=([a,h,d])=>[a+x,h+y,d+z]
 const path=[[-.044,-.151,-.071],[.024,.222,.082],[.037,.481,.089],[-.136,.819,.091],
    [-.463,1.097,.169],[-.942,1.173,.063],[-1.247,1.526,-.028],[-1.122,1.993,.014],
    [-.633,2.136,.014],[-.364,2.518,-.129],[-.451,2.847,-.156],[-.953,3.056,-.14]]
 const anchor=stem(b,path.map(point),.211,.023,earth,44,16,23174,.887)
 for(let i=0;i<6;i++){
    const a=i*2.399
    const route=[anchor.along(.137),point([.162*sin(a),.115,.162*cos(a)]),point([.462*sin(a+.274),-.018,.462*cos(a+.274)]),point([.707*sin(a+.141),-.551,.707*cos(a+.141)])]
    stem(b,route,.066,.022,earth,8,7,117+i,.713)
 }
 const profiles=[
    [4,[.513,1.234,.451],[.842,1.076,.686],[1.668,1.343,.894],1.03],
    [5,[-1.169,.944,.207],[-2.444,.826,.54],[-3.043,.778,.699],1.371],
    [6,[-1.461,1.481,-.601],[-2.162,1.417,-1.144],[-2.516,1.623,-1.573],1.236],
    [7,[-1.671,2.281,.133],[-2.682,2.169,.142],[-3.554,2.472,.23],1.165],
    [7,[-.474,2.009,.684],[.201,1.964,1.01],[.96,2.103,.889],.876],
    [9,[.027,2.758,-.108],[.832,2.689,-.047],[1.172,2.873,-.126],1.349],
    [10,[-.931,2.643,.545],[-1.689,2.736,1.256],[-2.211,2.934,1.17],1.158],
    [10,[-.581,3.103,-.676],[-1.532,3.354,-.684],[-2.021,3.517,-.694],1.238],
    [11,[-1.188,3.357,.071],[-1.382,3.591,.352],[-1.371,3.739,.323],1.564]]
 for(let [k,[i,m,u,d,r]] of profiles.entries()){
    const root=anchor.near(point(path[i]))
    const arm=stem(b,[root,point(m),point(u),point(d)],.093-.006*k,.012,earth,14,8,37543+k,.419)
    for(let n=0;n<7;n++){
       const a=2.4*n+k,q=n?r*roll(.349,.876):0
       const [X1,Y1,Z1]=point(d)
       const X2=X1+q*cos(a),Y2=Y1+.217+roll(-.093,.309),Z2=Z1+q*sin(a)
       const R=r*roll(1.183,1.676),H=R*roll(.269,.408)
       const tip=[X2,Y2,Z2],elbow=arm.along(n?roll(.244,.924):.969)
       const joint=tip.map((v,j)=>lerp(elbow[j],v,.537))
       joint[1]-=.137*R
       stem(n%2?f:b,[elbow,joint,tip],.026,.004,earth,7,5,8133+k*7+n,.27)
       const hue=tint(n%2?0x87b284:0xb1c57e,roll(.57,.933))
       for(let j=0;j<3;j++)t.plane(hue,X2,Y2+H*j*.12,Z2,R,H,LEAF,j===2?-1.216:roll(-.453,.254),a+j*1.296,.149*cos(a+j),1,1,j===2)
    }
 }
}
