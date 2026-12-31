// 锦灯, a red panda who ties the lanterns. Facial markings and muzzle
// follow the same continuous surface, including the bridge of the nose.
import {T,PI,tau,half,sin,cos,abs,atan2,min,max,sqrt,hypot,clamp,damp,lerp,smooth,surface,col,tint,vec,group,lit,Batch,WHITE,WOOD,GLAZE} from './base'
import {turn,pair,weld,wire,bronze,gilt,teal,malachite,leafRelief,lotusBoss,flourish,jewel} from './craft'
import {glaze,pa,ramp,side,sweep,plume,Y,X} from './carving'
const sienna=0xb13a18,sun=0xf67c26,tawny=0xd6551a,ginger=0xe17033,rust=0x88301f,warm=0xffc58b
const cream=0xffedc6,milk=0xfff7df,peach=0xff9372,ear=0x69302a,cocoa=0x4c241f,fur=0x381d1e,deep=0x181624
const sea=0x0e4959,blue=0x1c6476,apron=0x143749,cyan=0x25a393,foam=0x9ee0b6,cinnabar=0xc22c14
const sq=(x)=>x*x
const arc=(x,y,u,v)=>sq(x/u)+sq(y/v)
const path=(n,fn)=>Array.from({length:n+1},(_,k)=>fn(k/n))

