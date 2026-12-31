import {T,PI,tau,sin,cos,abs,min,max,sqrt,pow,hypot,smooth,clamp,lerp,surface,vec,col,WHITE,Batch,group} from './base'
import {sweep,ramp,pa,side,X,Y} from './carving'
import {turn,pair,weld} from './craft'
import {profile,stamp,shaped,rib,contour,metal,steel,red,tangerine,wine,grain,chestnut,tan,hemp,
  copper,gilt,amber,fleck,coal,shadow,jade,sea,night,skin,deep,warm,pale,cabochon} from './anvilcraft'

const linen=[0x9d6536,0xd6a373,0xf3d39e,0xffe1ad]
const field=[
 [-93,174,132,0,-8,.886],[-56,202,154,0,-8,.918],[1,211,146,0,-7,.89],[85,200,139,0,-6,.883],
 [132,188,135,0,-5,.86],[224,188,142,0,4,.79],[275,198,147,0,4,.749],
 [336,213,152,0,9,.776],[389,239,159,0,11,.818],[446,249,163,0,12,.804],
 [486,252,156,0,11,.815],[536,248,143,0,7,.811],[565,223,136,0,8,.835],
 [591,172,119,0,11,.894],[611,112,95,0,17,.919],[636,59,58,0,19,.932]]
