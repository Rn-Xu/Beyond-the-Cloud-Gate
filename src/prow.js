// The prow is a carved luan. The green neck, throat, swept beak and crest
// follow their own sections. Its feathers continue down the strakes.
import {T,PI,tau,half,abs,max,min,sin,cos,sqrt,lerp,smooth,vec,col,tint,rng,WHITE,WOOD,GOLD,Batch,surface,lit,group} from './base'
import {X,Y,sweep,plume,shell,pa,ramp,side} from './carving'
import {wire,gilt,pair,teal,bronze,turn,flourish,jewel,leafRelief,lotusBoss} from './craft'
import {navy,green,pine,ash,timber,red,sun,rope,ebony,ivory,kingfisher,cyan,prow,stern,breadth,deck,bandAt} from './boatyard'

const azure=0x17898e,ocean=0x1a4959,ink=0x11162a,milk=0xffffe4,opalin=0x96ffe4
// The stern is seen at arm's length from the kite reel. Emboss two
// mirrored feathers around the actual curved section of each transom horn.
function sternFin(b,f,g,d){
 const P=side([[3.017,-.42,8.316],[3.248,.372,8.549],[3.157,1.126,9.523],[2.617,1.771,10.341],[2.261,1.824,10.556]],d)
 const W=[.156,.316,.231,.237,.007]
 const color=ramp([pine,teal,azure,0x218b99,0x237777,0x34877e,0xce8243,sun])
 sweep(b,P,W,(v,c,s)=>color(.898*v+.027*c+.04*s,.869+.15*c+.1*sin(v*32)),.73,26,46,Y)
 const path=new T.CatmullRomCurve3(P.map(q=>vec(...q)),false,'catmullrom',.49)
 const pt=vec(),perp=vec(),basis=vec()
 function at(h,u,r=0){
    const tangent=path.getTangent(h)
    path.getPoint(h,pt)
    basis.set(0,1,0).addScaledVector(tangent,-tangent.y).normalize()
    perp.crossVectors(tangent,basis)
    const w=pa(W,h)+r
    return pt.addScaledVector(basis,cos(u)*w).addScaledVector(perp,sin(u)*w*.73*d).toArray()
 }
 const curve=(a,z,m,r=.012,c=gilt,h=.003,n=23)=>{
    const path=Array.from({length:n+1},(_,i)=>at(lerp(a,z,i/n),m(i/n),.009))
    g.tube(c,path,r,n,5,h)
 }
 for(let j=0;j<9;j++){
    let a=.353+j*.427
    const k=j/8
    curve(.282+.092*k,.652+.142*k,t=>a-.526*t+.123*sin(PI*t),.018,j%2?0x0e495b:0xc47736,.005)
    curve(.324+.094*k,.663+.133*k,t=>a+.121-.527*t+.137*sin(PI*t),.009,j%2?0x82e8ce:wire,.002)
 }
 for(let a of [.389,.427,.607,.878,.938]){
    const path=Array.from({length:29},(_,i)=>at(a+.016*cos(tau*i/28),tau*i/28,.004))
    f.tube(a===.427?teal:gilt,path,a===.389?.027:.015,31,6,.016)
 }
 for(let t of [half,-half]){
    const contour=(ang,h)=>at(.752+cos(ang)*h*.139,t+sin(ang)*h*.936,.021)
    for(let z of [1,.789,.463])g.tube(z===1?wire:z===.789?ink:cyan,Array.from({length:26},(_,i)=>contour(i*tau/25,z)),.014,27,6)
    const here=at(.752,t,.02)
    g.egg(0xe75a25,...here,.052,.059,.062,0,13)
    const bright=at(.762,t-.058,.095)
    g.egg(wire,...bright,.018,.022,.017,0,8)
    for(const sign of pair){
       curve(.552,.921,u=>t+sign*(.039+1.23*sin(PI*u)**.829),.02,gilt,.004)
       curve(.728,.935,u=>t+sign*(.047+1.592*(1-u**1.4)),.013,opalin,.003)
    }
 }
}
export function luan({hull:b,trim:f,lamps:l,fittings:g}){
 const lapis=ramp([navy,ocean,teal,kingfisher,cyan])
 const gold=[0x693319,0xc07525,sun,0xffedaa,0xc87827]
 const neck=[[0,-.796,-7.881],[0,-1.25,-8.163],[0,-1.571,-8.483],[0,-1.726,-8.913],[0,-.93,-9.672],[0,-.06,-10.632],[0,.424,-10.711],[0,.861,-11.112],[0,.963,-11.782]]
 sweep(b,neck,[.011,.384,.563,.699,.753,.496,.394,.398,.136],(v,c,q)=>lapis(.59+.263*c+.072*q,.826+.304*v+.076*cos(c*26+v*.982)),1.29,32,52,X)
 for(const d of pair){
    for(let j=0;j<4;j++){
       const k=j/3
       const curve=side([[.12,-2.102+k*.243,-8.56],[.588,-1.838+k*.123,-8.821],[.662,-1.319+k*.097,-9.154],[.836,-1.461+k*.077,-8.491],[.894,-1.233+k*.144,-7.629]],d)
       plume(f,curve,.145,[navy,gilt,teal,azure,cyan],Y,.186*d,15,.32,8)
    }
 }
 // A carved gilt tail-plate covers the junction of neck and posts.
 b.box(green,0,.93,-9.993,1.063,.592,.207)
 b.box(ash,0,1.322,-9.993,1.109,.212,.221,WOOD)
 b.box(gilt,0,1.425,-9.993,1.118,.036,.262)
 for(let d of pair){
    b.tube(timber,side([[.227,1.34,-9.98],[.356,1.46,-9.991],[.429,1.359,-9.691]],d),.078,9,6)
    for(let k of pair)flourish(f,(u,v,h)=>[d*(.056+.496*u),1.074+k*(.099+.381*v),-9.877+h],.016)
    g.tube(wire,side([[.05,1.326,-9.796],[.197,1.572,-9.951],[.376,1.368,-9.833],[.478,1.26,-9.661]],d),.021,9,5)
 }
 lotusBoss(g,0,1.1,-9.815,.208,0,9)
 g.ring(wire,0,1.1,-9.829,.214,.013,0,0,0,22,5)
 for(let d of pair){
    const contour=side([[.216,-1.859,-8.971],[.376,-1.085,-10.041],[.227,-.391,-10.917],[.189,.174,-11.119],[.207,.611,-11.442]],d)
    sweep(f,contour,[.013,.228,.231,.161,.024],gold,.42,9,21,X,.236*d)
    for(let i=0;i<5;i++){
       const o=i*.198
       plume(f,side([[.329,.456-o,-10.953],[.51,.614-i*.281,-10.567+o*.49],[.553+i*.117,.941-i*.287,-10.012+o],[.316+i*.282,1.328-i*.273,-9.681+o*1.35]],d),
         .163,[ocean,teal,i%2?ivory:azure,sun,wire],Y,d*.281,16,.381,9)
    }
 }
 // The beak curves below the face, bevelled on the upper ridge.
 shell(b,[[-12.682,.006,.574,.556],[-12.584,.074,.862,.631],[-12.371,.168,1.041,.833],
   [-12.063,.214,1.081,.776],[-11.846,.248,1.164,.783],[-11.646,.227,1.001,.828]],(q,v,p)=>ramp(gold)(.51+.277*q+.164*v),26,27)
 shell(f,[[-12.514,.014,.639,.628],[-12.336,.105,.824,.718],[-12.044,.182,.812,.738],
   [-11.772,.227,.824,.712],[-11.633,.182,.84,.826]],(q,v)=>col(gilt).lerp(col(0x732520),.44+.48*q),21,14)
 shell(b,[[-11.981,.213,1.109,.826],[-11.872,.329,1.231,.724],[-11.616,.423,1.344,.616],
   [-11.354,.398,1.319,.591],[-11.142,.31,1.116,.541],[-10.914,.169,1.011,.644]],
   (q,v,p)=>lapis(.69+.203*q+.041*sin(p*35+v)),36,38)
 for(let d of pair){
    const face=(u,v,h)=>[d*(.412-.089*u*u+h),1.048+.263*v,-11.611+.431*u]
    b.egg(ink,.374*d,1.022,-11.646,.103,.144,.163,0,18,.334,.028*d)
    f.tube(wire,[face(-.412,-.28,0),face(-.021,-.536,.017),face(.411,-.091,.011),face(.714,.174,-.031)],.021,12,6,.006)
    g.egg(sun,.452*d,1.013,-11.673,.064,.112,.099,0,18)
    l.egg(0xffde79,.505*d,1.023,-11.68,.023,.081,.069,0,15)
    g.egg(ink,.514*d,1.021,-11.695,.022,.067,.038,0,13,.086)
    l.egg(milk,.538*d,1.058,-11.719,.013,.021,.019,0,9)
    leafRelief(f,face,[-.52,.116],[1.029,.799],.174,[gold[0],wire,sun],-.042,11,.074)
    sweep(f,side([[.193,1.086,-11.991],[.358,1.19,-11.814],[.396,1.234,-11.535],[.489,1.374,-11.199],
      [.612,1.531,-11.031],[.698,1.728,-10.79] ],d),[.035,.079,.073,.114,.081,.002],gold,.574,9,22,Y,d*.213)
    for(let i=0;i<4;i++){
       const start=.322-i*.013,end=i*.136
       const paths=side([[start,.819+.087*i,-11.706],[.469,1.009-end*.27,-11.414],
        [.537+.064*i,1.122-end*.622,-11.204],[.894,1.237-end,-10.975],[.964+i*.059,1.597-end*.989,-10.764+i*.17]],d)
       plume(f,paths,.112,[navy,teal,i%2?cyan:azure,gilt,ivory],Y,d*.467,17,.368,9)
    }
    for(let k=0;k<3;k++){
       const curve=side([[.171,1.23,-11.694],[.246,1.424,-11.242],[.458+k*.137,1.613,-10.747],
          [.536+.247*k,1.881-.219*k,-10.341],[.461+.374*k,2.024-k*.321,-9.712]],d)
       sweep(f,curve,[.058,.136,.138,.081,.003],k===1?gold:[navy,teal,azure,opalin,gilt],.341,11,18,Y,-d*.313)
       g.tube(wire,curve,.0231,16,5,.006)
    }
    g.tube(0x71200f,side([[.026,.687,-12.547],[.109,.795,-12.379],[.207,.803,-12.031],[.239,.84,-11.897]],d),.0127,9,5,.008)
    g.egg(0x6f3019,.212*d,.986,-12.073,.022,.024,.069,0,10,.282)
    // Early side feathers flare out, avoiding the walkway.
    for(let i=0;i<7;i++){
       const path=side([[.442,-.617,-10.401],[.734+i*.089,-.552-.064*i,-9.704],[1.046+.235*i,-.481-.188*i,-9.254+.419*i],
          [1.623+.426*i,-.27-i*.242,-8.583+.471*i],[1.987+.469*i,.456-.313*i,-8.328+i*.586]],d)
       plume(f,path,.217,i%2?[bronze,0xc47723,gilt,wire]:[pine,teal,kingfisher,cyan,gilt],Y,-d*.186,18,.51,8)
       g.tube(wire,path.map(([x,y,z],i)=>[x+d*.074*sin(PI*i/4),y+.031,z]),.021,17,5,.009)
    }
 }
 g.frame(0,1.226,-11.819,PI,()=>jewel(g,0,0,0,.102,0xf14325))
 // A symmetrical tail frame brackets the steering oar. Keep the central
 // rear opening clear from inside the rail.
 for(const d of pair){
    sternFin(b,f,g,d)
    for(let i=0;i<5;i++){
       const path=side([[3.066,-.51,8.844],[3.411,.273,9.173],[3.284+i*.18,.942,9.73],
          [3.154+i*.252,1.819-i*.209,10.661],[2.68+i*.393,2.196-i*.306,11.017+.118*i]],d)
       plume(f,path,.221,[green,i%2?sun:azure,i%2?gilt:kingfisher,i%2?wire:opalin],Y,d*.291,16,.393,9)
       g.tube(wire,path,.027,17,5,.009)
    }
 }
 // Fan of tail leaves on the transom.
 for(let i=-5;i<=5;i++){
    const a=i*.241,c=cos(a),s=sin(a)
    const m=(u,v,h)=>[u*2.467,-.951+v*1.23,stern+.041+h]
    leafRelief(f,m,[s*.169,c*.121],[s*.99,c*.871],.127,[gilt,teal,wire],s*.061,9,.054)
 }
 lotusBoss(g,0,-.76,stern+.101,.497,0,9)
}

