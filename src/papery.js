// 千灯铺 · paper rolls, hanging stock, reed frames, screen and trimming desk
import {T,PI,tau,half,sin,cos,abs,max,min,sqrt,hypot,smooth,lerp,surface,vec,col,rng,group,mesh,glow,lit,Batch,tint,GLAZE,WOOD,WHITE,STONE,PAVE,GOLD} from './base'
import {turn,pair,wire,bronze,gilt,teal,malachite,cream,weld,leafRelief,lotusBoss,flourish,corbel} from './craft'
import {plume,sweep,X,Y} from './carving'
import {colors} from './papercarp'
const oak=0x763518,cedar=0xaf532d,mahog=0x48211c,indigo=0x102f42,green=0x156d67,light=0x67b494
const flax=0xffdfa6,verm=0xcc311c,soft=0xe9c388,sol=0xb67931
function roll(b,hue,cord,k){
 // A loose spiral is visible at the end of each roll.
 b.cyl(hue,0,.354,0,.115,.708,.115,0,14)
 b.cyl(flax,0,.704,0,.113,.015,.113,0,14)
 b.cyl(mahog,0,.717,0,.037,.014,.037,0,12)
 b.cyl(gilt,0,.369,0,.119,.075,.119,0,15)
 b.cyl(cord,0,.369,0,.121,.051,.121,0,15)
 b.egg(sol,.087,.361,.077,.027,.031,.029,0,8)
 b.tube(cord,[[.083,.361,.078],[.114,.298,.069],[.145,.251,.045],[.125,.102,.06]],.011,6,4,.003)
 if(k%3===0)b.tube(0xc38447,Array.from({length:39},(_,i)=>{
    const r=.044+.0017*i
    return [sin(i*.592)*r,.712,cos(i*.592)*r]
 }),.0027,32,4)
}
function paperCase(q){
 const W=2.623,u=2.363,v=-2.331
 q.fixed(b=>b.frame(u,0,v,0,()=>{
   b.contact(0,.004,0,W+1.12,1.746,.482,true)
   b.box(indigo,0,1.631,-.279,W,3.19,.085,WOOD)
   for(let k=0;k<2;k++){
      const d=k?1:-1
      b.box(mahog,d*W*.5,1.711,0,.139,3.416,.682,WOOD)
      b.box(cedar,d*W*.5,1.708,.338,.139,3.453,.054,WOOD)
      b.box(gilt,d*(W*.5-.061),1.728,.368,.019,3.234,.014)
   }
   for(let y of [.111,.874,1.61,2.419,3.28]){
      b.box(oak,0,y,0,W+.171,.095,.706,WOOD)
      b.box(wire,0,y-.025,.353,W+.167,.012,.018)
   }
   for(let k=0;k<3;k++){
      const x=(k-1)*.837
      b.box(oak,x,.479,.292,.783,.621,.104,WOOD)
      b.box(mahog,x,.473,.351,.681,.521,.021,WOOD)
      b.box(cedar,x,.473,.361,.637,.481,.022,WOOD)
      b.box(gilt,x,.639,.379,.097,.107,.021)
      b.ring(gilt,x,.571,.406,.064,.012,0,0,0,14)
   }
   b.box(mahog,0,3.411,0,W+.387,.146,.85,WOOD)
 }))
 q.solid(u,0,v,W*.52,3.46,.344)
 const r=rng(3991),paper=[0xcc4834,0xf2c578,0x246661,0xc87733,0xded695,0x983434]
 q.detail(f=>f.frame(u,0,v,0,()=>{
   for(let k=0;k<3;k++)lotusBoss(f,(k-1)*.837,.36,.372,.129)
   for(let i=0;i<3;i++)for(let k=0;k<8;k++){
      const hue=paper[(i+k*3+(k%2))%6]
      f.frame((k-3.5)*.302,[.924,1.662,2.47][i],-.096,r(-.43,.43),()=>roll(f,hue,paper[(i+k+1)%6],i+k),r(.674,.82))
   }
   // Folded washi sheets in the middle section; visible deckled edges.
   for(let i=0;i<3;i++)for(let k=0;k<6;k++){
      const y=[.944,1.687,2.491][i]+.031*k
      for(let d of pair)f.box(paper[(i+k*2)%6],d*.503+r(-.035,.035),y,.23,.825,.028,.264,0,0,r(-.063,.063))
   }
 }))
}
// Relief scroll with a pair of carp diving over river reeds.
function scroll(q){
 const x=-1.364,z=-2.508
 q.fixed(b=>b.frame(x,0,z,0,()=>{
    b.box(0x18425b,0,1.95,0,4.112,3.122,.05,WOOD)
    b.box(0x0b3043,0,1.942,.034,3.805,2.774,.026)
    for(let h of [.381,3.518]){
       b.rod(mahog,[-2.211,h,0],[2.211,h,0],.065,.065,WOOD,14)
       for(let d of pair){
          b.rod(gilt,[d*2.081,h,0],[d*2.18,h,0],.071,.071,0,12)
          b.egg(cinnabar,d*2.221,h,0,.072,.077,.076,0,12)
       }
    }
    for(let d of pair){
       b.box(sol,1.932*d,1.931,.047,.038,2.812,.023)
       b.box(gilt,0,1.931+1.389*d,.048,3.874,.03,.022)
       b.rod(clay,[1.694*d,3.582,0],[1.694*d,4.297,0],.026,.026,0,8)
    }
 }))
 q.detail(f=>f.frame(x,0,z,0,()=>{
    f.rod(0xe6923b,[-.372,2.265,.05],[-.372,2.265,.063],.792,.792,0,64)
    f.rod(gilt,[-.372,2.265,.061],[-.372,2.265,.072],.731,.731,0,64)
    f.rod(0x184c5d,[-.372,2.265,.069],[-.372,2.265,.079],.694,.694,0,62)
    const sea=(u,v,h=0)=>[u,v,.124+h]
    for(let k=0;k<8;k++){
       const x=k%2===0?-1.424:1.294,y=1.132+k*.248
       const s=Math.sign(x)
       if(k<3||k>5)flourish(f,(u,v,h)=>sea(x-s*u*.668,y+.48*v,h),.013,k%2?gilt:light)
    }
    for(let i=0;i<3;i++){
       f.tube(i?0x318577:wire,Array.from({length:39},(_,k)=>[-1.841+k*.096,.739+.058*i+.083*cos(13*k/38+.47*i),.111]),.01,37,5)
    }
    for(let k=0;k<7;k++){
       const a=k*.261-.905
       leafRelief(f,sea,[-1.416,.768],[-1.147+.642*sin(a),.993+.745*cos(a)],.096,[green,light,flax],-.174,12,.009)
    }
    for(let d of pair){
       const C=(u,v,h=0)=>[-.372+d*(.716*sin(PI*u-.714)+v*.264),2.265+d*(.546*cos(PI*u-.717)+v*.461),.132+h]
       const m=(u,v,h=0)=>C(.351+u*.237,v*.377,h)
       leafRelief(f,C,[.023,0],[.946,0],.346,d===1?[cream,sol,wire]:[verm,sol,flax],.041,33,.041)
       leafRelief(f,C,[.733,.064],[1.054,.487],.114,[gilt,bronze,cream],-.135,15,.03)
       leafRelief(f,C,[.735,.014],[1.016,-.311],.132,[soft,sol,wire],.074,13,.026)
       leafRelief(f,m,[.113,.228],[1.64,1.431],.298,[sol,flax,wire],-.086,14,.052)
       f.egg(indigo,...C(.146,.049,.052),.036,.037,.011,0,10)
       f.egg(wire,...C(.142,.079,.062),.014,.014,.008,0,9)
    }
    for(let d of pair)for(let k=0;k<13;k++){
       const y=.724+k*.189
       f.box(k%3?sol:wire,d*1.985,y,.043,.082,.082,.016,0,0,0,PI/4)
    }
 }))
}
const clay=0x99471b,cinnabar=0xb12f14
function basket(b,x,y,z,height,hue,shape,skin=true,n=12){
 const R=t=>{
    const u=sin(t*PI)
    return (.13+.218*(shape===0?sqrt(u):shape===1?sin(max(.001,min(.999,(t-.13)*1.364))*PI)**.28:u))*(shape===2?1.06:.946)*height
 }
 b.frame(x,y,z,0,()=>{
    const P=(u,v,h=0)=>{
       const a=u*tau,r=R(v)+h
       return [r*sin(a),height*v,r*cos(a)]
    }
    if(skin)b.add(weld(surface(n*2,18,(u,v,i)=>{
       const c=col(hue).lerp(col(flax),.084+.443*sin(PI*v)+.134*(i%2))
       return [...P(u,v),u,v,c]
    }),n*2),WHITE)
    for(let k=0;k<n;k++){
       const a=k/n
       b.tube(sol,Array.from({length:19},(_,j)=>P(a,j/18,.002)),.008,19,4)
       if(k%2===0&&skin){
          const [X,Y,Z]=P(a,.499,.011)
          const C=k%4===0?cream:gilt
          b.box(C,X,Y,Z,.097*height,.097*height,.011,0,0,a*tau,PI/4)
       }
    }
    for(let q of skin?[0,.057,.94,1]:[0,.242,.489,.779,1]){
       b.ring(q===0||q===1?teal:gilt,0,height*q,0,R(q),.012,half,0,0,n*2,5)
    }
    for(let a of [0,height])b.cyl(oak,0,a,0,height*.146,.046,height*.146,WOOD,12)
    if(skin){
       b.egg(gilt,0,-.05,0,.038,.061,.038,0,8)
       b.egg(green,0,-.13,0,.043,.048,.044,0,9)
       for(let k=0;k<6;k++){
          const a=k*tau/6
          b.rod(k%2?verm:cinnabar,[.01*sin(a),-.15,.01*cos(a)],[.034*sin(a),-.375,.034*cos(a)],.013,.014,0,4)
       }
    }
 })
}
function stock(q){
 const u=-3.583
 q.furniture(u,.974,.899,3.169,.741,0)
 q.detail(f=>{
   for(let k=0;k<3;k++){
      const v=-.051+1.025*k,h=k===1?1.077:.84
      basket(f,u,.752,v,h,0,k,false,k===1?12:9)
      f.contact(u,.748,v,.706,.706,.612)
      q.solid(u,.735,v,.311,h,.316,true)
   }
   for(let u of [-3.441,-2.271,-1.117,.074,1.214,2.373,3.371]){
      const h=.723+.117*cos(4*u),y=2.987+.138*cos(u*3.71)
      const a=Math.floor((u+4)*.9)%3
      const hue=[0xee4732,0xffb82d,0x249ead][a]
      basket(f,u,y,-.584,h,hue,a,true,11)
      f.rod(oak,[u,y+h,-.584],[u,4.337,-.584],.017,.017,0,6)
   }
 })
}

