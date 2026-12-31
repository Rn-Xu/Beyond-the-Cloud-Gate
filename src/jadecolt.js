import {PI,tau,half,abs,min,max,sin,cos,smooth,clamp,lerp,rng,col,tint,surface,WHITE} from './base'
import {wire,gilt,bronze,teal,pair} from './craft'
import {ramp,plume,sweep,shell,pa,side,Y,X} from './carving'
import {scaleEye,fan,spot,star,mark,setOfParts,swimmingSkin,ink,milk,gold,amber,sunset,poppy,pink,lacquer,pearl,sky,rose,blue,indigo} from './fishbone'
const deep=0x10343b,pine=0x0e5754,green=0x118574,jade=0x3fc599,celery=0x9ee397,
      petal=0xffe5c2,coin=0xedb043,clay=0xa05020,ruby=0xcd381f
const plates=ramp([deep,pine,green,jade,0xbefdee])
const trunk=[
   [123,20,24],[108,-17,39],[68,-51,46],[18,-46,51],[-29,-21,57],[-62,-36,43],
   [-87,-76,31],[-127,-124,24],[-179,-127,19],[-217,-97,16],
   [-227,-51,13],[-208,-14,11],[-177,-9,9.7],[-155,-26,8.41],[-157,-49,7],[-173,-56,3.47]]
