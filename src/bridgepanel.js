// Ruyi heads are pieces of timber bent in the plane of the handrail.
// The section has real returns on the reverse side. The opening between a
// curl and the lower rail is kept empty, including the collision triangles.
import {T,PI,half,tau,sin,cos,abs,hypot,max,min,smooth,lerp,vec,col,tint,surface,WOOD,WHITE,GLAZE} from './base'
import {pair,fine,turn,weld,leafRelief} from './craft'
import {lathe} from './lampbones'
const dark=0x502629,deep=0x441e1b,red=0x893227,rose=0x9c4233,beech=0xbc6545
const oak=0x73301e,ink=0x143338,peacock=0x24665f,mint=0x6ea397,celadon=0x90b499
const copper=0xb07143,brass=0xe1a569,umber=0x70402e,wine=0x651f1b
const lacquer=65,alloy=66
const square=[[1,.736],[.688,1],[-.688,1],[-1,.736],[-1,-.736],[-.688,-1],[.688,-1],[1,-.736],[1,.736]]
const roundRail=[[-.053,-.076],[.053,-.076],[.072,-.063],[.083,-.039],[.085,.009],
    [.081,.039],[.067,.058],[.028,.067],[-.028,.067],[-.067,.058],[-.081,.039],[-.085,.009],[-.083,-.039],[-.072,-.063],[-.053,-.076]]
