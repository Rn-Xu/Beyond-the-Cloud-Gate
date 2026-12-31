// Paired maxillipeds, independent upper fingers and planted feet.
import {T,PI,half,tau,abs,min,max,sqrt,cos,sin,lerp,smooth,vec,tint,col,group,surface,rng,Batch,WHITE} from './base'
import {wire,gilt,turn,leafRelief,lotusBoss,weld} from './craft'
import {sweep,side,X,Y,pa,ramp,plume} from './carving'
const ruby=0xd73321,vermilion=0xff682c,peach=0xffb26b,milk=0xfff7cd,maroon=0x67152a,
    dark=0x451a24,jade=0x147b71,navy=0x19344c
const Z=[0,0,1]
function finger(b,curl){
 const top=curl?1:-1
 const shape=curl?[[.176,.032,0],[-.052,.096,.046],[-.274,.194,.031],[-.47,.194,.021],[-.622,.102,.014],[-.676,.021,.008]]:
     [[.226,.012,-.077],[.098,-.077,.037],[-.221,-.19,.069],[-.449,-.203,.066],[-.633,-.093,.082],[-.691,-.026,.075]]
 const widths=curl?[.058,.136,.118,.074,.031,.001]:[.11,.263,.166,.093,.041,.001]
 const s=ramp([maroon,ruby,vermilion,peach,milk,maroon])
 sweep(b,shape,widths,(v,x,y)=>{
     let t=.349+.28*v+.11*sin(PI*v)+.253*smooth(v,.552,.923)
     if(!curl&&x<-.51)t+=.116
     if(v>.783)t=lerp(.798,.997,smooth(v,.793,.953))
     return s(t,.931+.113*cos(3.39*y+v*4.43)+.061*sin(5*x+17*v)**6)
 },curl?.898:.831,18,27)
 // Successively smaller teeth follow the inner concavity rather than
 // poking through the outside of the calcipartite shell.
 const teeth=curl?[[-.232,.078,.051],[-.373,.098,.044],[-.467,.132,.063],[-.552,.111,.031],[-.602,.099,.023]]:
   [[-.204,-.046,.057],[-.297,-.062,.089],[-.383,-.089,.061],[-.482,-.109,.06],[-.557,-.097,.044],[-.611,-.072,.029]]
 for(const [x,y,r] of teeth){
    const z=curl?.045:.079
    sweep(b,[[x,y+top*r*.78,z],[x,y,z],[x-.004,y-top*r*.468,z],[x-.024,y-top*r*.716,z]],
       [.832*r,.692*r,.574*r,.002],[peach,milk,wire],.98,7,5,X)
 }
 for(let j=0;j<7;j++){
   const u=.224+.076*j,pt=shape[0].map((_,i)=>pa(shape.map(row=>row[i]),u)),r=pa(widths,u)
   b.egg(j%3?peach:milk,pt[0],pt[1]+top*r*.898,pt[2]+r*.329,r*.124,r*.153,r*.149,0,6)
 }
}
export function chela(p,m,d){
 const arm=group(p,d*.532,.708,.547),upper=new Batch()
 const S=P=>side(P,d)
 sweep(upper,S([[0,0,0],[.311,-.013,.124],[.603,-.121,.229],[.804,-.031,.35]]),[.126,.189,.184,.087],[maroon,ruby,vermilion,ruby],.883,12,15)
 upper.egg(0x952922,.762*d,-.073,.358,.178,.185,.163,0,12)
 sweep(upper,S([[.839,-.086,.289],[.863,.026,.491],[.781,.115,.642],[.699,.168,.709]]),
    [.081,.172,.183,.094],[dark,ruby,peach,ruby],.843,13,12,X)
 for(let k=0;k<4;k++){
   const x=.184+k*.162
   plume(upper,S([[x,.046,.116+.081*k],[x+.123,.196,.139+.09*k],[x+.171,.241,.13+.07*k]]),
     .071,[ruby,vermilion,milk],X,.184*d,8,.694)
 }
 upper.draw(arm,m)
 const holder=group(arm,.716*d,.188,.716)
 holder.scale.set(d*(d>0?1.094:.932),d>0?1.094:.932,d>0?1.094:.932)
 const low=new Batch(),joint=new Batch(),open=group(holder,-.017,.131,.085)
 low.egg(ruby,.071,-.012,-.011,.318,.312,.29,0,22)
 low.egg(vermilion,.112,.037,.024,.292,.294,.267,0,22)
 finger(low,false);finger(joint,true)
 low.egg(peach,.103,.171,.054,.257,.117,.174,0,15)
 for(let i=0;i<6;i++){
   const a=i*.52-1.23
   low.egg(i%3===1?milk:peach,.11+.284*cos(a),.048+.286*sin(a),.034,.047,.056,.051,0,8)
 }
 // Recessed medallion embossed over the crest of the fixed finger.
 low.egg(0xe39232,.102,-.013,.269,.151,.152,.033,0,14)
 low.egg(jade,.102,-.013,.291,.129,.128,.028,0,13)
 low.ring(wire,.102,-.013,.291,.134,.014,0,0,0,24,6)
 lotusBoss(low,.102,-.013,.322,.117)
 for(let i=0;i<14;i++){
    const a=tau*i/14
    low.egg(i%2?0xffbf71:wire,.104+.187*cos(a),-.014+.191*sin(a),.24-.021*cos(a),.016,.018,.019,0,6)
 }
 sweep(low,[[-.296,-.231,.173],[-.101,-.253,.163],[.201,-.224,.188],[.319,-.121,.169]],
  [.004,.018,.016,.002],[peach,sandGold,milk],.61,6,11)
 low.draw(holder,m);joint.draw(open,m)
 const point=group(holder,-.511,.088,.079)
 return {d,arm,holder,point,open,pose(t,greet,carry){
    const lift=d>0?carry*.246:greet*.59
    arm.rotation.set(-.095-.067*sin(1.371*t+d)-lift,d*(-.057+.057*sin(1.383*t)),-.06*d+.204*d*lift)
    holder.rotation.y=d*(.11+.148*sin(t*1.191-.631*d))
    holder.rotation.z=(-.13+.081*sin(t*1.816+d)-.081*carry)
    holder.rotation.x=.048*cos(t*1.96+d)
    open.rotation.z=-.109-.131*(.5+.5*sin(t*2.641+d))-.363*(d>0?carry:greet)
 }}
}
const sandGold=0xffc760,up=vec(0,1,0)
function bone(bone,rad){
 const b=new Batch(),rings=bone===2?
  [[0,.846,maroon],[.069,.94,ruby],[.196,.917,vermilion],[.418,.682,peach],[.518,.663,maroon],[.721,.367,dark],[.896,.227,navy],[1,.002,0x16112c]]:
  [[0,.634,maroon],[.066,.744,maroon],[.167,.898,ruby],[.226,1,vermilion],[.42,.99,vermilion],[.67,.82,ruby],
  [.84,.801,ruby],[.884,.747,peach],[.903,.735,sandGold],[.941,.733,maroon],[1,.411,dark]]
 const bend=bone===2?.056:.0181
 b.add(weld(surface(12,rings.length-1,(u,v,i,j)=>{
    const [h,k,c]=rings[j],a=(i%12)*tau/12
    const r=k*rad*(1+.121*cos(a*3))
    return [r*cos(a),h,r*sin(a)+bend*sin(h*PI),u,v,tint(c,.976+.148*cos(a*4))]
 }),12),WHITE)
 if(bone!==2){
   for(let d of [-1,1]){
     for(let j=0;j<4;j++){
        const y=.28+j*.124
        b.egg(j%2?peach:sandGold,d*rad*(.91-.041*j),y,.011,.014,.028,.017,0,6)
     }
   }
 }
 b.egg(bone?maroon:ruby,0,.041,0,rad*.821,rad*1.056,rad*.833,0,10)
 return b.geo()
}
export function steps(parent,m){
 const Q=[bone(0,.164),bone(1,.121),bone(2,.096)],legs=[]
 const knuckles=[.135,.098].map(r=>{
    const b=new Batch()
    b.egg(0x9e2821,0,0,0,r,r,r,0,13)
    b.ring(gilt,0,0,0,r*.89,r*.108,0,0,.189,14,5)
    for(const h of [-1,1])b.egg(0xffb26b,0,0,r*h*.969,r*.285,r*.283,r*.097,0,8)
    return b.geo()
 })
 for(let d of [-1,1])for(let k=0;k<3;k++){
    const bones=Q.map(g=>{const part=new T.Mesh(g,m);parent.add(part);return part})
    const joints=knuckles.map(g=>{const joint=new T.Mesh(g,m);parent.add(joint);return joint})
    legs.push({d,k,joints,hip:vec(d*(.589-k*.037),.702-.051*k,.45-k*.457),
      knee:vec(),ankle:vec(),foot:vec(),bones,phase:k*2.164+(d<0?PI:0)})
 }
 const tmp=vec(),t0=vec()
 function strut(o,a,b){
   const axis=tmp.subVectors(b,a)
   o.position.copy(a);o.scale.y=axis.length()
   o.quaternion.setFromUnitVectors(up,axis.normalize())
 }
 return {legs,pose(t,cycle,weight,ground,elevation){
   for(const {d,k,hip,knee,ankle,foot,bones,joints,phase} of legs){
     const wave=cycle+phase,shift=cos(wave)*.177*weight,step=max(0,sin(wave))**2*.167*weight
     const x=d*[1.57,1.775,1.398][k]+shift,z=[.896,-.084,-1.164][k]+.053*weight*sin(wave)
     const y=ground?ground(x,z):0
     foot.set(x,y+step-.034,z)
     t0.copy(hip);t0.y+=elevation
     const r=.847-.052*k
     knee.set(d*(1.134+.156*sin(k*1.97))+.19*shift,1.074-.126*k+elevation+.06*step,.503-.647*k)
     ankle.lerpVectors(knee,foot,.511);ankle.x+=d*.144;ankle.z-=.044
     ankle.y+=.067*step
     joints[0].position.copy(knee);joints[1].position.copy(ankle)
     strut(bones[0],t0,knee);strut(bones[1],knee,ankle);strut(bones[2],ankle,foot)
   }
 }}
}
