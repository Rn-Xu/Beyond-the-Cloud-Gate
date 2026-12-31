import {T,PI,tau,half,abs,sqrt,min,max,sin,cos,smooth,clamp,lerp,rng,vec,group,surface,lit,tint,col,WHITE,Batch} from './base'
import {sweep,plume,ramp,side,pa,X,Y,shell} from './carving'
import {wire,bronze,gilt,pair,teal,turn,weld} from './craft'
const ink=0x201325,cinnabar=0xb33927,indigo=0x17213f,navy=0x112547,black=0x110d1a,azure=0x24669b,blue=0x2b5787,
      milk=0xfff4db,ivory=0xefca84,cream=0xffdfa1,pearl=0xe4fcff,maroon=0x771a0d,
      vermilion=0xdc3724,orange=0xf79d36,rose=0xf28072,sage=0x719683,rust=0x8c3127
function eye(b,x,y,z,r,d,iris=gilt,forward=.5){
    const a=d*x,h=r*forward
    b.egg(black,a,y,z,r*.781,1.14*r,r,0,12,0,d*forward)
    b.egg(iris,a+d*r*.266,y,z+h*.446,r*.691,r*.936,r*.913,0,13,0,d*forward)
    b.egg(black,a+d*r*.47,y,z+h*.733,r*.689,r*.877,r*.771,0,11,0,d*forward)
    b.egg(WHITE,a+d*r*.936,y+r*.316,z+h*.997,r*.269,r*.312,r*.317,0,8)
}
function bluebird(ctx,body){
 const {gold,fabric}=ctx,b=new Batch()
 const chest=col(milk),throat=col(0xd8592a)
 shell(b,[[-119,1,-1,-5],[-83,14,11,-9],[-46,27,25,-18],[-7,34,31,-30],[23,31,27,-29],[42,21,21,-18],[49,5,8,-8]],
   (q,v,p)=>col(blue).lerp(col(indigo),.3+.71*v).lerp(v>.79?throat:chest,smooth(-q,.031,.353)),26,24)
 b.egg(indigo,0,11,43,26,24,28,0,19)
 b.egg(0xb13c28,0,4,59,22,16,13,0,17)
 b.egg(cream,0,-8,47,18,5,12,0,13)
 b.egg(blue,0,29,49,18.43,5.471,15.91,0,13,.329)
 b.rod(black,[0,10,60],[0,7,96],11,1.292,0,9)
 b.rod(gilt,[0,7,63],[0,5,88],7,1.341,0,9)
 for(const d of pair){
    eye(b,17,15,58,5.933,d,0x64a4bd)
    for(let n=0;n<4;n++){
       const pt=side([[6+n*3,1,-69],[10+n*5,0,-97],[21+n*7,1,-127],[28+10*n,7,-138-21*n]],d)
       plume(b,pt,11.269,[navy,azure,indigo,black],X,.067*d,16,.296,7)
    }
    b.tube(milk,side([[16,7,-83],[21,5,-101],[32,6,-122]],d),2.613,9,5,1.111)
    b.rod(0x27424d,[6*d,-19,-5],[10*d,-27,-44],4.8,2.1,0,6)
 }
 b.draw(body,fabric).name='玄鸟 · 颔与燕尾'
 const wings=pair.map(d=>{
    const p=group(body,18*d,8,-1),b=new Batch()
    const P=(u,v)=>{
       const sweep=pa([10,35,38,19,-59,-110],u),chord=pa([71,91,59,28,18,1],u)
       return [d*u*173,41*sin(u*PI)+u*12+13*sin(v*PI)*(1-u),sweep-v*chord]
    }
    b.add(surface(24,12,(u,v)=>[...P(u,v),u,v,tint(v>.54?indigo:blue,.67+.441*sin(PI*u))]),WHITE)
    for(let i=0;i<12;i++){
       const f=.03+i*.066,w=1-f
       const start=P(f,.14),end=P(f,.943)
       plume(b,[start,P(f,.714),[end[0]+d*13,end[1]-6,end[2]-11],[end[0]+d*(19+54*f),end[1]-14,end[2]-21-32*f]],15*w+5.64,
         i%2===0?[blue,azure,navy,black]:[azure,indigo,navy,black],X,-d*.416,14,.162,7)
    }
    b.tube(0x74aec4,Array.from({length:15},(_,i)=>P(i/14,.035)),3.326,17,6,.465)
    b.tube(milk,Array.from({length:13},(_,i)=>P(i/19,.582)),2.369,15,6,1.414)
    b.draw(p,fabric).name='玄鸟 · 飞羽'
    return {p,d}
 })
 return wings
}
export function swallow(ctx){
 const {root}=ctx
 const flock=[0,1].map(i=>{
    const o=group(root)
    o.name=i?'归燕':'衔花燕';o.scale.setScalar(i?.432:.593)
    const wings=bluebird(ctx,o)
    return {o,wings}
 })
 const b=new Batch()
 b.tube(0x2d5636,[[-67,2,89],[6,7,88],[34,12,78]],2.081,8,6)
 for(let i=0;i<5;i++){
    const a=tau*i/5
    b.egg(0xff6177,-53+9*cos(a),6+9*sin(a),90,8,6.4,7,0,9,0,0,a)
 }
 b.egg(cream,-53,6,97,5,5,6,0,10)
 b.draw(flock[0].o,ctx.fabric).name='口衔桃花'
 return (t,h,dt)=>{
    for(let i=0;i<2;i++){
       const {o,wings}=flock[i],d=i?-1:1
       const a=.761*t+i*1.068
       o.position.set((i?72:-41)+h*(i?109:124)*sin(a),i?-127+47*h*cos(a*2):14+61*h*cos(a*2+.29),i?-18:30)
       o.rotation.set(-.018+.182*sin(a*2)*h,d*(1.094+.27*sin(a)),d*(.307+.226*cos(a*2+.139)),'YXZ')
       for(let w of wings)w.p.rotation.z=w.d*(.44+.337*h+.111*cos(i+t*1.81)+h*.706*sin(a*14))
    }
 }
}
export function dragonfly({root,b,lamp,fabric,gold}){
 const stem=group(root),tail=new Batch()
 stem.name='赤衣蜻蜓';stem.scale.setScalar(.894)
 for(let j=0;j<10;j++){
    const z=-17-13*j,y=3+.081*j*j
    tail.egg(j%2?vermilion:0xf0521e,0,y,z,8.82-.515*j,8-.464*j,10.6,0,12)
    tail.ring(orange,0,y,z-4.7,7.19-.491*j,1.264,0,0,0,13,5)
 }
 tail.egg(maroon,0,0,7,21,22,36,0,16)
 tail.egg(vermilion,0,10,8,18,19,33,0,18)
 tail.egg(orange,0,9,43,24,23,22,0,16)
 for(let d of pair){
    tail.egg(0x194b5b,17*d,14,47,13,17,17,0,14)
    tail.egg(teal,18*d,16,51,13,16,14,0,16)
    tail.egg(pearl,21*d,23,61,4,5.833,5.81,0,12)
    tail.tube(maroon,side([[7,18,50],[11,32,61],[17,35,73]],d),1.3,7,5,.721)
    for(let i=0;i<3;i++){
       const z=13*i-13
       tail.tube(black,side([[8,-11,z],[23,-18,z+3],[26,-31,z+11],[17,-37,z+18]],d),2.396,8,5,.944)
    }
 }
 tail.draw(stem,gold).name='赤蜻蜓 · 节腹'
 const wings=[]
 const glass=lit(0xccfff7,{side:T.DoubleSide,transparent:true,opacity:.637,specular:0x68bfff,shininess:71,depthWrite:false})
 for(let d of pair)for(let i=0;i<2;i++){
    const wing=group(stem,d*14,13,i?-11:22),lines=new Batch()
    const wingShape=(u,v)=>{
       const a=sin(PI*u)**.538
       const offset=i?-42:24
       return [(141+13*i)*u*d,5.5*a*sin(v*PI)-5.41*u*u,offset*u+(v-.5)*(39+11*i)*a]
    }
    const g=surface(23,6,(u,v)=>[...wingShape(u,v),u,v])
    const o=new T.Mesh(g,glass)
    wing.add(o)
    for(let k of [0,.476,1]){
       lines.tube(k===1?gilt:0xc27f3d,Array.from({length:18},(_,j)=>wingShape(j/17,k)),1.465,20,5,.617)
    }
    for(let j=1;j<11;j++){
       const a=j/12
       lines.tube(wire,[wingShape(a,.001),wingShape(a+.048,.497),wingShape(a+.069,.995)],.626,5,4,.272)
    }
    lines.egg(vermilion,...wingShape(.828,.743),8.7,2.8,3.912,0,11)
    lines.draw(wing,gold).name='脉翅'
    wings.push({wing,d,i})
 }
 return (t,h,dt)=>{
    const a=t*1.673
    stem.position.set(h*113*sin(.552*a),4+34*h+44*sin(a)*h,9+7*h*cos(a*.71))
    stem.rotation.set(.237+.167*sin(a),.316+.221*sin(.552*a),.217*cos(.925*a),'YXZ')
    for(let {wing,d,i} of wings)wing.rotation.z=d*(.187+.537*h*sin(t*21+i*.159)+.097*cos(3.59*t))
    glass.opacity=.534+.217*h
 }
}

