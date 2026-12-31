// Xiaoman is a fired guardian. Empty eye sockets carry separate glass
// inserts. Each eyelid, forepaw and ear can move without bending the face.
import {T,PI,half,tau,sin,cos,abs,atan2,hypot,exp,min,max,sqrt,lerp,clamp,damp,smooth,vec,group,mesh,lit,flat,col,Batch,WHITE} from './base'
import {sweep,shell,side,plume,X,Y} from './carving'
import {gilt,wire,bronze,teal,turn,pair,malachite,leafRelief} from './craft'
const white=0xfff2cd,ivory=0xfcdfa6,jade=0x258c88,cyan=0x63d2b9,ink=0x172631,
  ash=0x51505a,rose=0xe18a73,peach=0xf1ad8a,lacquer=0xa72a20,red=0xe93a24,gold=[bronze,wire,gilt,wire]
const cloud=[0x1c4051,teal,jade,cyan,0xcde7c1]
function face(parent,m,crystal){
 const b=new Batch(),head=group(parent,0,.481,.039)
 const cream=col(white),honey=col(ivory)
 shell(b,[[-.244,.007,.02,.008],[-.198,.145,.151,-.123],[-.105,.23,.213,-.177],[.02,.248,.227,-.181],[.139,.208,.182,-.166],[.192,.15,.134,-.134],[.218,.084,.075,-.091],[.225,.0001,-.009,-.009]],
   (q,v,p)=>cream.clone().lerp(honey,.133+.26*(1-q)),40,25,
   (x,y,z,p,q,v)=>{
      // A brow ridge and full cheeks are continuous with the skull.
      const d=(abs(x)-.104)**2+(y-.012)**2
      return [x*(1+.119*exp(-((y+.061)**2)/.0024)),y,z-.032*exp(-d/.0027)*smooth(v,.277,.86)]
   })
 const ears=[],eyes=[]
 for(const d of pair){
    const e=group(head,d*.18,.139,-.027),bud=new Batch()
    const fan=side([[0,-.029,0],[.043,.053,-.01],[.09,.097,-.011],[.139,.139,-.029],[.153,.189,-.044]],d)
    sweep(bud,fan,[.032,.081,.078,.053,.006],cloud,.426,14,16,[d,-.81,0])
    sweep(bud,fan.map(([x,y,z],i)=>[x*.94,y*.933,z+.021*(i<4?1:.1)]),[.021,.056,.051,.026,.001],[lacquer,rose,peach,wire],.417,13,16,[d,-.81,0])
    bud.egg(gilt,.128*d,.094,.012,.028,.028,.019,0,9)
    bud.ring(gilt,.137*d,.054,.016,.036,.006,0,0,0,17,6)
    bud.egg(red,.137*d,.018,.018,.015,.019,.013,0,9)
    bud.draw(e,m);ears.push(e)
    const eye=group(head,.111*d,.005,.194),glass=new Batch()
    eye.rotation.y=d*.428
    glass.egg(ink,0,0,.002,.059,.068,.021,0,22)
    glass.egg(0xba6a26,0,-.002,.011,.048,.059,.02,0,20)
    glass.egg(gilt,0,-.019,.018,.041,.04,.013,0,17)
    glass.egg(0x0a1522,-.004*d,.003,.021,.033,.047,.013,0,20)
    glass.egg(0xfffcec,-.011,.024,.033,.012,.015,.007,0,12)
    glass.egg(0xffedc8,.016,-.013,.033,.005,.006,.004,0,8)
    glass.draw(eye,crystal);eyes.push(eye)
    const brow=side([[.048,.078,.204],[.077,.111,.206],[.122,.115,.189],[.171,.103,.146],[.213,.147,.068]],d)
    sweep(b,brow,[.007,.022,.024,.017,.001],cloud,.813,9,17,Y)
    sweep(b,brow.map(([x,y,z])=>[x,y+.017,z]),[.001,.004,.004,.002,.001],gold,.876,6,12,Y)
    b.egg(rose,d*.167,-.064,.171,.039,.017,.009,0,12,0,d*.688,d*.193)
    for(let i=0;i<3;i++){
       b.egg(0xb0463b,d*(.165+.018*(i-1)),-.064+.004*(i%2),.179-.011*(i-1),.002,.006,.003,0,6,0,d*.617,-.236*d)
    }
    // A pair of swept antlers with rounded glaze at their growing tips.
    sweep(b,side([[.066,.174,-.044],[.099,.252,-.059],[.11,.293,-.078],[.088,.341,-.104],[.067,.355,-.083]],d),[.049,.042,.031,.02,.004],gold,.958,12,21,X)
    sweep(b,side([[.107,.288,-.073],[.143,.305,-.054],[.159,.346,-.044]],d),[.024,.018,.001],[gilt,wire],.96,9,12,X)
    b.egg(white,d*.041,-.065,.212,.066,.049,.046,0,18)
    const lip=side([[0,-.057,.259],[.016,-.083,.258],[.046,-.092,.251],[.075,-.078,.249]],d)
    sweep(b,lip,[.003,.004,.004,.001],0x763728,1,5,11,Y)
    for(let k=0;k<3;k++)b.egg(0xb67548,d*(.042+.012*k),-.069+.007*(k%2),.259-.002*k,.003,.003,.003,0,6)
    // Rolled tufts on the cheek and on the neck.
    for(let k=0;k<4;k++){
       const ax=.213-.012*k,h=.08-.071*k,z=.049-.049*k
       const curl=side([[ax-.024,h-.058,z-.044],[ax+.074,h-.024,z-.062],[ax+.081,h+.048,z-.034],[ax+.014,h+.068,z+.021],[ax-.014,h+.008,z+.084],[ax+.021,h-.011,z+.1],[ax+.043,h+.017,z+.093],[ax+.023,h+.028,z+.081]],d)
       sweep(b,curl,[.035,.059,.056,.046,.044,.035,.019,.004],cloud,.936,11,22,Y)
       const trim=curl.slice(1,7).map(([x,y,z],i)=>[x+.008*d,y+.001,z+[.054,.049,.043,.044,.033,.017][i]])
       sweep(b,trim,[.001,.0045,.005,.004,.003,.001],gold,.93,6,15,Y)
    }
 }
 b.egg(white,0,-.022,.211,.031,.044,.021,0,16)
 b.egg(0x592527,0,-.033,.248,.039,.024,.024,0,17)
 b.egg(rose,-.006,-.027,.263,.021,.008,.011,0,11)
 b.egg(0x7f3127,0,-.094,.217,.036,.036,.028,0,14)
 b.egg(rose,0,-.111,.229,.027,.027,.02,0,14)
 // A carved cloud curl around the stone in the forehead.
 for(let d of pair)sweep(b,side([[0,.089,.213],[.031,.125,.203],[.047,.169,.161],[.021,.207,.093],[0,.224,.076]],d),
     [.002,.011,.017,.017,.001],gold,.793,9,18,X)
 b.egg(jade,0,.141,.192,.025,.043,.023,0,14,-.613)
 plume(b,[[0,.171,.041],[0,.246,.08],[0,.292,.022],[0,.278,-.05],[0,.232,-.068],[0,.246,-.031]],.059,cloud,X,0,28,.862,12)
 b.draw(head,m)
 return {head,eyes,ears}
}
export function potter(w,table){
 const root=group(table,-1.058,.003,-.042)
 root.name='小满 · 窑灵'
 const m=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:61,specular:0x685751})
 const crystal=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:106,specular:0xbcbcb2})
 const {head,ears,eyes}=face(root,m,crystal)
 const b=new Batch(),arms=[]
 b.egg(jade,0,.206,-.028,.217,.233,.218,0,21)
 b.egg(white,0,.177,.069,.184,.177,.139,0,20)
 b.ring(lacquer,0,.326,.012,.184,.042,half,0,.083,31,10)
 for(let i=0;i<21;i++){
    const a=i*tau/21
    b.egg(i%3?red:gilt,.19*sin(a),.323+.022*cos(a),.19*cos(a),.039,.039,.039,0,9)
 }
 b.ring(gilt,0,.286,.238,.032,.009,0,half,0,21,6)
 b.egg(gilt,0,.233,.239,.058,.057,.052,0,20)
 b.ring(wire,0,.222,.239,.057,.006,half,0,0,23,7)
 b.egg(ink,0,.197,.279,.009,.01,.006,0,10)
 b.egg(wire,0,.253,.288,.016,.024,.006,0,12)
 b.tube(0x543023,[[-.027,.198,.269],[0,.193,.279],[.027,.198,.269]],.004,11,5)
 for(const d of pair){
   const paw=group(root,d*.158,.279,.084),clay=new Batch()
   sweep(clay,[[.007*d,.027,-.02],[.022*d,-.031,.032],[.037*d,-.08,.077],[.022*d,-.137,.097]],[.063,.069,.065,.048],[jade,cyan,white,ivory],1,11,12,X)
   clay.ring(gilt,.03*d,-.107,.091,.056,.011,half-.211,0,0,18,6)
   clay.egg(white,.024*d,-.146,.103,.058,.069,.061,0,12)
   for(let i=0;i<3;i++)clay.egg(white,.024*d+.026*(i-1),-.169,.151,.017,.025,.019,0,9)
   clay.draw(paw,m);arms.push(paw)
   b.egg(teal,.139*d,.077,-.029,.103,.094,.146,0,13)
   b.egg(white,.154*d,.054,.083,.099,.054,.104,0,14)
   for(let i=0;i<3;i++)b.egg(white,.157*d+.041*(i-1),.039,.154,.032,.036,.043,0,10)
 }
 b.draw(root,m)
 const plumeRoot=group(root,0,.124,-.171),tail=new Batch()
 sweep(tail,[[0,0,.0],[-.113,.064,-.056],[-.223,.102,-.072],[-.314,.231,-.061],[-.361,.376,-.031],[-.329,.418,-.012]], [.026,.034,.042,.036,.028,.006],[teal,jade,cyan],1,10,21,Y)
 plume(tail,[[-.348,.352,-.032],[-.327,.451,-.034],[-.362,.525,-.068],[-.417,.561,-.07]],.059,gold,X,0,14,.928,10)
 tail.draw(plumeRoot,m)
 const mat=flat(0x341513,{transparent:true,opacity:.54,depthWrite:false,map:w.maps.glow})
 const shade=mesh(root,new T.PlaneGeometry(.882,.727),mat,0,.004,0);shade.rotation.x=-half
 const target=vec()
 let tick=-100
 function animate(t,pos,r){
    const dt=clamp(t-tick,0,.177);tick=t
    root.worldToLocal(target.copy(pos))
    const seen=target.z>-.371&&target.lengthSq()<31
    const hi=r?.elapsed('talk-potter')??100,firing=r?.elapsed('wheel')??100
    const hello=smooth(hi,0,.304)*(1-smooth(hi,2.313,2.85)),throwing=smooth(firing,0,.414)*(1-smooth(firing,2.162,2.9))
    const yaw=seen?clamp(atan2(target.x,target.z),-.935,.935):.45*sin(t*.773)
    const pitch=seen?clamp(atan2(target.y-.483,hypot(target.x,target.z)),-.27,.417):.083
    head.rotation.y=damp(head.rotation.y,lerp(yaw,.966,throwing),5.7,dt)
    head.rotation.x=damp(head.rotation.x,lerp(-pitch,.148,throwing),5.42,dt)+.015*hello*sin(t*7)
    head.rotation.z=.04*sin(2.115*t)+.133*hello+.144*throwing
    head.position.y=.476+.009*sin(t*2.536)+hello*.012*sin(hi*12)
    const blink=clamp((abs((t+1.141)%4.426-2.253)-.021)/.086,.064,1)
    for(let k=0;k<2;k++){
       const side=k?1:-1
       eyes[k].scale.y=blink
       ears[k].rotation.z=side*(.102*sin(4.157*t+k)+.23*throwing)
       arms[k].rotation.x=-.161+.046*cos(3*t)+throwing*(.419+.373*sin(12*t+k*PI))
       if(k===0)arms[k].rotation.z=-hello*1.727
       else arms[k].rotation.z=hello*.433
    }
    plumeRoot.rotation.z=.156*sin(4.2*t)+.194*hello*sin(8.142*t)
 }
 return {root,head,eyes,ears,animate}
}
