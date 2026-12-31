// 桂月坊 · three work bowls. Vertical sections include foot, inside wall,
// rolled rim and a low bevel on the unglazed edge. Sauce and leaves have
// their own materials, rather than borrowing the wood or glaze highlight.
import {T,PI,tau,half,sin,cos,sqrt,abs,min,max,smooth,lerp,clamp,col,tint,group,rng,vec,surface,Batch,lit,WHITE} from './base'
import {weld,turn,pair,leafRelief} from './craft'
import {volute} from './aovolute'
import {X,Y,ramp,pa} from './carving'
import {G} from './hareface'
import {guiFlower} from './harepin'
import {kiln,H} from './kilnware'
import {placeCloth,nap} from './ricecloth'
import {cookedRice} from './mooncakes'

const beans=[[-1.327,1.021,.398],[-1.609,1.374,-.47],[-1.364,1.765,-.242]]
const pigments=[
 [0x33231a,0x614437,0x365258,0x286866,0x5d9f94,0xa5c39e,0xacc69b,0x264d46],
 [0x30252a,0x633023,0xb06136,0xc58349,0xf0c886,0xfde7bb,0xecd6a6,0x8c5737],
 [0x32211a,0x7b4a2d,0x163043,0x154555,0x195654,0x538d73,0x8ea67a,0x132f39]
]
function porcelain(b,i,small){
 const paint=ramp(pigments[i]),n=small?32:53
 const profile=[[0,.062,.04],[0,.079,.12],[.004,.085,.207],[.013,.083,.26],[.018,.074,.274],[.023,.078,.413],
    [.028,.09,.357],[.037,.102,.439],[.055,.123,.53],[.087,.143,.607],[.116,.154,.644],[.127,.158,.739],
    [.137,.162,.643],[.139,.163,.338],[.142,.163,.57],[.144,.16,.779],[.144,.157,.726],[.141,.153,.63],
    [.135,.149,.779],[.097,.134,.651],[.077,.123,.535],[.039,.083,.475],[.031,.056,.362],[.031,.0001,.3]]
 turn(b,0,0,0,profile.map(([y,r,k])=>[y,r,paint(k)]),n)
 b.ring(i===1?0x9a4423:0xe3b069,0,.138,0,.162,.002,half,0,0,n,5)
 b.ring(i===1?0x8d481c:0xbc8451,0,.029,0,.091,.002,half,0,0,n,5)
 for(let k=0;k<12;k++){
    const a=tau*k/12
    const map=(x,v,h)=>{
       const q=a+.276*x,r=pa([.114,.133,.144,.15,.158],v)+h+.0008
       return [r*sin(q),.047+.079*v,r*cos(q)]
    }
    const ink=i===1?[0xa46b44,0xc18456,0x78472a]:i?[0x66866b,0x7fba78,0xb6b478]:[0x11524a,0x326c60,0x175f51]
    for(let d of pair)leafRelief(b,map,[0,.021],[d*.661,.822],.15,ink,d*.124,small?4:6,.0026)
    b.egg(i===1?0x9d522c:0xefbd65,...map(0,.632,.0006),.0048,.0058,.0046,0,6)
 }
}
function rice(b,R,small){
 b.egg(0xe6cb8b,0,.106,0,.136,.048,.138,0,18)
 const count=small?61:103
 for(let i=0;i<count;i++){
    const a=i*2.398+R(-.071,.071),r=.131*sqrt((i+.3)/count)
    const h=.106+.047*sqrt(1-(r/.14)**2)+R(-.002,.003)
    b.egg(i%3?0xfff6d8:0xf5d89b,r*sin(a),h,r*cos(a),.0076,.0072,.0147,0,small?5:7,.211*sin(a),R(0,PI),R(-.392,.278))
 }
}
function groundLeaves(b,R,small){
 b.egg(0x537034,0,.103,0,.135,.046,.137,0,17)
 for(let i=0;i<(small?33:54);i++){
    const a=i*2.398+R(-.137,.127),r=.118*sqrt(i/(small?33:54))
    const x=sin(a)*r,z=cos(a)*r,y=.102+.047*sqrt(1-(r/.143)**2)
    const tilt=R(-.3,.319),angle=R(0,PI)
    b.frame(x,y,z,angle,()=>{
       const l=R(.018,.034),w=R(.009,.022),colour=i%2?0x7ca641:0x3a7334
       const blade=(x,v,h)=>[w*x,h-.005+tilt*l*v+.0085*sin(v*PI)+.005*x*x,v*2*l-l]
       leafRelief(b,blade,[0,0],[0,1],1,[colour,0x416729,0xb7c258],.036,5,.0042)
    })
 }
}
function honey(b,m,R,small){
 const liquid=ramp([0xf59716,0xef8f19,0xd76b11,0xb4410e,0x9c350d])
 b.add(weld(surface(small?28:48,9,(u,v)=>{
    const a=tau*u,x=sin(a)*v,z=cos(a)*v
    const y=.114+.0019*sin(7.18*x)*sin(5.77*z)+.005*v**6
    return [.14*x,y,.14*z,u,v,liquid(.019+.924*v*v,.973+.179*cos(3.12*x)*sin(7.44*z))]
 }),small?28:48),WHITE)
 for(let i=0;i<9;i++){
    const a=i*2.398,r=.112*sqrt(i/9)
    guiFlower(m,r*sin(a),.115,r*cos(a),R(.018,.029),a*2.417,-half+R(-.279,.18),R(-.19,.24),true)
 }
 for(let i=0;i<15;i++){
    const a=i*2.398,r=R(.023,.124)
    m.egg(0xf4b844,r*sin(a),.117,r*cos(a),.005,.0028,.0088,0,5,0,a)
 }
}
function ladle(b){
 const wood=ramp([0x612e17,0xa6512b,0xd28840,0xe3a95e,0xf5b771,0xffda8c])
 // Hollow scoop, with a low heel in contact with the counter.
 const n=32,profile=[[0,.034],[.39,.035],[.62,.037],[.83,.046],[.953,.054],[.981,.057],
    [1,.055],[.981,.048],[.87,.032],[.712,.018],[.51,.007],[.34,.002],[0,.001]]
 b.add(weld(surface(n,profile.length-1,(u,v,i,j)=>{
    let [r,y]=profile[j]
    const a=tau*u,c=cos(a)
    return [-.186+.097*r*c,y-.002+.002*cos(3*a)*r,.072*r*sin(a)*(1-.21*c),u,v,wood(.436+.418*sin(v*PI)+.154*cos(a))]
 }),n),WHITE)
 const line=[[-.108,.035,0],[-.075,.043,0],[-.003,.034,.009],[.107,.026,.018],[.243,.022,.013],[.298,.018,.003],[.32,.019,0]]
 volute(b,line,[.009,.019,.018,.021,.026,.031,.0002],[0x894424,0xa4512c,0xad5222,0xda8639,0xb97130,0xd49146,0x873820],{guide:[0,0,1],crush:.589,n:14,m:26,grain:.319})
 for(let k=0;k<8;k++){
    const x=.138+.008*k,z=.017-.0003*k
    const ps=Array.from({length:16},(_,j)=>[x,.024+.014*cos(tau*j/15),z+.0238*sin(tau*j/15)])
    b.tube(k%3?0x9a3718:0xd69547,ps,.004,16,5)
 }
}