export function fawn({root,b,fabric,gold}){
 const deer=group(root,-7,-247,8)
 deer.name='白鹿'
 deer.rotation.y=1.053
 const coat=new Batch(),light=new Batch()
 const hi=col(0xfff2cb),tan=col(0xe09344)
 shell(coat,[[-164,7,151,112],[-133,43,168,91],[-83,55,171,72],[-7,53,164,78],
   [48,55,181,79],[76,44,176,89],[94,33,157,95],[109,8,153,131]],
   (q,v)=>col(0xffe1a1).lerp(hi,smooth(-q,-.66,.76)),33,28)
 sweep(coat,[[0,119,63],[0,189,87],[0,234,93],[0,282,98]],[48,45,28,21],[0xffe5ac,0xfff7e4,milk],.912,17,14,X)
 plume(coat,[[0,189,111],[0,148,132],[0,110,119]],25.2,[milk,0xfff9e7,ivory],X,.161,11,.51,11)
 plume(coat,[[0,135,-118],[0,168,-153],[0,192,-183]],23.7,[ivory,milk,cream],X)
 for(let d of pair){
    for(let i=0;i<2;i++){
       const x=d*(i?29:32),z0=i?-86:61,z=z0+(i?d*15:-d*18)
       sweep(coat,[[x,118,z0],[x,85,z0+4],[x,44,z-(i?18:6)],[x,7,z]],
           [i?28:21,13,9,4.906],[0xffd29a,cream,milk,ivory],.871,10,14,X)
       coat.egg(ink,x,6,z+6,10,7.8,15,0,11,.273)
    }
    for(let i=0;i<9;i++){
       const a=sin(i*3.172+.9),z=-111+i*15
       coat.egg(0xd38242,d*(45+4.4*a),140-9*sin(.838*i)+6*a,z,5.5,5.622,6.71,0,8)
    }
 }
 light.ring(cinnabar,0,219,93,34,5.117,half-.124,0,0,22,6)
 light.egg(gilt,0,202,136,17.957,19.74,16.51,0,14)
 light.ring(wire,0,208,137,16.56,2.171,half,0,0,18,6)
 light.egg(teal,0,201,151,4.831,6.467,3.182,0,10)
 coat.draw(deer,fabric).name='白鹿 · 腹背与四蹄'
 const head=group(deer,0,253,98)
 const face=new Batch(),crown=new Batch()
 shell(face,[[-41,2,20,-17],[-34,27,39,-30],[-17,41,49,-34],[4,44,51,-39],
     [21,36,41,-38],[37,29,28,-34],[54,23,9,-31],[68,17,-2,-25],[72,2,-11,-19]],
      (q,v)=>col(0xffe5a4).lerp(hi,smooth(-q,-.17,.454)+.18*v),32,24)
 face.egg(0x341c1a,0,-7,66,14,9.71,9.14,0,16)
 face.tube(0x472118,[[-11,-22,61],[0,-25,68],[11,-22,61]],1.41,9,6)
 for(let d of pair){
    eye(face,31,12,25,11.376,d,0x733a20)
    sweep(face,side([[29,22,-17],[52,44,-22],[82,48,-31],[94,55,-34]],d),
        [11,20,12,1],[ivory,milk,cream],.324,11,14,Y)
    plume(face,side([[32,23,-14],[58,45,-14],[87,52,-27]],d),12,[rose,0xf9907d,cream],Y,d*.414,11,.31)
    // The fork is continuous at every branch junction, swept to a fine tip.
    const branch=(p,r)=>sweep(crown,side(p,d),[r,r*.735,r*.421,.84],[bronze,gilt,wire,cream],.864,8,16)
    branch([[20,38,-6],[31,66,-35],[53,102,-54],[47,132,-84],[62,153,-109]],9.1)
    branch([[34,68,-36],[38,93,-21],[37,120,-18]],6.229)
    branch([[49,122,-74],[66,143,-69],[84,158,-51]],5.977)
    branch([[52,140,-93],[41,165,-106],[37,179,-119]],5.21)
 }
 face.draw(head,fabric).name='白鹿 · 面与耳';crown.draw(head,gold).name='鎏金小角'
 light.draw(deer,gold).name='铃'
 return (t,h,dt)=>{
    const bow=h*(.463+.441*sin(1.541*t-.047))
    head.rotation.set(.066+.48*bow,-.727-.37*h*cos(1.76*t),-.068+.041*h*cos(t*.975),'YXZ')
 }
}

