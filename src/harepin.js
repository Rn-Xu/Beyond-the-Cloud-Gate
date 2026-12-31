import {T,PI,half,tau,sin,cos,abs,sqrt,max,min,pow,clamp,smooth,lerp,vec,col,group,Batch,WHITE,surface} from './base'
import {ramp,pa,side,X,Y} from './carving'
import {pair,weld} from './craft'
import {G,harePoint} from './hareface'
import {volute} from './aovolute'

// Four cupped lobes around a recessed throat, two standing stamens. The
// bloom projects along its own +Z. Yaw and nod set it against a hairpin.
const gold=ramp([0x913516,0xd46120,0xf29a26,0xffc448,0xffd781,0xffe1a0])
export function guiFlower(b,x,y,z,r,spin=0,nod=0,yaw=0,low=false){
 const n=low?5:8,m=low?5:9
 const p=vec(),Q=new T.Quaternion().setFromEuler(new T.Euler(nod,yaw,spin,'YXZ'))
 const at=(a,v,w)=>p.set(a,v,w).multiplyScalar(r).applyQuaternion(Q).add(vec(x,y,z)).toArray()
 for(let i=0;i<4;i++){
    const A=half*i+.036*sin(i+spin)
    b.add(surface(n,m,(u,v)=>{
       const U=u*2-1,ang=A+.031*v
       const d=(.454+.039*cos(i+spin))*U*pow(max(.0001,sin(v*PI))**.396,.898)
       const t=.046+v*(.981+.052*cos(i*2.612+spin*3.14))-.037*G(U,.23)*smooth(v,.437,1)
       const h=.16*v+.293*sin(PI*v*.913)+.092*U*U*v+.037*sin(4*PI*u)*v
       const c=gold(v,.859+.167*U*U+.132*cos(7*u+i*2+1.04))
       return [...at(sin(ang)*t+cos(ang)*d,cos(ang)*t-sin(ang)*d,h),u,v,c]
    }),WHITE)
 }
 b.egg(0xfcb939,...at(0,0,.141),r*.196,r*.196,r*.178,0,low?6:9)
 for(let d of pair){
    const p=at(d*.119,.039,.38)
    b.rod(0xee8f18,at(0,0,.153),p,r*.046,r*.038,0,5)
    b.egg(0xffe49b,...p,r*.094,r*.087,r*.098,0,low?5:7)
 }
}

