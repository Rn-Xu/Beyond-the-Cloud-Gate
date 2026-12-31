// A sixteen-petalled sun wheel, six small lion masks and a two-shelled
// firepot. All the grooves, bosses, open vents and chain links are meshes.
import {T,PI,tau,half,sin,cos,abs,max,min,smooth,lerp,clamp,pow,col,vec,surface,mesh,group,lit,glow,WHITE,STONE,PAVE,Batch} from './base'
import {pair,turn,leafRelief,weld,flourish,jewel,wire,gilt,lotusBoss} from './craft'
import {sweep,ramp,side,pa,X,Y,glaze} from './carving'
import {penumbra} from './penumbra'
import {cinderPool,embers} from './kilnfire'
export const kilnZ=-3.683
const oxide=0x553327,night=0x1e2a39,slate=0x3f4959,umber=0x5e4133,copper=0xb47538,bronze=0xcd9655,
    patina=0x217173,moss=0x3b8177,dark=0x153c47,vermilion=0xb83e24,lava=0xff7a13,heat=0xffcf4d
const cast=[oxide,copper,bronze,gilt,wire]
const shade=[night,dark,patina,0x5d997c,0x90aa7a]
function lions(w,parent,level,radius){
 const b=new Batch(),l=new Batch()
 b.egg(dark,0,.031,-.036,.321,.261,.167,0,16)
 b.egg(patina,0,.171,.014,.196,.148,.149,0,13)
 for(let d of pair){
    const parts=(q,r,c,depth=.836)=>sweep(b,side(q,d),r,c,depth,9,19,X)
    parts([[.123,.12,.026],[.233,.27,.038],[.384,.319,.006],[.447,.258,.036],[.429,.133,.086],[.336,.129,.132],[.359,.189,.166],[.403,.182,.178]],
       [.042,.066,.054,.045,.038,.026,.016,.0025],cast)
    parts([[.131,-.094,.1],[.26,-.025,.117],[.279,.078,.11],[.239,.119,.122],[.204,.084,.141],[.223,.03,.171]],
       [.026,.033,.039,.029,.018,.002],shade)
    parts([[.008,.013,.111],[.053,.117,.147],[.134,.169,.121],[.207,.177,.079],[.242,.205,.062],[.276,.246,.088]],
       [.031,.052,.041,.028,.013,.004],[patina,0x84a777,bronze])
    b.egg(night,d*.11,.053,.137,.089,.081,.056,0,11,-.137,0,d*.24)
    b.ring(gilt,d*.111,.063,.174,.057,.012,0,0,0,22,6)
    l.egg(lava,d*.111,.063,.18,.047,.046,.023,0,12)
    l.egg(heat,d*.114,.061,.196,.034,.031,.012,0,8)
    b.egg(0x381719,d*.098,.069,.208,.012,.027,.007,0,8,0,0,d*.222)
    b.egg(0x718357,d*.076,-.019,.184,.098,.063,.067,0,13,-.12,.043,.318*d)
    b.egg(oxide,d*.086,-.016,.234,.038,.019,.017,0,10,0,0,d*.266)
    b.egg(0x1d2829,d*.086,-.019,.246,.025,.012,.009,0,9)
    parts([[.159,-.062,.104],[.156,-.091,.196],[.141,-.169,.194],[.124,-.211,.224],[.098,-.228,.258]],
       [.021,.031,.021,.016,.001],[copper,gilt,wire])
    for(let i=0;i<3;i++){
       const k=i*.061
       parts([[.161,-.124+k,.066],[.242,-.163+k*.851,.095],[.318,-.124+k,.091],[.365,-.031+k,.069],[.427,-.04+k,.077]],
          [.041,.039,.024,.017,.001],i%2?shade:cast,.611)
    }
 }
 b.egg(oxide,0,-.116,.096,.165,.105,.066,0,14)
 l.egg(0xff5217,0,-.119,.121,.131,.072,.054,0,15)
 b.ring(copper,0,-.24,.202,.134,.024,-.096,0,0,28,7)
 b.ring(amber,0,-.201,.214,.044,.013,0,half,0,18,6)
 for(let k=-2;k<=2;k++)b.rod(gilt,[k*.037,-.102,.176],[k*.034,-.069,.179],.009,.016,0,7)
 jewel(b,0,.212,.154,.061,0xf79022)
 for(let [batch,mat] of [[b,glaze(w,4)],[l,w.pal.light]]){
    const heads=new T.InstancedMesh(batch.geo(),mat,6),dummy=new T.Object3D()
    heads.name='六方狻猊'
    for(let i=0;i<6;i++){
       const a=i*tau/6
       dummy.position.set(sin(a)*radius,level,cos(a)*radius)
       dummy.rotation.y=a;dummy.updateMatrix();heads.setMatrixAt(i,dummy.matrix)
    }
    parent.add(heads)
 }
}
const amber=0xffcc74
function stove(s,parent){
 const {b,p,w,pad}=s,Z=kilnZ
 b.cyl(0x556067,0,.153,Z,1.838,.168,1.792,STONE,18)
 b.cyl(0x88756b,0,.241,Z,1.777,.067,1.773,PAVE,18)
 pad(0,.275,Z,1.777,1.777,true)
 const a=new Batch(),f=new Batch()
 turn(a,0,0,0,[[.271,1.61,oxide],[.292,1.71,umber],[.364,1.71,copper],[.401,1.554,bronze],[.451,1.514,dark],
      [.512,1.384,dark],[.562,1.354,bronze],[.598,1.283,copper],[.611,1.094,night],
      [.688,1.014,slate],[1.022,.966,night],[1.156,1.092,oxide],[1.187,1.21,copper],[1.24,1.256,bronze],
      [1.279,1.216,gilt],[1.302,1.243,moss],[1.441,1.278,patina],[1.544,1.28,dark],
      [1.673,1.311,patina],[1.731,1.407,bronze],[1.801,1.483,copper],[1.848,1.49,bronze],[1.856,1.37,wire],
      [1.88,1.343,night],[2.06,1.268,patina],[2.192,1.135,slate],[2.318,1.282,copper],[2.369,1.297,bronze],
      [2.406,1.211,gilt],[2.421,1.033,oxide],[2.253,.969,0x431a21],[2.137,.941,night]],64)
 for(let i=0;i<12;i++){
    const k=(i+.5)*tau/12
    a.frame(1.321*sin(k),0,1.321*cos(k),k,l=>{
       if(i%2===0){
          const q=[[0,.34,.034],[0,.55,.099],[0,.689,.116],[0,.772,.095],[0,.914,.044],[0,1.19,-.057],[0,1.356,-.011]]
          sweep(l,q,[.221,.187,.129,.112,.092,.141,.171],[oxide,bronze,moss,patina,dark,bronze],.911,12,23,X)
          l.egg(umber,0,.47,.046,.224,.136,.197,0,12)
          for(let e of [-1,0,1])l.egg(bronze,e*.121,.453,.181-.048*abs(e),.073,.084,.12,0,9,.611,0,e*.22)
          l.ring(copper,0,.566,-.036,.177,.027,half,0,0,24,6)
       }
       for(let k=0;k<2;k++){
          const y=1.941+k*.162
          for(let d of pair){
             let pos=(x,h,z)=>[x*.266*d,y+h*.242,.047-.081*k+z*.082]
             flourish(l,pos,.016,bronze,gilt)
          }
       }
       l.box(oxide,0,2.017,-.032,.16,.159,.19,0,0,.785)
       jewel(l,0,2.017,.069,.103,i%3===0?vermilion:night)
    })
 }
 for(let k=0;k<54;k++){
    const a0=tau*k/54
    const point=(r,h)=>[sin(a0)*r,h,cos(a0)*r]
    a.rod(k%3?bronze:patina,point(1.239,.588),point(1.053,1.2),.03,.048,0,8)
    a.egg(gilt,...point(1.472,1.768),.037,.037,.037,0,7)
    a.egg(gilt,...point(1.591,.41),.051,.051,.051,0,7)
 }
 turn(f,0,0,0,[[.687,1.112,0xfe5b1c],[.828,1.089,0xff9412],[.976,1.052,0xff5917],[1.16,1.038,0xde2d13]],60)
 for(let [y,r] of [[.532,1.488],[1.268,1.258],[2.239,1.246]]){
    a.ring(copper,0,y,0,r,.045,half,0,0,58,8)
    f.ring(0xff7617,0,y+.017,0,r+.035,.015,half,0,0,61,5)
 }
 const pot=a.draw(parent,glaze(w,4))
 pot.name='铜胎火釜';f.draw(parent,w.pal.light)
 // The complete outer pot is solid. The visible break around the six
 // feet and individual grates is kept instead of a solid cylindrical wall.
 w.masonry.push(pot)
 lions(w,parent,1.439,1.295)
 const tray=cinderPool(parent,w,0,2.231,0,.975)
 const stoke=embers(parent,w,0,2.247,0,.768,1.086)
 return (t,hue,load)=>{tray(t,hue,load);stoke(t,load,hue)}
}
function halo(w,parent){
 const p=group(parent,0,4.833,-.513)
 p.name='天火日轮'
 const stat=new Batch(),sides=new Batch(),lamps=new Batch()
 for(const [r,t,z,c] of [[2.539,.135,-.215,night],[2.414,.065,-.078,copper],[2.626,.063,-.084,bronze],
    [2.722,.063,-.153,gilt],[1.855,.108,-.239,night],[1.741,.045,-.142,copper],[1.92,.055,-.078,bronze],
    [1.861,.032,-.014,moss],[1.582,.044,-.116,gilt]]){
    stat.ring(c,0,0,z,r,t,0,0,0,88,8)
 }
 for(let i=0;i<24;i++){
    const a=tau*i/24,h=sin(a),k=cos(a),at=(u,v,z)=>[u*k+v*h,v*k-u*h,z]
    const long=i%3===0,q=long?.811:.396
    stat.box(i%2?0x394253:dark,...at(0,2.16,-.234),.545,.527,.246,0,0,0,-a)
    for(let d of pair){
       const A=at(d*.17,1.906,-.089),B=at(d*.213,2.431,-.089)
       stat.rod(copper,A,B,.024,.024,0,7)
       sweep(sides,[at(d*.02,2.522,-.181),at(d*.219,2.654,-.159),at(d*.213,2.832,-.173),at(d*.118,2.963,-.181),at(d*.039,2.692+q,-.243)],
          [.036,.064,.068,.043,.003],long?cast:shade,.786,9,19,[k,-h,0])
    }
    stat.box(i%3?bronze:gilt,...at(0,2.17,-.063),.249,.258,.061,0,0,PI*.25-a)
    stat.box(night,...at(0,2.17,-.026),.187,.18,.031,0,0,PI*.25-a)
    lamps.box(i%3?0xff962b:0xffcf7a,...at(0,2.17,-.004),.129,.131,.013,0,0,PI*.25-a)
    if(!long)continue
    for(let j=0;j<3;j++){
       const R=2.727+j*.149
       const color=j%2?bronze:patina
       stat.egg(color,...at(0,R,-.204),.161-j*.039,.304,.091,0,12,0,0,-a)
    }
    lamps.egg(0xff9643,...at(0,2.974,-.106),.067,.128,.037,0,10,0,0,-a)
    // An open-work sun spike. The lowest spike tucks behind the rim.
    if(k>-.89){
       stat.box(copper,...at(0,3.396,-.249),.195,.194,.194,0,0,PI*.25-a)
       stat.box(gilt,...at(0,3.526,-.236),.118,.347,.126,0,0,-a)
    }
 }
 const rim=stat.draw(p,glaze(w,4)),details=sides.draw(p,glaze(w,4))
 lamps.draw(p,w.pal.light)
 w.masonry.push(rim,details)
 // Fixed rear plate with fluted sectors. The crucible's three leaves
 // turn in front of it on a vertical axis.
 const fan=group(p,0,0,.086),vanes=new Batch(),fire=new Batch()
 fan.name='灵脉 · 三叶风门'
 const n=72
 const shell=new Batch()
 shell.add(weld(surface(n,6,(u,v,i)=>{
   const a=u*tau,r=.041+1.83*v
   const c=col(i%3===0?0x182231:0x294758)
   c.multiplyScalar(.716+.217*v)
   return [r*sin(a),r*cos(a),-.219-.211*(1-v)**2,u,v,c]
 }),n),WHITE)
 shell.ring(0xa77e49,0,0,-.104,1.42,.023,0,0,0,72,6)
 shell.ring(0xa66e39,0,0,-.104,1.11,.042,0,0,0,72,6)
 w.masonry.push(shell.draw(p,glaze(w,4)))
 for(let j=0;j<3;j++){
    const theta=j*tau/3
    const at=(r,t,z)=>[r*sin(theta+t),r*cos(theta+t),z]
    const gem=[0x51e1e4,0xfe8c24,0xdba1ff][j]
    for(let i=0;i<3;i++){
       const pts=Array.from({length:8},(_,k)=>{
          const t=k/7
          return at(.247+(1.156-i*.204)*t,.761*t*t-i*.447-.117,.037+.006*i)
       })
       sweep(vanes,pts,[.081,.116,.157,.196,.112,.035,.016,.003],i%2?shade:cast,.227,10,26,Y)
       fire.tube(gem,pts.map(([x,y,z])=>[x,y,z+.043]),.026,16,5,.0027)
    }
    const [x,y,z]=at(1.267,-.192,.046)
    vanes.ring(amber,x,y,z,.155,.03,0,0,0,19,6)
    fire.egg(gem,x,y,z,.117,.117,.061,0,10)
 }
 vanes.ring(amber,0,0,.111,.472,.048,0,0,0,38,7)
 vanes.ring(patina,0,0,.134,.376,.089,0,0,0,36,9)
 fire.egg(0xffbb5e,0,0,.114,.337,.334,.183,0,16)
 vanes.draw(fan,glaze(w,4));fire.draw(fan,w.pal.light)
 const nimbus=glow(fan,w.maps.glow,0xff6919,0,0,.287,1.678,.536)
 return (t,load,speed)=>{
    fan.rotation.z=-.132*t-speed
    nimbus.material.opacity=.48+.093*cos(4*t)+.26*load
 }
}
export function bronzeKiln(s){
 const {w,p}=s,body=group(p,0,0,kilnZ)
 body.name='三昧真火炉'
 const fire=stove(s,body),turning=halo(w,body)
 const home=body.getWorldPosition(vec())
 const ao=penumbra(body)
 ao.at(0,.08,0,5.363,5.116,.921);ao.finish()
 const o={body,fire,turning,home}
 w.actors.push(({pos,t})=>{
    const d=pos.distanceToSquared(home)
    body.visible=d<44**2
    if(!body.visible)return
    const load=w.smith?.start>-10?1-smooth(t-w.smith.start,2.957,4.355):0
    const spin=3.21*smooth(t-(w.smith?.start||0),0,3.971)
    fire(t,0xff6e23,load)
    turning(t,load,spin)
 })
 return o
}
