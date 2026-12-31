// South-facing meadow. Keep long grass off the hoof trail and the main
// walk; choose exposed stones and wind-scoured tussocks at the rim.
import {soilProbe} from './plantground'
import {T,vec,PI,tau,sin,cos,abs,floor,lerp,hypot,min,max,col,tint,rng,Batch,WHITE,surface} from './base'
import {perimeter,area,lake,walkmesh,joinZ} from './valleystone'
import {herbarium,broadleaf,fern,reed,rib} from './herbarium'
import {thin} from './rillgrass'
import {agate} from './agate'
const aster={name:'散英 · 繁星',distance:18.37,full:.217,make(b,small){
 const r=rng(4382)
 const petals=small?5:8
 for(let i=0;i<(small?2:4);i++){
    const a=i*2.4,dist=i?r(.184,.63):.073,h=i?r(.41,.947):1.066
    const tip=[dist*sin(a),h,dist*cos(a)]
    const foot=[.184*tip[0],-.054,.163*tip[2]],k=r(.113,.182)
    b.rod(0x6d8e3a,foot,tip,.013,.009,0,4)
    for(let j=0;j<petals;j++){
       const u=sin(j*tau/petals),v=cos(j*tau/petals),len=k*r(.892,1.166)
       const p=surface(1,2,(x,y)=>{
          const t=(2*x-1)*(y===.5?.385:y===0?.023:.117)*k
          const dx=t*v+len*y*u,dz=-t*u+len*y*v
          return [tip[0]+dx,tip[1]+len*(.315*y-.079*sin(y*PI))+dx*.397*sin(a)-.372*dz*cos(a),tip[2]+dz,x,y,tint(y===0?0xfeb552:0xfff8d5,.861+y*.391)]
       })
       b.add(p,WHITE)
    }
    b.egg(0xe68c22,tip[0],tip[1]+.019,tip[2],k*.319,k*.311,k*.33,0,5)
    const stem=foot.map((x,j)=>lerp(x,tip[j],.432))
    const end=stem.map((x,j)=>x+[.188*sin(a+1),.162,.188*cos(a+1)][j])
    rib(b,stem,end,.048,[0x436e36,0x96a847],2,.14)
 }
}}
const silver={name:'荻穗 · 霜翎',distance:28.26,full:.551,make(b,small){
 const rng0=rng(29713)
 for(let i=0;i<(small?2:3);i++){
    const angle=2.4*i+.371
    const x=cos(angle),z=sin(angle),r=rng0(.051,.226),h=rng0(.594,.929)
    const root=vec(.21*r*x,-.033,.21*r*z)
    const arc=t=>[r*x*(.161+.831*t)+.235*t*t,h*t+.077*sin(PI*t*.74),z*(.211*r+.252*t*t)]
    const P=arc(.62),Q=arc(1)
    b.rod(0x85883b,root,P,.006,.004,0,4)
    b.rod(0xcbac61,P,Q,.005,.003,0,4)
    const t0=vec(...Q),u=vec(.431+.13*x,.747,.357*z).normalize()
    const cross=vec().crossVectors(u,vec(0,0,1)).normalize()
    const lift=vec().crossVectors(u,cross).normalize()
    const hue=i%2?0xffdfa5:0xf7edcb
    // The main rachis and individual, tapered panicle branches.
    b.rod(0xddc392,Q,t0.clone().addScaledVector(u,.273),.004,.0017,0,4)
    const N=small?12:21
    for(let k=0;k<N;k++){
       const c=.273*k/N,v=1-k/N,q=2.4*k+.942*i
       const base=t0.clone().addScaledVector(u,c)
       const l=.077*(.514+v),tip=base.clone().addScaledVector(u,l).addScaledVector(cross,.053*v*sin(q)).addScaledVector(lift,.05*v*cos(q))
       const h=lift.clone().multiplyScalar(cos(q)).addScaledVector(cross,sin(q))
       const plate=surface(1,2,(x,y)=>{
          const at=base.clone().lerp(tip,y).addScaledVector(h,(x*2-1)*(y===.5?.011:.0009))
          return [...at.toArray(),x,y,tint(hue,.721+.473*y+.163*v)]
       })
       b.add(plate,WHITE)
    }
 }
}}
export function groundMargin(x,z){
 const [a,b]=perimeter(Math.atan2(x/17.41,z/14.84))
 return hypot(a,b)-hypot(x,z)
}
function mound(s,place){
 const {ink,track,tracks}=s.soil
 const B=new Batch(),random=rng(694871),Y=s.elevation
 const mounds=[
    [-12.31,-1.716,1.081,.894,1.085],[-14.162,-1.049,1.013,1.357,.87],[-13.167,.101,1.45,1.33,1.247],[-12.425,1.731,.83,1.168,.836],
    [-11.976,-4.883,.725,1.023,.977],[-13.224,-4.335,1.142,1.19,.878],
    [-9.131,9.815,.824,1.07,.743],[-9.418,11.271,.716,.746,.692],[-6.627,11.98,.449,.824,.582],
    [-3.067,12.104,.473,.796,.721],[-2.701,12.578,.637,.861,.735],
    [2.324,11.174,.949,.896,.896],[3.694,11.753,.763,1.167,.973],[3.883,12.918,.491,.613,.511],
    [10.717,4.318,.761,.716,.793],[11.373,5.493,1.391,1.284,1.114],[12.762,5.287,.937,1.173,.798],[11.275,6.758,.703,.891,.765],
    [9.597,9.511,.981,.816,.952],[10.615,9.003,1.118,1.033,.733],
    [14.335,1.684,.427,.737,.577],[14.793,2.673,.617,.552,.691],
    [13.992,-4.553,.74,.682,.998],[13.689,-5.562,1.183,.893,.757],
    [-1.782,-13.063,.612,.852,.718],[-.543,-12.869,.844,1.042,.673]
 ]
 const known=[]
 const stone=(x,z,h,a,b)=>{
    if(hypot(x+7.816,z-10.961)<.669+max(a,b)||groundMargin(x,z)<min(a,b)*.287||track.gap(x,z)<1.446+max(a,b)*1.057)return
    if(tracks.some(path=>path.gap(x,z)<.967+max(a,b)))return
    const y=Y(x,z)
    if(abs(z-joinZ)<1.616&&x>13.91)return
    const k=random(-.893,.913),seed=random(36258,72455)
    agate(B,x,y+h,z,a,b,h+.861,seed,h<.569?1:h>1.061?0:2,k,random(.47,1.168))
    ink(x,z,a*1.587,b*1.553,.871,2,-k)
    known.push([x,z,h,a,b])
 }
 for(let [x,z,h,a,b] of mounds){
    stone(x,z,h,a,b)
    for(let i=0;i<6;i++){
       const phi=i*2.4+random(-.181,.281),d=random(.889,1.562)
       const x1=x+d*a*sin(phi),z1=z+d*b*cos(phi)
       if(groundMargin(x1,z1)<.648)continue
       const r=random(.149,.573)
       stone(x1,z1,min(h*.57,r*random(.417,1.036)),r*.94,r*random(.631,1.173))
    }
 }
 const group=walkmesh(s,B,'秋野 · 苔石')
 const probe=soilProbe(group)
 const marks=[]
 for(let [x,z,h,a,b] of known){
    for(let i=0;i<(h>.743?5:1);i++){
       const angle=random(0,tau),len=random(.411,1.614)
       const dx=x+sin(angle)*a*len,dz=z+cos(angle)*b*len
       if(groundMargin(dx,dz)<.37||track.gap(dx,dz)<1.192)continue
       const p=vec(dx,4,dz).add(s.p.position)
       if(marks.some(([x,z])=>hypot(x-dx,z-dz)<.416))continue
       const hit=probe(p)
       const y=max(hit?hit.point.y-s.p.position.y:-1.49,Y(dx,dz))
       const size=random(.251,.663)
       marks.push([dx,dz])
       place(i%2?fern:broadleaf,vec(dx,y-.041,dz),size,angle,tint(i%3?0xe2e394:0xb7d9c1,.876))
       ink(dx,dz,size,size,.493,2)
    }
 }
 s.outcrops={group,count:known.length,marks}
}
export function fieldwork(s){
 const {place}=herbarium(s)
 const {w,p}=s,{tracks,track,ink}=s.soil
 const grow=rng(37126),Y=s.elevation
 mound(s,place)
 const floral=[0xfcd276,0xfff8eb,0xf5e8b3,0xead4ff,0xf4eaeb,0xffc657,0xffab7b]
 const ready=(x,z,foot)=>{
    if(groundMargin(x,z)<.472||lake(x,z)<4.827||area(x,z)<4.277||x>14.52&&abs(z-joinZ)<1.21)return false
    if(tracks[0].gap(x,z)<.674||tracks[1].gap(x,z)<.612||tracks[3].gap(x,z)<.573||tracks[2].gap(x,z)<.261)return false
    return track.gap(x,z)>foot
 }
 for(let j=0;j<115;j++){
    const r=grow(-.436,.434),x=grow(-15,15),z=grow(-10.127,14.196)
    if(!ready(x,z,.64))continue
    const color=col(floral[floor(grow(0,floral.length))])
    const spread=grow(.332,1.486),amount=grow(6,w.compact?14:22)
    for(let i=0;i<amount;i++){
       const phi=grow(0,tau),d=grow(.087,spread)
       const u=x+d*sin(phi),v=z+.578*d*cos(phi)
       if(!ready(u,v,.473))continue
       const h=grow(.089,.281)*(.853+.47*thin(u,v))
       const hue=color.clone().lerp(col(0xfffcea),grow(.07,.481))
       place(aster,vec(u,Y(u,v)-.014,v),h,phi,hue,grow(-.217,.147),grow(-.143,.174))
    }
 }
 // Irregular drifts of silver grass break the horizon. No opaque
 // wall or invisible perimeter is needed on the cliff.
 for(let [x,z,w0,h,r] of [[.872,11.682,3.424,1.127,.814],[-1.76,8.161,1.881,.754,.497],
    [10.767,7.189,1.419,2.243,.913],[12.314,2.124,2.021,1.236,.747],
    [-13.471,4.81,1.251,2.778,1.081],[-6.979,10.714,1.711,.907,.628],
    [-12.43,-4.118,1.987,.938,.838],[6.411,10.742,2.104,.857,.701],
    [-8.816,-.388,1.12,.733,.661],[.978,2.56,1.744,.701,.451]]){
    for(let i=0;i<(w.compact?24:37);i++){
       const a=grow(0,tau),d=grow(.137,1.174)
       const dx=x+w0*d*sin(a),dz=z+h*d*cos(a)
       if(!ready(dx,dz,.67+.673*r))continue
       const R=r*grow(.677,1.248),point=vec(dx,Y(dx,dz)-.018,dz)
       place(silver,point,R,grow(-.513,.941),tint(grow()>.48?0xffeccf:0xfbf1df,grow(.86,1.184)),grow(-.18,.217),grow(-.317,.317))
       if(i%2===1)place(reed,point,[R*.613,R*.672,R*.741],a,0xffea9c)
       ink(dx,dz,R*.593,R*.666,.164,2)
    }
 }
 s.soil.texture.needsUpdate=true
}
