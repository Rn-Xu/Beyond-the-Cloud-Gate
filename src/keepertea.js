// Low tables, split bamboo seats and a ceramic kettle kept warm over
// charcoal. The burner aperture is open on the side facing the visitor.
import {T,PI,tau,half,cos,sin,sqrt,abs,lerp,smooth,rng,col,tint,surface,vec,glow,WHITE,WOOD,GLAZE} from './base'
import {weld,fine,pair,turn,leafRelief} from './craft'
import {X,Y,sweep} from './carving'
import {landing as H,maroon,wood,heart,river,sap,edge,iron,red,addRadial,treeLocal} from './heartwood'
import {vessel,teaSet,scroll} from './studio'
import {vapour} from './atelier'
import {cloth,damask} from './keeperink'
import {carvingTable} from './keeperdesk'
const soot=0x372c2b,clay=0x71372f,sienna=0xbd6845,ochre=0xc48a56,coal=0x232328
export function littleLight(s,point,length,k=1){
 const [x,y,z]=point,{b,l,p,w}=s
 const r=.119*k
 b.rod(iron,[x,y+.188*k,z],[x,y+length,z],.009*k,.01*k,0,6)
 for(let d of pair){
    b.cyl(soot,x,y+d*.173*k,z,r*.718,.041*k,r*.761,WOOD,13)
    b.cyl(ochre,x,y+d*.151*k,z,r*.703,.008*k,r*.769,0,13)
 }
 for(let j=0;j<10;j++){
    const a=tau*j/10
    const pt=v=>[x+r*sin(a)*(.671+.372*sin(v*PI)),y+k*(v-.5)*.316,z+r*cos(a)*(.671+.372*sin(v*PI))]
    b.tube(0x562e1c,[0,.198,.5,.802,1].map(pt),.006*k,8,5,.006*k)
 }
 l.add(weld(surface(20,9,(u,v)=>{
    const h=.659+.366*sin(PI*v),g=sin(PI*v)
    return [x+r*h*sin(tau*u),y+(v-.5)*.316*k,z+r*h*cos(tau*u),u,v,
       col(0xfd7d28).lerp(col(0xffe7a1),g*g*.967)]
 }),20),WHITE)
 b.egg(edge,x,y-.217*k,z,.029*k,.035*k,.029*k,0,8)
 if(k>=.87)glow(p,w.maps.glow,0xffad4d,x,y,z,1.07*k,.248)
}
export function warming(b){
 b.contact?.(0,.005,0,.569,.549,.685)
 turn(b,0,0,0,[[0,.118,soot],[.021,.154,0x664034],[.038,.151,clay],[.047,.135,sienna],[.066,.146,clay]],22)
 const lip=(u,v)=>{
    const a=lerp(.587,tau-.587,u),r=.142+v*.02
    return [sin(a)*r,.058+.112*v,cos(a)*r,u,v,tint(clay,.762+.219*sin(a*15))]
 }
 b.add(surface(22,5,lip),WHITE)
 turn(b,0,0,0,[[.155,.153,clay],[.167,.162,sienna],[.177,.166,0xc88956],[.203,.171,0x4d2924],[.233,.173,soot],
    [.241,.162,sienna],[.22,.151,clay],[.168,.137,soot],[.166,.149,clay]],24)
 for(let d of pair){
    const a=d*.585
    b.rod(ochre,lip(.5+d*.5,0).slice(0,3),lip(.5+d*.5,1).slice(0,3),.008,.008,0,6)
    b.rod(soot,[d*.061,.211,-.178],[d*.061,.238,.16],.009,.009,0,8)
    b.egg(ochre,.162*d,.178,0,.023,.026,.036,0,7)
    b.ring(0x6f402d,.171*d,.143,0,.047,.008,0,half,0,13,5)
 }
 for(let i=0;i<6;i++){
    const x=.081*sin(tau*i/6),z=.089*cos(tau*i/6)
    b.egg(i%2?coal:0x6f2e1b,x,.075,z,.049,.027,.038,0,7,0,i)
 }
}
function simmer(b){
 const jade=0x679478,washed=0x96b293,tea=0x434331,emb=0xd7c397
 const wall=[[0,.071,soot],[.009,.092,soot],[.013,.093,ochre],[.021,.102,tea],[.041,.121,jade],
    [.083,.139,jade],[.113,.137,washed],[.145,.126,washed],[.164,.103,jade],[.171,.088,tea],
    [.185,.087,ochre],[.191,.094,tea],[.198,.093,jade],[.207,.068,washed],[.215,.027,jade],
    [.222,.017,tea],[.234,.027,soot],[.246,.02,ochre],[.248,.001,tea]]
 turn(b,0,0,0,wall,35)
 const spout=[[-.109,.076,0],[-.146,.086,0],[-.183,.13,0],[-.208,.167,0],[-.251,.184,0]]
 sweep(b,spout,[.041,.04,.026,.021,.022],[jade,washed,jade,washed],.914,12,18,Y)
 b.rod(ochre,[-.246,.182,0],[-.254,.186,0],.024,.024,0,15)
 b.rod(soot,[-.254,.186,0],[-.255,.187,0],.018,.018,0,16)
 for(let d of pair){
    b.egg(tea,0,.129,d*.137,.029,.019,.014,0,10)
    b.egg(ochre,0,.129,d*.151,.015,.015,.007,0,9)
 }
 const p=t=>[.019*sin(PI*t),.133+.213*sin(PI*t),.154*cos(PI*t)]
 const arc=Array.from({length:16},(_,k)=>p(k/15))
 sweep(b,arc,[.009,.0095,.013,.013,.008],0x56402d,1,9,20,X)
 fine(b,f=>{
    for(let i=0;i<30;i++){
       const t=.321+.358*i/30
       f.rod(i%4?0xb77843:0x916037,p(t),p(t+.01),.015,.015,0,8)
    }
    for(let i=0;i<3;i++){
       const map=(u,v,z)=>{
          const a=u+i*1.919+.21
          const h=.09+.039*(v-.5)*2
          const r=.14-.011*(v-.423)**2*3+z
          return [r*sin(a),h,r*cos(a)]
       }
       for(let d of pair){
          leafRelief(f,map,[-.167,.176],[d*.454,.909],.051,[0x7d6e4d,tea,emb],.077*d,8,.002)
       }
    }
 })
}
export function cane(b,r=.304,h=.321){
 b.contact(0,.004,0,r*3.51,r*3.24,.639)
 const frame=0x70422c,seat=0xcc9655,flax=0xe5bb74
 turn(b,0,0,0,[[0,.781*r,soot],[.026,.826*r,frame],[.056,r*.782,ochre],[.128,r*.703,0xad7040],[h-.084,r*.832,frame],
    [h-.07,r*.931,soot],[h-.055,r*.991,ochre],[h-.034,r,seat],[h-.014,r*.984,flax],[h-.006,r*.871,frame],[h-.006,.001,ochre]],24,
    (a,v)=>.014*cos(12*a)*sin(PI*v))
 fine(b,f=>{
    for(let j=0;j<22;j++){
       const a=tau*j/22
       for(let d of pair){
          const pts=Array.from({length:8},(_,k)=>{
             const v=k/7,t=a+d*(v-.5)*.513
             const q=r*lerp(.819,.866,v)-.018*sin(PI*v)+.003*cos(v*17.61)*d
             return [q*sin(t),.041+(h-.107)*v,q*cos(t)]
          })
          sweep(f,pts,[.009,.012,.008],d===1?seat:frame,.74,5,8,[cos(a),0,-sin(a)])
       }
    }
    for(let i=-11;i<=11;i++){
       const v=i*r*.073,span=sqrt(.723*r*r-v*v)
       f.box(i%2===0?flax:seat,v,h-.002,0,r*.063,.009,span*2,0)
       for(let m=-1;m<=1;m+=2)f.box(0x9c5b36,v,h+.002,m*span*.816,r*.061,.003,.014)
    }
    for(let v of [.014,.053,h-.063,h-.021])f.ring(v>.1?flax:frame,0,v,0,r*(v>.1?.962:.797),.009,half,0,0,28,5)
 })
}
function mat(s){
 const {b}=s,{x,z}=s.data
 const r=1.463,y=H+.012
 const q=treeLocal([.039,y,.118])
 s.pad(q[0],y+.019,q[2],r*.984,r*.984,true)
 b.frame(...q,0,b=>{
    b.contact(0,-.011,0,r*2.291,r*2.362,.57)
    for(let [i,v,c] of [[0,1.006,0x452728],[1,.99,0xac573d],[2,.96,0xc9934c],[3,.934,0x4a4135],
       [4,.877,0xc38046],[5,.849,0x783f32],[6,.794,0x98442d]]){
       b.cyl(c,0,i*.0026,0,v*r,.006,v*r,cloth,64,2.482,2.482)
    }
    b.add(surface(74,12,(u,v)=>{
       const a=tau*u,x=r*v*.792*sin(a),z=r*v*.792*cos(a)
       return [x,.0195,z,x*.56,z*.56,tint(0x9a5d41,.647+.248*v)]
    },true),WHITE,damask)
    fine(b,f=>{
       for(let j=0;j<40;j++){
          const a=(j+.227)/40*tau,rho=r*.902
          f.box(j%2?0x9b7b51:0xb06c45,rho*sin(a),.012,rho*cos(a),.055,.006,.056,0,0,a+.785)
       }
       for(let i=0;i<12;i++){
          const a=tau*i/12
          const map=(t,v,z)=>[cos(a)*t+sin(a)*v,.021+z,-sin(a)*t+cos(a)*v]
          leafRelief(f,map,[0,.642],[0,1.057],.063,[0xcc8f59,0xad6639,0xc28445],.053,11,.002)
          leafRelief(f,map,[.012,.741],[.182,1.013],.042,[0x8b703e,0x8a4935,0xc28b58],.047,9,.003)
       }
    })
 })
}
export function keeperTea(s){
 const {b,w,p,l}=s
 // Western bedside lamp directly underneath a cross rail.
 b.rod(heart,treeLocal([-2.421,H+2.087,-1.071]),treeLocal([-2.098,H+2.087,-1.071]),.035,.026,WOOD,8)
 littleLight(s,treeLocal([-2.151,H+1.307,-1.071]),.782,.815)
 mat(s)
 const stove=[2.391,H+.581,.565]
 addRadial(b,half,H,2.391,b=>b.frame(0,0,0,PI,b=>{
    carvingTable(b,1.895,.861,.581,0xc18453)
    b.frame(-.269,.581,.027,.029,b=>{
       teaSet(b)
    },.948)
    b.frame(.565,.581,0,-.373,b=>{
       warming(b)
       b.frame(0,.239,0,0,simmer)
    })
 }))
 for(let i=0;i<5;i++){
    const q=treeLocal([stove[0]-.063,stove[1]+.109,stove[2]+(i-2)*.026])
    l.egg(i%2?0xf68927:0xd04823,...q,.036,.042+.015*cos(i*4.1),.026,0,7)
 }
 const air=vapour(s,...treeLocal([2.482,H+1.007,.331]),.586,0xffedcb)
 w.actors.push(({pos})=>{air.visible=p.position.distanceToSquared(pos)<25*25})
 b.frame(...treeLocal([1.371,H+.026,.522]),.137,b=>cane(b,.286,.314))
 b.frame(...treeLocal([.133,H+.028,-1.278]),-.029,b=>cane(b,.316,.315))
 for(const [x,y,z,r] of [[1.371,.34,.522,.284],[.133,.343,-1.278,.315]]){
    const [X,Y,Z]=treeLocal([x,H+y,z])
    s.pad(X,Y,Z,r,r,true)
 }
}
