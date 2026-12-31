// A fitted apothecary cabinet. Labels are UV islands on one calligraphy sheet,
// one moving label lives on the drawer so the ink follows its face precisely.
import {T,PI,tau,sin,cos,abs,min,max,clamp,smooth,rng,surface,canvasMap,lit,group,Batch,WOOD,WHITE} from './base'
import {turn,gilt,wire,teal,bronze,malachite,pair,fine,flourish} from './craft'
import {movingPart} from './joinery'
import {bookcase} from './studio'
import {point} from './interest'

const plants=['赤芝','白萼','青黛','紫苏','沉香','月见草','乌梅','苔露','流萤','栀子','山茶','木樨','兰叶','银杏','雪莲','桂枝','菖蒲','桔梗','春笋','金银花','松针','浮萍','山楂','桃花','玉竹']
function inscriptions(){
 const rnd=rng(54542),step=320,h=128
 const map=canvasMap(step*5,h*5,c=>{
   c.textAlign='center';c.textBaseline='middle'
   for(let i=0;i<25;i++){
     c.save();c.translate(i%5*step,Math.floor(i/5)*h)
     c.fillStyle=i===5?'#fbcf69':'#f2d599';c.fillRect(0,0,step,h)
     for(let k=0;k<340;k++){
       c.fillStyle=k%2?'#723b2117':'#fff5d844'
       c.fillRect(rnd(0,320),rnd(0,128),rnd(.4,5.5),rnd(1,2.7))
     }
     c.lineWidth=4;c.strokeStyle='#843620';c.strokeRect(9,9,302,110)
     c.strokeStyle='#af7742';c.lineWidth=1.7;c.strokeRect(15,15,290,98)
     c.fillStyle='#351812';c.font='bold 78px STKaiti,KaiTi,serif'
     c.fillText(plants[i],150,68,221)
     c.fillStyle='#aa261b';c.fillRect(262,72,27,27)
     c.font='23px KaiTi,serif';c.fillStyle='#ffe7ae';c.fillText('木',276,88)
     c.restore()
   }
 })
 map.anisotropy=4
 return lit(WHITE,{map})
}
function basket(b){
 const rnd=rng(457)
 // Bamboo tray, bound rim, over-under weaving and a small glazed bowl.
 b.box(0x6d3822,0,.103,.083,.638,.027,.263,WOOD)
 for(let i=-13;i<=13;i++)b.box(i%2?0xddab5e:0xffcf87,i*.0226,.118,.083,.018,.008,.244,WOOD)
 for(let i=-4;i<=4;i++)b.box(0xe2a148,0,.122,.083+i*.024,.601,.004,.006)
 for(let d of pair){
    b.box(0xb27736,0,.123,.083+d*.127,.644,.046,.013)
    b.box(gilt,0,.146,.083+d*.127,.645,.006,.014)
    b.box(0xc98f47,d*.316,.123,.082,.012,.046,.258)
    b.box(wire,d*.315,.146,.082,.013,.007,.257)
 }
 b.box(0x9c542c,-.031,.141,.08,.013,.037,.234)
 b.frame(.131,.125,.083,0,()=>{
   turn(b,0,0,0,[[0,.062,0x145363],[.009,.079,gilt],[.038,.103,0x378a81],[.052,.106,wire],[.061,.104,teal],[.061,.099,0xaff7e7],[.013,.072,0x122431],[.012,0,0x122431]],19)
   b.egg(0x553122,0,.046,0,.098,.026,.098,0,10)
 })
 // Two folded paper parcels bound with cotton and a seal over the knot.
 for(let i=0;i<2;i++){
    b.frame(-.177,.162+i*.078,.104,i?.114:-.074,()=>{
      b.box(i?0xe2b264:0xb77d36,0,0,0,.211,.072,.142)
      for(let d of pair){
        b.box(0x8c4a24,d*.101,.006,0,.016,.052,.139,0,0,0,d*-.113)
        b.box(0xffdf97,0,.038,d*.046,.216,.005,.009)
        b.box(0xffe5b7,d*.046,.038,0,.009,.006,.147)
      }
      b.box(0xa42719,-.046,.042,.044,.032,.005,.033,0,0,.343)
    })
 }
 // A small bunch of the same star-shaped flowers that grow on the bank.
 b.egg(0x654426,.129,.19,.086,.094,.029,.093,0,12)
 for(let i=0;i<12;i++){
    const a=i*2.39996,r=.124*Math.sqrt((i+.5)/12)
    const x=.131+r*cos(a),z=.091+r*sin(a)*.694,y=rnd(.239,.292)
    b.rod(0x53724b,[.117,.189,.067],[x,y,z],.006,.003,0,5)
    b.egg(i%2?0x588950:0x84a948,x,y-.028,z,.021,.053,.008,0,7,.44,a,-1.194)
    for(let k=0;k<5;k++){
      const u=a+k*tau/5
      b.egg(k%2?0xffc9e1:0xffe6da,x+sin(u)*.017,y,z+cos(u)*.017,.011,.008,.021,0,6,.357,u,0)
    }
    b.egg(0xffb745,x,y+.006,z,.011,.008,.011,0,7)
 }
}