// Fanned lacquered pinions. The inner brass brackets are fixed and the
// blades pivot around those brackets. No membrane reaches across the pier.
export function pinions(p,arch){
 const bank=[]
 for(let d of pair)for(let i=0;i<2;i++){
    const z=i?3.199:-5.451,width=breadth(z)
    const frame=group(p,d*(width-.226),-.881,z)
    const blade=group(frame),b=new Batch(),h=new Batch()
    const A=i?.912:1
    frame.name=(i?'后翎':'前翎')+(d>0?' · 右':' · 左')
    for(const side of pair){
       h.cyl(bronze,.108*d,.046,side*.5,.223,.638,.264,0,10)
       h.ring(gilt,.169*d,0,.517*side,.179,.037,0,0,0,16,5)
    }
    h.rod(ash,[.177*d,0,-.679],[.177*d,0,.679],.137,.137,WOOD,11)
    h.draw(frame,arch)
    const tip=(u,v)=>{
       return [d*(u*(4.74-2.287*v)*A+.016),
          .328*sin(u*PI)+u*.693*v+.066*sin(PI*v)+.107*u**3,
          (v-.5)*1.513+u*(1.643+v*.326)+.837*(u**2)+v*.276*sin(PI*u)]
    }
    const paint=ramp([navy,teal,azure,0x83d5bd,0xffda7f])
    for(let n=0;n<7;n++){
       const a=n/6
       const path=Array.from({length:9},(_,j)=>tip(j/8,a))
       sweep(b,path,[.059,.183,.223,.211,.127,.046,.001],(v,c,q)=>paint(.126+.771*v+.109*c-.17*a,.691+.33*abs(c)),.452,9,16,[0,0,1],.353*d)
       b.tube(n%3?sun:wire,path.map(([x,y,z],j)=>[x,y+.094*sin(PI*j/8),z]),n%3?.017:.032,13,5,.007)
       if(n!==6){
          b.add(surface(11,3,(u,v)=>[...tip(u*.776,(v+n)/6),u,v,tint(n%2?0x175068:0x174459,.51+.45*sin(v*PI))],d>0),WHITE)
       }
    }
    b.draw(blade,arch);bank.push({frame,blade,d,i})
 }
 return {bank,pose(t,rate,h){
    for(const a of bank){
       const s=sin(t*(1.214+rate*1.354)-.941*a.i)
       a.blade.rotation.z=a.d*(-.336+.229*h+(.028+.041*h+.059*rate)*s)
    }
 }}
}