function skull(b){
 const mat=ramp([rust,sienna,tawny,sun]),snow=col(cream),trail=col(cocoa)
 const N=132
 b.add(weld(surface(N,96,(u,v)=>{
   const a=u*tau,e=(v-.5)*PI,h=cos(e),y=sin(e)*.442,s=sin(a),t=cos(a)
   const lower=1-smooth(y,-.18,.234)
   const x=.507*s*h*(1+.093*lower-.043*smooth(y,.211,.415)),X=abs(x)
   const front=smooth(t,.005,.287)
   const cheek=Math.exp(-arc(X-.245,y+.115,.209,.131))
   const muzzle=Math.exp(-arc(X-.044,y+.112,.154,.11))
   const socket=Math.exp(-arc(X-.211,y-.033,.135,.128))
   const z=.439*t*h+front*(.041*cheek+.123*muzzle-.032*socket+.039*Math.exp(-arc(x,y+.011,.096,.237)))
   const grain=.026*sin(a*19-y*7)+.02*sin(a*34+11*e)
   const color=mat(.321+.22*t+.233*lower+.084*sin(a*7)+grain)
   const bridge=arc(X-.042,y+.163,.166,.133)
   const stripe=arc(X-.185-.22*(y-.164),y-.175,.12,.06)
   const whiteMuzzle=1-smooth(bridge,.717,1.015)
   const sideburn=1-smooth(arc(X-.419+.291*(y+.127),y+.146,.135,.187),.804,1.076)
   const line=1-smooth(arc(X-.259+.41*y,y+.043,.068,.186),.772,1.213)
   color.lerp(trail,front*max(line,.432*socket))
   color.lerp(snow,front*max(whiteMuzzle,sideburn,1-smooth(stripe,.67,1.12)))
   color.multiplyScalar(.98+grain+.053*sin(4*a+13*e))
   return [x,y,z,u,v,color]
 }),N),WHITE)
 const nose=ramp([0x442523,deep,0x211721])
 b.add(weld(surface(40,16,(u,v)=>{
    const a=u*tau,e=(v-.5)*PI
    const R=cos(e)*(.063+.023*sin(e))
    return [R*sin(a),-.075+.047*sin(e),.561+.043*cos(a)*cos(e),u,v,nose(v)]
 }),40),WHITE)
 b.egg(0xf6c38e,-.013,-.056,.598,.012,.005,.003,0,9)
 const smile=(x,y)=>{
    const e=Math.asin(y/.442),h=cos(e),R=.507*h*(1+.093*(1-smooth(y,-.18,.234)))
    const z=.439*h*sqrt(1-sq(x/R))+.041*Math.exp(-arc(x-.245,y+.115,.209,.131))
       +.123*Math.exp(-arc(x-.044,y+.112,.154,.11))-.032*Math.exp(-arc(x-.211,y-.033,.135,.128))+.039*Math.exp(-arc(x,y+.011,.096,.237))
    return [x,y,z+.003]
 }
 b.tube(cocoa,path(6,t=>smile(0,-.107-.046*t)),.0042,7,6)
 for(let d of pair){
    b.tube(cocoa,side(path(14,t=>smile(t*.089,-.151-.019*sin(PI*t)+.006*t)),d),.0064,15,6,.0021)
    for(let k=0;k<3;k++){
       const [x,y,z]=smile(.094+.016*k,-.13+(k%2)*.017)
       b.egg(rust,d*x,y,z,.0042,.004,.003,0,7)
    }
    // Fur fans out from the cheek to the white tips of the beard.
    for(let k=0;k<5;k++){
       const h=.034-.061*k
       plume(b,side([[.342,h,.202],[.43,h-.028,.227],[.493-.008*k,h-.011,.192],[.544-.018*k,h+.039,.103]],d),.073,[ginger,cream,milk],Y,-.61*d,18,.541,9)
    }
    for(let k=0;k<3;k++){
       const h=.141-.015*k
       plume(b,side([[.383,h,.155],[.454,h+.015,.14],[.504,h+.019,.091],[.534,h+.041,.061]],d),.034,[sienna,tawny,sun],Y,-.64*d,13,.518,8)
    }
 }
 for(let k=0;k<3;k++){
    const i=k-1
    plume(b,[[.064*i,.359,.133],[.047*i-.022,.421,.091],[.082*i-.034,.454+.016*k,.016],[.027*i+.014,.501-.034*i*i,-.034]],.048,[tawny,sun,warm],X,.473,15,.61,10)
 }
}
function ears(parent,d,m){
 const root=group(parent,d*.357,.274,-.005),b=new Batch()
 const point=(a,r,h=0)=>{
    const y=cos(a),x=sin(a),t=1+.126*cos(3*a)-.051*cos(2*a)
    return [x*r*.171*t,.114+.202*r*t*y,.024+.079*(1-r*r)+h]
 }
 const c=ramp([ear,cocoa,ear,rust,warm,cream,cream])
 const n=39
 b.add(weld(surface(n,22,(u,v)=>{
    const a=u*tau,r=sin(v*half)
    return [...point(a,r,-.065+.083*smooth(r,.473,.804)),u,v,c(r)]
 }),n),WHITE)
 b.add(weld(surface(n,14,(u,v)=>{
    const a=u*tau,r=sin(v*half)
    return [...point(a,r,.018-.186*cos(v*half)),u,v,col(tawny).lerp(col(cream),smooth(r,.825,.993))]
 },true),n),WHITE)
 for(let k=0;k<5;k++){
    const x=-.087+.041*k
    plume(b,[[x,-.006,.038],[x,.024,.057],[x-.009,.063,.069],[.659*x-.021,.091+.036*cos(.9*k),.052]],.026,[warm,cream,milk],X,.02,12,.32,8)
 }
 if(d>0){
    b.ring(gilt,.139,.102,.036,.044,.009,0,0,0,22,6)
    b.egg(wire,.14,.057,.038,.016,.02,.016,0,9)
    b.egg(cyan,.141,.013,.039,.021,.033,.021,0,10)
 }
 b.draw(root,m).name='绒耳'
 root.rotation.z=-d*.562
 return root
}
function pandaFace(root,furMat,metal,shine){
 const head=group(root,0,1.595,.018),mask=new Batch(),frame=new Batch(),eyes=[],lobes=[]
 skull(mask)
 for(let d of pair){
    lobes.push(ears(head,d,furMat))
    const bone=group(head,d*.218,.031,.379),iris=group(bone)
    bone.rotation.y=d*.277
    eyes.push(iris)
    const b=new Batch()
    b.egg(0x3d1a1c,0,.004,0,.094,.103,.055,0,23)
    b.egg(0x130f19,0,.004,.011,.088,.098,.059,0,24)
    b.egg(0x86411c,0,-.022,.028,.078,.077,.043,0,22)
    b.egg(0x0b141e,.002,.009,.041,.079,.083,.048,0,24)
    b.egg(0xfffefe,-.021,.055,.079,.022,.022,.011,0,13)
    b.egg(wire,.037,-.019,.082,.007,.008,.005,0,9)
    b.egg(cream,-.051,.023,.079,.008,.009,.006,0,10)
    b.draw(iris,shine).name='眸光'
    // The spectacle temples wrap around to meet the root of each ear.
    frame.frame(.227*d,.024,.544,d*.147,b=>{
       b.ring(0xc97d32,0,0,0,.144,.009,0,0,0,48,8)
       b.ring(wire,0,0,.003,.14,.003,0,0,0,48,5)
       b.box(bronze,.148*d,.012,0,.027,.034,.019)
       jewel(b,.149*d,.011,.01,.015,teal)
    })
    frame.tube(0xca842d,side([[.376,.036,.523],[.419,.036,.475],[.476,.063,.29],[.518,.121,.148],[.499,.171,.021],[.451,.156,-.055]],d),.0084,25,7,.0081)
    if(d===1){
       frame.tube(gilt,[[.389,.033,.511],[.451,-.071,.406],[.511,-.122,.297],[.56,-.078,.128],[.546,.081,.051],[.502,.169,.022]],.0045,26,5)
       for(let k=0;k<5;k++){
          const a=k/4
          frame.egg(k%2?gilt:cyan,.46+.083*a,-.085-.037*sin(a*PI*.964),.381-.14*a,.01,.013,.01,0,8)
       }
    }
 }
 frame.tube(wire,[[-.088,.021,.565],[-.063,.035,.571],[-.031,.046,.588],[0,.047,.59],[.031,.046,.588],[.063,.035,.571],[.088,.021,.565]],.011,21,7)
 mask.draw(head,furMat).name='锦灯 · 赤面'
 frame.draw(head,metal).name='细金镜'
 return {head,eyes,ears:lobes}
}
function tail(root,material){
 const t=group(root,.017,.399,-.221),b=new Batch()
 const spine=[[.003,.021,-.009],[.188,.024,-.267],[.541,-.028,-.428],[.931,-.091,-.361],[1.117,-.05,-.049],[1.093,.122,.128],[.983,.212,.147]]
 const furTone=(v,x,y)=>{
   const band=cos(10*PI*v+.18*y-.31*x)
   const tone=col(rust).lerp(col(sun),smooth(band,-.271,.549))
   return tone.lerp(col(cream),smooth(v,.913,.947)).multiplyScalar(.908+.136*y+.071*cos(29*x))
 }
 sweep(b,spine,[.107,.141,.174,.199,.183,.142,.076,.002],furTone,1.011,34,111,Y,.283,.65)
 for(let i=0;i<7;i++){
    const a=i*tau/7
    const x=sin(a)*.056,z=cos(a)*.056
    plume(b,[[1.064+x,.14,.12+z],[1.036+x,.177,.131+z],[.993+x*.73,.208,.146+z*.729],[.973+x*.277,.219,.134+z*.487]],.031,[ginger,warm,cream],X,.034,9)
 }
 b.draw(t,material).name='环纹尾'
 return t
}
function jacket(root,cloth,furMat){
 const b=new Batch(),f=new Batch(),n=50
 // The lapels, belt and sleeve seams sit on the same fitted bodice.
 const ws=[.217,.351,.362,.314,.317,.357,.324,.153]
 const zs=[.199,.293,.324,.291,.31,.318,.276,.128]
 const P=(a,v,h=0)=>{
    const k=.0085*sin(9*a+.718*v)+.009*cos(15*a+1.424*v)
    return [sin(a)*(pa(ws,v)+h+k),.332+v*1.001,cos(a)*(pa(zs,v)+h+k)]
 }
 const tintCoat=ramp([apron,sea,blue,cyan,green,foam])
 b.add(weld(surface(60,39,(u,v)=>{
    const a=u*tau,c=tintCoat(.073+.44*v+.058*cos(4*a)+.085*sin(a*3+v*8),.9+.035*cos(17*a+8*v))
    return [...P(a,v),u,v,c]
 }),60),WHITE)
 for(let v of [.071,.452,.481,.573,.633])b.tube(v===.573?cinnabar:gilt,path(n,u=>P(tau*u,v,.009)),v===.573?.032:.012,n,6)
 for(let d of pair){
    const a=(u,v)=>d*(1.323-.981*v+.253*u)
    b.add(surface(5,23,(u,v)=>[...P(a(u,v),1-.569*v,.024),u,v,u<.36?gilt:teal],d>0),WHITE)
    b.tube(wire,path(21,v=>P(a(.034,v),1-.569*v,.029)),.0095,21,6)
    // Padded trousers and dark paws peeking out under the coat.
    f.egg(cocoa,d*.172,.331,.013,.154,.263,.154,0,22)
    f.egg(fur,d*.181,.129,.044,.164,.128,.201,0,22)
    for(let k of [-1,0,1]){
       f.egg(ear,d*.181+k*.079,.101,.184-.013*abs(k),.063,.082,.078,0,16)
       f.egg(0xa96441,d*.181+k*.079,.086,.253-.015*abs(k),.015,.015,.023,0,9)
    }
    const map=(u,v,h)=>P(d*(.19+u*.887),.27+v*.339,.024+h)
    flourish(b,map,.0082,gilt,foam)
    for(let k=0;k<5;k++){
       const p=P(d*(.258+k*.176),.141,.022)
       b.egg(k%2?wire:foam,...p,.012,.015,.012,0,7)
    }
 }
 const apronMap=(u,v,h=0)=>P((u-.5)*1.744,v*.332+.373+.012*cos(6*u),.061+h)
 b.add(surface(21,11,(u,v)=>[...apronMap(u,v),u,v,col(0x91502a).lerp(col(0x71371d),v*v)]),WHITE)
 b.tube(gilt,path(32,u=>apronMap(u,.955,.005)),.0091,32,5)
 for(let k=0;k<13;k++)b.rod(warm,apronMap(k/13,.104,.004),apronMap((k+.47)/13,.104,.004),.003,.003,0,5)
 for(let k=0;k<3;k++){
    const x=(k-1)*.113
    b.rod([warm,teal,cinnabar][k],[x,.945,.335],[x+.057,1.098,.341],.014,.015,0,9)
    b.rod(gilt,[x+.046,1.057,.338],[x+.058,1.105,.341],.016,.015,0,9)
 }
 for(let d of pair){
    const left=(u,v,h)=>apronMap(.5+d*(.295+.164*u),.516+.301*v,h+.004)
    flourish(b,left,.0057,wire,gilt)
    b.tube(0xe1a053,path(14,u=>apronMap(d>0?.984:.016,u,.006)),.006,14,6)
    for(let k=0;k<3;k++)b.egg(wire,...apronMap(d>0?.938:.062,.833-k*.288,.01),.008,.008,.008,0,7)
 }
 lotusBoss(b,0,.896,.402,.066,0,7)
 b.egg(green,0,1.211,.239,.258,.13,.111,0,24,.261)
 for(let d of pair)b.egg(teal,d*.174,1.209,.195,.196,.099,.122,0,18,.221,.367*d,.34*d)
 lotusBoss(b,0,1.168,.358,.091,0,9)
 b.draw(root,cloth).name='锦边围裙'
 f.draw(root,furMat).name='软爪'
}
const green=0x187566
function sleeves(root,d,cloth,furMat){
 const p=group(root,d*.297,1.114,.037)
 const b=new Batch(),paw=new Batch()
 const pts=side([[0,.015,.053],[.116,-.05,.114],[.15,-.163,.221],[.162,-.161,.337],[.061,-.104,.512]],d)
 sweep(b,pts,[.098,.153,.171,.156,.123],[cyan,blue,sea,blue,teal],1.03,25,23,Y,.16*d)
 for(let i=0;i<4;i++){
    const A=vec(.061*d,-.104,.512),T=vec(-.37*d,.262,.892).normalize()
    A.addScaledVector(T,.026*i-.087)
    b.rod([gilt,sea,cyan,wire][i],A,A.clone().addScaledVector(T,.026),.134,.137,0,24)
 }
 const hand=group(p,d*.036,-.086,.565)
 paw.egg(fur,0,0,0,.121,.119,.14,0,21,-.221,.419*d)
 for(let k=0;k<3;k++)paw.egg(k===2?cocoa:ear,d*(.058-k*.037),.027-.039*k,.092+.008*k,.052,.042,.063,0,15,.441)
 paw.egg(ear,-.083*d,.063,.049,.059,.072,.044,0,14)
 b.draw(p,cloth).name='织金袖'
 paw.draw(hand,furMat).name='执笔'
 const tools=new Batch()
 if(d===-1){
    // One brush angled over the paper, above the bench at rest.
    const handle=[-.264,.412,-.059],tip=[.096,-.158,.205]
    const at=u=>handle.map((x,i)=>lerp(x,tip[i],u))
    tools.rod(0x8e3218,at(0),at(.817),.016,.022,0,12)
    for(let i=0;i<5;i++)tools.rod(i===2?malachite:gilt,at(.733+i*.026),at(.759+i*.026),.025,.025,0,13)
    tools.egg(gilt,...at(0),.024,.029,.024,0,11)
    sweep(tools,[at(.861),at(.921),at(.985),at(1.039)],[.024,.029,.016,.001],[cream,warm,cinnabar,rust],1,15,17,Y)
 }else{
    tools.egg(0xc67557,.001,-.009,.138,.035,.033,.012,0,12)
    for(let k of [-1,0,1])tools.egg(0xb96b4c,k*.042,.047-.01*abs(k),.124,.012,.014,.009,0,10)
 }
 tools.draw(hand,cloth).name=d<0?'血玉笔':'竹扣'
 return p
}
export function panda(w,p){
 const root=group(p,1.269,0,.101)
 root.name='锦灯 · 千灯铺'
 const furMat=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:17,specular:0x301d19,emissive:0x71321a,emissiveIntensity:.054})
 const cloth=glaze(w,3),metal=glaze(w,4),shine=glaze(w,0)
 const {head,eyes,ears}=pandaFace(root,furMat,metal,shine)
 jacket(root,cloth,furMat)
 const train=tail(root,furMat),arms=pair.map(d=>sleeves(root,d,cloth,furMat))
 const target=vec()
 let prev=-100
 function animate(t,pos,r){
    const dt=clamp(t-prev,0,.235)
    prev=t
    if(pos)root.worldToLocal(target.copy(pos))
    else target.set(-.133,1.571,1.962)
    const proximity=1-smooth(target.length(),4.377,8.327)
    const ch=r.elapsed('lamp-chat'),pt=r.elapsed('paint'),ff=r.elapsed('fishlamp')
    const chat=1-smooth(ch,.027,3.36)
    const demo=1-smooth(min(pt,ff),.246,2.479)
    const wave=smooth(ch,.01,.467)*(1-smooth(ch,1.51,2.261))
    const work=(1-demo)*(1-chat)*(1-proximity*.77)
    const writing=(.5+.5*cos(5.276*t))*work
    const yaw=clamp(atan2(target.x,target.z),-.796,.796)
    const pitch=clamp(atan2(target.y-1.645,hypot(target.x,target.z)),-.469,.173)
    head.rotation.y=damp(head.rotation.y,lerp(yaw,-.247,work)-.146*demo,5.444,dt)
    head.rotation.x=damp(head.rotation.x,lerp(-pitch,.276,work)+chat*.106*sin(ch*8.448)+.104*demo,8.24,dt)
    head.rotation.z=.036*sin(t*1.818)+.087*chat+.046*demo
    head.position.y=1.606+.014*cos(t*2.34)+.043*chat
    const blink=clamp((abs((t+.576)%5.392-2.34)-.018)/.077,.04,1)
    for(let i of [0,1]){
       eyes[i].scale.y=blink
       ears[i].rotation.x=.152*cos(2.42*t+i)+chat*.221
       ears[i].rotation.z=pair[i]*(-.568-.092*cos(t*1.42+i)-chat*.126)
    }
    arms[0].rotation.x=-.049-.053*writing-.266*demo
    arms[0].rotation.y=.022+.122*work*sin(3.821*t)-.299*demo
    arms[1].rotation.x=-.053-wave*.72
    arms[1].rotation.y=.068+wave*(.571+.189*sin(9.188*ch))
    train.rotation.y=.191*sin(2.163*t)+.17*chat
    train.rotation.z=.041*cos(1.632*t)+.073*demo
 }
 return {root,head,ears,eyes,arms,train,animate}
}
