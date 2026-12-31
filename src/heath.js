// A broken turf lip over thin shale and a vertically fractured bed.
// Sample from the actual last ring of the path mesh. Positioning roots
// on the analytic height field leaves visible strips of sky at the edge.
import {vec,PI,tau,sin,cos,floor,abs,hypot,rng,clamp,smooth,lerp,col,tint,surface,Batch,WHITE,STONE} from './base'
import {weld} from './craft'
import {sweep} from './carving'
import {herbarium,rib} from './herbarium'
import {agate} from './agate'

function woodbine(seed){
 return {name:'悬崖 · 细叶络石',distance:35.12,full:.96,make(b,small){
    const r=rng(seed*3311),n=small?12:19
    const curve=(v,d=0)=>[.063*sin(8*v)+.035*sin(13.53*v)+d*.12*v,
         .105*sin(4.1*v)-.991*v+.024*sin(v*17),.173*(1-Math.exp(-9*v))+.078*sin(v*2.76)+.041*sin(v*14)]
    for(let stem of [0,1]){
       const k=stem?.689:1,d=stem?-1:1
       const at=v=>curve(v*k,d)
       const pts=Array.from({length:9},(_,i)=>at(i/8))
       sweep(b,pts,[.015,.011,.007,.002],[0x483325,0x697536],1,small?4:5,small?7:13,[1,0,0])
       for(let i=0;i<n*k;i++){
          const v=(i+r(.1,.76))/(n*k),a=at(v),sign=i%2?-1:1
          const dx=sign*(1.23-.69*v)*r(.065,.108)
          const tip=[a[0]+dx,a[1]-r(.037,.131)*(1.15-.47*v),a[2]+r(.026,.127)]
          const p=seed===3?[0x754122,0xb56129,0xdb8d3b]:i%4?[0x365325,0x54873b,0x8caa41]:[0x718235,0xabc345,0xe0ce68]
          rib(b,a,tip,abs(dx)*r(.331,.624),p,small?3:4,.156,.371,[.027*sign,.723,1],false,true)
          if(!small&&seed===3&&i%6===1)b.egg(0xc04620,a[0]-.012,a[1]-.024,a[2]+.025,.019,.022,.02,0,6)
       }
    }
 }}
}
function grass(seed){
 return {name:'石缝 · 金茅',distance:27.49,full:.553,make(b,small){
    const r=rng(seed*538)
    const n=small?9:17
    for(let i=0;i<n;i++){
       const x=r(-.13,.13),z=r(-.11,.074),e=r(-.312,.382),k=r(.23,.586)
       const start=[x,-.023,z],tip=[x+e,r(-.43,.024)+.11,z+k]
       const tone=i%4?[0x35421e,0x778b2c,0xe2c751]:[0x3c551a,0x75933d,0xa3c371]
       rib(b,start,tip,r(.012,.034),tone,small?4:6,r(.249,.62),.57,[.23,1,.09])
    }
 }}
}