function fillet(b,frame,y,position,width,size,c,material=65,loop=square,G=2){
 const g=surface(loop.length-1,G,(u,v,k)=>{
    const [x,d]=loop[k],s=.81+Math.min(.17,d*.23)+.043*cos(4*k)
    return [...frame(2*v-1,y+d*size,position+x*width),u*.291,v*.966,tint(c,s)]
 })
 b.add(g,WHITE,material)
}
function bloom(b){
 // Small bud on an octagonal calyx. The lotus gathers in three ranks.
 lathe(b,[[.989,.072,dark],[1.002,.144,umber],[1.018,.157,copper],[1.037,.147,brass],
   [1.045,.121,dark],[1.061,.096,ink],[1.082,.104,peacock],[1.089,.119,ink],
   [1.103,.127,peacock],[1.127,.135,peacock],[1.146,.133,mint],[1.157,.094,ink]],16,GLAZE)
 // The carved bud is turned through the full circumference. Each scale
 // seats tangentially on this core, even when the observer looks down.
 const profile=t=>.118*Math.pow(max(.001,1-t**2.043),.619)+.013+.007*sin(PI*t)
 const bottom=1.139,H=.137
 const bud=surface(32,11,(u,t)=>{
    const h=bottom+H*t,a=tau*u,R=profile(t)
    return [R*sin(a),h,R*cos(a),u,t,tint(t<.65?0x224948:0x8f8643,.83+.159*t+.046*cos(8*a))]
 })
 b.add(weld(bud,32),WHITE,GLAZE)
 fine(b,f=>{
    for(let i=0;i<8;i++){
       for(let h=0;h<(b.compact?1:2);h++){
         const outer=h===0,start=outer?0:.388,end=outer?.651:.976
         const a=PI*.25*i+h*PI*.125
         const pt=(u,v,vein=0)=>{
            const t=lerp(start,end,v),X=2*u-1
            const w=(1-v**1.938)*(.988+.119*sin(PI*v))
            const dir=a+.386*w*X-.092*sin(v*PI)
            const lobe=(outer?.022:.012)*sin(v*PI)*(1-.966*X*X)
            const R=profile(t)+.00091+lobe+vein
            return [R*sin(dir),bottom+H*t,R*cos(dir)]
         }
         const g=surface(b.compact?4:6,9,(u,v)=>{
             const Q=.661+.252*v+.226*sin(PI*u)
             return [...pt(u,v),u,v,tint(outer?0x458270:0x95a872,Q)]
         },true)
         f.add(g,WHITE,GLAZE)
         const tip=Array.from({length:9},(_,j)=>pt(.5,.05+.908*j/8,.00061))
         f.tube(outer?0xb69d68:0xd9be7e,tip,.00181,9,4,.00041,73)
       }
    }
    f.egg(0xb58344,0,1.269,0,.032,.025,.032,73,12)
 })
}
export function carvedPost(b,lit=false){
 // Square abacus at deck level, a planed shaft and cap, then an optional lamp tenon.
 const A=[[-.027,.144,deep],[.021,.148,dark],[.041,.141,oak],[.073,.121,oak],
   [.096,.122,red],[.107,.114,umber],[.117,.105,rose],[.28,.098,rose],[.816,.099,red],
   [.879,.107,beech],[.902,.115,red],[.923,.122,oak],[.956,.121,rose],[.979,.144,dark],
   [1.004,.141,red],[1.029,.089,umber]]
 const section=[[1,.79],[.79,1],[-.79,1],[-1,.79],[-1,-.79],[-.79,-1],[.79,-1],[1,-.79],[1,.79]]
 const g=surface(8,A.length-1,(u,v,k,j)=>{
    const [y,r,t]=A[j],[x,z]=section[k]
    return [x*r,y,z*r,u*.73,y,tint(t,k%2?.934:.817)]
 },true)
 b.add(g,WHITE,lacquer)
 for(let [h,r] of [[.111,.125],[.903,.116],[.981,.146]]){
    b.box(0x8c512e,0,h,0,r*1.914,.021,r*1.914,alloy)
 }
 if(!lit)bloom(b)
 fine(b,f=>{
    for(let i=0;i<4;i++){
       f.frame(0,0,0,i*half,()=>{
           f.box(deep,0,.521,.0994,.116,.589,.0046,lacquer)
           f.box(rose,0,.525,.1019,.095,.556,.0027,lacquer)
           f.box(dark,0,.521,.1041,.061,.469,.0019,lacquer)
           for(let d of pair){
             f.egg(0xb17c48,0,.524+.249*d,.105,.013,.011,.006,alloy,7)
             leafRelief(f,(x,y,h)=>[x,.514+y,.1046+h],[0,d*.195],[0,d*.053],.014,[rose,0xac6333,brass],.008*d,6,.0034)
           }
           f.egg(0x6a9f8e,0,.518,.106,.017,.032,.006,GLAZE,8)
       })
    }
 })
}
function ribbon(b,frame,path,width,thickness,colors,power=1){
 const n=path.length,cap=power<1
 const g=surface(8,n-1+(cap?2:0),(u,v,i,j)=>{
    const rj=min(j,n-1)
    const [u0,y]=path[rj],p=path[Math.max(0,rj-1)],q=path[Math.min(n-1,rj+1)]
    const dX=q[0]-p[0],dY=q[1]-p[1],inverse=1/Math.max(.00001,hypot(dX,dY))
    const [a,c]=square[i]
    const round=j<n?1:j===n?.788:.016
    const stretch=1+(power-1)*smooth(rj/(n-1),.538,1)
    const r=a*width*stretch*inverse*round,reach=max(0,j-n+1)*.006*inverse
    return [...frame(u0-dY*r+dX*reach,y+dX*r+dY*reach,c*thickness*round),u*.191,v,tint(colors[i%4],.797+.244*sin(PI*v))]
 })
 b.add(g,WHITE,lacquer)
}
function ruyi(b,frame,variant){
 const control=[[.756,.199],[.688,.303],[.519,.355],[.407,.474],[.441,.583],[.527,.609],
   [.594,.562],[.591,.497],[.539,.465],[.498,.486],[.498,.521]]
 const wood=[0x712c20,0xb75d3a,0x984028,0x642120],blue=[0x173536,0x36605b,0x1e4a47,0x102f32]
 for(let e of pair){
    const pts=control.map(([x,y])=>vec(x*e,y+.019*variant*sin(x*26),0))
    const path=new T.CatmullRomCurve3(pts).getPoints(b.compact?19:28).map(p=>[p.x,p.y])
    ribbon(b,frame,path,.038,.036,wood,.394)
    const controls=[[.714,.731],[.688,.644],[.615,.588],[.514,.611],[.39,.658],
       [.279,.633],[.212,.535],[.134,.436],[.117,.329],[.204,.214]].map(([x,y])=>[x*e,y])
    const curve=(list,n)=>new T.CatmullRomCurve3(list.map(([x,y])=>vec(x,y,0))).getPoints(n).map(p=>[p.x,p.y])
    const support=curve(controls,b.compact?13:22)
    ribbon(b,frame,support,.037,.044,blue)
    const foot=[[.63,.238],[.534,.289],[.412,.298],[.311,.366],[.288,.462],
       [.327,.501],[.363,.475],[.352,.427]].map(([x,y])=>[x*e,y])
    ribbon(b,frame,curve(foot,b.compact?12:17),.03,.039,wood,.507)
    b.rod(0x863124,frame(.746*e,.214,0),frame(.746*e,.714,0),.037,.036,65,8)
    fine(b,f=>{
       for(let d of pair){
          const map=(x,y,h)=>frame(e*x,y,d*(.0372+h))
          const front=path.map(([x,y])=>frame(x,y,d*.0377))
          f.tube(0xb07d47,front,.0054,b.compact?13:26,4,.003,66)
          f.tube(0x927442,support.map(([x,y])=>frame(x,y,d*.045)),.0041,15,4,.003,66)
          leafRelief(f,map,[.674,.302],[.445,.312],.023,[0x759c78,0x486554,0xbb984d],.009,8,.005)
          const p=frame(.746*e,.412,d*.035)
          f.egg(copper,...p,.008,.019,.018,66,8)
       }
    })
 }
}
function roundel(b,frame,variation){
 const n=b.compact?20:32
 const center=.469
 const ring=(a,r,o,h=0)=>frame(r*sin(a),center+r*cos(a)+h,o)
 const oval=surface(n,8,(u,v,i,j)=>{
    const [x,z]=square[j],a=tau*u,r=.154+.024*x+.02*cos(4*a)
    return [...ring(a,r,.051*z),u,v,[oak,rose,red,oak,dark,red,rose,dark,oak][j]]
 })
 b.add(weld(oval,n),WHITE,65)
 for(let d of pair){
    const q=frame(0,center,0)
    b.rod(0x193737,q,frame(0,center,.046*d),.122,.116,0,16)
    b.rod(0x6f3827,frame(0,center,d*.046),frame(0,center,d*.054),.05,.034,66,8)
    for(let sign of pair){
       b.rod(red,frame(sign*.088,center+.128*d,0),frame(sign*.103,center+.26*d,0),.031,.032,65,7)
    }
    fine(b,f=>{
       const n=variation?6:8
       for(let i=0;i<n;i++){
           const a=tau*i/n
           const point=(x,y,h)=>frame(x*cos(a)+y*sin(a),center+y*cos(a)-x*sin(a),d*(.045+h))
           leafRelief(f,point,[0,.024],[0,.116],.034,[0x8eaa8d,0x3f8275,0xdabb81],variation?.018:0,7,.018)
       }
       f.egg(polished(variation),...frame(0,center,.055*d),.017,.026,.027,73,10)
       const rim=Array.from({length:29},(_,j)=>{const a=tau*j/28;return ring(a,.154+.02*cos(4*a),.051*d)})
       f.tube(0xaf744c,rim,.0047,28,5,.0047,66)
       f.ring(0xd5aa68,...frame(0,center,.047*d),.119,.0046,0,half,0,26,5)
    })
 }
}
function polished(v){return v?0xd7934d:0xb8d1a0}
export function handwork(b,x,Y,z,end,L,j,side){
 const middle=(Y+end)/2,extent=L/2-.092
 function at(u,y,d){return [x+d,middle+y+u*(end-Y)*.5,z+L*.5+extent*u]}
 function panel(u,y,d){return [x+d,middle+y+u*(end-Y)/L,z+L*.5+u]}
 fillet(b,at,.84,0,1,1,rose,lacquer,roundRail)
 fillet(b,at,.756,0,.077,.018,0x9a5f32,66)
 fillet(b,at,.719,0,.056,.029,0x572417)
 fillet(b,at,.177,0,.076,.057,red)
 fillet(b,at,.116,0,.083,.018,0x6b4626,66)
 // A planed sill on the deck closes the narrow slit below the handrail.
 fillet(b,at,.04,0,.058,.065,0x66331f)
 fillet(b,at,.088,0,.071,.017,0x834433)
 const v=(j+(side>0?0:1))%2
 ruyi(b,panel,v)
 roundel(b,panel,v)
 fine(b,f=>{
    for(let d of pair)fillet(f,at,.829,.085*d,.003,.004,0xaf713c,66)
    for(let e of pair){
       for(let h of [.177,.841]){
          const u=e*.949
          const [X,H,Z]=at(u,h,0)
          f.box(0x733d28,X,H,Z,.175,h>.4?.152:.124,.081,66)
          for(let d of pair)f.egg(brass,X+d*.088,H,Z,.0037,.012,.012,66,6)
       }
    }
 })
}