// Tied slightly to the left. The knot, both loops and the cloth tails
// meet at the same attachment point on the back of the head.
export function tiedSilk(head,kit,small){
 const b=new Batch(),metal=new Batch(),buds=new Batch()
 const edge=ramp([0x633028,0xcc6732,0xd88843,0x84211d,0x9b2820,0xb6412b,0xc95033,0x89251b,0xb65d2f,0xe59951,0x63302a])
 const shape=(a,v,h=0)=>{
    const wave=.018*sin(a*2+.312)+.0052*sin(5*a+.536)
    const knot=G(abs(a)-2.813,.52)
    const y=.213+wave-.026*knot+(.088-.041*knot)*(v-.382)
    const fold=.005*sin(3*PI*v+.592*cos(a*7))+.003*cos(4.767*PI*v+.536*sin(4*a))+.0013*sin(17*a-2.67*v)
    return harePoint(a,y,.0165+.007*sin(PI*v)+h+fold-.016*G(abs(v-.5)-.5,.039))
 }
 const n=small?71:103
 b.add(weld(surface(n,22,(u,v)=>{
    const a=(u-.5)*tau
    const c=edge(v,.967+.115*sin(a*3+6.227*v)+.072*cos(a*7-6*v))
    return [...shape(a,v),u,v,c]
 }),n),WHITE)
 for(let d of pair){
    const v=d<0?.133:.87
    const line=Array.from({length:n+1},(_,k)=>shape(tau*(k/n-.5),v,.0027))
    b.tube(0xf3bb73,line,.0028,n+23,5)
    for(let k=0;k<(small?26:43);k++){
       const q=tau/(small?26:43),a=q*k
       b.rod(0xffdb9c,shape(a,v-d*.063,.0008),shape(a+q*.478,v-d*.063,.0008),.00131,.00128,0,4)
    }
 }
 // Water-cut jade on a chased setting above the brow.
 const [x,y,z]=shape(0,.458,.005)
 metal.egg(0x712f1d,x,y,z-.004,.056,.053,.027,0,small?15:22,-.219,0,0)
 metal.ring(0xf4b362,x,y+.004,z+.012,.044,.0066,-.357,.012,0,34,8)
 metal.egg(0x209179,x,y+.004,z+.013,.041,.04,.019,0,small?17:27,-.357)
 metal.egg(0xffdb8c,x,y+.015,z+.031,.009,.009,.004,0,11)
 for(let d of pair){
    const p=side([[.001,.001,.031],[.018,-.008,.03],[.029,-.003,.026],[.032,.017,.024],[.023,.022,.024],[.018,.011,.027]],d)
    volute(metal,p.map(([a,b,c])=>[x+a,y+b,z+c]),[.003,.003,.0027,.0024,.002,0],[0xd27a28,0xfcd084,0xe98a38],{n:6,m:18})
    metal.egg(0xe49042,...shape(d*.153,.498,.005),.008,.009,.009,0,9)
 }
 const stalk=shape(-.757,.291,.002)
 const budsAt=[[stalk,0],[[stalk[0]-.035,stalk[1]+.053,stalk[2]+.004],.056],[[stalk[0]-.074,stalk[1]+.108,stalk[2]-.017],.049],[[stalk[0]-.091,stalk[1]+.157,stalk[2]-.038],.035]]
 volute(metal,budsAt.map(([p])=>p),[.008,.008,.005,.003],[0x4d3c23,0xb27b2e,0x878435],{guide:X,n:9,m:16})
 for(let i=1;i<4;i++){
    let [p,r]=budsAt[i]
    guiFlower(buds,...p,r,i*.672,-.152-.076*i,-.612,small)
    const [x,y,z]=p
    let d=i%2?-1:1
    volute(buds,[[x,y,z],[x+d*.053,y+.019,z+.006],[x+d*.079,y+.054,z-.032],[x+d*.073,y+.067,z-.034]],[.001,.015,.012,.0001],[0x4e4823,0x778946,0xa29e4a],{guide:Y,n:8,m:11,crush:.312,flute:.073,twist:.871*d})
 }
 let hook=shape(-2.812,.516,.014)
 const knot=group(head,...hook)
 // The crown folds into two loops. Rolls in the silk catch light,
 // especially where a loop reverses its direction back into the knot.
 const dye=ramp([0x751d1c,0xb73223,0xd35133,0xa32a22,0x811d1d,0xa73124])
 const loops=new Batch()
 const tails=[]
 for(let d of pair){
    const bend=d>0?.03:-.019
    const line=side([[0,.01,0],[.078,.046+bend,-.022],[.153,.074+bend,-.042],[.181,.036+bend,-.054],[.153,.016+bend,-.081],[.098,.021,-.1],[.062,-.008,-.081],[0,.011,-.029]],d)
    const tie=volute(loops,line,[.022,.03,.043,.043,.039,.034,.028,.019],dye,{guide:Y,n:small?14:19,m:small?27:45,crush:.312,twist:.742*d,grain:.65,flute:.113})
    if(!small)for(let sign of [0,.5]){
       const line=Array.from({length:36},(_,i)=>tie(sign,i/35))
       loops.tube(0xe38947,line,.0028,36,5)
    }
    const tab=group(knot,-.003,-.007,-.023)
    const silk=new Batch()
    const coords=(u,v)=>{
       const q=u*2-1
       const x=d*(.143*v+.123*sin(v*2.356))-.068*v+.019*sin(9.3*v)*d
       const y=-.461*v+.046*sin(4.56*v)+d*.039*v
       const z=-.153*sin(v*2.615)-.101*v+.027*sin(8.654*v)-.045*d*v
       const w=.031+.026*sin(v*3.89)+.021*v,a=-.68*d+.942*sin(3.196*v+d)
       const fold=.014*cos(q*3.118-3.57*v)+.008*sin(1.536*q+v*2.398)
       return [x+cos(a)*q*w,y-d*.034*q-.021*abs(q)*v**12,z+sin(a)*q*w+fold]
    }
    silk.add(surface(12,small?29:42,(u,v)=>{
       const gold=v>.88&&v<.945
       const c=gold?col(0xdc8d40):dye(v,.873+.23*sin(u*7-4*v))
       c.lerp(col(0xf9a95c),u<.02||u>.98?.86:0)
       return [...coords(u,v),u,v,c]
    }),WHITE)
    for(let u of [0,1])silk.tube(0xd77238,Array.from({length:22},(_,j)=>coords(u,j/21)),.0027,26,6)
    silk.draw(tab,kit.cloth).name='团雪 · 缎带'
    tails.push(tab)
 }
 const loop=volute(loops,[[0,-.051,-.023],[0,-.024,-.028],[0,.019,-.041],[.016,.052,-.024],[.019,.038,-.002]],[.029,.041,.045,.036,.031],dye,{guide:X,n:22,m:16,flute:.113,grain:.472,twist:.358})
 loops.draw(knot,kit.cloth).name='团雪 · 缎结'
 const band=b.draw(head,kit.cloth);band.name='团雪 · 护额'
 const setting=metal.draw(head,kit.metal);setting.name='团雪 · 月华'
 buds.draw(head,kit.cloth).name='团雪 · 发间桂'
 const wind=(t,hit,lift)=>{
    for(let i=0;i<2;i++){
       tails[i].rotation.x=.016+.061*sin(2.23*t+i)+.24*hit-.012*lift
       tails[i].rotation.y=.213*sin(2.618*t+1.913*i)+.144*hit
       tails[i].rotation.z=.066*sin(2.763*t+2.33*i)+.047*lift*(i?1:-1)
    }
 }
 return {knot,band,tails,setting,wind}
}