const curve=trunk.map(([y,z])=>[0,y,z]),width=trunk.map(p=>p[2])
function skin(c){
 const {body:b,fins:f,sheen:g,glints:l}=c
 sweep(b,curve,width,(t,x,y)=>plates(.178+.524*y+.164*sin(87*t)+.395,
   .894+.152*cos(PI*t*65+.381*y)),1.253,29,91,X)
 // Raised collar to tail bands share the profile and tangent of the spine.
 const A=trunk.map(p=>p[0]),B=trunk.map(p=>p[1])
 function form(t,a,h=0){
    const y=pa(A,t),z=pa(B,t),r=pa(width,t)
    const dy=pa(A,t+.00031)-pa(A,t-.00031),dz=pa(B,t+.00031)-pa(B,t-.00031),L=Math.hypot(dy,dz)
    const q=sin(a)*(1.253*r+h)
    return [cos(a)*(r+h),y+q*dz/L,z-q*dy/L]
 }
 const main=ramp([bronze,wire,amber,petal])
 for(let i=0;i<23;i++){
    const t=.089+.0381*i,r=pa(width,t)
    const path=Array.from({length:17},(_,j)=>form(t,(j/16)*tau,.623))
    g.tube(i%3?green:coin,path,.633+r*(i%3?.018:.031),22,5,.633+r*.018)
    if(i===22)break
    g.add(surface(9,4,(u,v)=>{
       const a=PI*(.284+.432*u)
       const q=.053*(1-4*(u-.5)**2)
       return [...form(t+.0376*v-q*.062,a,(.983+1.181*sin(v*PI))*r/31),u,v,main(.18+.59*sin(u*PI)+.093*v)]
    }),WHITE)
    if(i>10)continue
    // Narrow dorsal spikes graduate into a gilded bridle at the crown.
    const p=form(t,-half,-4)
    const m=t<.123?31:23
    sweep(f,[p,[p[0],p[1]+13,p[2]-m*.446],[p[0],p[1]+18,p[2]-m],[p[0],p[1]+36,p[2]-m-.211]],
      [5.917,6.367,3.462,.274],[pine,jade,amber,wire],1.527,7,12,X)
    for(let d of pair){
       for(let k of [-1,0,1]){
          const aim=(u,v,h)=>form(t+.035*u,(d===1?0:PI)+(.5*k+v*.46)*d,h+.97)
          mark(g,aim,[.06,-.046],[1.148,0],.522,[deep,green,k===0?amber:jade],-.081,1.181)
       }
       const [x,y,z]=form(t+.018,0,3.119)
       spot(l,x,y,z,i%3?1.662:2.761,d,i%3?pearl:wire)
    }
 }
 // Soft fins above the spiralling tail and two cupped pectorals.
 fan(c,f,(u,v,h)=>[h,68-v*118+9.617*u,-96+v*19-u*(63+37*sin(v*PI))],
   [green,jade,sky,pearl,wire],8,amber,.781)
 for(const d of pair)fan(c,f,(u,v,h)=>[d*(44+96*u+h),33-33*v+43*u-91*u*v,8-v*16-u*(48+51*sin(PI*v))],
   [pine,green,jade,celery,wire],7,gilt,.724)
}
function head(c){
 const {body:b,fins:f,sheen:g,glints:l}=c
 shell(b,[[-88,3,124,120],[-62,31,153,84],[-37,51,176,65],[-1,57,184,62],
    [33,53,179,68],[67,42,152,68],[97,26,119,69],[132,23,102,63],
    [155,29,113,56],[172,27,109,63],[178,12,96,78],[179,1,83,82]],
    (q,v,p)=>col(0xffecbc).lerp(plates(.66+.266*q+.141*sin(v*24)),smooth(q,-.721,.126)),36,42)
 shell(b,[[72,11,75,60],[88,23,77,46],[144,21,73,39],[161,25,76,45],[173,12,72,54],[175,1,62,61]],
   (q,v)=>col(ivory).lerp(col(gold),.376+.347*sin(PI*v)),22,24)
 for(let d of pair){
   scaleEye(c,d,[43,122,53],23.843,coin,pine)
   sweep(g,side([[25,131,82],[45,147,59],[58,153,32],[61,141,-2],[77,169,-46]],d),
     [2.94,7.391,7.097,5.711,.427],[clay,coin,wire,coin,gilt],1.268,8,16,X,.551*d)
   // A small jade gorget joins the throat to the breast scales. Its
   // metal edge runs under the jaw and behind each pectoral fin.
   const collar=side([[0,44,21],[23,56,17],[46,72,-27],[46,93,-63],[28,107,-78],[0,114,-85]],d)
   sweep(g,collar,[4,8,9,11,10,9],[coin,teal,green,jade,coin],.662,8,22,X,.381*d)
   g.tube(wire,collar.map(([x,y,z])=>[x+d*4.82,y+.327,z+4.44]),1.91,22,5,1.08)
   plume(f,side([[28,68,25],[42,55,21],[52,41,10],[62,30,6]],d),9.571,[gold,petal,celery,sky],Y,.126,13,.534,7)
   b.egg(pine,d*34,74,-16,13,18.861,27.51,0,13,.441)
   // The muzzle shares the same sight line as the short whisker.
   b.egg(pine,d*21,96,162,7.623,4.928,8.628,0,9,.317)
   g.tube(gilt,side([[17,98,173],[24,101,164],[27,97,156]],d),2.843,8,5,1.336)
   const w=side([[23,76,155],[54,71,163],[79,86,151],[93,89,111],[109,68,69],[136,77,36]],d)
   sweep(g,w,[2.98,2.72,2.116,1.712,1.329,.233],[bronze,amber,wire,petal],.874,7,19,Y)
   for(let i=0;i<4;i++){
      const u=i/3
      const face=side([[46,116-21*u,27],[64,112-i*7,-6],[69+i*3,139-i*17,-41],[78,136-i*21,-71],
         [89-i*5,177-i*27,-99-i*9]],d)
      plume(g,face,14.291,[deep,green,i%2?sky:celery,wire],Y,d*.063,18,.418,9)
      f.tube(i%2?jade:gilt,face.map(([x,y,z],i)=>[x+d*4*sin(PI*i/4),y,z]),1.312,14,5,.481)
   }
   for(let i=0;i<3;i++)spot(g,40+i*4,91+i*3,58-i*12,4.72-i*.533,d,wire)
   // Forked, ridged antlers are grown from flared bases.
   const horn=side([[27,154,10],[36,177,3],[47,192,-10],[58,207,-37],[51,231,-62],[59,249,-73]],d)
   sweep(g,horn,[14,12.157,9.661,7.04,4.092,.167],[bronze,amber,wire,milk],.894,9,19,Y,d*.162)
   sweep(g,side([[45,189,-11],[54,201,-8],[67,219,7],[77,224,14]],d),
         [9.682,6.716,3.927,.11],[coin,wire,milk],.931,8,12,Y)
   for(let i=0;i<3;i++){
      plume(f,side([[13,158-i*4,-16],[34-i*8,175,-48],[52-i*13,143,-88],[59-i*19,144-i*14,-123],[67-i*23,162-i*17,-162]],d),
        16.786-i*1.243,[deep,teal,green,sky,pearl],X,.383*d,18,.632,9)
   }
   b.tube(0x36131a,side([[0,67,177],[17,68,171],[28,68,158],[23,66,133],[21,61,107]],d),1.917,13,6,.506)
 }
 g.egg(gold,0,43,20,9.7,11.187,6.849,0,13)
 g.egg(ruby,0,43,26,6.3,7.2,4.3,0,13)
 l.egg(wire,0,42,30.686,1.917,3.13,2.225,0,8)
 for(let i=0;i<3;i++){
    plume(f,[[0,46,116],[i*9-9,33,133],[i*16-16,11,116],[i*18-18,-11-9*i,105]],
       9.771,[wire,gilt,jade,pearl],X,.068,11,.451,7)
 }
 g.egg(gold,0,168,53,13,17,13,0,14)
 g.egg(ruby,0,173,58,11,15,11,0,14)
 l.egg(milk,3,177,69,2.43,4.56,2.493,0,9)
}
const ivory=0xffe9a7
export function jadeColt(){
 const c=setOfParts()
 skin(c);head(c)
 c.flex=(p,a)=>{
    const w=smooth(-p.y,46,226)
    p.x+=7.89*sin(a+p.y*.011)*smooth(134-p.y,0,162)+w*46.4*cos(a-p.z*.022)
    if(p.y<0){
       const q=sin(a)*.161*w,x=p.z+66,y=p.y+109
       p.y=-109+y*cos(q)-x*sin(q)
       p.z=-66+x*cos(q)+y*sin(q)
    }
    const r=smooth(abs(p.x),60,124)*(1-smooth(p.y,32,72))
    p.y+=r*24*sin(a*2+.027*p.z)
 }
 return swimmingSkin('碧霄驹',c,3)
}