export function turfEdge(s,land,n,walkmesh,join){
 const {b}=s,r=rng(810948),pos=land.attributes.position
 const N=n*3,base=pos.count-n-1,ring=[],herbs=herbarium(s)
 let arc=0
 for(let i=0;i<=N;i++){
    const a=tau*(i%N)/N,l=base+floor(i%N/3),v=i%3/3
    const x=lerp(pos.getX(l),pos.getX(l+1),v)
    const z=lerp(pos.getZ(l),pos.getZ(l+1),v)
    const y=lerp(pos.getY(l),pos.getY(l+1),v)
    if(i)arc+=hypot(x-ring[i-1].x,z-ring[i-1].z)
    const m=hypot(x,z),sn=x/m,cs=z/m
    const bud=.53+.186*sin(7*a)+.119*cos(13*a+.8)+.111*sin(21*a)+.061*cos(42*a)+.058*sin(77*a)
    const thick=.177+bud*bud*.978
    const shelf=.177+.084*sin(28*a-.6)+.083*cos(15*a+.037)+.041*cos(72*a)
    const crag=.415*cos(19*a+.713)+.355*sin(9*a)+.238*cos(38*a-.831)
    const cleft=smooth(sin(27*a+.6*sin(a*17))+.324*sin(59*a),.41,1.241)
    const leak=.5+.215*sin(17*a+.743)+.148*sin(67*a)+.106*cos(37*a-1.41)
    ring.push({a,x,y,z,arc,sn,cs,m,thick,shelf,crag,cleft,leak})
 }
 function ledge(i,j){
    const {a,x,y,z,arc,sn,cs,m,thick:t,shelf:s,crag:c,cleft:k,leak}=ring[i]
    // Each bench breaks away at a different height. Keep a protected
    // thin layer below the grass even at the narrowest inward notch.
    const d=c*.476+.241*sin(a*47)-.449*k
    const l=.37*sin(a*11+.437)+.273*cos(a*29)-.162*sin(a*67)
    const f=.5+.317*sin(a*8+.412)+.186*sin(a*19)
    const edge=.713+t*.678+.26*f
    const rows=[
       [0,0,1,.92],[.094+.25*s,t*.079,1,1.05],[.116+.53*s,t*.225,.94,1.01],
       [.087+.62*s,t*.52,.73,.95],[.079+.56*s,t*.739,.49,.84],
       [.03+.41*s,t*.877,.37,.612],[.012+.26*s,t,.14,.491],
       [.098+.72*s+.041*d,t+.086+.037*l,.23,.818],
       [.123+.71*s+.144*d,lerp(t,edge,.534)+.039*l,.159,.863],
       [.089+.62*s+.133*d,lerp(t,edge,.702)+.042*l,.069,.707],
       [.166+.61*s+.31*d,edge+.104*l,.064,.849],
       [.296+.703*d,1.944+.377*l+f,.021,.874],
       [-.173+c-.53*k,3.187+1.077*f+.83*l,.0,.871],
       [-.626+c-.341*k,4.31+1.173*f+l,.0,.811],
       [-.418+.837*c,6.433+1.47*f+l,.0,.68],
       [-1.631+.864*c,8.792+3.091*f,.0,.546],
       [-4.2+.829*c,11.363+3.126*f,.0,.47],
       [-m,17+y,.0,.361]]
    const [offset,depth,moss,ao]=rows[j]
    const X=x+sn*offset,Z=z+cs*offset,Y=y-depth
    const shade=ao*(.88+.29*leak-.359*k*smooth(j,2,9))
    const pigment=col(WHITE).setRGB(moss,shade,leak)
    return [X,Y,Z,arc,depth,pigment]
 }
 const profile=ring.map((o,i)=>Array.from({length:18},(_,j)=>ledge(i,j)))
 const wall=surface(N,17,(u,v,i,j)=>profile[i][j],true)
 // Never decimate the shared rim of the summit and the vertical bed.
 wall.gridSize=null
 b.add(weld(wall,N),WHITE,23)
 const ivy=[woodbine(1),woodbine(2),woodbine(3)],sedge=[grass(2),grass(3)]
 const shelves=new Batch()
 for(let i=0;i<N;i++){
    const {a,x,y,z,sn,cs,leak,cleft,shelf}=ring[i]
    if(x>13&&abs(z-join)<2.385)continue
    const yaw=Math.atan2(sn,cs)
    if(r()<.053+leak*leak*.593){
       const p=profile[i][1]
       const foot=vec(p[0]-.104*sn,p[1]-.029,p[2]-.104*cs)
       herbs.place(sedge[i%2],foot,r(.472,1.186),yaw+r(-.317,.317),r()<.37?0xdedda7:WHITE)
    }
    if(r()<.042+cleft*.251){
       const p=profile[i][3]
       const foot=vec(p[0]-.053*sn,p[1]+.014,p[2]-.053*cs)
       const seed=r(),index=seed<.089?2:seed<.56?1:0
       herbs.place(ivy[index],foot,r(.6,1.94),yaw+r(-.26,.26),0xf1ecbd,r(-.121,.021),r(-.24,.24))
    }
    if(r()<.063){
       const p=profile[i][4],len=r(.49,1.791)
       for(let d of [-1,1]){
          const q=t=>{
             const m=-.114+.183*smooth(t,0,.331)+.061*sin(8.2*t+i)*t
             const w=d*(.197*t+.061*sin(t*8.245+i)+.132*sin(.024*i)*t)
             return [p[0]+sn*m+cs*w,p[1]+.108-t*len*(d<0?.928:.639),p[2]+cs*m-sn*w]
          }
          sweep(b.detail,[q(0),q(.2),q(.43),q(.58),q(.81),q(1)],[.027,.022,.013,.002],[0x382b21,0x574931,0x614033],.809,5,11,[cs,0,-sn])
          const [rx,ry,rz]=q(.34)
          sweep(b.detail,[[rx,ry,rz],[rx+.06*sn-.062*cs*d,ry-.133,rz+.06*cs+.062*sn*d],
             [rx+.035*sn-.094*cs*d,ry-len*.256,rz+.035*cs+.094*sn*d],
             [rx+.074*sn-.154*cs*d,ry-len*.386,rz+.074*cs+.154*sn*d]],[.013,.008,.004,.001],
             [0x563c2a,0x654424],1,4,6,[cs,0,-sn])
       }
    }
    if(i%4===0&&r()<.228+.413*cleft){
       const drop=r(.432,1.534),w=r(.442,1.421)
       const d=r(-.58,.011)
       agate(shelves,x+sn*d,y-drop,z+cs*d,w,r(.569,1.068),r(1.296,3.14),14174+283*i,0,yaw,r(.317,1.405))
    }
 }
 walkmesh(s,shelves,'雁归崖 · 层岩')
 if(__DEBUG__)s.edge={profile,N}
}
