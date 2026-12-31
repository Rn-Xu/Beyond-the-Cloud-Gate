import {T,PI,tau,sin,cos,abs,pow,lerp,smooth,clamp,vec,tint,group,glow,Batch} from './base'
import {leafRelief,flourish,wire,teal,pair,malachite} from './craft'
import {pa} from './carving'
import {glaze,shell,sweep,plume,X,ice,ivory,gold,bronze,jade,ink} from './carving'

// The origin is the throat. Local -Z points into the case, just as on Jiguang.
// All measurements below are in blade units, before the common reach transform.
const extended=6.04,seated=.554
function casework(w,parent){
 const root=group(parent),b=new Batch(),light=new Batch()
 root.name='霁光 · 云纹鞘'
 const bright=0xffdc8d,dark=0x072337,green=0x075762
 const gilt=[0x925021,gold,ice,gold,0xa36425]
 const section=(z,x,h)=>[z,x,h,-h,.67]
 // A hollow, bevelled mouth and dark liner. The back of the liner sits beyond
 // the tip. Nothing covers the hole, including during the last few mm of travel.
 shell(b,[
  section(.015,.334,.098),section(-.16,.327,.095),section(-1.34,.308,.093),
  section(-3.61,.259,.09),section(-4.85,.209,.078),section(-5.24,.16,.071),
  section(-5.26,.002,.002)
 ],()=>tint(ink,.22),32,28)
 const wall=[
  section(-.036,.385,.144),section(-.48,.376,.145),section(-1.74,.352,.136),
  section(-3.98,.306,.127),section(-4.96,.258,.119),section(-5.22,.212,.089)
 ]
 shell(b,wall,(u,v,x)=>tint(abs(x)>.945?dark:green,.793+.13*cos(v*6)+.202*abs(u)+.053*sin(141*v+21*x)),60,74)
 const axes=wall[0].map((_,i)=>wall.map(row=>row[i]))
 // Resolve the exact height of the lacquer using the same superellipse as
 // the case itself. Small veins never lift off the taper near its chape.
 const skin=(u,z,side,h=.003)=>{
   let a=0,b=1
   for(let count=0;count<14;count++){
     const k=(a+b)*.5
     if(pa(axes[0],k)>-z)a=k
     else b=k
   }
   const t=(a+b)*.5,r=pa(axes[1],t),e=pa(axes[2],t)
   return [r*u,(e*pow(1-pow(abs(u),2/.67),.67*.5)+h)*side,-z]
 }
 for(const face of pair){
    for(const d of pair){
       for(let j=0;j<4;j++){
         const pos=1.243+.618*j
         const map=(x,v,h)=>skin(d*(.174+x*.691),pos+.348-.674*v,face,.007+h)
         flourish(b,map,.0086,0xe6b267,wire)
         leafRelief(b,map,[.041,-.131],[.822,-.069],.031,[0x419278,malachite,0x85c2ad],-.063,6,.007)
         const Y=pos+.473
         b.egg(0xf9d798,...skin(d*.766,Y,face,.008),.014,.009,.024,0,8,0,d*.116)
       }
       for(const [start,finish] of [[.277,.947],[1.153,3.837],[4.049,4.771]]){
          const rail=Array.from({length:15},(_,i)=>skin(d*.916,lerp(start,finish,i/14),face,.008))
          b.tube(0xe1ae64,rail,.007,16,5,.006)
       }
       for(let j=0;j<4;j++){
          const outline=(u,v,h)=>skin(d*(.083+.184*j+u*.076),4.136+v*.412-.021*j,face,h+.006)
          leafRelief(b,outline,[.926,0],[-.621,1],.683,[0xd29a52,bronze,wire],.113,6,.014)
       }
    }
 }
 function band(z,length,x,y,edge=ivory,face=bronze){
   shell(b,[section(z,x-.026,y-.022),section(z-.017,x,y),
    section(z-length*.5,x,y),section(z-length+.017,x,y),section(z-length,x-.022,y-.016)],
    (u,v)=>tint(v<.26||v>.77?edge:face,.84+.2*Math.abs(u)),32,12)
 }
 shell(b,[
  section(-.135,.323,.095),section(.013,.334,.098),section(.025,.358,.117),
  section(.021,.413,.167),section(-.039,.434,.189),section(-.101,.418,.169),
  section(-.15,.389,.152)
 ],(q,v)=>tint(v<.195?0x653312:v>.7?gold:0xffe9af,.74+.27*Math.abs(q)),40,20)
 band(-.129,.078,.411,.178)
 band(-.224,.057,.398,.169)
 band(-.955,.066,.401,.167)
 band(-1.057,.095,.403,.171,bright,0x154b51)
 band(-3.842,.105,.346,.151)
 band(-3.988,.052,.334,.146)
 band(-4.77,.126,.301,.154,bright,jade)
 for(const [z,r,h] of [[-.287,.39,.149],[-.936,.38,.152],[-1.164,.37,.145],[-3.814,.324,.139],[-4.06,.31,.134],[-4.739,.287,.13]]){
   const loop=[]
   for(let j=0;j<=44;j++){
     const t=tau*j/44
     loop.push([Math.sign(sin(t))*abs(sin(t))**.67*r,Math.sign(cos(t))*abs(cos(t))**.67*h,z])
   }
   b.tube(gold,loop,.0067,48,4)
 }
 for(let j=0;j<8;j++)for(const d of pair){
    const x=d*(j+.53)*.042
    b.box(0xf8d589,x,.169*(1-(x/.381)**4*.44),-1.104,.019,.011,.019,0,0,PI/4)
 }
 shell(b,[section(-4.877,.285,.132),section(-5.05,.281,.136),section(-5.29,.229,.119),
          section(-5.407,.127,.072),section(-5.471,.002,.002)],
  (q,v,x)=>tint(v>.64||Math.abs(x)>.825?gold:green,.85+Math.abs(q)*.16),32,26)
 // Scrolled clouds, twin rails and a jade eye visible on both faces.
 for(const d of [-1,1]){
  sweep(b,[[.38*d,0,-.185],[.366*d,0,-1.45],[.314*d,0,-3.906],[.258*d,0,-4.99],[.155*d,0,-5.342]],
   [.019,.022,.019,.021,.01],gilt,1,7,24)
  for(const face of [1,-1]){
   const path=pts=>pts.map(([x,y,z])=>[x*d,y*face,-z])
   sweep(b,path([[.308,.103,.198],[.225,.146,.382],[.144,.158,.555],[.202,.152,.743],[.304,.114,.668],[.263,.127,.571]]),
     [.014,.037,.028,.029,.024,.002],gilt,.81,7,20)
   plume(b,path([[.324,.095,.476],[.263,.136,.791],[.087,.158,.924],[.007,.149,1.025]]),.052,gilt,X,.012,12,.55,7)
   sweep(b,path([[.277,.111,1.126],[.207,.132,1.45],[.019,.144,1.819],[.133,.137,2.157],[.16,.132,2.624],[.012,.137,3.791]]),
    [.023,.018,.009,.018,.01,.004],gilt,.686,6,25)
   plume(b,path([[.261,.082,4.06],[.195,.129,4.286],[.044,.135,4.512],[.002,.14,4.774]]),.059,gilt,X,.016,14,.396)
  }
  b.egg(bronze,0,.15*d,-.542,.151,.043,.274,0,16)
  b.egg(bright,0,.18*d,-.542,.116,.036,.212,0,16)
  b.egg(0x0e9596,0,.202*d,-.542,.084,.041,.179,0,16)
  light.egg(0x91fff4,0,.236*d,-.533,.029,.012,.101)
  for(let j=0;j<5;j++){
   const z=1.94+j*.407,r=j===2?.056:.027
   b.box(j===2?ivory:gold,0,d*(.147-.005*(z-1.7)),-z,r,.014,r,0,0,PI/4)
  }
 }
 b.draw(root,glaze(w,4));light.draw(root,w.pal.light)
 const glint=glow(root,w.maps.glow,0xffe5a1,0,.187,.023,.823,0)
 const star=glow(root,w.maps.glow,0xb9fffa,0,.202,.021,1.57,0,.094)
 return {root,glint,star}
}