function cutwork(q){
 const h=.874
 q.detail(f=>{
   f.box(0xf3d69c,1.274,h+.002,1.2,1.105,.004,.825,0,0,-.037)
   f.box(0xffedc5,1.274,h+.005,1.2,1.116,.002,.827,0,0,.026)
   const edge=(u,v,k=0)=>[.886+.437*u,h+.008+k,1.134+.327*v]
   for(let i of [-1,1]){
      leafRelief(f,edge,[.234,.12],[1.242,i*.764],.109,[verm,cinnabar,soft],.06,13,.0015)
      leafRelief(f,edge,[1.114,i*.201],[1.837,i*.114],.183,[verm,clay,soft],.043,11,.0015)
   }
   flourish(f,(u,v,z)=>edge(.291+u,.16+v,z),.0029,0xbf5822,cinnabar)
   f.egg(cinnabar,.941,h+.009,1.153,.047,.002,.032,0,13)
   f.egg(cinnabar,.967,h+.01,1.072,.022,.002,.017,0,11)
   // Tiny shears, paper strips and a glazed paste pot.
   f.frame(1.413,h+.01,1.747,.37,()=>{
      for(let d of pair){
         f.ring(gilt,.118,.006,d*.059,.051,.009,half,0,0,18)
         f.rod(0x717379,[.082,.006,d*.058],[-.164,.008,-d*.036],.014,.003,0,5)
      }
      f.egg(sol,-.062,.021,0,.012,.012,.012,0,7)
   })
   const a=2.123,v=1.236
   turn(f,a,h,v,[[0,.101,clay],[.024,.121,gilt],[.048,.139,green],[.118,.153,light],[.161,.119,teal],[.177,.106,gilt],[.181,.122,wire],[.202,.119,gilt],[.202,.096,flax],[.157,.096,cream],[.157,.001,cream]],23)
   for(let i=0;i<12;i++){
      const t=tau*i/12
      f.egg(flax,a+.146*sin(t),h+.106,v+.146*cos(t),.014,.021,.014,0,7)
   }
   f.contact(a,h+.001,v,.536,.536,.51)
   for(let k=0;k<5;k++){
      f.box(k%2?soft:flax,2.091,h+.005+k*.012,1.648,.474,.009,.231,0,0,-.113+.068*k)
   }
   f.box(cinnabar,2.134,h+.074,1.664,.215,.031,.195,0,0,.229)
   f.box(gilt,2.136,h+.094,1.665,.165,.011,.156,0,0,.226)
   f.egg(green,2.136,h+.143,1.668,.058,.058,.056,0,11)
 })
}
export function papery(q){
 paperCase(q);scroll(q);stock(q);cutwork(q)
}
