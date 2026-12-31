// A continuous facial surface from chin to crown, including bridge,
// nostril wings, nasolabial plane, sockets and the break under the lip.
// Attached brows and lids use this same depth function at every sample.
import {T,PI,tau,sin,cos,sqrt,hypot,abs,min,max,smooth,clamp,lerp,surface,vec,col,WHITE,group,mesh,Batch} from './base'
import {sweep,ramp,pa,X,Y} from './carving'
import {weld,pair} from './craft'
import {profile,stamp,halo,rib,clothKit,skin,deep,pale,warm,blush,coal,chestnut,metal,gilt,amber,jade,silver,smoke,slate,shadow,raven} from './anvilcraft'
import {forgeEyes} from './irongaze'
import {forgeLocks} from './ironlocks'

const form=profile([
 [-128,.92,1,57],[-121,31,38,53],[-113,44,54,42],[-103,55,69,28],[-89,68,80,16],
 [-70,74.4,91,3.1],[-48,80,100.4,-5.9],[-31,83.6,105,-10.4],[-16,84.1,106,-12],
 [0,84,104,-13.1],[22,85,107,-11.9],[39,86,107,-12],[67,83.5,101.1,-13.21],
 [86,78.6,94,-15.2],[105,67,79,-16.4],[118,54,61,-18],[129,33,36,-19],[134,1,1,-19.4]
])
const broad=.784
function sculpt(r,y){
 const H=(a,b,w,h)=>halo(r,y,a,b,w,h)
 // Wide canthus, heavy supraorbital ridge and high cheek.
 let h=4.97*H(38,20+.235*(r-33),28,10.6)-6.35*H(34,.039*(r-33),27,13)
 h+=4.71*H(52,-20,19,13.56)-2.91*H(55,-53,22,22)
 h-=2.13*H(6.8,22,3.46,12)
 h+=2.16*H(2,21,8,15)+12.31*H(0,-.47,11.614,33.3)
 // Narrow bridge broadens continuously into a rounded tip.
 h+=13.21*H(0,-26,12.739,23.173)+15.61*H(0,-37.4,13.617,11.16)
 h+=12.04*H(14.13,-42,7.711,6.644)+6.68*H(0,-48,5.666,4.51)-3.62*H(12.03,-46.41,4.27,2.291)
 h-=2.24*H(21,-42.28,3.28,6.27)
 h+=4.36*H(0,-63.38,31,15.689)+1.22*H(5.11,-56.09,2.43,6.8)
 h-=3.117*H(27.43-.338*(y+56),-56,3.181,14.732)
 h-=1.737*H(31.65,-66.41,5.664,5.3)+2.813*H(0,-87.61,14.91,5.87)
 h+=3.28*H(0,-104.6,19.41,11.53)
 return h
}
function section(a,y){
 const [r,d,o]=form.at(y),x=sin(a)*r,k=cos(a)
 return [x,y,k<0?o-d*abs(k)**.939:cheek(x,y)]
}
export function cheek(x,y){
 const [w,d,offset]=form.at(y)
 const r=abs(x),k=sqrt(max(0,1-(r/w)**2))
 return offset+d*k**broad+sculpt(r,y)*smooth(k,.186,.61)
}
function face(b){
 const spot=col(0xab432e),dim=col(0x682627),tint=col(0xe78b6a),buff=col(0xe3a876)
 const n=150,m=108
 const g=surface(n,m,(u,v)=>{
    const k=u*2-1,a=PI*k*(.545+.455*k*k),y=lerp(-128,134,v)
    const [w,d,offset]=form.at(y)
    const x=w*sin(a),r=abs(x),f=cos(a)
    const z=f>0?cheek(x,y):offset-d*abs(f)**.939
    const H=(cx,cy,s,t)=>halo(r,y,cx,cy,s,t)
    const blush=.441*H(42,-20,26.11,13.387)+.494*H(0,-38,22.174,13.25)+.182*H(30,-59,6.153,15)
    const under=.739*H(35,4,27,11)+.251*H(63,8,12,22)+.552*H(18,-43,8.2,5.161)+
       .412*H(26.9-.362*(y+55),-52,3.461,19.77)+.278*H(0,-81,27,9.81)
    const c=col(skin).lerp(buff,.328*H(20,29,43,31)+.229*H(19,-46,19,26))
    c.lerp(tint,.189*H(31,-22,29,14))
    c.lerp(spot,blush).lerp(dim,under)
    c.multiplyScalar((.607+.393*smooth(f,-.228,.889))*(1-.39*smooth(y,57,107))*(.64+.36*smooth(y,-112,-82)))
    return [x,y,z,u,v,c]
 })
 b.add(weld(g,n),WHITE)
}
function expression(b,d){
 const trace=(pts,k=.73)=>pts.map(([x,y])=>[d*x,y,cheek(x,y)+k])
 for(let k of [0,1]){
    const y=6.21-4.72*k
    rib(b,trace([[54,y],[62,y+.62],[67.08,y+3.79],[70.15,y+6.31]],.434),[.079,.844,.57,.043],[deep,0xb46047,skin],Y,.611,6)
 }
 rib(b,trace([[18,-7],[25,-10.391],[38,-11.84],[52,-8.727],[58,-4.02]]),[.09,1.18,1.609,1.358,.088],[0x9b3c2c,warm,skin],Y,.719)
 rib(b,trace([[19,-9],[27,-13.11],[36,-14.61],[46,-12.97]]),[.069,.559,.818,.061],[warm,pale,skin],Y,.742)
 // Recessed nostril and cartilage roll on the alar wing.
 rib(b,trace([[5.232,-47.666],[9.41,-45.88],[13.28,-45.368],[16.037,-46.07],[17.183,-47.41]],1.45),
      [.16,1.331,1.99,1.44,.124],[0x64231d,0x34141a,0x6d2a23],Y,.69,8,18)
 rib(b,trace([[19,-38],[21.36,-42.16],[20.419,-45.41],[18.04,-47.37]]),
      [.21,1.166,1.39,.31],[skin,warm,deep],X,.621)
 rib(b,trace([[21.874,-46.684],[26.22,-51.39],[29.891,-60.648],[34.56,-68.17],[33.4,-72.746]]),
    [.09,.869,.881,.733,.09],[0x933722,0xa94d37,skin],X,.541)
 rib(b,trace([[6.38,13],[6.293,22.47],[9.32,30.31],[9.82,35.97]],.573),[.832,1.23,.831,.081],[0x772a24,0xb05336,skin],X,.653)
 for(let k=0;k<2;k++){
    const y=40.41+9.49*k
    rib(b,trace([[2,y],[11.021,y+.41],[23,y+1.54],[36.39,y+.25],[44,y+1.41]],.296),
     [.071,.663,.657,.511,.059],[0xc5714d,0xaa573a,skin],Y,.811)
 }
 // Slanted brows: separate lower umbra and interlaced grey tufts.
 const lock=trace([[8.813,13.821],[11.121,13.932],[19.361,15.813],[34.581,20.581],[51.961,24.881],[65.157,27.418],[77.161,32.611]],4.22)
 lock[0][2]-=6.137
 sweep(b,lock,[.32,4.11,6.41,7.681,5.361,2.972,.16],[0x3e2f36,0x534652,0x817b7d,0xb4adb4,ashTip],.654,14,29,Y,.176*d,1)
 for(let k=0;k<5;k++){
    const xl=8.961+k*8.793,h=16.32+k*2.381
    const q=trace([[xl,h-4.21],[xl+9,h-1.73],[xl+17.82,h+3.61],[xl+22.58,h+8.32]],5.88)
    sweep(b,q,[.131,2.14,1.449,.061],[0x433c43,0x645566,0x92868a,0xbcb4a8],.658,8,13,Y,.183*d,.461)
 }
 rib(b,trace([[10,13],[13,19],[18,22],[19.96,28.47]],3.46),[.03,2.41,1.387,.089],[0x443e44,0x55485c,0x92868a,0xbcb4a8],X,.713)
}
const ashTip=0xe1d9bc
function smile(b,lower){
 function edge(x){
    return -70.26+1.19*sin(abs(x)*.182)+4.12*(x/33)**2+.677*x/31
 }
 for(let [dir,part] of [[0,b],[1,b],[-1,lower]]){
    const ink=ramp(dir>0?[0x602025,0xb24634,0xcb6848]:dir<0?[0x81332a,0xcb6451,0x762333]:[0x531d23,0x2a151c])
    part.add(surface(48,7,(u,v)=>{
       const x=(u-.5)*64.91,t=sin(u*PI)**.67
       const y=edge(x)+t*(dir?v*dir*(dir>0?5.613:8.21):lerp(-8.91,.41,v))
       const z=cheek(x,y)+.62+t*(dir?2.86+sin(v*PI)*(dir>0?2.83:3.496)-2.47*v:.947)
       return [x,y,z,u,v,ink(v)]
    },dir<0),WHITE)
 }
}
function ear(b,d){
 const path=[[81.41,16.849,2.317],[92.315,25.46,.331],[101.37,21.3,2.17],[103.941,11.23,3.283],[101.314,-1.123,5.792],
    [95.774,-15.289,8.436],[93.021,-29.228,11.97],[87.896,-37.512,14.111],[82.97,-36.891,15.43],[78.763,-29.411,17.913]]
 const side=p=>p.map(([x,y,z])=>[x*d,y,z])
 b.egg(0xc36747,d*85.6,-5.219,2.315,15.34,32.37,10.74,0,19,-.248,.13*d,-d*.268)
 b.egg(0x893329,d*89.2,-6.816,9.011,8.963,19.284,4.541,0,14,-.227,.19*d,-d*.216)
 sweep(b,side(path),[1.33,3.91,4.22,4.011,3.88,3.21,4.01,5.51,4.98,3.68],[skin,pale,skin,warm],.974,8,29,X)
 rib(b,side([[96.77,14.15,8],[89,10,11.331],[94.288,2.376,12.137],[89.221,-16,15.131],[84.777,-18.86,15.66]]),[.816,2.761,2.31,2.87,1.878],[warm,skin,pale,skin],X)
 rib(b,side([[82,-6,11],[85,-9,14],[86.184,-13.13,16.83]]),[3.19,4.218,2.51],skin,X)
 b.egg(skin,d*86.65,-33.63,12.73,7.482,8.358,5.676,0,12)
 if(d<0){
    b.ring(gilt,d*88.19,-43.4,15.26,10.18,2.167,.119,-.381,0,30,8)
    b.egg(amber,d*87.731,-35.68,19.429,3.647,3.41,2.661,0,9)
    b.egg(jade,d*88.471,-53.48,13.331,4.21,4.721,4.38,0,12)
 }else{
    b.egg(gilt,d*87.631,-35.281,18.267,4.381,4.381,2.961,0,12)
    b.egg(jade,d*87.631,-35.281,20.319,3.163,3.163,1.831,0,10)
 }
}
export function forgePortrait(kit=clothKit(),hair=true){
 const root=group(),jaw=group(root),b=new Batch(),l=new Batch()
 root.name='晏铁 · 苍眉与朱砂火印'
 face(b)
 for(let d of pair){ear(b,d);expression(b,d)}
 smile(b,l)
 const mark=[[0,57.33],[-4.77,45.7],[-3.116,40.51],[-.63,37.734],[2.845,41.741],[.337,45.77],[.04,50.21]]
 sweep(b,mark.map(([x,y])=>[x,y,cheek(x,y)+.71]),[.12,1.812,2.99,2.271,1.881,1.143,.19],[0xdd4525,0xb52b21,0xd74324],.193,7,23,X)
 stamp(root,b,kit.skin,'剑庐掌火人 · 面骨')
 stamp(jaw,l,kit.skin,'下唇')
 const blink=forgeEyes(root,cheek)
 const mane=hair?forgeLocks(root,jaw,cheek,kit,section):null
 function pose(t,lookX=0,lookY=0,talk=0,force=-1,hit=0){
    const shut=max(smooth(cos(1.51*t+.841),.987,.9997),smooth(cos(1.937*t-.743),.996,.9997)*smooth(cos(.689*t+1.6),.34,.847))
    blink(force<0?shut:force,lookX,lookY,.66*hit)
    const speak=(.346+.347*cos(t*17.36)+.311*sin(t*28.48))*talk
    jaw.position.y=-6.96*clamp(speak)
    mane?.pose(t,hit,talk)
 }
 pose(.18)
 return {root,jaw,mane,pose}
}
export function bareFace(){return forgePortrait(clothKit(),false)}