export function scabbard(w,carrier,blade,{lights,cord,fringe}){
 const {root,glint,star}=casework(w,carrier)
 const guide=vec(),entry=vec(),axis=vec(),q=new T.Quaternion(),e=new T.Euler()
 const up=vec(0,0,1),weight=vec(),joint=new T.Quaternion()
 function hide(){
   if(root.visible){
     cord.quaternion.identity();fringe.quaternion.identity()
     fringe.position.set(0,0,2.355)
   }
   root.visible=false
   for(const s of lights)s.visible=true
 }
 hide()
 // One reversible path. First arc into line, then slide on a common axis.
 // Only after the guard seats do the hilt and the case move away together.
 function move(k,vr){
   root.visible=true
   const slim=vr?0:clamp((1.39-w.eye.aspect)/.96),lift=smooth(k,.097,.411)
   const aim=smooth(k,0,.423),curve=sin(PI*aim)
   const slide=smooth(k,.423,.767),lower=smooth(k,.786,1)
   const depth=1.466+slim*.251+(vr?.077:0),size=.186-slim*.017
   const tilt=-.451-slim*.662-.113*slide+(vr?.33:-.261)*lower
   const steer=1.369-.129*slide+(vr?1.319:-.478)*lower
   const roll=1.392+.058*slide-.259*lower
   q.setFromEuler(e.set(tilt,steer,roll,'YXZ'))
   const lock=sin(PI*smooth(k,.742,.839))
   entry.set(-.329+.196*slim+.122*slide,-.294+.075*slim+.047*slide-.018*lock-(vr?.143:0),-depth-.06*slide)
   entry.x-=lower*(vr?.353:.668-.224*slim)
   entry.y-=lower*(vr?.45:1.109+.217*slim)
   entry.z+=lower*(vr?2.173:.809)
   root.position.copy(entry)
   root.position.x-=(1-lift)*(vr?.231:.695-.349*slim)
   root.position.y-=(1-lift)*(vr?.403:.614-.234*slim)
   root.position.z+=(1-lift)*(vr?2.113:.857+.377*slim)
   root.quaternion.copy(q)
   root.scale.setScalar(size)
   // The empty case starts at the hip, clear of rails beside the player.
   // In stereo it passes behind the body, never through the viewer.
   if(vr&&lift<1)root.rotation.set(-.234-.217*lift,2.559-1.19*lift,roll,'YXZ')
   if(!vr&&lift<1){
     const reach=.194+.806*smooth(k,.065,.365)
     root.position.multiplyScalar(reach);root.scale.multiplyScalar(reach)
   }
   const gap=lerp(extended,seated,slide)
   axis.set(0,0,1).applyQuaternion(q)
   guide.copy(entry).addScaledVector(axis,size*gap)
   blade.position.lerp(guide,aim)
   blade.position.x+=curve*(.226-.123*slim)
   blade.position.y+=curve*.181
   blade.position.z-=curve*.296
   blade.scale.setScalar(lerp(blade.scale.x,size,aim))
   blade.quaternion.slerp(q,aim)
   if(curve>.0001)blade.rotateZ(-.332*curve)
   if(vr&&w.vr?.palm){
     guide.set(0,0,-.86*blade.scale.x).applyQuaternion(blade.quaternion).add(w.vr.palm)
     blade.position.lerp(guide,.81*curve*curve)
   }
   // The weighted knot swings first. The loose red strands hang farther down
   // and follow that swing a little later, without disconnecting at the pivot.
   const hang=smooth(k,.074,.354),sway=sin(PI*slide)
   const inv=q.copy(blade.quaternion).invert()
   weight.set(.298+.646*sway+.153*curve,-1,.13).normalize().applyQuaternion(inv)
   cord.quaternion.identity().slerp(joint.setFromUnitVectors(up,weight),hang*.722)
   fringe.position.set(0,0,.513).applyQuaternion(cord.quaternion).add(cord.position)
   weight.set(.107+.635*sin(PI*smooth(k,.533,.819))-.218*lock,-1,.084).normalize().applyQuaternion(inv)
   fringe.quaternion.identity().slerp(joint.setFromUnitVectors(up,weight),hang)
   // Do not let additive sparks attached to the moving blade shine through jade.
   for(const sp of lights)sp.visible=aim<1||gap+sp.position.z>.132
   const pull=sin(PI*smooth(k,.397,.529))
   glint.material.opacity=.69*lock+.42*pull+.16*sin(PI*slide)
   star.material.opacity=.88*lock+.28*pull
 }
 return {root,hide,move}
}