const torso=profile(field)
function front(x,y){
 const [r,d,,z,curve]=torso.at(y)
 return z+d*(max(0,1-(abs(x)/r)**(2/curve)))**(.5*curve)
}
function cloth(b){
 shaped(b,field,[night,0x153447,0x145268,0x11747b,0x144355],63,46,(x,y,z,a,u,v,c)=>{
    const q=sin(7.41*v+6*a)*cos(16*a+1.41*v)
    const crease=8.21*sin(y/14+2.8*a+sin(5*a))*(1-smooth(y,215,422))
    const k=4.616*q+crease
    return [x+k*sin(a),y,z+k*cos(a),u,v,c.multiplyScalar(.941+.034*k)]
 })
 // A dark under collar and two separately returned lapels follow the
 // actual front depth. The right lapel lies under the apron sling.
 shaped(b,[[557,94,90,0,19],[601,93,97,0,32],[645,85,89,0,33],[657,83,84,0,32]],linen,42,12)
 const panel=(d,dr,under)=>{
    const at=(u,v,yieldZ=0)=>{
       const a=under?.89:1
       const x=d*((-147+68*u)*(1-v)+(72+78*u)*v+31*sin(v*PI))*a
       const y=lerp(239-91*u,638-47*u,v)+21.21*sin(PI*v)*u
       const z=max(front(x,y),105*smooth(y,515,606))+dr+yieldZ+2.99*sin(PI*u)-35*smooth(u,.623,1)*smooth(v,.81,.961)
       return [x,y,z]
    }
    const c=ramp([0x38414d,night,sea,0x229299,0x319798])
    b.add(surface(9,34,(u,v)=>[...at(u,v),u,v,c(v,1+.14*cos(11*u))],d===-1),WHITE)
    for(let [u,r,k] of [[0,6.48,hemp],[.053,3.41,gilt],[.16,3.34,amber],[.192,1.87,gilt],[.929,4.28,night],[.987,3.99,gilt]]){
       const pts=Array.from({length:23},(_,i)=>at(u,i/22,1.746))
       rib(b,pts,r,k,X,.678,6,34)
    }
 }
 panel(-1,9.33,true);panel(1,19.83,false)
 // Shoulder wrap closes the channel behind the neck.
 const path=[[-101,573,77],[-107,604,67],[-106,626,26],[-84,631,-36],[-45,628,-78],[0,629,-91],
    [44,628,-78],[84,631,-36],[106,626,26],[114,599,79],[111,555,84]]
 sweep(b,path,[16.66,29.98,35.98,34.86,40.84,44.32,40.84,34.86,35.98,29.98,16.66], [night,sea,night,sea],.31,11,34,Y)
 rib(b,path.map(([x,y,z])=>[x,y+28.37,z]),5.21,gilt,Y)
}
function apron(b,l){
 const curve=(u,v,k=0)=>{
    const y=lerp(-392+36*abs(2*u-1)+14*sin(u*6),488-35*(u-.474),v)
    const width=pa([166,175,186,177,170,165,169,178,143,124,122],v)
    const x=width*(u*2-1)-14.87*v*v
    const z=y<54?lerp(327+49*sin(u*PI*.5)+.096*x,front(x,y)+37.436,smooth(y,-291,54)):front(x,y)+37.436
    return [x,y,z+k+6*cos(12*u+3.47*v)+4.16*sin(5.86*v+u)]
 }
 const panel=ramp([0x3e1b23,0x733126,0x673027,0x733027,0x6a2d25,0x80412a])
 b.add(surface(39,42,(u,v)=>{
    const [x,y,z]=curve(u,v)
    const edge=abs(2*u-1)
    return [x,y,z,u,v,panel(v,.91-.27*edge**3+.106*cos(11*u+3*v)+.073*cos((y+x*.11)/21))]
 }),WHITE)
 for(let [u,c,r] of [[0,copper,6.31],[.021,tan,3.26],[.036,gilt,1.78],[.964,gilt,1.78],[.979,tan,3.26],[1,copper,6.31]]){
    const pts=Array.from({length:24},(_,i)=>curve(u,i/23,4))
    rib(b,pts,r,c,X,.743,7,36)
 }
 for(let [v,h,k] of [[.004,5.21,copper],[.012,4.65,gilt],[.022,2.79,tan],[.047,2.97,gilt],[.988,8.62,grain],[1,4.19,amber]]){
    const pts=Array.from({length:17},(_,i)=>curve(i/16,v,3))
    rib(b,pts,h,k,Y,.796,6,26)
 }
 // Rivets and a saddle stitch set at the same depth as the curved hide.
 for(let j=0;j<2;j++){
    const u=j?.94:.06
    for(let i=0;i<32;i++){
       const v=.046+i*.0295
       if(i%5===1){
          const [x,y,z]=curve(u,v,3.384)
          l.egg(copper,x,y,z,8.586,8.586,4.348,0,9)
          l.egg(amber,x,y,z+3.281,6.184,6.184,3.193,0,8)
       }else b.rod(0xd39a62,curve(u,v,3.31),curve(u+.003,v+.014,3.31),1.42,1.41,0,5)
    }
 }
 // Chased fire curls form a shallow relief over a falling apron.
 const fire=(pts,width,c,d=1)=>{
    let q=pts.map(([u,v])=>curve(.5+d*u,v,6.91))
    rib(l,q,width,c,X,.579,7,pts.length*3)
 }
 for(let d of pair){
    fire([[.371,.315],[.349,.248],[.269,.176],[.292,.156],[.317,.159],[.334,.19],[.315,.219],[.298,.206]],
       [1.91,5.38,7.26,6.79,4.67,3.79,3.31,.252],metal,d)
    fire([[.391,.207],[.38,.169],[.344,.14],[.221,.121],[.111,.119],[.058,.137]],
       [1.69,3.21,5.93,6.19,5.131,1.4],gilt,d)
    fire([[.141,.128],[.168,.164],[.116,.209],[.118,.239],[.178,.262],[.221,.243],[.21,.222],[.171,.224]],
       [2.36,6.19,7.843,11.38,8.32,7.847,6.38,.211],metal,d)
    fire([[0,.104],[.126,.081],[.244,.078],[.31,.104],[.364,.112],[.404,.093]],
      [4.67,4.53,4.13,3.85,2.91,.81],gilt,d)
 }
 fire([[.026,.293],[-.038,.234],[-.051,.218],[.012,.19],[.013,.159],[-.023,.145],[-.061,.157],[-.019,.18]],
   [1.27,9.83,10.37,11.46,9.64,8.43,6.77,.98],[gilt,tangerine,amber,fleck])
 // Twin chest straps, pinned to the bib with cast ends.
 for(let d of pair){
    const u=d<0?.143:.857,P=curve(u,.941,5.37)
    const line=[P,[d*103,472,207],[d*143,535,176],[d*150,587,125],[d*143,611,52],[d*135,611,-23],[d*130,584,-92],[d*111,531,-131],[d*74,441,-164],[0,309,-166],[-d*142,161,-134]]
    rib(b,line,[16.26,23.61,23.53,24.71,25.15,24.42,24.41,23.83,24.79,22.11],[grain,chestnut,grain,chestnut],X,.307,10,38)
    for(let h of pair){
       const q=line.map(([x,y,z],i)=>[x+h*18.36,y+(i>2&&i<7?5.957:0),z+(i===0?6.731:i<4?6.213:i<6?-2.53:-7.471)])
       rib(b,q,2.689,tan,X,.919,6,33)
    }
    cabochon(l,d*145.16,543.612,172.95,.742,tangerine)
    const [x,y,z]=P
    l.ring(gilt,x,y+19.41,z+9,24.19,5.291,0,0,0,21,7)
    cabochon(l,x,y-9.52,z+13.71,.929,tangerine)
 }
 cabochon(l,...curve(.5,.874,8.3),2.31,jade)
 for(let d of pair){
   for(let i=0;i<3;i++)fire([[.112,.845+i*.024],[.181,.853+i*.024],[.238,.869+i*.024],[.287,.901+i*.019]],
      [3.181,5.121,4.688,.377],i%2?amber:gilt,d)
 }
}