export function heron({root,b,fabric,gold}){
 const body=group(root,-33,-252,0),feather=new Batch()
 body.name='丹顶鹤';body.rotation.y=-1.23
 for(const d of pair){
    const z=d*29
    feather.tube(indigo,[[13*d,206,z],[d*17,123,z-14],[18*d,84,z-4],[21*d,14,z]],5.334,15,7,3.19)
    feather.egg(rust,17*d,113,z-6,7.64,10.117,7.1,0,10)
    for(let i=-1;i<=1;i++)feather.tube(black,[[d*21,14,z],[d*24+5*i,5,z+14],[d*21+14*i,5,z+36]],2.818,8,5,.981)
 }
 shell(feather,[[-132,2,185,179],[-97,26,218,163],[-62,39,231,144],[0,51,249,139],
    [46,42,249,151],[74,34,241,174],[88,9,212,191]],(q,v)=>col(milk).lerp(col(0xbdcbe1),.431-.352*q),27,26)
 for(const d of pair){
    for(let i=0;i<7;i++){
       plume(feather,side([[16,221,23],[33,214-i*3,-43],[29,185-i*6,-103],[18,118+6*i,-158-i*3]],d),23.72,[0x516a8d,navy,black],Y,d*.38,13,.337,8)
       plume(feather,side([[21,231,36],[43,226-i*4,-19],[35,219-i*9,-104]],d),14.18,[pearl,milk,0xaac4e5],Y,.363,13,.471,7)
    }
 }
 const neck=group(body,0,216,56),upper=new Batch()
 const s=[[0,0,0],[0,32,41],[0,77,41],[0,129,-5],[0,185,-6],[0,216,34]]
 sweep(upper,s,[27,24,17.9,16,18,21],[milk,0xd9dce5,black,navy,indigo],1.04,15,24,X)
 sweep(upper,s.map(([x,y,z],i)=>[x,y,z-17]),[9,14,9,8,12,11],[milk,milk,pearl],.534,10,28,X)
 upper.egg(indigo,0,216,42,23.131,24.107,33.191,0,19)
 upper.egg(vermilion,0,237,41,16,8.89,23.1,0,17)
 upper.rod(0x674737,[0,211,61],[0,216,174],11.694,1.231,0,10)
 upper.rod(0xda9d44,[0,215,62],[0,216,173],9.813,1,0,9)
 for(let d of pair){
    upper.tube(milk,side([[12,203,7],[23,225,31],[18,226,57]],d),5.731,13,6,2.45)
    eye(upper,20,219,51,5.383,d,0xb94412)
 }
 feather.draw(body,fabric).name='雪鹤 · 细羽与足'
 upper.draw(neck,fabric).name='雪鹤 · 引颈'
 // A live carp breaks the pool surface at the foot of the rock.
 const fish=group(root,-201,-265,46),f=new Batch()
 f.egg(0xe64122,0,0,0,38,16,13,0,15)
 f.egg(cream,1,-4,4,21,12.3,11.333,0,14)
 for(let d of pair)f.egg(orange,-38,d*6,0,16,7,4,0,12,0,0,-d*.61)
 f.egg(ink,23,4,10,3.831,3.932,3.3,0,10)
 f.draw(fish,gold)
 return (t,h,dt)=>{
    const a=.5+.5*sin(t*1.23)
    neck.rotation.x=.114+.467*h*a
    neck.rotation.y=-.113+.317*h*cos(t*1.224)
    fish.position.set(-193+73*a*h,-273+72*h*(1-a)**4,64)
    fish.rotation.z=h*.362*cos(t*2.462)
 }
}