export function dispensary(s,x,y,z){
 const {b,p,w}=s,labels=new Batch(),ink=new Batch(),type=inscriptions()
 const W=4.237,H=2.41,D=.541,slot=5,holder=group(p,x,y,z)
 holder.rotation.y=PI
 const extra=new Batch(),flowers=new Batch()
 let drawer
 b.frame(x,y,z,PI,()=>bookcase(b,W,H,D,612,(i,j,k,X,Y,u,v)=>{
    const active=k===slot,f=active?extra:b,d=active?ink:labels,Z=D*.5+.018
    if(active)drawer=[X,Y,u,v]
    f.frame(active?0:X,active?0:Y,0,0,()=>{
       if(active){
         f.box(0x9d4d23,0,.011,.047,u-.102,.025,D-.143,WOOD)
         f.box(0x84421a,0,.135,-.145,u-.104,.232,.025,WOOD)
         for(let q of pair)f.box(0xb7753b,q*(u*.5-.064),.131,.044,.029,.255,D-.144,WOOD)
         basket(flowers)
       }else f.box(0x54241b,0,.183,-.017,u-.104,v-.09,D-.092,WOOD)
       f.box(k%3?0x9d4126:0x8a3a26,0,.18,Z-.032,u-.093,v-.078,.06,WOOD)
       fine(f,g=>{
         g.box(0x54231a,0,.184,Z,u-.164,.303,.019,WOOD)
         g.box(0x944729,0,.184,Z+.013,u-.201,.272,.013,WOOD)
         g.box(active?teal:bronze,0,.253,Z+.028,.291,.129,.023)
         for(let q of pair){
           g.box(gilt,q*(u/2-.084),.181,Z+.011,.012,.313,.011)
           for(let r of pair){
              g.box(bronze,q*.31,.181+r*.129,Z+.024,.052,.052,.015,0,0,0,.785)
              g.egg(wire,q*.31,.181+r*.129,Z+.032,.013,.013,.008,0,6)
           }
           if(active)flourish(g,(a,h,u)=>[q*(.172+a*.139),.171+h*.182,Z+.033+u],.009)
         }
         g.rod(0x422119,[0,.145,Z+.022],[0,.145,Z+.052],.057,.034,0,10)
         g.rod(gilt,[0,.145,Z+.053],[0,.145,Z+.083],.028,.031,0,8)
         g.ring(gilt,0,.093,Z+.087,.052,.009,.063,0,0,18,6)
         g.egg(active?0x69ddc4:wire,0,.143,Z+.094,.022,.022,.011,0,7)
       })
    })
    d.add(surface(1,1,(a,h)=>[(active?0:X)+(a-.5)*.268,(active?0:Y)+.253+(h-.5)*.105,Z+.041,
       (i+.003+.994*a)/5,1-(j+.997-.994*h)/5]),WHITE)
 }))
 const [X,Y,u,v]=drawer,xw=x-X,zw=z+s.data.z
 const tags=labels.draw(holder,type)
 const moving=movingPart(s,extra,xw,y+Y,z,(u-.093)/2,v-.078,D/2,[0,-.326],(pos,r)=>{
    if(!r?.has('drawer'))return 0
    const age=r.elapsed('drawer'),motion=smooth(age,.041,.604)*(1-smooth(age,2.3,3.02))
    if(abs(pos.x-xw)>.719)return motion
    return min(motion,clamp((zw-pos.z-.624)/.326))
 },'月见草 · 抽屉')
 moving.o.rotation.y=PI
 const sign=ink.draw(moving.o,type),pouch=flowers.draw(moving.o,w.pal.arch)
 pouch.name='灵草 · 折纸药包'
 const arms=new Batch(),bars=[]
 for(let d of pair){

   arms.box(0x804423,0,.038,.081+d*.079,.523,.027,.037,WOOD)
   arms.box(0xffbc64,0,.052,.081+d*.079,.511,.005,.018)
   for(let side of pair){
     const arm=new Batch()
     arm.box(0xbd7437,0,0,0,.016,.32,.012)
     arm.box(0xffcc75,0,0,d*.006,.006,.308,.004)
     for(let m of [-1,0,1])arm.egg(teal,0,m*.16,.0,.014,.014,.01,0,8)
     const o=arm.draw(moving.o,w.pal.arch)
     o.position.z=.081+d*.079+side*.008
     bars.push({o,side})
   }
 }
 arms.draw(moving.o,w.pal.arch)
 w.actors.push(({t})=>{
   const dt=w.realm?.elapsed('drawer')??19
   const lift=smooth(dt,.388,.816)*(1-smooth(dt,1.916,2.274))*smooth(moving.amount,.81,.988)
   pouch.position.y=.185*lift
   const gap=.027+pouch.position.y
   for(let {o,side} of bars){
      o.position.y=.059+gap*.5
      o.rotation.z=side*Math.acos(gap/.32)
   }
 })
 w.actors.push(({pos})=>{tags.visible=sign.visible=pos.distanceToSquared(p.position)<32**2})
 point(s,'cabinet',[0,.21,D*.5+.093],'拉开月见草药屉','Open the moonwort drawer',r=>r.search(),{parent:moving.o,range:2.439,tolerance:.168})
}