function buckle(b,f){
 const pos=(a,y,e=0)=>{
    const x=sin(a)*(215+e)
    const z=cos(a)*(168+e+53*smooth(cos(a),.131,.717))-5
    return [x,y+9.41*sin(a+.31)-8.21*cos(a),z]
 }
 const dye=ramp([copper,gilt,0x271825,wine,0x451d21,wine,0x391923,gilt,copper])
 b.add(weld(surface(61,10,(u,v)=>[...pos(tau*u,55+102*v,4*sin(v*PI)),u,v,dye(v)]),61),WHITE)
 for(let h of [55,157]){
    b.add(weld(surface(60,4,(u,v)=>[...pos(tau*u,h,-47*v),u,v,chestnut],h===157),60),WHITE)
 }
 for(let [h,k,rad] of [[55,amber,4.611],[65,gilt,3.32],[78,tan,2.84],[136,tan,2.77],[148,gilt,3.07],[156,amber,4.311]]){
    rib(b,Array.from({length:37},(_,i)=>pos(tau*i/36,h,5)),rad,k,Y,.739,6,58)
 }
 for(let k=0;k<17;k++){
    let a=k*tau/17
    if(k===0||k===2||k===15)continue
    f.frame(...pos(a,103.21,6.814),a,l=>{
       l.box(copper,0,0,0,52,57,9.86)
       l.box(gilt,0,0,5.693,47,52,8.48)
       l.box(k%2?night:sea,0,0,10.51,37,43,5.79)
       l.box(gilt,0,0,14.57,17,17,4.174,0,0,0,.785)
       for(let d of pair)l.egg(amber,0,d*18.84,15.366,3.681,3.681,2.16,0,7)
    })
 }
 f.frame(0,101.64,218.315,0,l=>{
    l.box(chestnut,0,0,0,144,107.31,13.78)
    l.box(gilt,0,0,7.33,131,89.45,11.44)
    l.box(night,0,0,14.84,120,76.69,7.8)
    for(let d of pair){
       l.ring(amber,d*45.13,0,22,28.81,4.37,0,0,0,20,6)
       rib(l,[[d*18,18,31],[d*34,17,34],[d*46,10,36],[d*51,-4,35],[d*44,-8,36],[d*43,-1,36]],
         [8.13,5.83,5.86,5.72,3.54,.767],metal,X)
    }
    cabochon(l,0,0,24,1.81,0xff6c28)
 })
 // The two leather straps pass through a common keeper.
 f.frame(0,311,-163,PI,l=>{
    l.box(copper,0,0,0,79.8,79.8,11.81,0,0,0,.785)
    l.box(gilt,0,0,5.9,73,73,12.83,0,0,0,.785)
    l.box(night,0,0,10.8,65,65,9.41,0,0,0,.785)
    cabochon(l,0,0,13.9,1.237,tangerine)
 })
 // A hanging braid and a small tool bag on opposite hips.
 f.frame(216,91,102,1.1,l=>{
    l.ring(amber,0,-21,12,33,5.39,0,0,0,29,7)
    for(let d of pair){
       const path=Array.from({length:14},(_,i)=>[d*7.34*cos(i*1.681),-46-i*8.47,19+8.29*sin(i*1.681)*d+i*.427])
       rib(l,path,6.312,d<0?red:tangerine,X,.923,6,34)
    }
    turn(l,0,-171,26,[[0,6,copper],[6,20,gilt],[12,20,amber],[15,17,copper],[22,21,jade],[27,22,sea],[29,13,gilt],[32,6,amber]],16)
    for(let i=0;i<11;i++){
       let a=i*tau/11
       rib(l,[[0,-168,22],[12*sin(a),-189,26+14*cos(a)],[14*sin(a)-9,-233,27+18*cos(a)],[19*sin(a)-11,-264,26+24*cos(a)]],
          [3.61,6.71,7.84,3.47],[wine,red,tangerine],X,.94,6,11)
    }
 })
 b.frame(-221,79,69,-.919,l=>{
    shaped(l,[[-153,39,31,0,25],[-141,81,53,0,27,.711],[-72,87,59,0,19,.686],[-39,79,48,0,14,.67],[-7,76,41,0,9,.775],[11,7,8,0,11,.744]],
       [chestnut,grain,tan,grain],24,13)
    rib(l,[[-79,-41,53],[-64,-62,71],[-32,-82,86],[0,-86,91],[32,-82,86],[64,-62,71],[79,-41,53]],4.713,gilt,Y)
    cabochon(l,0,-76,87,.912)
    for(let i=0;i<4;i++){
       const a=-58+i*33.6
       l.rod(coal,[a,-27,0],[a*1.269,66+19*i,0],7.696,5.65,0,9)
       l.egg(gilt,a*1.271,66+19*i,0,10.41,13.63,10.41,0,8)
    }
 })
}
function neck(b){
 shaped(b,[[572,81,72,0,24],[633,72,71,0,39],[697,67,74,0,63],[748,69,71,0,88],[778,57,58,0,91]],
   [warm,skin,0xc47954,deep],32,17)
 for(let d of pair){
    rib(b,[[d*62,711,47],[d*59,683,77],[d*39,631,96],[d*21,601,104]],[4.7,14.8,12.21,4.7],[warm,skin,warm],X,.77)
 }
}
export function smithRobe(torso,kit){
 const b=new Batch(),l=new Batch()
 neck(b)
 stamp(torso,b,kit.skin,'颈部')
 cloth(b);apron(b,l);buckle(b,l)
 stamp(torso,b,kit.cloth,'交领 · 围革 · 鞍囊')
 stamp(torso,l,kit.metal,'赤金带钩 · 锦穗')
}