// A pair of fluted imprints rest on a notched board. Only the tops
// are stamped, with eight shallow grooves facing the centre of the cake.
function stamped(tray,rice,small){
 turn(tray,0,0,0,[[0,.112,0x632718],[.004,.158,0x87311c],[.011,.17,0xad4821],[.017,.168,0xf6b357],[.02,.165,0x773217],
    [.026,.165,0x74301c],[.029,.158,0xf1b25c],[.026,.152,0x773717],[.021,.15,0x8e3b20],[.017,.134,0xc3622c],[.017,.0001,0xce773c]],48,(a,v)=>.136*cos(2*a)+.021*cos(8*a))
 for(let d of pair)rice.frame(.078*d,.017,0,.321*d,()=>{
    turn(rice,0,0,0,[[0,.053,0xbd5f20],[.006,.064,0xd07a22],[.014,.067,0xe7a744],[.04,.068,0xeaa43c],[.049,.064,0xfdb94c],
       [.054,.057,0xbb6023],[.057,.051,0xffcb63],[.057,0,0xe29b3b]],small?29:51,(a,t)=>.057*cos(a*12))
    for(let i=0;i<8;i++){
       const a=tau*i/8
       leafRelief(rice,(x,v,h)=>[x+.001,.057+h,v], [sin(a)*.014,cos(a)*.014],[sin(a)*.051,cos(a)*.051],.0098,[0xe88f24,0xffcb67,0xffdc8a],.013*d,6,.0057)
    }
    rice.egg(d<0?0xb62f18:0x537242,0,.059,0,.012,.005,.012,0,10)
 })
}
export function ingredients(q){
 const {w,p,detail}=q,small=w.compact
 const ceramic=new Batch(),food=new Batch(),timber=new Batch(),syrup=new Batch(),R=rng(4711)
 placeCloth(w,p)
 const top=H+nap
 beans.forEach(([x,z,a],i)=>{
    ceramic.frame(x,top,z,a,()=>porcelain(ceramic,i,small))
    food.frame(x,top,z,a,()=>{
       if(i===0)rice(food,R,small)
       if(i===1)groundLeaves(food,R,small)
       if(i===2)syrup.frame(x,top,z,a,()=>honey(syrup,food,R,small))
    })
 })
 timber.frame(-.735,H,1.846,-.214,()=>ladle(timber))
 timber.frame(.198,H,1.753,.503,()=>food.frame(.198,H,1.753,.503,()=>stamped(timber,food,small)))
 for(let i=0;i<17;i++){
    let x=R(-1.271,-1.107),z=R(1.294,1.52)
    food.egg(i%2?0xffdda1:0xfff2bb,x,top+.004,z,.006,.004,.012,0,6,.031,R(0,PI))
 }
 for(let i=0;i<4;i++){
    const a=i*2.398,r=R(.054,.119)
    guiFlower(food,-.164+r*sin(a),H+.001,1.683+r*cos(a),R(.015,.022),R(0,PI),-half,0,true)
 }
 const bowls=ceramic.draw(p,kiln(w)),milk=food.draw(p,cookedRice(w)),spoon=timber.draw(p,kiln(w,true))
 bowls.name='桂月 · 窑彩';milk.name='桂月 · 米叶糕';spoon.name='桂月 · 漆盘木勺'
 syrup.draw(p,lit(WHITE,{vertexColors:true,shininess:67,specular:0x755223,side:T.DoubleSide})).name='桂月 · 桂花蜜'
 detail(f=>{
    for(let [x,z] of beans)f.contact?.(x,top+.001,z,.449,.396,.669)
    f.contact?.(.198,H+.002,1.753,.533,.391,.694)
    f.contact?.(-.915,H+.002,1.807,.266,.185,.535)
    f.contact?.(-.625,H+.002,1.878,.512,.094,.416)
 })
}
