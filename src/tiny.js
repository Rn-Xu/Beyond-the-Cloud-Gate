import {T,PI,half,tau,max,min,abs,sin,cos,lerp,clamp,smooth,col,tint,vec,group,surface,flat,lit,mesh,rng,glow,WHITE,PAVE,WOOD,STONE,GOLD,Batch} from './base'
import {weld,turn,wire,gilt,bronze,jewel,flourish,lotusBoss,pair,fine,malachite,teal} from './craft'
import {sweep,X,Y,ramp,side,pa} from './carving'
import {roof} from './eaves'
import {plaque} from './insignia'
import {puppetStage} from './theatre'
const cinnabar=0xad3925,lip=0x731e1c,red=0xd34021,indigo=0x142938,slate=0x34495a,plum=0x61251b
// Local frame beneath the pitched staircase, on the actual floorboards.
const X0=5.304,Z0=-.538
function lamplight(t,x,y,z,r=1,round=false){
 const {b,f,l}=t
 const R=.069*r,H=.097*r
 const P=(u,v,offset=0)=>{
    const a=u*tau,d=R*(.39+.611*sin(PI*v)**(round?.466:.272))*(1+.043*cos(tau*v*16)) + offset
    return [x+d*sin(a),y+H*(2*v-1),z+d*cos(a)]
 }
 l.add(weld(surface(20,34,(u,v)=>[...P(u,v),u,v,
   tint(round?0xff4f1f:0xffc55a,.81+.207*sin(PI*v)+.071*cos(tau*v*16))]),20),WHITE)
 for(let d of pair){
    f.cyl(d>0?wire:gilt,x,y+d*H*.95,z,R*.63,.022*r,R*.577,0,12)
    f.ring(0x522320,x,y+d*H*.846,z,.821*R,.004*r,half,0,0,18,5)
 }
 for(let i=0;i<8;i++){
    let pts=Array.from({length:12},(_,k)=>P((i+.5)/8,.068+.864*k/11,.001))
    f.tube(round?lip:bronze,pts,.0023*r,12,5)
 }
 f.cyl(gilt,x,y+H+.046*r,z,.004*r,.091*r,.004*r,0,7)
 turn(f,x,y-H,z,[[-.118*r,.018*r,red],[-.098*r,.016*r,red],[-.046*r,.004*r,lip],[-.039*r,.008*r,wire],[-.03*r,.012*r,teal],[-.014*r,.004*r,gilt],[.003*r,.004*r,gilt]],10)
}
function windowGrid(b,x,y,z,W,H,n,m){
 b.frame(x,y,z,0,b=>{
    for(let k=0;k<=n;k++)b.box(k&&k<n?0x793327:gilt,-W*.5+k*W/n,0,0,.009,H+.009,.013)
    for(let k=0;k<=m;k++)b.box(k&&k<m?0x793327:gilt,0,-H*.5+k*H/m,.001,W,.009,.015)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
       if((i+j)%2)continue
       let x=((i+.5)/n-.5)*W,y=((j+.5)/m-.5)*H
       for(let d of pair){
          b.box(0x8b412b,x+d*.022,y,.001,.0057,.043,.012)
          b.box(0x8b412b,x,y+d*.021,.002,.044,.0057,.012)
       }
       b.egg(gilt,x,y,.009,.006,.006,.004,0,7)
    }
 })
}
function hallDoor(s,t,y){
 const {b}=s,x=X0-.858,z=Z0-.013,A=-half
 // A half-circle vault with matching intrados, extrados and two faces,
 // open all the way to the boards. No collision box across this opening.
 b.frame(x,y,z,A,b=>{
    b.contact(0,.001,0,1.344,.58,.63)
    for(let d of pair){
       b.box(plum,d*.433,.326,0,.219,.651,.108,WOOD)
       b.box(malachite,d*.388,.294,.053,.102,.582,.014)
       b.box(gilt,d*.326,.129,.001,.017,.259,.119)
       b.box(wire,d*.353,.129,.083,.006,.257,.007)
       b.box(indigo,d*.464,.055,.03,.167,.109,.218)
       b.box(gilt,d*.465,.114,.031,.172,.016,.219)
       turn(b,d*.469,.114,.098,[[0,.062,bronze],[.024,.063,gilt],[.038,.044,teal],[.068,.047,wire],[.075,.043,cinnabar],[.423,.042,lip],[.43,.049,wire],[.454,.053,teal],[.481,.077,gilt],[.511,.088,indigo]],17)
    }
    b.box(cinnabar,0,.656,0,1.16,.077,.204,WOOD)
    b.box(teal,0,.605,0,1.092,.041,.169)
    for(let d of pair)b.box(gilt,0,.611,.085*d,1.092,.013,.014)
    const P=(u,r,Z)=>[r*sin((u-.5)*PI),.248+r*cos((u-.5)*PI),Z]
    const n=36
    for(let d of pair){
       b.add(surface(n,1,(u,v)=>[...P(u,.318+.054*v,.06*d),u,v,teal],d<0),WHITE)
       b.add(surface(n,1,(u,v)=>{
          const [px,py]=P(u,.324,0)
          return [px,lerp(py,.594,v),d*.048,u,v,tint(0x214047,.55+.441*v)]
       },d<0),WHITE)
       b.add(surface(n,1,(u,v)=>[...P(u,d<0?.318:.372,-.06+.12*v),u,v,d<0?lip:malachite],d>0),WHITE)
       for(let r of [.321,.367]){
          b.tube(gilt,Array.from({length:25},(_,i)=>P(i/24,r,.063*d)),.008,36,6)
       }
    }
    fine(b,f=>{
       for(let k=0;k<15;k++){
          const [x,y,z]=P((k+.5)/15,.343,.068)
          if(k%2===0)lotusBoss(f,x,y,z,.024,0,6)
          else f.box(wire,x,y,z,.018,.018,.005,0,0,0,PI*.25)
       }
       for(let d of pair)for(let i=0;i<3;i++){
          const v=.135+.137*i
          flourish(f,(a,b,h)=>[d*(.364+.056*a),v+b*.093,.076+.32*h],.0034,gilt)
       }
    })
    // Full-size roof joinery scaled down around the two open leaves.
    b.frame(0,.686,0,0,b=>roof(b,0,0,0,7.953,3.016,1.065,0),.151)
 })
 plaque(s,x-.251,y+.608,z,'一寸戏台',.322,.089,A)
 // Returning from the miniature world, the visitor reads the two
 // recessed verses in the direction of the outward walk.
 plaque(s,x+.066,y+.371,z-.449,'一寸藏日月',.106,.371,half,true)
 plaque(s,x+.066,y+.371,z+.449,'双袖纳山河',.106,.371,half,true)
 b.frame(x,y,z,half,b=>{
    for(const d of pair){
       b.box(teal,d*.356,.127,.056,.058,.251,.017)
       b.box(gilt,d*.374,.125,.068,.008,.253,.008)
       b.box(0x8f3124,d*.452,.579,.076,.172,.024,.074)
       b.box(gilt,d*.452,.581,.103,.172,.008,.027)
       b.box(teal,d*.457,.056,.114,.127,.066,.009)
    }
    fine(b,f=>{
       for(let d of pair){
          lotusBoss(f,d*.456,.057,.119,.031,0,6)
          flourish(f,(u,v,h)=>[d*(.262+.13*u),.524+.168*v,.065+h*.357],.0033,gilt)
       }
       for(let i=0;i<13;i++){
          const a=(i/12-.5)*PI,x=.347*sin(a),h=.248+.347*cos(a)
          if(i%3===0)lotusBoss(f,x,h,.067,.023,0,6)
          else f.box(wire,x,h,.069,.015,.015,.007,0,0,0,PI*.25)
       }
    })
 })
 b.frame(x,y,z,A,b=>{
    for(const d of pair){
       b.box(gilt,.113*d,.634,.169,.012,.016,.153)
       b.box(bronze,.113*d,.618,.237,.01,.041,.012)
    }
    // Face the taller traveller with a pair of ears, the same gesture
    // they trace to enter. A jade nose catches the lamplight on the ridge.
    b.box(malachite,0,.906,-.001,.383,.054,.106)
    b.box(gilt,0,.931,0,.349,.015,.096)
    b.egg(teal,0,.979,.016,.121,.071,.06,0,24)
    const path=[[-.144,.909,.021],[-.132,.986,.045],[-.096,1.077,.035],[0,.988,.073],[.096,1.077,.035],[.132,.986,.045],[.144,.909,.021]]
    for(let i=0;i<4;i++){
       const a=[0,2,3,5][i],z=[1,3,4,6][i]
       b.rod(wire,path[a],path[z],.011,.012,0,9)
    }
    for(let d of pair){
       b.rod(gilt,path[d<0?1:4],path[d<0?2:5],.012,.011,0,9)
       b.egg(malachite,d*.078,1.016,.013,.047,.069,.031,0,16,-.26,0,-.33*d)
       b.tube(wire,side([[.028,.97,.071],[.052,.979,.073],[.076,.972,.068]],d),.006,8,6)
       b.rod(gilt,[d*.081,.959,.061],[d*.149,.971,.069],.0038,.002,0,6)
       b.rod(gilt,[d*.077,.947,.053],[d*.152,.941,.066],.0038,.002,0,6)
    }
    b.egg(0x42f9ce,0,.961,.076,.012,.009,.008,0,11)
 })

}
function join(s,y,t){
 const {b,f,l}=t
 // A lantern gallery faces the moon door. Its bamboo lattice is modelled
 // on both sides so the small visitor can also look back from the east.
 for(let k=0;k<3;k++){
    let z=-.471+.46*k
    b.frame(.858,0,z,-half,b=>{
       b.box(0x963824,0,.116,0,.464,.218,.064,WOOD)
       b.box(teal,0,.131,.031,.434,.136,.015)
       b.box(lip,0,.131,.04,.408,.107,.015)
       b.box(gilt,0,.224,.023,.461,.013,.043)
       b.box(plum,0,.584,.002,.468,.054,.081)
       fine(b,f=>{
          windowGrid(f,0,.391,.017,.416,.284,5,3)
          windowGrid(f,0,.391,-.019,.416,.284,5,3)
          for(let d of pair)flourish(f,(u,v,h)=>[d*(.019+.154*u),.117+.09*v,.052+.47*h],.0038,gilt)
       })
    })
    // Silk knot pendants suspend the lights directly from a bracket.
    const uz=-.477+.46*k
    b.box(lip,.758,.576,uz,.222,.027,.023)
    b.box(wire,.674,.574,uz,.012,.032,.032)
    b.rod(gilt,[.668,.584,uz],[.668,.543,uz],.0035,.0035,0,7)
    l.box(k%2?0xffb865:0xffcb77,.861,.391,z,.009,.351,.456)
    b.cyl(cinnabar,.852,.328,z-.226,.031,.656,.029,0,12)
    b.cyl(gilt,.852,.631,z-.226,.038,.012,.041,0,12)
 }
 b.frame(.864,.628,-.007,half,b=>roof(b,0,0,0,9.611,2.036,.883,0),.155)
 for(let i=0;i<3;i++)lamplight(t,.668,.477,-.477+i*.46,.471,i===1)
 for(let d of pair){
    const x=.684*d
    b.box(malachite,x,.061,.81,.447,.122,.081)
    b.box(gilt,x,.127,.81,.462,.014,.096)
    b.box(plum,x,.076,.81,.367,.054,.102)
    for(let side of pair){
       const px=x+side*.202
       b.cyl(0x922415,px,.102,.81,.032,.203,.032,0,10)
       b.egg(wire,px,.214,.81,.037,.041,.037,0,12)
       for(let i of [-1,1])f.box(gilt,x,.074+i*.031,.81,.367,.005,.117)
    }
 }
}
function platform(s,y,t){
 const {b,f,l}=t
 // Frame the stage in five bands: cellar, apron, sill, carved post and
 // covered fly loft. The whole set stays under the rising stair stringer.
 b.box(plum,0,.046,-1.041,1.806,.087,.444,WOOD)
 b.box(teal,0,.041,-.819,1.765,.061,.021)
 b.box(gilt,0,.075,-.815,1.788,.007,.036)
 b.box(wire,0,.009,-.815,1.788,.008,.031)
 b.box(0xdc793c,0,.091,-1.027,1.805,.016,.469,WOOD,0,0,0,1,.18)
 b.box(lip,0,.317,-1.152,1.768,.539,.071)
 for(let k=-11;k<=11;k++){
    const x=.074*k
    f.box(gilt,x,.04,-.803,.022,.022,.006,0,0,0,PI/4)
    for(let d of pair)f.box(d>0?bronze:wire,x+.036*d,.039,-.799,.008,.036,.006,0,0,0,PI/4)
 }
 for(let d of pair){
    const x=.713*d
    for(let z of [-1.097,-.892]){
       turn(b,x,0,z,[[.078,.059,indigo],[.117,.063,slate],[.131,.063,wire],[.15,.044,teal],[.159,.038,gilt],[.503,.033,cinnabar],[.517,.042,gilt],[.535,.044,teal],[.553,.061,gilt],[.576,.067,indigo]],18)
       f.ring(wire,x,.465,z,.038,.003,half,0,0,21,5)
       f.ring(wire,x,.213,z,.038,.003,half,0,0,21,5)
       for(let j=0;j<2;j++){
           const pts=Array.from({length:25},(_,i)=>{
             const a=tau*i/24*3+j*PI
             return [x+.035*sin(a),.222+i*.0099,z+.036*cos(a)]
           })
           f.tube(j?gilt:0x772416,pts,.0031,27,5)
       }
    }
    const X=d*.816
    b.box(0x3b1621,X,.324,-1.023,.156,.446,.075)
    f.frame(X,.326,-.978,0,f=>windowGrid(f,0,0,0,.137,.415,2,5))
    l.box(0xf79c44,X,.348,-.988,.128,.368,.018)
    lamplight(t,d*.736,.402,-.785,.594,true)
    for(let i=0;i<3;i++)f.box(gilt,d*(.678+i*.018),.327,-1.111,.007,.466,.011)
    // Folded velvet curtains are pleated all the way around their tie.
    const L=(u,v,h=0)=>{
       const pull=Math.exp(-((v-.389)**2/.039)),fold=u*tau*4-.25*v
       const lx=(.132-.089*pull+.13*v**5)*u
       return [d*(.68-lx),.106+.468*v+.012*cos(fold)*(1-v)**6,-.957+.018*cos(fold)-.018*pull+.004*sin(v*tau)+h]
    }
    const mat=ramp([0x590f22,0x982119,0xc7331d,0x7f1819])
    f.add(surface(32,24,(u,v)=>[...L(u,v),u,v,mat(.21+.57*v,.89+.242*cos(u*tau*4-.25*v))],d>0),WHITE)
    const line=(u,h)=>Array.from({length:22},(_,j)=>L(u,j/21,h))
    for(let u of [.93,1])f.tube(gilt,line(u,.002),.0041,28,6)
    f.egg(gilt,d*.66,.288,-.972,.039,.017,.026,0,14)
    f.tube(wire,side([[.661,.289,-.95],[.621,.265,-.941],[.599,.214,-.952]],d),.0047,8,5)
    f.egg(0xe19a37,d*.599,.191,-.954,.009,.023,.01,0,11)
 }
 for(let [y,c,h] of [[.568,cinnabar,.045],[.589,gilt,.014],[.616,malachite,.04]]){
    b.box(c,0,y,-.997,1.827,h,.319)
 }
 for(let k=-12;k<=12;k++){
    f.box(k%2?gilt:wire,.069*k,.578,-.832,.027,.035,.046,0,0,0,PI/4)
    if(k%3===0)lotusBoss(f,.069*k,.58,-.796,.031,0,6)
 }
 b.frame(0,.625,-1.025,0,b=>roof(b,0,0,0,13.3,3.138,.743,0),.139)
 // A second narrow beam carries the front silk valance.
 for(let k=-3;k<=3;k++){
    const x=.167*k
    const P=(u,v)=>[x+(u-.5)*.165,.559-(.017+.026*sin(PI*u))*v,-.91+.007*cos(u*tau*3)]
    f.add(surface(17,4,(u,v)=>[...P(u,v),u,v,tint(k%2?0xa12324:0xa83122,1+.218*cos(u*tau*3))]),WHITE)
    f.tube(gilt,Array.from({length:13},(_,i)=>P(i/12,1)),.0031,14,5)
 }
}
function runner(s,y,t){
 const {b,f}=t
 // Inlaid red carpet, polished brass corners and a central chrysanthemum.
 b.box(0x631d23,0,.002,-.144,1.21,.009,1.243)
 b.box(0x255052,0,.007,-.144,1.153,.005,1.184)
 b.box(0x862420,0,.01,-.144,1.103,.004,1.121)
 for(let d of pair){
   f.box(gilt,.56*d,.012,-.144,.012,.004,1.145)
   f.box(gilt,0,.012,-.144+.572*d,1.126,.004,.014)
   for(let i=-8;i<=8;i++){
      f.box(wire,i*.051,.014,-.144+.53*d,.015,.002,.015,0,PI/4)
      f.box(wire,.521*d,.014,-.144+i*.051,.015,.002,.015,0,PI/4)
   }
   for(let a of pair){
     const x=.481*d,z=-.144+.481*a
     f.ring(gilt,x,.014,z,.031,.005,half,0,0,18,5)
     f.egg(0x309f8f,x,.014,z,.017,.003,.017,0,9)
   }
 }
 const color=ramp([0x603235,0xa83b31,0xdea454])
 for(let i=0;i<24;i++){
    const a=tau*i/24,dx=cos(a),dz=sin(a)
    f.add(surface(4,7,(u,v)=>{
       const h=(i%2?.263:.213)*v+.023,s=(u-.5)*.065*sin(v*PI)
       return [dx*h-dz*s,.0135+.001*sin(PI*u),-.144+dz*h+dx*s,u,v,color(v*.797+.11)]
    }),WHITE)
 }
 for(let r of [.091,.114,.316,.333])f.ring(gilt,0,.014,-.144,r,.003,half,0,0,56,4)
}
export function tinyCourt(s,y){
 const {w,b,p,l}=s
 const f=b.detail,t={b,f,l}
 const root=group(p,X0,y,Z0)
 root.name='一寸戏台'
 // The arch is built in its own world-aligned frame. Its side lamps,
 // interior and performance use the smaller courtyard coordinate system.
 hallDoor(s,t,y)
 b.frame(X0,y,Z0,0,()=>l.frame(X0,y,Z0,0,()=>f.frame(X0,y,Z0,0,()=>{
    for(let d of pair){
       const z1=-.013+d*.412
       lamplight(t,-1.033,.423,z1,.584,true)
       b.box(lip,-.997,.551,z1,.199,.032,.037)
       b.box(gilt,-1.099,.55,z1,.022,.041,.042)
    }
    join(s,y,t);platform(s,y,t);runner(s,y,t)
 })))
 plaque(s,X0,y+.637,Z0-.783,'灯影游龙',.294,.076,0)
 w.tiny=puppetStage(w,root)

}
